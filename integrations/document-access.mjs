import { createHmac, timingSafeEqual } from 'node:crypto';
import { connectDatabase } from '../db/neon.mjs';

export const ticketLifetime = 90_000;

function sign(session, profile, item, view, expiration) {
  return createHmac('sha256', session).update(JSON.stringify([profile, item, view, expiration])).digest('hex');
}

export function documentTicket(session, profile, item, view, now = Date.now()) {
  const expiration = now + ticketLifetime;
  return expiration + '.' + sign(session, profile, item, view, expiration);
}

export function validDocumentTicket(ticket, session, profile, item, view, now = Date.now()) {
  if (!session || typeof ticket !== 'string' || !/^\d{13}\.[a-f0-9]{64}$/.test(ticket)) return false;
  const [time, signature] = ticket.split('.');
  const expiration = Number(time);
  if (expiration <= now || expiration > now + ticketLifetime) return false;
  return timingSafeEqual(Buffer.from(signature, 'hex'), Buffer.from(sign(session, profile, item, view, expiration), 'hex'));
}

export async function documentUnlockRemaining(session, account) {
  if (!account.shared_device) return null;
  const [row] = await connectDatabase()`
    SELECT floor(extract(epoch FROM (expires_at - now())) * 1000)::int AS remaining FROM public.vault_unlocks WHERE session_hash = ${session}
      AND profile_id = ${account.id} AND expires_at > now()
  `;
  return row?.remaining ?? 0;
}

export async function documentUnlocked(session, account) {
  return await documentUnlockRemaining(session, account) !== 0;
}

export async function auditVault(account, action) {
  await connectDatabase()`
    INSERT INTO public.vault_access_events (account_id, profile_id, action)
    VALUES (${account.profile_owner_id ?? account.id}, ${account.id}, ${action})
  `;
}
