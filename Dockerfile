FROM node:22-slim AS ui
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY index.html src.jsx style.css ./
RUN npm run build

FROM python:3.11-slim
WORKDIR /app
COPY requirements.txt ./
RUN pip install --no-cache-dir -r requirements.txt
ENV FASTEMBED_CACHE_PATH=/opt/models EMBEDDINGS=bge
RUN python -c "from fastembed import TextEmbedding; TextEmbedding('BAAI/bge-small-en-v1.5')"
ENV HF_HUB_OFFLINE=1
COPY main.py evaluate.py ./
COPY --from=ui /app/dist ./dist
CMD ["uvicorn","main:app","--host","0.0.0.0","--port","8010"]
