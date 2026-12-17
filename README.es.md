# Kof Academy

[Português](README.md) · [English](README.en.md) · **Español**

Portal comunitario independiente y plataforma interactiva de estudios para el lenguaje de programación **Kof**.
Accede en línea en **[kofacademy.github.io](https://kofacademy.github.io/)** o ejecútalo localmente con el compilador Kof real.

## Recursos

- **Currículo estructurado:** 16 módulos, 85 lecturas/ejercicios y 5 proyectos prácticos basados en [Curso Completo de Kof](https://github.com/lunalully/curso-completo-de-kof) (`@lunalully`).
- **Lector enfocado + modo dividido:** renderizado seguro de Markdown y soluciones `.kf`, modo enfoque, notas por lección, favoritos y vista dividida de Aula + Laboratorio.
- **Laboratorio Kof en el navegador:** editor **CodeMirror 6** con resaltado de sintaxis propio para Kof, ejecución aislada en Web Worker (límite de 5s) y verificación automática de salida.
- **Ruta de Fundamentos:** 9 desafíos guiados con retroalimentación inmediata y registro de actividad.
- **Progreso, Cuaderno y Portabilidad:** racha diaria (*streak*), historial de 14 días, exportación de notas en Markdown (`.md`) y respaldo/restauración en JSON (`.json`) sin necesidad de cuenta — con migración automática desde la v1.
- **Internacionalización y Temas:** Portugués (PT-BR), Inglés (EN) y Español (ES) con carga *lazy* de diccionarios de lectura, además de temas Claro, Oscuro y Sistema.
- **PWA instalable:** caché offline con Workbox (`vite-plugin-pwa`) para lecciones visitadas y despliegue automático en GitHub Pages.

## Desarrollo local

Requisitos: Node.js 20+ (`npm`).

```bash
npm install
npm run dev
```

### Scripts disponibles

| Comando | Descripción |
| --- | --- |
| `npm run dev` | Inicia el servidor local de desarrollo (Vite) |
| `npm test` | Ejecuta la suite de pruebas unitarias (Vitest) |
| `npm run typecheck` | Verifica los tipos TypeScript sin emitir archivos |
| `npm run build` | Genera el build de producción + Service Worker PWA en `dist/` |
| `npm run sync:course` | Sincroniza opcionalmente los archivos `.md` y `.kf` del curso original en `public/course/` (sin esto la app los carga desde GitHub) |
| `npm run kof:install` | Instala la distribución oficial del compilador **Kof** en Windows (`~/.kof`) |
| `npm run kof:local` | Inicia el servidor local escrito en Kof (`server/academy.kf`) en `http://127.0.0.1:4321` con el compilador Kof real + SQLite |

## Modo Local en Kof (Compilador Real + SQLite)

Además de funcionar de forma estática en GitHub Pages (`kofacademy.github.io`), Kof Academy incluye un servidor local opcional escrito **100% en Kof** ([`server/academy.kf`](server/academy.kf)) usando `web.app()`, `kof.db` (SQLite), `kof.io` y `kof.shell`:

```powershell
# Windows: instala el compilador Kof e inicia la plataforma en http://127.0.0.1:4321
npm run kof:install
npm run kof:local
```

Al abrir `http://127.0.0.1:4321` (o mientras corre junto a `npm run dev`), el frontend detecta `/api/health` automáticamente, cambia el intérprete del navegador por el **compilador Kof real** y guarda el progreso en `server/data/academy.db`. Consulta [`server/README.md`](server/README.md) para instrucciones en Linux/macOS.

## Publicación en GitHub Pages

El flujo `.github/workflows/deploy.yml` ejecuta las pruebas, compila la versión de producción y publica `dist/` automáticamente con cada push a la rama `main`.

En tu repositorio de GitHub, activa **Settings → Pages → Build and deployment → Source: GitHub Actions**.

## Créditos y licencias

- **Portal Kof Academy:** proyecto comunitario independiente mantenido por Enrikenobi, sin vínculo oficial con el equipo KofLang. El código fuente del portal web y del servidor local (`server/academy.kf`) se distribuye bajo la [Licencia MIT](LICENSE).
- **Curso Completo de Kof:** material original de [Luna (`@lunalully`)](https://github.com/lunalully/curso-completo-de-kof) y colaboradores.
- **Lenguaje Kof:** creado por **Melissa Santos** y desarrollado por el equipo [KofLang / Kof4j](https://github.com/KofLang/Kof4j) (compilador bajo GPLv3; logo original bajo [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)).
