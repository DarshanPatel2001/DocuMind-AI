import React,{useState as state,useEffect,useRef} from 'react'
import {createRoot} from 'react-dom/client'
import {Layers,Plus,Files,MessageSquareText,ChevronDown,ChevronLeft,ChevronRight,ArrowUp,Paperclip,PanelRight,PanelLeft,FileText,Check,MoreHorizontal,LogOut,X,Sparkles,Copy,ArrowUpRight,Search,BookOpen,ZoomIn,ZoomOut,ChartNoAxesCombined} from 'lucide-react'
import './style.css'

async function api(path,body,method){
 const res=await fetch('/api/'+path,{method:method||(body?'POST':'GET'),body:body instanceof FormData?body:JSON.stringify(body),headers:body instanceof FormData?{}:{'Content-Type':'application/json'}})
 const result=await res.json().catch(()=>null)
 if(!res.ok)throw Error(typeof result?.detail==='string'?result.detail:'Request failed. Check the input and server.')
 return result
}
const example='How did revenue perform in Q3?'
function Icon({name}){let ext=name.split('.').pop().toUpperCase();return <span className={'file '+ext}><FileText size={23}/><small>{ext==='DOCX'?'DOC':ext.slice(0,3)}</small></span>}
function Logo(){return <span className="logo"><Layers size={22}/></span>}
function App(){
 const [w,W]=state({docs:[]}),[ids,I]=state([]),[threads,T]=state([]),[active,A]=state(0),[source,S]=state(null),[pages,P]=state([]),[modal,M]=state(''),[error,E]=state(''),[busy,B]=state(false),[input,Q]=state(''),[side,L]=state(innerWidth>850),[zoom,Z]=state(1),[copied,C]=state(false)
 const file=useRef(),bottom=useRef(),paper=useRef()
 const thread=threads[active]||[],doc=w.docs.find(d=>d.id===source?.id)
 async function run(fn){
  E('');B(true)
  try{await fn()}catch(e){E(e.message)}finally{B(false)}
 }
 function show(s){S(s);Z(1);if(innerWidth<851)L(false)}
 async function load(reset=false){
  const data=await api('workspace');W(data)
  const all=data.docs.map(d=>d.id);I(all)
  if(reset){
   T([]);A(0);S(null);Q('')
   if(!data.email){
    const result=await api('ask',{ids:all,question:example})
    T([[{question:example,...result}]]);show(result.sources[0])
   }
  }
 }
 useEffect(()=>{run(()=>load(true))},[])
 useEffect(()=>{let alive=true;P([])
 if(source)api('docs/'+source.id).then(p=>{if(alive)P(p)}).catch(e=>E(e.message))
 return ()=>{alive=false}},[source?.id])
 useEffect(()=>{bottom.current?.scrollIntoView({block:'nearest'})},[threads,active,busy])
 useEffect(()=>{if(paper.current)paper.current.scrollTop=0},[source])
 function ask(q){
  if(!q.trim()||busy)return
  run(async()=>{
   const result=await api('ask',{question:q,ids})
   const next=[...threads];next[active]=[...thread,{question:q,...result}];T(next);Q('')
   if(result.sources.length&&innerWidth>1050)show(result.sources[0])
  })
 }
 function upload(){w.email?file.current.click():M('Create account')}
 function toggle(id){I(ids.includes(id)?ids.filter(x=>x!==id):[...ids,id])}
 function sign(){M('');E('')}
 const page=pages[source?.page-1]||''
 const auth=modal==='Sign in'||modal==='Create account'
 return <div className="app">
 {side&&<aside>
 <div className="brand"><Logo/>DocuMind <em>AI</em><button className="mobile" onClick={()=>L(false)}><X/></button></div>
 <button className="new" onClick={()=>{A(threads.length);Q('');show(null)}}><Plus/>New chat</button>
 <div className="label">Documents <span>{w.docs.length}</span><button title="Upload document" onClick={upload}><Plus/></button></div>
 <div className="documents">
 {w.docs.map(d=><div className="row" key={d.id}>
 <button role="checkbox" aria-checked={ids.includes(d.id)} aria-label={'Include '+d.name} className={'check '+(ids.includes(d.id)?'checked':'')} onClick={()=>toggle(d.id)}>{ids.includes(d.id)&&<Check size={12}/>}</button>
 <button className="name" title={d.name} onClick={()=>show({id:d.id,page:1})}>{d.name}</button>
 {d.readers&&<button title="Manage document" onClick={()=>M(d)}><MoreHorizontal/></button>}</div>)}
 </div>
 <button className="upload" onClick={upload}><ArrowUpRight/>Upload document</button>
 <input hidden type="file" accept=".txt,.md,.pdf,.docx" ref={file} onChange={e=>{const f=e.target.files[0];e.target.value='';if(f)run(async()=>{const form=new FormData();form.append('file',f);const id=await api('docs',form);await load();show({id,page:1})})}}/>
 <div className="label history">Recent chats</div>
 <div className="recent">{threads.map((t,i)=><button key={i} className={active===i?'selected':''} onClick={()=>{A(i);show(t.at(-1).sources[0])}}><MessageSquareText/><span>{t[0].question}</span></button>).reverse()}</div>
 <div className="account"><b>{w.email?.slice(0,2).toUpperCase()||'G'}</b><div><strong>{w.email||'Guest workspace'}</strong><small>{w.email?'Personal workspace':'Sample documents'}</small></div>
 {w.email?<button title="Sign out" onClick={()=>run(async()=>{await api('session',undefined,'DELETE');await load(true)})}><LogOut/></button>:<button onClick={()=>M('Sign in')}>Sign in</button>}</div>
 </aside>}
 <main>
 <header><button title="Toggle sidebar" onClick={()=>L(!side)}><PanelLeft/></button><h3>Document chat</h3><button className="scope" onClick={()=>M('Select documents')}><Files/>{ids.length} document{ids.length!==1?'s':''}<ChevronDown size={14}/></button>
 <button title="Toggle source preview" onClick={()=>doc?S(null):w.docs.length?show({id:ids[0]||w.docs[0].id,page:1}):upload()}><PanelRight/></button></header>
 <section className="scroll"><div className="conversation">
 {!thread.length&&!busy&&<div className="welcome"><Logo/><h2>Ask your documents</h2><p>Choose your sources and ask a question to see the supporting passages.</p><button onClick={upload}><Plus/>Upload document</button></div>}
 {thread.map(({question,answer,sources},j)=><article key={j}>
 <div className="question">{question}</div>
 <div className="author"><Logo/>DocuMind AI</div>
 <div className="answer">{answer.split(/(\[\d+\])/).map((part,i)=>{
 const n=Number(part.slice(1,-1)),s=sources[n-1]
 if(/^\[\d+\]$/.test(part)&&s)return <button className="cite" key={i} onClick={()=>show(s)}>{n}</button>
 return <React.Fragment key={i}>{part.split(/(\$[\d.]+ million|\d+%)/).map((x,k)=>k%2?<strong key={k}>{x}</strong>:x)}</React.Fragment>
 })}</div>
 {!!sources.length&&<><h4><BookOpen/>Sources</h4><div className="cards">{sources.map((s,i)=><button key={i} onClick={()=>show(s)} className={source?.id===s.id&&source.page===s.page?'current':''}><Icon name={s.name}/><div><strong>{s.name}</strong><small>Page {s.page} · Source {i+1}</small></div><ArrowUpRight/></button>)}</div></>}
 <button title="Copy answer" className="copy" onClick={async()=>{await navigator.clipboard.writeText(answer);C(j);setTimeout(()=>C(false),1600)}}>{copied===j?<Check/>:<Copy/>}</button>
 </article>)}
 {busy&&<p className="loading">Working…</p>}
 <div ref={bottom}/></div></section>
 <footer>
 {!w.email&&thread.length===1&&<div className="suggest">{['How many new customers were added?','What are the Q4 priorities?'].map(q=><button key={q} onClick={()=>ask(q)}>{q}<ArrowUpRight/></button>)}</div>}
 <div className="composer"><textarea rows="2" value={input} onChange={e=>Q(e.target.value)} onKeyDown={e=>{if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();ask(input)}}} placeholder="Ask a question about your documents…"/>
 <div><button title="Attach a document" onClick={upload}><Paperclip/></button><span>{w.semantic?'Semantic search':'Keyword search'} · {w.generative?'Ollama':'Extractive answers'}</span><button title="Send question" className="send" disabled={busy||!input.trim()||!ids.length} onClick={()=>ask(input)}><ArrowUp/></button></div></div>
 <small>Check important details against the original sources.</small>
 </footer></main>
 {doc&&<section className="preview">
 <header><Icon name={doc.name}/><strong>{doc.name}</strong><button title="Close preview" onClick={()=>S(null)}><X/></button></header>
 <div className="toolbar"><button disabled={source.page<=1} onClick={()=>S({...source,page:source.page-1})}><ChevronLeft/></button><span>{source.page}</span> / {doc.count}<button disabled={source.page>=doc.count} onClick={()=>S({...source,page:source.page+1})}><ChevronRight/></button>
 <button style={{marginLeft:'auto'}} disabled={zoom<=.8} onClick={()=>Z(zoom-.1)}><ZoomOut/></button>{Math.round(zoom*100)}%<button disabled={zoom>=1.6} onClick={()=>Z(zoom+.1)}><ZoomIn/></button></div>
 <div className="viewer" ref={paper}><div className="paper" style={{fontSize:14*zoom}}>
 {doc.id==='report'?<>
 <div className="letter"><ChartNoAxesCombined/>Meridian <small>Q3 2025</small></div>
 <h2>{page.split('\n')[0]}</h2>
 {page.split('\n\n').slice(1).map((p,i)=>p.startsWith('Quarterly')?<div key={i} className="chart"><strong>Quarterly revenue ($M)</strong><div className="bars">{p.split('\n').slice(1).map(row=>{const [q,v]=row.split('  ');return <div key={q}><b>{v}</b><i style={{height:v*21*zoom}}/>{q.split(' ')[0]}</div>})}</div></div>:<p key={i}>{source.text&&i===0?<mark>{p}</mark>:p}</p>)}
 </>:<div className="raw">{source.text&&page.includes(source.text)?page.split(source.text).map((part,i)=><React.Fragment key={i}>{i>0&&<mark>{source.text}</mark>}{part}</React.Fragment>):page||'No extracted text'}</div>}
 <div className="folio">{doc.id==='report'?'Meridian  /  Business Review':'Text preview'}<span>{source.page}</span></div>
 </div></div></section>}
 {modal&&<div className="overlay" onMouseDown={e=>{if(e.target===e.currentTarget)sign()}}><div className="dialog">
 <button className="close" onClick={sign}><X/></button><h2>{modal.name||modal}</h2>
 {auth?<form onSubmit={e=>{e.preventDefault();const data=Object.fromEntries(new FormData(e.target));run(async()=>{await api('session',{...data,register:modal!=='Sign in'});await load(true);sign()})}}>
 <p>Use a personal workspace to upload and share documents.</p>
 <input required name="email" type="email" placeholder="Email address"/><input required name="password" type="password" minLength="8" placeholder="Password (8+ characters)"/><button disabled={busy} className="primary">{modal}</button>
 <button type="button" onClick={()=>M(modal==='Sign in'?'Create account':'Sign in')}>{modal==='Sign in'?'Create account':'Sign in'}</button></form>:
 modal.name?<form onSubmit={e=>{e.preventDefault();const list=e.target.emails.value.split(',').map(x=>x.trim()).filter(Boolean);run(async()=>{await api('docs/'+modal.id,list,'PUT');await load();sign()})}}>
 <p>Read access for registered emails, separated by commas. Clear to revoke all access.</p><input name="emails" defaultValue={modal.readers.join(', ')}/><button className="primary">Save access</button>
 <button type="button" onClick={()=>{if(confirm('Delete this document and its index?'))run(async()=>{await api('docs/'+modal.id,undefined,'DELETE');await load(true);sign()})}}>Delete document</button></form>:
 <>{w.docs.map(d=><label key={d.id}><input type="checkbox" checked={ids.includes(d.id)} onChange={()=>toggle(d.id)}/>{d.name}</label>)}<button className="primary" onClick={sign}>Done</button></>}
 </div></div>}
 {error&&<button className="error" onClick={()=>E('')}>{error}<X/></button>}
 </div>
}
createRoot(document.getElementById('root')).render(<App/>)
