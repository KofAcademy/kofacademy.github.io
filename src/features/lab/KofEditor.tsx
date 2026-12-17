import { closeBrackets, closeBracketsKeymap } from '@codemirror/autocomplete';
import { defaultKeymap, history, historyKeymap, indentWithTab } from '@codemirror/commands';
import { bracketMatching, indentOnInput, syntaxHighlighting } from '@codemirror/language';
import { EditorState } from '@codemirror/state';
import {
  EditorView,
  drawSelection,
  highlightActiveLine,
  highlightActiveLineGutter,
  keymap,
  lineNumbers,
} from '@codemirror/view';
import { useEffect, useRef } from 'react';
import { kofHighlightStyle, kofLanguage } from './kofLanguage';

interface KofEditorProps {
  value: string;
  onChange: (nextValue: string) => void;
  onRun?: () => void;
  minHeight?: string;
  showSymbolBar?: boolean;
  ariaLabel?: string;
}

const SYMBOLS = ['( )', '{ }', '[ ]', '" "', '=', '+', '->', ';'] as const;

const editorTheme = EditorView.theme(
  {
    '&': {
      backgroundColor: 'var(--surface-code)',
      color: 'var(--ink-code)',
      fontFamily: 'var(--font-mono)',
      fontSize: '0.94rem',
    },
    '.cm-scroller': {
      fontFamily: 'var(--font-mono)',
      lineHeight: '1.65',
      overflow: 'auto',
    },
    '.cm-content': {
      padding: '12px 0',
      caretColor: 'var(--ink-console)',
    },
    '.cm-gutters': {
      backgroundColor: 'var(--surface-code)',
      color: 'var(--ink-muted)',
      borderRight: '1px solid var(--border-subtle)',
      paddingRight: '4px',
    },
    '.cm-activeLine': {
      backgroundColor: 'rgba(255, 255, 255, 0.04)',
    },
    '.cm-activeLineGutter': {
      backgroundColor: 'rgba(255, 255, 255, 0.06)',
      color: 'var(--ink-code)',
    },
    '&.cm-focused': {
      outline: 'none',
    },
    '.cm-selectionBackground, ::selection': {
      backgroundColor: 'rgba(46, 168, 127, 0.35)',
    },
    '.cm-cursor': {
      borderLeftColor: 'var(--ink-console)',
      borderLeftWidth: '2px',
    },
  },
  { dark: true },
);

export function KofEditor({
  value,
  onChange,
  onRun,
  minHeight = '260px',
  showSymbolBar = true,
  ariaLabel = 'Editor de código Kof',
}: KofEditorProps) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const viewRef = useRef<EditorView | null>(null);
  const onChangeRef = useRef(onChange);
  const onRunRef = useRef(onRun);

  onChangeRef.current = onChange;
  onRunRef.current = onRun;

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    const runShortcut = keymap.of([
      {
        key: 'Mod-Enter',
        run: () => {
          onRunRef.current?.();
          return true;
        },
      },
    ]);

    const state = EditorState.create({
      doc: value,
      extensions: [
        lineNumbers(),
        highlightActiveLineGutter(),
        highlightActiveLine(),
        history(),
        drawSelection(),
        indentOnInput(),
        bracketMatching(),
        closeBrackets(),
        kofLanguage,
        syntaxHighlighting(kofHighlightStyle),
        editorTheme,
        EditorView.contentAttributes.of({ 'aria-label': ariaLabel }),
        runShortcut,
        keymap.of([...closeBracketsKeymap, ...defaultKeymap, ...historyKeymap, indentWithTab]),
        EditorView.updateListener.of((update) => {
          if (update.docChanged) {
            onChangeRef.current(update.state.doc.toString());
          }
        }),
      ],
    });

    const view = new EditorView({ state, parent: host });
    viewRef.current = view;

    return () => {
      view.destroy();
      viewRef.current = null;
    };
  }, [ariaLabel]);

  // Keep external value changes (e.g. switching examples or restoring defaults) in sync
  useEffect(() => {
    const view = viewRef.current;
    if (!view) return;
    const currentDoc = view.state.doc.toString();
    if (currentDoc !== value) {
      view.dispatch({
        changes: { from: 0, to: currentDoc.length, insert: value },
      });
    }
  }, [value]);

  const insertSymbol = (symbol: string) => {
    const view = viewRef.current;
    if (!view) return;
    const { from, to } = view.state.selection.main;
    const selected = view.state.sliceDoc(from, to);
    const pair = symbol.split(' ');

    if (pair.length === 2) {
      const insert = `${pair[0]}${selected}${pair[1]}`;
      view.dispatch({
        changes: { from, to, insert },
        selection: {
          anchor: from + pair[0].length,
          head: from + pair[0].length + selected.length,
        },
      });
    } else {
      view.dispatch({
        changes: { from, to, insert: symbol },
        selection: { anchor: from + symbol.length },
      });
    }
    view.focus();
  };

  return (
    <div className="flex flex-1 flex-col bg-[var(--bench-bg)]">
      <div ref={hostRef} style={{ minHeight }} className="w-full flex-1" />

      {showSymbolBar && (
        <div
          aria-label="Atalhos de símbolos Kof"
          className="flex flex-wrap gap-1 border-t border-[var(--bench-rule)] bg-[var(--bench-bar)] p-1.5"
        >
          {SYMBOLS.map((sym) => (
            <button
              key={sym}
              type="button"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => insertSymbol(sym)}
              className="pressable min-h-10 min-w-9 flex-1 rounded-[var(--radius-xs)] border border-[var(--bench-rule)] bg-[var(--bench-bg)] px-2 font-mono text-xs font-semibold text-[var(--bench-ink)] hover:border-[var(--bench-console)] cursor-pointer sm:min-h-8 sm:min-w-8"
            >
              {sym}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
