/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_KOF_LOCAL_API?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
