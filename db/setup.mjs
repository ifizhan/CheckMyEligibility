import { connectDatabase } from './neon.mjs';
import { districtsByState, indianStates, locationSource } from '../src/profile-master-data.js';

const locationRows = [
  ...indianStates.map(([code, name]) => ({
    id: 'state:' + code, kind: 'state', name_en: name, name_kn: null, parent_id: null,
    stable_code: code, official_code: null
  })),
  ...districtsByState.Karnataka.map(name => ({
    id: 'district:KA:' + name.toLowerCase().replaceAll(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''),
    kind: 'district', name_en: name, name_kn: null, parent_id: 'state:KA',
    stable_code: null, official_code: null
  }))
];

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
      CREATE TABLE IF NOT EXISTS public.opportunity_deadline_history (
        id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
        slug text NOT NULL REFERENCES public.opportunities(slug) ON DELETE CASCADE,
        previous_deadline date,
        current_deadline date,
        recorded_at timestamptz NOT NULL DEFAULT now(),
        CHECK (previous_deadline IS DISTINCT FROM current_deadline)
      )
    `;
    await sql`CREATE INDEX IF NOT EXISTS opportunity_deadline_history_slug_id
      ON public.opportunity_deadline_history (slug, id DESC)`;
    await sql`
      CREATE OR REPLACE FUNCTION public.record_opportunity_deadline_change() RETURNS trigger
      LANGUAGE plpgsql AS $deadline$
      BEGIN
        INSERT INTO public.opportunity_deadline_history (slug, previous_deadline, current_deadline)
        VALUES (NEW.slug, OLD.deadline, NEW.deadline);
        RETURN NEW;
      END;
      $deadline$
    `;
    await sql`
      CREATE OR REPLACE TRIGGER opportunity_deadline_changed
      AFTER UPDATE OF deadline ON public.opportunities
      FOR EACH ROW WHEN (OLD.deadline IS DISTINCT FROM NEW.deadline)
      EXECUTE FUNCTION public.record_opportunity_deadline_change()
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
    await sql`ALTER TABLE public.app_accounts ADD COLUMN IF NOT EXISTS profile_updated_at timestamptz`;
    await sql`
      CREATE TABLE IF NOT EXISTS public.profile_master_locations (
        id text PRIMARY KEY,
        kind text NOT NULL CHECK (kind IN ('state', 'district', 'subdistrict')),
        name_en text NOT NULL,
        name_kn text,
        parent_id text REFERENCES public.profile_master_locations(id) ON DELETE RESTRICT,
        stable_code text,
        official_code text,
        source_url text NOT NULL CHECK (source_url LIKE 'https://%'),
        source_version text NOT NULL,
        verified_on date NOT NULL,
        active boolean NOT NULL DEFAULT true,
        UNIQUE (kind, parent_id, name_en)
      )
    `;
    await sql`CREATE INDEX IF NOT EXISTS profile_master_locations_parent_name
      ON public.profile_master_locations (parent_id, name_en)`;
    await sql`
      INSERT INTO public.profile_master_locations
        (id, kind, name_en, name_kn, parent_id, stable_code, official_code, source_url, source_version, verified_on)
      SELECT id, kind, name_en, name_kn, parent_id, stable_code, official_code,
        ${locationSource.url}, ${locationSource.version}, ${locationSource.verifiedOn}::date
      FROM jsonb_to_recordset(${JSON.stringify(locationRows)}::jsonb) AS r(
        id text, kind text, name_en text, name_kn text, parent_id text, stable_code text, official_code text)
      ON CONFLICT (id) DO UPDATE SET name_en = EXCLUDED.name_en, name_kn = EXCLUDED.name_kn,
        parent_id = EXCLUDED.parent_id, source_url = EXCLUDED.source_url,
        source_version = EXCLUDED.source_version, verified_on = EXCLUDED.verified_on, active = true
    `;
    await sql`
      CREATE TABLE IF NOT EXISTS public.profile_photos (
        account_id uuid PRIMARY KEY REFERENCES public.app_accounts(id) ON DELETE CASCADE,
        object_key text UNIQUE NOT NULL,
        media_type text NOT NULL CHECK (media_type IN ('image/jpeg', 'image/png')),
        byte_size integer NOT NULL CHECK (byte_size BETWEEN 1 AND 1048576),
        updated_at timestamptz NOT NULL DEFAULT now()
      )
    `;
    await sql`
      ALTER TABLE public.opportunities
      ADD COLUMN IF NOT EXISTS international boolean NOT NULL DEFAULT false,
      ADD COLUMN IF NOT EXISTS summary_kn text,
      ADD COLUMN IF NOT EXISTS category_tags text[] NOT NULL DEFAULT '{}',
      ADD COLUMN IF NOT EXISTS source_metadata jsonb NOT NULL DEFAULT '{}'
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
        '2026-11-28', true, true),
        ('erasmus-mundus', 'scholarship', 'Erasmus Mundus Joint Masters', 'European Commission',
          'International joint master’s programmes. Participating programmes may offer full scholarships covering participation costs and contributing to travel, visas, and living costs.',
          'https://erasmus-plus.ec.europa.eu/opportunities/individuals/students/erasmus-mundus-joint-masters',
          '2026-11-29', true, true)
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
    await sql`
      CREATE OR REPLACE VIEW public.upcoming_application_reminders AS
      SELECT s.account_id, s.slug, o.title, event.kind, event.reminder_on
      FROM public.saved_opportunities s
      JOIN public.opportunities o ON o.slug = s.slug
      CROSS JOIN LATERAL (VALUES
        ('deadline-five', o.deadline - 5),
        ('deadline-two', o.deadline - 2),
        ('personal', s.reminder_on)
      ) event(kind, reminder_on)
      WHERE o.published AND o.last_verified_on <= CURRENT_DATE
        AND event.reminder_on >= (now() AT TIME ZONE 'Asia/Kolkata')::date
        AND (event.kind = 'personal' OR s.status IN ('saved', 'preparing', 'documents-pending', 'ready'))
        AND (event.kind = 'personal' OR o.source_metadata->>'application_status' IS DISTINCT FROM 'closed')
    `;
    await sql`
      CREATE TABLE IF NOT EXISTS public.opportunity_source_checks (
        id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
        source_url text NOT NULL,
        status text NOT NULL CHECK (status IN ('baseline','unchanged','review','failed','unsupported')),
        http_status integer,
        etag text,
        last_modified text,
        checked_at timestamptz NOT NULL DEFAULT now()
      )
    `;
    await sql`CREATE INDEX IF NOT EXISTS opportunity_source_checks_lookup
      ON public.opportunity_source_checks (source_url, id DESC)`;
    await sql`
      CREATE TABLE IF NOT EXISTS public.reminder_delivery_attempts (
        account_id uuid NOT NULL REFERENCES public.app_accounts(id) ON DELETE CASCADE,
        slug text NOT NULL,
        kind text NOT NULL,
        reminder_on date NOT NULL,
        channel text NOT NULL CHECK (channel IN ('sms', 'push', 'email')),
        state text NOT NULL CHECK (state IN ('claimed', 'accepted', 'uncertain')),
        attempted_at timestamptz NOT NULL DEFAULT now(),
        PRIMARY KEY (account_id, slug, kind, reminder_on, channel)
      )
    `;
    await sql`
      ALTER TABLE public.reminder_delivery_attempts
      DROP CONSTRAINT IF EXISTS reminder_delivery_attempts_channel_check,
      ADD CONSTRAINT reminder_delivery_attempts_channel_check CHECK (channel IN ('sms', 'push', 'email'))
    `;
    await sql`
      CREATE TABLE IF NOT EXISTS public.push_devices (
        account_id uuid NOT NULL REFERENCES public.app_accounts(id) ON DELETE CASCADE,
        token_hash text NOT NULL,
        token text NOT NULL CHECK (char_length(token) BETWEEN 20 AND 4096),
        consented_at timestamptz NOT NULL,
        last_seen_at timestamptz NOT NULL DEFAULT now(),
        PRIMARY KEY (account_id, token_hash)
      )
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
