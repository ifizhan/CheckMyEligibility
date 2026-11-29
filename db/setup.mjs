import { connectDatabase } from './neon.mjs';

try {
  const sql = connectDatabase();
  if (process.argv.includes('--init')) {
    await sql`
      CREATE TABLE IF NOT EXISTS public.opportunities (
        slug text PRIMARY KEY,
        kind text NOT NULL CHECK (kind IN ('scholarship', 'scheme')),
        title text NOT NULL,
        provider text NOT NULL,
        summary text NOT NULL,
        source_url text NOT NULL CHECK (source_url LIKE 'https://%'),
        last_verified_on date,
        deadline date,
        published boolean NOT NULL DEFAULT false,
        CHECK (NOT published OR last_verified_on IS NOT NULL)
      )
    `;
    await sql`
      CREATE TABLE IF NOT EXISTS public.app_accounts (
        id uuid PRIMARY KEY,
        email text UNIQUE NOT NULL,
        name text NOT NULL,
        password_hash text NOT NULL,
        categories text[] NOT NULL DEFAULT '{}',
        state text NOT NULL DEFAULT '',
        district text NOT NULL DEFAULT ''
      )
    `;
    await sql`
      ALTER TABLE public.opportunities
      ADD COLUMN IF NOT EXISTS international boolean NOT NULL DEFAULT false
    `;
    await sql`
      CREATE TABLE IF NOT EXISTS public.app_sessions (
        token_hash text PRIMARY KEY,
        account_id uuid NOT NULL REFERENCES public.app_accounts(id) ON DELETE CASCADE,
        expires_at timestamptz NOT NULL
      )
    `;
    await sql`ALTER TABLE public.app_accounts ADD COLUMN IF NOT EXISTS email_verified_at timestamptz`;
    await sql`ALTER TABLE public.app_accounts ADD COLUMN IF NOT EXISTS consent_at timestamptz`;
    await sql`ALTER TABLE public.app_accounts ADD COLUMN IF NOT EXISTS details jsonb NOT NULL DEFAULT '{}'`;
    await sql`ALTER TABLE public.app_accounts ADD COLUMN IF NOT EXISTS google_subject text UNIQUE`;
    await sql`
      CREATE TABLE IF NOT EXISTS public.vault_documents (
        id uuid PRIMARY KEY,
        account_id uuid NOT NULL REFERENCES public.app_accounts(id) ON DELETE RESTRICT,
        name text NOT NULL CHECK (char_length(name) BETWEEN 1 AND 100),
        category text NOT NULL CHECK (category IN ('marksheet', 'income', 'bonafide', 'domicile', 'admission')),
        media_type text NOT NULL CHECK (media_type IN ('application/pdf', 'image/jpeg', 'image/png')),
        byte_size integer NOT NULL CHECK (byte_size BETWEEN 1 AND 3000000),
        issue_date date,
        expiry_date date,
        state text NOT NULL CHECK (state IN ('uploading', 'ready', 'deleting')),
        created_at timestamptz NOT NULL DEFAULT now(),
        CHECK (issue_date IS NULL OR expiry_date IS NULL OR issue_date <= expiry_date)
      )
    `;
    await sql`CREATE INDEX IF NOT EXISTS vault_account_created ON public.vault_documents(account_id, created_at DESC)`;
    await sql`
      CREATE TABLE IF NOT EXISTS public.guide_conversations (
        id uuid PRIMARY KEY,
        account_id uuid NOT NULL REFERENCES public.app_accounts(id) ON DELETE CASCADE,
        title text NOT NULL CHECK (char_length(title) BETWEEN 1 AND 80),
        updated_at timestamptz NOT NULL DEFAULT now()
      )
    `;
    await sql`
      CREATE INDEX IF NOT EXISTS guide_conversations_account ON public.guide_conversations (account_id, updated_at DESC)
    `;
    await sql`
      CREATE TABLE IF NOT EXISTS public.guide_turns (
        id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
        conversation_id uuid NOT NULL REFERENCES public.guide_conversations(id) ON DELETE CASCADE,
        question text NOT NULL,
        answer text NOT NULL,
        sources jsonb NOT NULL,
        created_at timestamptz NOT NULL DEFAULT now()
      )
    `;
    await sql`CREATE INDEX IF NOT EXISTS guide_turns_conversation ON public.guide_turns (conversation_id, id DESC)`;
    await sql`
      CREATE TABLE IF NOT EXISTS public.account_email_tokens (
        account_id uuid NOT NULL REFERENCES public.app_accounts(id) ON DELETE CASCADE,
        purpose text NOT NULL CHECK (purpose IN ('verify', 'reset')),
        token_hash text UNIQUE NOT NULL,
        expires_at timestamptz NOT NULL,
        PRIMARY KEY (account_id, purpose)
      )
    `;
    await sql`
      CREATE TABLE IF NOT EXISTS public.saved_opportunities (
        account_id uuid NOT NULL REFERENCES public.app_accounts(id) ON DELETE CASCADE,
        slug text NOT NULL REFERENCES public.opportunities(slug) ON DELETE CASCADE,
        status text NOT NULL DEFAULT 'saved' CHECK (status IN ('saved', 'preparing', 'submitted', 'closed')),
        PRIMARY KEY (account_id, slug)
      )
    `;
    await sql`
      INSERT INTO public.opportunities (slug, kind, title, provider, summary, source_url, last_verified_on, deadline, published)
      VALUES (
        'pm-usp-csss', 'scholarship', 'PM-USP Central Sector Scholarship', 'Ministry of Education',
        'Merit-cum-means support for eligible students pursuing higher education.',
        'https://www.education.gov.in/sites/upload_files/mhrd/files/upload_document/PM_USP_CSSS_guidelines_updated.pdf',
        '2026-11-27', '2026-11-30', true
      ), (
        'yuva-nidhi', 'scheme', 'Yuva Nidhi', 'Government of Karnataka',
        'Employment support for eligible unemployed graduates and diploma holders in Karnataka.',
        'https://varthe.karnataka.gov.in/newsdetails/6911cd3790ac450c69745b53',
        '2026-11-27', NULL, true
      )
      ON CONFLICT (slug) DO NOTHING
    `;
    await sql`
      INSERT INTO public.opportunities (slug, kind, title, provider, summary, source_url, last_verified_on, published, international)
      VALUES ('daad-epos', 'scholarship', 'DAAD Development-Related Postgraduate Courses (EPOS)', 'German Academic Exchange Service',
        'Scholarships for eligible graduates applying to selected development-related postgraduate programmes in Germany.',
        'https://www2.daad.de/deutschland/stipendium/datenbank/en/21148-scholarship-database/?detail=50076777',
        '2026-11-28', true, true)
      ON CONFLICT (slug) DO NOTHING
    `;
    await sql`
      ALTER TABLE public.saved_opportunities
        ADD COLUMN IF NOT EXISTS documents jsonb NOT NULL DEFAULT '{}',
        ADD COLUMN IF NOT EXISTS reminder_on date,
        ADD COLUMN IF NOT EXISTS notes text NOT NULL DEFAULT '',
        ADD COLUMN IF NOT EXISTS submitted_on date
    `;
    await sql`
      ALTER TABLE public.saved_opportunities DROP CONSTRAINT IF EXISTS saved_opportunities_status_check,
      ADD CONSTRAINT saved_opportunities_status_check CHECK (
        status IN ('saved', 'preparing', 'documents-pending', 'ready', 'submitted', 'under-review', 'selected', 'not-selected', 'closed')
      )
    `;
    await sql`
      CREATE TABLE IF NOT EXISTS public.application_status_history (
        id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
        account_id uuid NOT NULL,
        slug text NOT NULL,
        status text NOT NULL,
        changed_at timestamptz NOT NULL DEFAULT now(),
        FOREIGN KEY (account_id, slug) REFERENCES public.saved_opportunities(account_id, slug) ON DELETE CASCADE
      )
    `;
    await sql`
      CREATE INDEX IF NOT EXISTS application_history_lookup
      ON public.application_status_history (account_id, slug, id DESC)
    `;
    console.log('Neon opportunity and account tables initialized.');
  } else {
    const [result] = await sql`SELECT to_regclass('public.opportunities') IS NOT NULL AS initialized`;
    console.log(result.initialized ? 'Connected to Neon. Opportunity catalog is ready.' : 'Connected to Neon. Run npm run db:init to create the opportunity catalog.');
  }
} catch {
  console.error(process.env.DATABASE_URL
    ? 'Neon request failed. Check the project connection, database role permissions, and network access.'
    : 'Set DATABASE_URL in your environment or local .env file.');
  process.exitCode = 1;
}
