import { Download, Trash2, Upload } from 'lucide-react';
import { useRef, useState, type ChangeEvent } from 'react';
import { useLocale } from '@/app/LocaleContext';
import { usePlatform } from '@/app/PlatformContext';
import { PageHeader } from '@/components/PageHeader';
import { parseBackupJson } from '@/core/storage/LocalStorageAdapter';

export function DataPage() {
  const { locale, messages } = useLocale();
  const { engine, snapshot, localRuntime, importBackup, resetLocalData } = usePlatform();
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [feedback, setFeedback] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);

  const copy = {
    pt: {
      title: 'Dados e backup',
      subtitle:
        'Seu progresso fica salvo neste navegador sem precisar de conta. Exporte ou importe um arquivo JSON quando quiser trocar de dispositivo.',
      exportBtn: 'Exportar JSON',
      importBtn: 'Importar JSON',
      importSuccess: 'Backup importado e mesclado com sucesso.',
      importError: 'Arquivo inválido. Selecione um backup JSON exportado pela Kof Academy.',
      backupHeading: 'Portabilidade e compatibilidade',
      backupBody:
        'A exportação gera um arquivo JSON completo com aulas concluídas, favoritos, anotações, desafios resolvidos, histórico de prática e rascunhos do laboratório. Ao importar, os dados são mesclados sem sobrescrever o que for mais recente.',
      v1Note:
        'Progresso antigo da Kof Academy v1 (chaves kof1, notes, favorites, mastery, practiceLog e rascunhos) é detectado e migrado automaticamente.',
      favoritesLabel: 'Favoritos',
      runtimeHeading: 'Motor de execução Kof',
      runtimeWebDesc:
        'Executando via Web Worker no navegador (limite de 5s). Ao rodar o servidor local escrito em Kof (npm run kof:local), a plataforma usa o compilador Kof real e SQLite via kof.db em 127.0.0.1.',
      runtimeLocalDesc: 'Conectado ao servidor local escrito em Kof (127.0.0.1).',
      dangerHeading: 'Limpar dados locais',
      dangerBody:
        'Remove aulas concluídas, notas, favoritos, desafios e rascunhos armazenados neste navegador.',
      resetBtn: 'Apagar progresso local',
      resetConfirm: 'Tem certeza? Essa ação apaga todo o seu progresso salvo neste navegador.',
      resetDone: 'Progresso local apagado.',
    },
    en: {
      title: 'Data & backup',
      subtitle:
        'Your study progress is stored locally in this browser with no account required. Export or import a JSON file to move across devices.',
      exportBtn: 'Export JSON',
      importBtn: 'Import JSON',
      importSuccess: 'Backup imported and merged.',
      importError: 'Invalid file. Select a JSON backup exported from Kof Academy.',
      backupHeading: 'Portability & compatibility',
      backupBody:
        'Exporting creates a complete JSON file with completed lessons, favorites, notes, solved challenges, practice history, and lab drafts. Importing merges data without overwriting newer notes.',
      v1Note:
        'Legacy Kof Academy v1 keys (kof1, notes, favorites, mastery, practiceLog, and drafts) are detected and imported automatically.',
      favoritesLabel: 'Favorites',
      runtimeHeading: 'Kof execution engine',
      runtimeWebDesc:
        'Running via the browser Web Worker engine (5s limit). When running the local Kof server (npm run kof:local), the platform switches to the real Kof compiler and local SQLite via kof.db on 127.0.0.1.',
      runtimeLocalDesc: 'Connected to the local Kof server (127.0.0.1).',
      dangerHeading: 'Clear local data',
      dangerBody:
        'Deletes completed lessons, notes, favorites, challenges, and drafts stored in this browser.',
      resetBtn: 'Clear local progress',
      resetConfirm:
        'Are you sure? This permanently erases your local study progress in this browser.',
      resetDone: 'Local progress cleared.',
    },
    es: {
      title: 'Datos y respaldo',
      subtitle:
        'Tu progreso se guarda en este navegador sin necesidad de cuenta. Exporta o importa un archivo JSON cuando quieras cambiar de dispositivo.',
      exportBtn: 'Exportar JSON',
      importBtn: 'Importar JSON',
      importSuccess: 'Respaldo importado y combinado.',
      importError: 'Archivo inválido. Selecciona un respaldo JSON exportado por Kof Academy.',
      backupHeading: 'Portabilidad y compatibilidad',
      backupBody:
        'La exportación genera un archivo JSON completo con lecciones completadas, favoritos, notas, desafíos resueltos, historial y borradores del laboratorio. Al importar, los datos se combinan sin sobrescribir notas más recientes.',
      v1Note:
        'Las claves anteriores de Kof Academy v1 (kof1, notes, favorites, mastery, practiceLog y borradores) se detectan e importan automáticamente.',
      favoritesLabel: 'Favoritos',
      runtimeHeading: 'Motor de ejecución Kof',
      runtimeWebDesc:
        'Ejecutando mediante Web Worker en el navegador (límite de 5s). Al iniciar el servidor local escrito en Kof (npm run kof:local), la plataforma usa el compilador Kof real y SQLite vía kof.db en 127.0.0.1.',
      runtimeLocalDesc: 'Conectado al servidor local escrito en Kof (127.0.0.1).',
      dangerHeading: 'Borrar datos locales',
      dangerBody:
        'Elimina lecciones completadas, notas, favoritos, desafíos y borradores de este navegador.',
      resetBtn: 'Borrar progreso local',
      resetConfirm: '¿Estás seguro? Esta acción borrará todo tu progreso local en este navegador.',
      resetDone: 'Progreso local borrado.',
    },
  }[locale];

  const handleExport = () => {
    const payload = {
      app: 'kof-academy',
      version: 2,
      exportedAt: new Date().toISOString(),
      snapshot,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `kof-academy-backup-${new Date().toLocaleDateString('sv-SE')}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportFile = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    setFeedback(null);

    try {
      const text = await file.text();
      const parsed = parseBackupJson(text);
      await importBackup(parsed);
      setFeedback({ kind: 'ok', text: copy.importSuccess });
    } catch {
      setFeedback({ kind: 'err', text: copy.importError });
    }
  };

  const handleReset = async () => {
    if (!window.confirm(copy.resetConfirm)) return;
    await resetLocalData();
    setFeedback({ kind: 'ok', text: copy.resetDone });
  };

  return (
    <div className="space-y-8">
      <PageHeader
        title={copy.title}
        subtitle={copy.subtitle}
        actions={
          <>
            <button
              type="button"
              onClick={handleExport}
              className="pressable inline-flex h-10 flex-1 items-center justify-center gap-2 rounded-[var(--radius-xs)] bg-[var(--signal)] px-4 text-sm font-semibold text-[var(--signal-ink)] hover:bg-[var(--signal-hover)] cursor-pointer sm:flex-initial"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              <span>{copy.exportBtn}</span>
            </button>

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="pressable inline-flex h-10 flex-1 items-center justify-center gap-2 rounded-[var(--radius-xs)] border border-[var(--rule-strong)] bg-[var(--paper-raised)] px-3.5 text-sm font-medium text-[var(--ink)] hover:border-[var(--signal)] cursor-pointer sm:flex-initial"
            >
              <Upload className="h-4 w-4" aria-hidden="true" />
              <span>{copy.importBtn}</span>
            </button>

            <input
              ref={fileInputRef}
              type="file"
              accept="application/json,.json"
              onChange={(e) => void handleImportFile(e)}
              className="hidden"
            />
          </>
        }
      />

      {feedback && (
        <p
          role="status"
          className={`m-0 border-l-2 p-3.5 text-sm ${
            feedback.kind === 'ok'
              ? 'border-[var(--ok-ink)] bg-[var(--ok-bg)] text-[var(--ok-ink)]'
              : 'border-[var(--err-ink)] bg-[var(--err-bg)] text-[var(--err-ink)]'
          }`}
        >
          {feedback.text}
        </p>
      )}

      {/* Full-width hairline figures strip — matching HomePage & ProgressPage */}
      <dl className="tabular-nums m-0 grid grid-cols-2 border-b border-[var(--rule)] pb-7 sm:grid-cols-5">
        <div className="pr-5 pb-4 sm:pb-0">
          <dt className="text-xs text-[var(--ink-muted)]">{messages.home.lessonsLabel}</dt>
          <dd className="m-0 mt-1 text-2xl font-extrabold sm:text-3xl">
            {snapshot.completedLessons.length}
          </dd>
        </div>
        <div className="border-l border-[var(--rule)] pl-5 pb-4 sm:px-5 sm:pb-0">
          <dt className="text-xs text-[var(--ink-muted)]">{copy.favoritesLabel}</dt>
          <dd className="m-0 mt-1 text-2xl font-extrabold sm:text-3xl">
            {snapshot.favorites.length}
          </dd>
        </div>
        <div className="border-t border-[var(--rule)] pt-4 pr-5 sm:border-t-0 sm:border-l sm:px-5 sm:pt-0">
          <dt className="text-xs text-[var(--ink-muted)]">{messages.nav.notebook}</dt>
          <dd className="m-0 mt-1 text-2xl font-extrabold sm:text-3xl">
            {Object.keys(snapshot.notes).length}
          </dd>
        </div>
        <div className="border-t border-l border-[var(--rule)] pt-4 pl-5 sm:border-t-0 sm:px-5 sm:pt-0">
          <dt className="text-xs text-[var(--ink-muted)]">{messages.home.challengesLabel}</dt>
          <dd className="m-0 mt-1 text-2xl font-extrabold sm:text-3xl">
            {Object.values(snapshot.exerciseAttempts).filter((a) => a.passed).length}
          </dd>
        </div>
        <div className="col-span-2 border-t border-[var(--rule)] pt-4 sm:col-span-1 sm:border-t-0 sm:border-l sm:pl-5 sm:pt-0">
          <dt className="text-xs text-[var(--ink-muted)]">{messages.nav.lab}</dt>
          <dd className="m-0 mt-1 text-2xl font-extrabold sm:text-3xl">
            {Object.keys(snapshot.labDrafts).length}
          </dd>
        </div>
      </dl>

      {/* Balanced 2-column editorial layout matching NotebookPage & CreditsPage */}
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-2 items-start">
        <section className="space-y-4">
          <h2 className="m-0 border-b border-[var(--rule)] pb-2 text-xl font-bold">
            {copy.backupHeading}
          </h2>
          <p className="m-0 max-w-[60ch] text-sm text-[var(--ink-2)]">{copy.backupBody}</p>
          <p className="m-0 border-l-[3px] border-[var(--signal)] bg-[var(--paper-well)] p-4 text-sm text-[var(--ink-2)]">
            {copy.v1Note}
          </p>
        </section>

        <div className="space-y-8">
          <section className="space-y-3">
            <div className="flex items-baseline justify-between gap-2 border-b border-[var(--rule)] pb-2">
              <h2 className="m-0 text-xl font-bold">{copy.runtimeHeading}</h2>
              <span className="font-mono text-xs text-[var(--ink-muted)]">{engine.mode}</span>
            </div>
            <p className="m-0 max-w-[60ch] text-sm text-[var(--ink-2)]">
              {engine.mode === 'kof-local' ? copy.runtimeLocalDesc : copy.runtimeWebDesc}
            </p>
            {localRuntime ? (
              <p className="m-0 font-mono text-xs text-[var(--signal)]">
                {localRuntime.compiler} · {localRuntime.database}
              </p>
            ) : (
              <p className="m-0 font-mono text-xs text-[var(--ink-muted)]">
                npm run kof:install &amp;&amp; npm run kof:local
              </p>
            )}
          </section>

          <section className="space-y-3 border-t border-[var(--rule)] pt-6">
            <h2 className="m-0 text-lg font-bold text-[var(--err-ink)]">{copy.dangerHeading}</h2>
            <p className="m-0 max-w-[60ch] text-sm text-[var(--ink-2)]">{copy.dangerBody}</p>
            <button
              type="button"
              onClick={() => void handleReset()}
              className="pressable inline-flex h-10 items-center gap-2 rounded-[var(--radius-xs)] border border-[var(--err-ink)] px-3.5 text-sm font-semibold text-[var(--err-ink)] hover:bg-[var(--err-bg)] cursor-pointer"
            >
              <Trash2 className="h-4 w-4" aria-hidden="true" />
              <span>{copy.resetBtn}</span>
            </button>
          </section>
        </div>
      </div>
    </div>
  );
}
