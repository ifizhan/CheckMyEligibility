const fields = [
  ['dateOfBirth', 10], ['gender', 30], ['mobile', 16], ['preferredLanguage', 2],
  ['occupationStatus', 60], ['country', 80], ['domicileState', 80], ['taluk', 80],
  ['locality', 120], ['pinCode', 6], ['residenceType', 20],
  ['educationLevel', 80], ['highestQualification', 100], ['degree', 100],
  ['specialization', 120], ['institution', 160], ['institutionStatus', 20],
  ['institutionState', 80], ['institutionDistrict', 80], ['institutionType', 80],
  ['affiliatingUniversity', 160], ['academicYear', 20], ['admissionYear', 4],
  ['graduationYear', 4], ['yearOfStudy', 20], ['semester', 2], ['percentage', 6],
  ['cgpa', 6], ['cgpaScale', 4], ['attendance', 6], ['studyMode', 30],
  ['studentResidence', 20], ['socialCategory', 40], ['karnatakaCategory', 20],
  ['annualIncome', 12], ['incomeCertificate', 20], ['domicileCertificate', 20],
  ['existingScholarship', 120], ['farmerType', 40], ['landOwnership', 30],
  ['landArea', 12], ['landUnit', 20], ['irrigation', 20], ['cropType', 120],
  ['farmerRegistration', 20], ['fruitsRegistration', 20], ['livestock', 120],
  ['workType', 100], ['employmentSector', 80], ['employmentOrganization', 30],
  ['labourCard', 20], ['welfareBoardRegistration', 20], ['eshramRegistration', 20],
  ['disabilityPercentage', 6], ['disabilityCertificate', 20],
  ['businessType', 100], ['businessStage', 40], ['preferredTheme', 10],
  ['emailReminders', 5], ['pushNotifications', 5], ['localReminders', 5],
  ['voiceAssistance', 5], ['spokenInstructions', 5], ['textSize', 10],
  ['speechRate', 4], ['reducedMotion', 5],
  // Legacy keys remain accepted so existing profiles are never discarded.
  ['occupation', 80], ['education', 80], ['course', 100]
].map(([key, max]) => ({ key, max }));

const allowed = new Map(fields.map(field => [field.key, field]));
const optionalSensitive = ['socialCategory', 'karnatakaCategory', 'annualIncome',
  'disabilityPercentage', 'existingScholarship'];

function validField(key, value) {
  const field = allowed.get(key);
  if (!field || typeof value !== 'string' || value.length > field.max) return false;
  if (!value) return true;
  if (key === 'dateOfBirth') return /^\d{4}-\d{2}-\d{2}$/.test(value) && Date.parse(value) <= Date.now();
  if (key === 'mobile') return /^\+[1-9]\d{7,14}$/.test(value);
  if (key === 'pinCode') return /^[1-9]\d{5}$/.test(value);
  if (['admissionYear', 'graduationYear'].includes(key)) return /^(19|20)\d{2}$/.test(value);
  if (key === 'semester') return /^([1-9]|1[0-2])$/.test(value);
  if (['percentage', 'attendance', 'disabilityPercentage'].includes(key)) {
    const number = Number(value);
    return Number.isFinite(number) && number >= 0 && number <= 100;
  }
  if (key === 'cgpa') return Number.isFinite(Number(value)) && Number(value) >= 0 && Number(value) <= 100;
  if (key === 'cgpaScale') return [4, 5, 10, 100].includes(Number(value));
  if (['annualIncome', 'landArea'].includes(key)) return Number.isFinite(Number(value)) && Number(value) >= 0;
  if (key === 'preferredLanguage') return ['en', 'kn'].includes(value);
  if (key === 'preferredTheme') return ['light', 'dark', 'system'].includes(value);
  if (['emailReminders', 'pushNotifications', 'localReminders', 'voiceAssistance',
    'spokenInstructions', 'reducedMotion'].includes(key)) return ['yes', 'no'].includes(value);
  return true;
}

export function profileFields() {
  return fields;
}

export function profileDetails(input) {
  if (!input || typeof input !== 'object' || Array.isArray(input) ||
      Object.keys(input).some(key => !allowed.has(key))) return null;
  const result = {};
  for (const [key, raw] of Object.entries(input)) {
    const value = typeof raw === 'string' ? raw.trim() : raw;
    if (!validField(key, value)) return null;
    if (value) result[key] = value;
  }
  return result;
}

export function profileCompletion(account) {
  const details = account.details ?? {};
  const groups = [
    [Boolean(account.name), Boolean(details.dateOfBirth), Boolean(details.gender), Boolean(details.preferredLanguage)],
    [Boolean(account.state), Boolean(account.district), Boolean(details.domicileState), Boolean(details.residenceType)],
    [Boolean(account.categories?.length), Boolean(details.occupationStatus)]
  ];
  if (account.categories?.includes('student')) groups.push([
    Boolean(details.educationLevel || details.education), Boolean(details.degree || details.course),
    Boolean(details.institution), Boolean(details.yearOfStudy || details.academicYear)
  ]);
  if (account.categories?.some(category => ['farmer', 'agricultural-worker'].includes(category))) {
    groups.push([Boolean(details.farmerType), Boolean(details.landOwnership)]);
  }
  if (account.categories?.some(category => ['labourer', 'construction-worker'].includes(category))) {
    groups.push([Boolean(details.workType), Boolean(details.employmentOrganization)]);
  }
  if (account.categories?.includes('disability')) groups.push([Boolean(details.disabilityCertificate)]);
  if (account.categories?.some(category => ['entrepreneur', 'self-employed'].includes(category))) {
    groups.push([Boolean(details.businessType), Boolean(details.businessStage)]);
  }
  const values = groups.flat();
  return Math.round(values.filter(Boolean).length * 100 / values.length);
}

export function profileSuggestions(account) {
  const details = account.details ?? {};
  const suggestions = [];
  if (!details.dateOfBirth) suggestions.push('Add your date of birth for age-based checks.');
  if (!account.state || !account.district) suggestions.push('Complete your current location.');
  if (account.categories?.includes('student') && !details.educationLevel) suggestions.push('Add your current education level.');
  if (account.categories?.includes('student') && !details.institution) suggestions.push('Add your institution or mark it as not listed.');
  if (!optionalSensitive.some(key => details[key])) suggestions.push('Optional eligibility details can improve matching, but are not required.');
  return suggestions.slice(0, 3);
}
