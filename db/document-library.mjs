import { vaultCategories } from '../src/document-types.js';

export async function setupDocumentLibrary(sql) {
  // Include existing categories. Replacing the check and adding columns happens atomically.
  const categoryList = vaultCategories.map(key => "'" + key + "'").join(', ');
  await sql.transaction([
    sql`SET LOCAL lock_timeout = '5s'`,
    sql`ALTER TABLE public.vault_documents
      ADD COLUMN IF NOT EXISTS document_meta jsonb NOT NULL DEFAULT '{}'::jsonb,
      ADD COLUMN IF NOT EXISTS content_hash text,
      ADD COLUMN IF NOT EXISTS beneficiary_confirmed_at timestamptz,
      ADD COLUMN IF NOT EXISTS guardian_confirmed boolean NOT NULL DEFAULT false`,
    sql.query(`ALTER TABLE public.vault_documents DROP CONSTRAINT IF EXISTS vault_documents_category_check,
      ADD CONSTRAINT vault_documents_category_check CHECK (category IN (${categoryList}))`),
    sql`CREATE UNIQUE INDEX IF NOT EXISTS vault_owned_content
      ON public.vault_documents (account_id, content_hash) WHERE content_hash IS NOT NULL AND state <> 'deleting'`,
    sql`ALTER TABLE public.profile_photos ADD COLUMN IF NOT EXISTS validated_at timestamptz,
      ADD COLUMN IF NOT EXISTS guardian_confirmed boolean NOT NULL DEFAULT false`,
    sql`ALTER TABLE public.app_sessions ADD COLUMN IF NOT EXISTS session_id uuid NOT NULL DEFAULT gen_random_uuid(),
      ADD COLUMN IF NOT EXISTS created_at timestamptz NOT NULL DEFAULT now(),
      ADD COLUMN IF NOT EXISTS last_active_at timestamptz NOT NULL DEFAULT now(),
      ADD COLUMN IF NOT EXISTS shared_device boolean NOT NULL DEFAULT false`,
    sql`CREATE UNIQUE INDEX IF NOT EXISTS app_sessions_public_id ON public.app_sessions (session_id)`,
    sql`CREATE TABLE IF NOT EXISTS public.vault_unlocks (
      session_hash text NOT NULL REFERENCES public.app_sessions(token_hash) ON DELETE CASCADE,
      profile_id uuid NOT NULL REFERENCES public.app_accounts(id) ON DELETE CASCADE,
      expires_at timestamptz NOT NULL, PRIMARY KEY(session_hash, profile_id)
    )`,
    sql`CREATE TABLE IF NOT EXISTS public.vault_document_shares (
      document_id uuid NOT NULL REFERENCES public.vault_documents(id) ON DELETE CASCADE,
      profile_id uuid NOT NULL REFERENCES public.app_accounts(id) ON DELETE CASCADE,
      granted_at timestamptz NOT NULL DEFAULT now(), PRIMARY KEY(document_id, profile_id)
    )`,
    sql`CREATE TABLE IF NOT EXISTS public.vault_access_events (
      id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
      account_id uuid NOT NULL REFERENCES public.app_accounts(id) ON DELETE CASCADE,
      profile_id uuid NOT NULL REFERENCES public.app_accounts(id) ON DELETE CASCADE,
      action text NOT NULL, happened_at timestamptz NOT NULL DEFAULT now()
    )`,
    sql`CREATE INDEX IF NOT EXISTS vault_access_events_when ON public.vault_access_events(happened_at)`,
    sql`CREATE INDEX IF NOT EXISTS vault_access_events_account ON public.vault_access_events(account_id, happened_at DESC)`
  ]);
}
