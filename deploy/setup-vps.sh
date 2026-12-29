#!/usr/bin/env bash
# Cai moi truong tren VPS Ubuntu 22.04/24.04 (chay 1 lan, quyen root): sudo bash setup-vps.sh
set -euo pipefail

apt-get update
apt-get install -y curl ca-certificates gnupg ufw debian-keyring debian-archive-keyring apt-transport-https

# Node.js 22 LTS + pm2
curl -fsSL https://deb.nodesource.com/setup_22.x | bash -
apt-get install -y nodejs
npm install -g pm2

# Caddy
curl -1sLf 'https://dl.cloudsmith.io/public/caddy/stable/gpg.key' | gpg --dearmor -o /usr/share/keyrings/caddy-stable-archive-keyring.gpg
curl -1sLf 'https://dl.cloudsmith.io/public/caddy/stable/debian.deb.txt' | tee /etc/apt/sources.list.d/caddy-stable.list
apt-get update
apt-get install -y caddy

# Tuong lua: chi mo SSH + web
ufw allow OpenSSH
ufw allow 80,443/tcp
ufw --force enable

# Swap 2GB de tranh het RAM khi chay model YOLO
if ! swapon --show | grep -q .; then
  fallocate -l 2G /swapfile && chmod 600 /swapfile && mkswap /swapfile && swapon /swapfile
  echo '/swapfile none swap sw 0 0' >> /etc/fstab
fi

mkdir -p /var/www/dichvupet
echo "Xong. Upload ma nguon vao /var/www/dichvupet roi lam theo deploy/README.md"
