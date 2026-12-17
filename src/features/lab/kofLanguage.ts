import { HighlightStyle, StreamLanguage, type StringStream } from '@codemirror/language';
import { tags } from '@lezer/highlight';

const KEYWORDS = new Set([
  'if',
  'else',
  'while',
  'for',
  'in',
  'return',
  'var',
  'val',
  'const',
  'class',
  'record',
  'interface',
  'enum',
  'try',
  'catch',
  'finally',
  'throw',
  'spawn',
  'import',
  'package',
  'new',
  'this',
  'super',
  'is',
  'as',
  'break',
  'continue',
  'match',
  'when',
  'public',
  'private',
  'protected',
  'static',
  'override',
  'async',
  'await',
  'transaction',
]);

const ATOMS = new Set(['true', 'false', 'null']);

const BUILTIN_TYPES = new Set([
  'Int',
  'Long',
  'Float',
  'Double',
  'Bool',
  'String',
  'Char',
  'Void',
  'List',
  'Map',
  'Set',
  'Any',
  'Result',
  'Option',
  'Error',
]);

const BUILTINS = new Set([
  'main',
  'println',
  'print',
  'listOf',
  'mapOf',
  'setOf',
  'json',
  'web',
  'db',
  'kof',
]);

interface KofParserState {
  inBlockComment: boolean;
}

export const kofLanguage = StreamLanguage.define<KofParserState>({
  name: 'kof',
  startState: () => ({ inBlockComment: false }),
  token(stream: StringStream, state: KofParserState): string | null {
    if (state.inBlockComment) {
      if (stream.match('*/')) {
        state.inBlockComment = false;
      } else {
        stream.next();
      }
      return 'comment';
    }

    if (stream.eatSpace()) return null;

    if (stream.match('//')) {
      stream.skipToEnd();
      return 'comment';
    }

    if (stream.match('/*')) {
      state.inBlockComment = true;
      return 'comment';
    }

    if (stream.peek() === '"') {
      stream.next();
      let escaped = false;
      while (!stream.eol()) {
        const ch = stream.next();
        if (escaped) {
          escaped = false;
        } else if (ch === '\\') {
          escaped = true;
        } else if (ch === '"') {
          break;
        }
      }
      return 'string';
    }

    if (stream.peek() === "'") {
      stream.next();
      let escaped = false;
      while (!stream.eol()) {
        const ch = stream.next();
        if (escaped) escaped = false;
        else if (ch === '\\') escaped = true;
        else if (ch === "'") break;
      }
      return 'string';
    }

    if (stream.match(/^0x[0-9a-fA-F]+/) || stream.match(/^\d+(\.\d+)?/)) {
      return 'number';
    }

    if (stream.match(/^[A-Za-z_]\w*/)) {
      const word = stream.current();
      if (KEYWORDS.has(word)) return 'keyword';
      if (ATOMS.has(word)) return 'atom';
      if (BUILTIN_TYPES.has(word) || /^[A-Z][A-Za-z0-9_]*$/.test(word)) return 'typeName';
      if (BUILTINS.has(word)) return 'variableName.special';
      if (stream.peek() === '(') return 'function';
      return 'variableName';
    }

    if (stream.match(/^(==|!=|<=|>=|&&|\|\||->|=>|\+=|-=|\*=|\/=|[+\-*/%=<>!&|^~?])/)) {
      return 'operator';
    }

    if (stream.match(/^[{}()[\].,:;]/)) {
      return 'punctuation';
    }

    stream.next();
    return null;
  },
});

export const kofHighlightStyle = HighlightStyle.define([
  { tag: tags.keyword, color: '#93c5fd', fontWeight: '600' },
  { tag: tags.typeName, color: '#86efac' },
  { tag: tags.special(tags.variableName), color: '#fcd34d' },
  { tag: tags.function(tags.variableName), color: '#7dd3fc' },
  { tag: tags.string, color: '#fdba74' },
  { tag: tags.number, color: '#f9a8d4' },
  { tag: tags.atom, color: '#c4b5fd', fontWeight: '600' },
  { tag: tags.comment, color: '#7c90a0', fontStyle: 'italic' },
  { tag: tags.operator, color: '#cbd5e1' },
  { tag: tags.punctuation, color: '#94a3b8' },
]);
