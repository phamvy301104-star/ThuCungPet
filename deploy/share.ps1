# Mo DichVuPet ra Internet tu chinh may nay bang Cloudflare Tunnel (mien phi, co HTTPS).
# Chay:  powershell -ExecutionPolicy Bypass -File deploy\share.ps1
# Yeu cau: MongoDB dang chay (mongodb://127.0.0.1:27017) va backend\.env da co.
# Tuy chon: -Port 8080 | -Token <token tunnel Cloudflare> (link co dinh theo ten mien cua ban)
param([int]$Port = 8080, [string]$Token = '')

$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
$bin = Join-Path $PSScriptRoot 'bin'
New-Item -ItemType Directory -Force $bin | Out-Null

Write-Host '==> Build frontend + backend'
Push-Location (Join-Path $root 'frontend'); npm run build; if ($LASTEXITCODE) { throw 'Build frontend loi' }; Pop-Location
Push-Location (Join-Path $root 'backend'); npm run build; if ($LASTEXITCODE) { throw 'Build backend loi' }; Pop-Location

# JWT secret rieng cho che do chia se, luu lai de dang nhap khong bi mat khi chay lai
$secretFile = Join-Path $PSScriptRoot '.share-secret'
if (-not (Test-Path $secretFile)) {
  $bytes = New-Object byte[] 32; [Security.Cryptography.RandomNumberGenerator]::Create().GetBytes($bytes)
  [BitConverter]::ToString($bytes).Replace('-', '').ToLower() | Set-Content -NoNewline $secretFile
}

$cf = Get-Command cloudflared -ErrorAction SilentlyContinue
$cfPath = if ($cf) { $cf.Source } else { Join-Path $bin 'cloudflared.exe' }
if (-not (Test-Path $cfPath)) {
  Write-Host '==> Tai cloudflared'
  Invoke-WebRequest 'https://github.com/cloudflare/cloudflared/releases/latest/download/cloudflared-windows-amd64.exe' -OutFile $cfPath
}

Write-Host "==> Khoi dong server tren cong $Port"
$env:NODE_ENV = 'production'; $env:PORT = "$Port"; $env:JWT_SECRET = (Get-Content $secretFile -Raw)
$api = Start-Process node -ArgumentList 'dist/server.js' -WorkingDirectory (Join-Path $root 'backend') -PassThru -NoNewWindow
Start-Sleep 4
try {
  Invoke-WebRequest "http://localhost:$Port/api/services" -UseBasicParsing | Out-Null
} catch { Stop-Process -Id $api.Id; throw 'Server khong len duoc: kiem tra MongoDB va backend\.env' }

Write-Host '==> Mo tunnel (link https hien ben duoi; nhan Ctrl+C de dung)'
try {
  if ($Token) { & $cfPath tunnel run --token $Token }
  else { & $cfPath tunnel --url "http://localhost:$Port" }
} finally {
  Stop-Process -Id $api.Id -ErrorAction SilentlyContinue
}
