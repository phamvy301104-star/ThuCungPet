#!/usr/bin/env bash
# Cap nhat ung dung tren VPS: bash deploy/deploy.sh   (chay tu thu muc goc du an)
set -euo pipefail
cd "$(dirname "$0")/.."

[ -f backend/.env ] || { echo "Thieu backend/.env (copy tu backend/.env.example)"; exit 1; }

echo "==> Backend"
(cd backend && npm ci && npm run build)

echo "==> Frontend"
(cd frontend && npm ci && npm run build)

if [ ! -f backend/models/yolo26l.onnx ]; then
  echo "==> Tai model YOLO26l (~100MB)"
  mkdir -p backend/models
  curl -L -o backend/models/yolo26l.onnx \
    https://huggingface.co/Younicorn/yolo26l-ONNX/resolve/main/onnx/model.onnx
fi

echo "==> Khoi dong lai API"
pm2 startOrReload deploy/ecosystem.config.cjs --update-env
pm2 save
echo "Xong."
