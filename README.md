# DocuMind AI

an application that allows businesses to upload documents and ask questions about their contents, with answers supported by source citations.

Open http://127.0.0.1:8011 for the fictional guest workspace. Click a citation to read its extracted page. Create an account through Upload document and select a PDF, DOCX, UTF-8 text or Markdown file. Use the checkboxes to narrow retrieval. Owners can grant or revoke read access using the menu beside a file.

## Local Windows setup

Use Python 3.11 and Node 22. From PowerShell in the project directory run

```powershell
python -m venv .venv
.\.venv\Scripts\python -m pip install -r requirements.txt
npm.cmd ci
npm.cmd run build
.\run.ps1
```

After setup, run only `./run.ps1` to restart. The first query downloads BAAI/bge-small-en-v1.5 into .models. SQLite stores extracted text, vectors, account data and session hashes in mind.db. Keep this folder private, including any synced copies. Chats live in browser memory and reset on refresh. Rebuild after changing the frontend.

The local default uses FastEmbed with cosine similarity, keyword overlap and sentence extraction. To enable generative answers with an existing Ollama server, run `ollama pull qwen2.5:3b` and set `$env:OLLAMA_URL="http://localhost:11434"` before starting. Retrieved passages and the question go to that server. Responses with missing or invalid citation numbers fall back to extraction. Valid citation numbers do not guarantee factual support.

## Full stack

Create a .env file containing DB_PASSWORD= followed by a long random alphanumeric value. With Docker Compose v2 run

```sh
docker compose up --build
```

The Docker app listens at http://127.0.0.1:8010. The initial build downloads embedding weights and the separate Ollama service pulls Qwen 2.5 3B. PostgreSQL and pgvector use a separate volume from the local SQLite database. LangChain splits text within pages. The API restricts chunk queries to authorized selected documents, retrieves up to 24 candidates in Postgres and reranks them for up to four excerpts.

## Checks

```powershell
$env:FASTEMBED_CACHE_PATH="$PWD\.models"
$env:EMBEDDINGS="bge"
.\.venv\Scripts\python -m pytest -q
.\.venv\Scripts\python evaluate.py
```

Use `docker compose exec app python evaluate.py` to evaluate generation. This small smoke test measures returned source hits and expected answer substring matches on five fictional questions. Single-source extraction returns one source, so Hit@3 then equals Hit@1. Use an independent labeled dataset and review claims against citations before relying on the results.

## Scope

The viewer renders extracted text. Only the fictional report has a custom chart. PDF pages preserve numbering. DOCX, TXT and Markdown use one logical page. No OCR. Limits are 10 MB, 200 PDF pages and 500,000 extracted characters. Revocation prevents future reads and retrieval but cannot recall text already delivered.

Intended for trusted local development. Before public deployment add verified identities, rate limits, isolated file parsing, HTTPS with HTTPS=1, backups and migrations. The demo corpus is synthetic. Do not use sensitive business files in an unprotected workspace.

