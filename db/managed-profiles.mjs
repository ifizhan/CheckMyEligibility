export async function setupManagedProfiles(sql) {
  await sql`
    ALTER TABLE public.app_accounts
    ADD COLUMN IF NOT EXISTS profile_owner_id uuid REFERENCES public.app_accounts(id) ON DELETE CASCADE
  `;
  await sql`
    CREATE INDEX IF NOT EXISTS app_accounts_profile_owner ON public.app_accounts (profile_owner_id)
    WHERE profile_owner_id IS NOT NULL
  `;
}
