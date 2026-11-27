import { findGuideTopics } from '../src/guide-data.js';

export async function guideAnswer(question, language) {
  const topics = findGuideTopics(question);
  if (!topics.length) return { answer: null };
  const model = process.env.OPENAI_MODEL;
  const key = process.env.OPENAI_API_KEY;
  if (!model || !key) return { answer: null };
  const response = await fetch('https://api.openai.com/v1/responses', {
    method: 'POST',
    redirect: 'error',
    signal: AbortSignal.timeout(15_000),
    headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + key },
    body: JSON.stringify({
      model,
      store: false,
      max_output_tokens: 400,
      instructions: 'Use only the supplied reference notes. Distinguish published rules from current application cycles. Never decide final eligibility or invent deadlines, sources, or amounts. Reply briefly in ' + (language === 'kn' ? 'Kannada' : 'English') + '.',
      input: JSON.stringify({ question, references: topics.map(topic => ({ note: topic[language], source: topic.source })) })
    })
  });
  if (!response.ok) throw new Error('Guide provider unavailable');
  const data = await response.json();
  const answer = data.output?.filter(item => item.type === 'message').flatMap(item => item.content ?? [])
    .filter(part => part.type === 'output_text').map(part => part.text).join('\n');
  return { answer: answer || null };
}
