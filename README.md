# Kof Academy

**Português** · [English](README.en.md) · [Español](README.es.md)

Portal comunitário independente e plataforma interativa de estudos para a linguagem de programação **Kof**.
Acesse online em **[kofacademy.github.io](https://kofacademy.github.io/)** ou rode localmente com o compilador Kof real.

## Recursos

- **Currículo estruturado:** 16 módulos, 85 leituras/exercícios e 5 projetos práticos baseados no [Curso Completo de Kof](https://github.com/lunalully/curso-completo-de-kof) (`@lunalully`).
- **Leitor focado + modo dividido:** renderização segura de Markdown e soluções `.kf`, modo foco, anotações por aula, favoritos e alternância para o laboratório lado a lado.
- **Laboratório Kof no navegador:** editor **CodeMirror 6** com destaque de sintaxe dedicado para Kof, execução isolada em Web Worker (limite de 5s) e verificação automática de saída.
- **Trilha de Fundamentos:** 9 desafios guiados com feedback imediato e registro de atividade.
- **Progresso, Caderno e Portabilidade:** ofensiva diária (*streak*), histórico de 14 dias, exportação de anotações em Markdown (`.md`) e backup/restauração do progresso em JSON (`.json`) sem precisar criar conta — com migração automática dos dados da v1.
- **Internacionalização e Temas:** Português (PT-BR), Inglês (EN) e Espanhol (ES) com carregamento *lazy* das traduções de leitura, além de temas Claro, Escuro e Sistema.
- **PWA instalável:** build com Workbox (`vite-plugin-pwa`) e deploy automático no GitHub Pages.

## Desenvolvimento local

Requisitos: Node.js 20+ (`npm`).

```bash
npm install
npm run dev
```

### Scripts disponíveis

| Comando | Descrição |
| --- | --- |
| `npm run dev` | Inicia o servidor local de desenvolvimento (Vite) |
| `npm test` | Executa a suíte de testes unitários (Vitest) |
| `npm run typecheck` | Valida a tipagem TypeScript sem emitir arquivos |
| `npm run build` | Gera o build de produção + Service Worker PWA em `dist/` |
| `npm run sync:course` | Sincroniza localmente os arquivos `.md` e `.kf` do curso original para `public/course/` (opcional; sem ele o app busca direto no GitHub) |
| `npm run kof:install` | Instala a distribuição oficial do compilador **Kof** no Windows (`~/.kof`) |
| `npm run kof:local` | Sobe o servidor local escrito em Kof (`server/academy.kf`) em `http://127.0.0.1:4321` com compilador Kof real + SQLite |

## Modo Local em Kof (Compilador Real + SQLite)

Além de rodar no GitHub Pages (`kofacademy.github.io`), a Kof Academy inclui um backend opcional escrito **100% em Kof** ([`server/academy.kf`](server/academy.kf)) usando `web.app()`, `kof.db` (SQLite), `kof.io` e `kof.shell`:

```powershell
# Windows: instala o compilador Kof e sobe a plataforma em http://127.0.0.1:4321
npm run kof:install
npm run kof:local
```

Quando aberto via `http://127.0.0.1:4321` (ou enquanto o servidor local estiver rodando junto ao `npm run dev`), o frontend detecta `/api/health` automaticamente, troca o interpretador do navegador pelo **compilador Kof real** e persiste todo o progresso em `server/data/academy.db`. Veja detalhes de Linux/macOS em [`server/README.md`](server/README.md).

## Publicação no GitHub Pages

O workflow `.github/workflows/deploy.yml` executa os testes, gera o build de produção e publica `dist/` automaticamente ao enviar alterações para a branch `main`.

No repositório do GitHub, basta ativar **Settings → Pages → Build and deployment → Source: GitHub Actions**.

## Créditos e licenças

- **Portal Kof Academy:** projeto comunitário independente mantido por Enrikenobi, sem vínculo oficial com a equipe KofLang. O código-fonte do portal web e do servidor local (`server/academy.kf`) é distribuído sob a [Licença MIT](LICENSE).
- **Curso Completo de Kof:** material original de [Luna (`@lunalully`)](https://github.com/lunalully/curso-completo-de-kof) e colaboradores.
- **Linguagem Kof:** criada por **Melissa Santos** e desenvolvida pela equipe [KofLang / Kof4j](https://github.com/KofLang/Kof4j) (compilador sob GPLv3; logo original sob [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)).
