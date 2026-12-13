import io
import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import Session
from docx import Document
from pypdf import PdfWriter
from pypdf.generic import DictionaryObject, NameObject, DecodedStreamObject
import main

@pytest.fixture
def clients(tmp_path):
    engine=create_engine("sqlite:///"+str(tmp_path/"test.db"))
    main.Base.metadata.create_all(engine)
    def db():
        with Session(engine,expire_on_commit=False) as s:
            yield s
    main.app.dependency_overrides[main.database]=db
    yield TestClient(main.app),TestClient(main.app)
    main.app.dependency_overrides.clear()
    engine.dispose()

def test_access(clients):
    a,b=clients
    credentials=lambda name:dict(email=name+"@example.org",password="test-pass",register=True)
    assert a.post("/api/docs",files={"file":("x.txt",b"private")}).status_code==401
    for user,name in [(a,"owner"),(b,"reader")]:
        assert user.post("/api/session",json=credentials(name)).is_success
    assert a.post("/api/docs",files={"file":("broken.pdf",b"invalid")}).status_code==422
    key=a.post("/api/docs",files={"file":("plan.txt",b"The launch date is September 19.")}).json()
    path="/api/docs/"+key
    question=dict(question="What is the launch date?",ids=[key])
    assert b.get(path).status_code==404
    assert b.post("/api/ask",json=question).status_code==400
    assert a.put(path,json=["reader@example.org"]).is_success
    assert b.delete(path).status_code==403
    assert b.put(path,json=[]).status_code==403
    answer=b.post("/api/ask",json=question).json()
    assert "September" in answer["answer"] and answer["sources"][0]["id"]==key
    assert a.put(path,json=[]).is_success
    assert b.get(path).status_code==404
    assert b.post("/api/ask",json=question).status_code==400
    assert a.delete(path).is_success
    a.delete("/api/session")
    assert a.get("/api/workspace").json()["email"] is None
    assert a.post("/api/session",json={**credentials("owner"),"register":False}).is_success

def test_documents():
    stream=io.BytesIO()
    doc=Document()
    doc.add_paragraph("A project plan")
    doc.add_table(rows=1,cols=1).cell(0,0).text="Forecast"
    doc.save(stream)
    assert main.parse("test.docx",stream.getvalue())==["A project plan\nForecast"]
    pdf=PdfWriter()
    pdf.add_blank_page(300,300)
    page=pdf.add_blank_page(300,300)
    font=DictionaryObject({NameObject("/"+k):NameObject("/"+v) for k,v in
                           dict(Type="Font",Subtype="Type1",BaseFont="Helvetica").items()})
    page[NameObject("/Resources")]=DictionaryObject({NameObject("/Font"):DictionaryObject({NameObject("/F1"):font})})
    body=DecodedStreamObject()
    body.set_data(b"BT /F1 12 Tf 10 20 Td (Forecast) Tj ET")
    page[NameObject("/Contents")]=pdf._add_object(body)
    stream=io.BytesIO()
    pdf.write(stream)
    assert main.parse("test.pdf",stream.getvalue())==["","Forecast"]

def test_no_evidence(clients):
    result=clients[0].post("/api/ask",json=dict(question="zxyvplonk",ids=["report"])).json()
    assert "enough evidence" in result["answer"]
