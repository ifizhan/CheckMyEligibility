export async function deliverDueReminders(sql, accountId, channel, send) {
  const due = await sql`
    SELECT slug, title, kind, reminder_on::text
    FROM public.upcoming_application_reminders
    WHERE account_id = ${accountId}
      AND reminder_on = (now() AT TIME ZONE 'Asia/Kolkata')::date
    ORDER BY slug, kind
  `;
  const counts = { due: due.length, accepted: 0, uncertain: 0, skipped: 0 };
  for (const reminder of due) {
    const { slug, kind, reminder_on: date } = reminder;
    const [claimed] = await sql`
      INSERT INTO public.reminder_delivery_attempts (account_id, slug, kind, reminder_on, channel, state)
      SELECT account_id, slug, kind, reminder_on, ${channel}, 'claimed'
      FROM public.upcoming_application_reminders
      WHERE account_id = ${accountId} AND slug = ${slug} AND kind = ${kind} AND reminder_on = ${date}::date
      ON CONFLICT DO NOTHING
      RETURNING slug
    `;
    if (!claimed) {
      counts.skipped++;
      continue;
    }
    let state = 'accepted';
    try {
      await send(reminder);
    } catch {
      state = 'uncertain';
    }
    await sql`
      UPDATE public.reminder_delivery_attempts SET state = ${state}
      WHERE account_id = ${accountId} AND slug = ${slug} AND kind = ${kind}
        AND reminder_on = ${date}::date AND channel = ${channel}
    `;
    counts[state]++;
  }
  return counts;
}
