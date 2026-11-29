import { randomUUID } from 'node:crypto';
import { connectDatabase } from './neon.mjs';

export const validConversationId = value => typeof value === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value);

export async function listConversations(accountId) {
  return connectDatabase()`
    SELECT id, title FROM public.guide_conversations WHERE account_id = ${accountId}
    ORDER BY updated_at DESC, id LIMIT 50
  `;
}

export async function loadConversation(accountId, id) {
  const [conversation] = await connectDatabase()`
    SELECT c.id, c.title, COALESCE(history.turns, '[]'::jsonb) AS turns
    FROM public.guide_conversations c
    LEFT JOIN LATERAL (
      SELECT jsonb_agg(to_jsonb(t) ORDER BY t.id) AS turns
      FROM (
        SELECT id, question, answer, sources FROM public.guide_turns WHERE conversation_id = c.id ORDER BY id DESC LIMIT 30
      ) t
    ) history ON true
    WHERE c.id = ${id} AND c.account_id = ${accountId}
  `;
  return conversation ?? null;
}

export async function changeConversation(accountId, action, id, title) {
  const sql = connectDatabase();
  if (action === 'guide-create') {
    const [conversation] = await sql`
      INSERT INTO public.guide_conversations (id, account_id, title)
      VALUES (${randomUUID()}, ${accountId}, ${title}) RETURNING id, title
    `;
    return conversation;
  }
  if (action === 'guide-rename') {
    const [conversation] = await sql`
      UPDATE public.guide_conversations SET title = ${title}
      WHERE id = ${id} AND account_id = ${accountId} RETURNING id, title
    `;
    return conversation;
  }
  const [removed] = await sql`
    DELETE FROM public.guide_conversations WHERE id = ${id} AND account_id = ${accountId} RETURNING id
  `;
  return removed;
}

export async function saveGuideTurn(accountId, id, question, result) {
  const [row] = await connectDatabase()`
    WITH owned AS (
      UPDATE public.guide_conversations SET updated_at = now()
      WHERE id = ${id} AND account_id = ${accountId} RETURNING id
    )
    INSERT INTO public.guide_turns (conversation_id, question, answer, sources)
    SELECT id, ${question}, ${result.answer}, ${JSON.stringify(result.sources)}::jsonb FROM owned RETURNING id
  `;
  return Boolean(row);
}
