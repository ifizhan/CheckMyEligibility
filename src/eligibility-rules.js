export function evaluateRules(rules, answers) {
  const outcomes = rules.map(([key, expected]) => {
    const answer = answers[key];
    return answer !== 'yes' && answer !== 'no' ? 'missing' : answer === expected ? 'met' : 'unmet';
  });
  return { outcomes, status: outcomes.includes('unmet') ? 'unmet' : outcomes.includes('missing') ? 'missing' : 'met' };
}
