/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_SUPABASE_URL: string;
  readonly VITE_SUPABASE_PUBLISHABLE_KEY: string;
  /** Hostinger PHP folder URL for Resend emails (custom report, meeting invites), e.g. https://example.com/php */
  readonly VITE_GROWTH_PHP_BASE_URL?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
