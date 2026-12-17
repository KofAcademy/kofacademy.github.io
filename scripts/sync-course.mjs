import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

const rootDir = decodeURIComponent(new URL('..', import.meta.url).pathname).replace(
  /^\/([A-Za-z]:)/,
  '$1',
);

const curriculum = JSON.parse(
  readFileSync(resolve(rootDir, 'src/content/curriculum.json'), 'utf8'),
);

const rawBase = curriculum.sourceRawBase;
const outBase = resolve(rootDir, 'public/course');

const lessonIds = [
  ...curriculum.modules.flatMap((m) => m.lessons.map((l) => l.id)),
  ...curriculum.projects.map((p) => p.id),
];

const kfRegex = /\(([^)\s#]+\.kf)\)/gi;
const extraSolutions = new Set();

async function fetchText(relPath) {
  const url = new URL(relPath, rawBase).href;
  const res = await fetch(url, { signal: AbortSignal.timeout(20_000) });
  if (!res.ok) throw new Error(`HTTP ${res.status} for ${relPath}`);
  return res.text();
}

function saveLocal(relPath, text) {
  const target = resolve(outBase, relPath);
  mkdirSync(dirname(target), { recursive: true });
  writeFileSync(target, text, 'utf8');
}

async function run() {
  let synced = 0;
  let failed = 0;

  for (const id of lessonIds) {
    try {
      const md = await fetchText(id);
      saveLocal(id, md);
      synced++;

      if (id.endsWith('exercicios.md')) {
        for (const match of md.matchAll(kfRegex)) {
          const resolved = new URL(match[1], new URL(id, rawBase));
          if (resolved.href.startsWith(rawBase)) {
            extraSolutions.add(resolved.href.slice(rawBase.length));
          }
        }
      }
    } catch (err) {
      failed++;
      console.warn(`[skip] ${id}: ${err.message}`);
    }
  }

  for (const sol of extraSolutions) {
    try {
      const code = await fetchText(sol);
      saveLocal(sol, code);
      synced++;
    } catch (err) {
      failed++;
      console.warn(`[skip] ${sol}: ${err.message}`);
    }
  }

  let commitSha = null;
  try {
    const commitRes = await fetch(
      'https://api.github.com/repos/lunalully/curso-completo-de-kof/commits/main',
      { headers: { Accept: 'application/vnd.github+json' }, signal: AbortSignal.timeout(10_000) },
    );
    if (commitRes.ok) {
      const json = await commitRes.json();
      commitSha = json.sha ?? null;
    }
  } catch {
    // non-fatal
  }

  saveLocal(
    'sync-meta.json',
    JSON.stringify(
      {
        sourceRepo: curriculum.sourceRepo,
        commitSha,
        syncedAt: new Date().toISOString(),
        filesSynced: synced,
        filesFailed: failed,
      },
      null,
      2,
    ) + '\n',
  );

  console.log(`Sync complete: ${synced} files synced, ${failed} failed (commit: ${commitSha ?? 'unknown'})`);
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
