# Kof Academy — Servidor Local (em Kof)

O arquivo [academy.kf](academy.kf) é um servidor HTTP + banco de dados + executor real escrito **100% em Kof**, que serve o frontend da Kof Academy localmente e substitui o interpretador limitado do navegador pelo **compilador Kof real**.

## O que ele usa da biblioteca padrão Kof
- **`web.app()` (`kof.web`):** rotas REST (`/api/health`, `/api/storage/snapshot`, `/api/kof/run`), middleware de proteção de origem (`127.0.0.1` / `localhost` / `kofacademy.github.io`) e `app.serveDir("/", "dist")` para servir a interface web compilada.
- **`kof.db` (SQLite):** persiste o progresso, notas, favoritos, desafios e histórico de execuções em `server/data/academy.db`.
- **`kof.io` (`File`, `Directory`):** cria diretórios locais e grava trechos `.kf` temporários para compilação/execução.
- **`kof.shell` (`shell.run`):** invoca o binário real do Kof passando argumentos como lista (`List<String>`), sem concatenação de shell.

## Como rodar no Windows

```powershell
# 1. Instalar a distribuição oficial do Kof (inclui runtime próprio, sem precisar instalar JDK)
npm run kof:install

# 2. Subir a Kof Academy servida pelo backend em Kof
npm run kof:local
```

Depois abra **http://127.0.0.1:4321**. A interface detecta `/api/health` automaticamente e passa a exibir o compilador Kof real e o banco SQLite ativos em `/lab` e `/dados`.

## Como rodar no Linux / macOS

```bash
# 1. Instalar o Kof (distribuição oficial)
curl -fsSL https://raw.githubusercontent.com/KofLang/Kof4j/main/scripts/install.sh | bash

# 2. Gerar o build do frontend, resolver o driver SQLite (kofdeps) e subir o servidor em Kof
npm run build
kof deps resolve
KOF_KOF_BIN="$(which kof)" KOF_STATIC_DIR="$(pwd)/dist" kof run server/academy.kf --deps
```
