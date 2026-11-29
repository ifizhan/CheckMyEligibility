const fields = [
  { key: 'occupation', max: 80, student: false, en: 'Occupation', kn: 'ಉದ್ಯೋಗ' },
  { key: 'education', max: 80, student: true, en: 'Education level', kn: 'ಶಿಕ್ಷಣದ ಮಟ್ಟ' },
  { key: 'course', max: 100, student: true, en: 'Course or degree', kn: 'ಕೋರ್ಸ್ ಅಥವಾ ಪದವಿ' },
  { key: 'institution', max: 120, student: true, en: 'Institution', kn: 'ಶಿಕ್ಷಣ ಸಂಸ್ಥೆ' }
];

export function profileFields(categories, language) {
  const student = categories.includes('student');
  const other = categories.some(category => category !== 'student');
  return fields.filter(field => field.student ? student : other).map(field => ({ ...field, label: field[language] }));
}

export function profileDetails(input, categories) {
  if (!input || typeof input !== 'object' || Array.isArray(input) ||
      Object.keys(input).some(key => !fields.some(field => field.key === key))) return null;
  const result = {};
  for (const field of profileFields(categories, 'en')) {
    const value = input[field.key];
    if (value === undefined) continue;
    if (typeof value !== 'string' || value.length > field.max) return null;
    if (value.trim()) result[field.key] = value.trim();
  }
  return result;
}

export function profileCompletion(account) {
  const optional = profileFields(account.categories, 'en');
  const values = [account.name, account.categories.length, account.state, account.district,
    ...optional.map(field => account.details?.[field.key])];
  return Math.round(100 * values.filter(Boolean).length / values.length);
}
