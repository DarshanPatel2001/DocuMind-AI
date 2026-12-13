$ErrorActionPreference = "Stop"
Set-Location $PSScriptRoot
$env:FASTEMBED_CACHE_PATH = "$PSScriptRoot\.models"
$env:EMBEDDINGS = "bge"
if (Get-ChildItem -Path .models -Filter *.onnx -Recurse -ErrorAction SilentlyContinue) {
    $env:HF_HUB_OFFLINE = "1"
}
.\.venv\Scripts\python -m uvicorn main:app --host 127.0.0.1 --port 8011

