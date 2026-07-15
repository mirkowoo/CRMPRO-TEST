/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_PRAXSUITE_WORKSPACE_ID: string;
  readonly VITE_PRAXSUITE_GATEWAY_URL: string;
  readonly VITE_PRAXSUITE_API_KEY: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
