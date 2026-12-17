param(
  [string]$Version = "0.8.1",
  [string]$InstallRoot = (Join-Path $HOME ".kof")
)

$ErrorActionPreference = "Stop"
$ProgressPreference = "SilentlyContinue"

$tag = "kof-$Version-windows-x86_64"
$zipName = "$tag.zip"
$url = "https://github.com/KofLang/Kof4j/releases/download/$tag/$zipName"
$targetDir = Join-Path $InstallRoot $tag
$kofBat = Join-Path $targetDir "bin\kof.bat"

if (Test-Path $kofBat) {
  Write-Host "Kof $Version já está instalado em $targetDir"
  & $kofBat version
  exit 0
}

New-Item -ItemType Directory -Force -Path $InstallRoot | Out-Null
$zipPath = Join-Path $InstallRoot $zipName

Write-Host "Baixando $url ..."
if (Get-Command curl.exe -ErrorAction SilentlyContinue) {
  & curl.exe -fL -sS -o $zipPath $url
  if ($LASTEXITCODE -ne 0) { throw "Falha ao baixar $url com curl.exe" }
} else {
  Invoke-WebRequest -Uri $url -OutFile $zipPath -UseBasicParsing
}

Write-Host "Extraindo para $InstallRoot ..."
if (Get-Command tar.exe -ErrorAction SilentlyContinue) {
  & tar.exe -xf $zipPath -C $InstallRoot
  if ($LASTEXITCODE -ne 0) {
    Expand-Archive -Path $zipPath -DestinationPath $InstallRoot -Force
  }
} else {
  Expand-Archive -Path $zipPath -DestinationPath $InstallRoot -Force
}

Remove-Item -Force $zipPath -ErrorAction SilentlyContinue

if (-not (Test-Path $kofBat)) {
  $found = Get-ChildItem -Path $InstallRoot -Recurse -Filter "kof.bat" | Select-Object -First 1
  if ($found) {
    $kofBat = $found.FullName
  } else {
    throw "Não foi possível localizar bin\kof.bat após a extração."
  }
}

Write-Host "Kof instalado em: $kofBat"
& $kofBat version
