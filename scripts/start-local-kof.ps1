param(
  [int]$Port = 4321,
  [string]$InstallRoot = (Join-Path $HOME ".kof")
)

$ErrorActionPreference = "Stop"

$kofCmd = Get-Command kof -ErrorAction SilentlyContinue
if ($kofCmd) {
  $kofBin = $kofCmd.Source
} else {
  $found = Get-ChildItem -Path $InstallRoot -Recurse -Filter "kof.bat" -ErrorAction SilentlyContinue | Select-Object -First 1
  if (-not $found) {
    Write-Host "Compilador Kof não encontrado. Execute primeiro: npm run kof:install"
    exit 1
  }
  $kofBin = $found.FullName
}

if (-not (Test-Path "dist\index.html")) {
  Write-Host "Build dist/ não encontrado. Gerando build do frontend..."
  npm.cmd run build
}

$env:KOF_SERVER_PORT = "$Port"
$env:KOF_KOF_BIN = $kofBin
$env:KOF_STATIC_DIR = (Resolve-Path "dist").Path

if (Test-Path "kofdeps") {
  Write-Host "Verificando dependências Kof (kofdeps)..."
  & $kofBin deps resolve | Out-Null
}

Write-Host "Iniciando Kof Academy Local Server com $kofBin na porta $Port..."
& $kofBin run server/academy.kf --deps
