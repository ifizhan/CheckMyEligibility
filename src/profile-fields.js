const fields = [
  ['dateOfBirth', 10], ['gender', 30], ['mobile', 16], ['preferredLanguage', 2],
  ['occupationStatus', 60], ['occupationTypes', 600], ['occupationOther', 100],
  ['country', 80], ['domicileState', 80], ['taluk', 80], ['locality', 120],
  ['locationStatus', 20], ['pinCode', 6], ['residenceType', 20],
  ['educationLevel', 80], ['highestQualification', 100], ['degree', 100],
  ['specialization', 120], ['institution', 160], ['institutionStatus', 20],
  ['institutionState', 80], ['institutionDistrict', 80], ['institutionType', 80],
  ['affiliatingUniversity', 160], ['academicYear', 20], ['admissionYear', 4],
  ['graduationYear', 4], ['yearOfStudy', 20], ['semester', 2], ['percentage', 6],
  ['cgpa', 6], ['cgpaScale', 4], ['attendance', 6], ['studyMode', 30],
  ['studentResidence', 20], ['socialCategory', 40], ['karnatakaCategory', 20],
  ['annualIncome', 12], ['incomeCertificate', 20], ['domicileCertificate', 20],
  ['existingScholarship', 120], ['existingBenefitStatus', 20], ['existingBenefits', 1000], ['otherBenefit', 160],
  ['farmerType', 60], ['landOwnership', 30], ['landArea', 12], ['landUnit', 20],
  ['agricultureTypes', 600], ['irrigation', 20], ['irrigationSources', 400], ['cropType', 120], ['crops', 1200],
  ['farmerRegistration', 20], ['fruitsRegistration', 20], ['livestock', 120],
  ['livestockStatus', 20], ['livestockTypes', 500],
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
  if (key === 'dateOfBirth') return validDateOfBirth(value);
  if (key === 'mobile') return /^\+[1-9]\d{7,14}$/.test(value);
  if (key === 'pinCode') return /^\d{6}$/.test(value);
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
  if (['incomeCertificate', 'domicileCertificate', 'farmerRegistration', 'fruitsRegistration',
    'emailReminders', 'pushNotifications', 'localReminders', 'voiceAssistance',
    'spokenInstructions', 'reducedMotion'].includes(key)) return ['yes', 'no'].includes(value);
  if (['existingBenefitStatus', 'livestockStatus'].includes(key)) return ['yes', 'no', 'not-sure'].includes(value);
  return true;
}

export function localCalendarDate(date = new Date()) {
  return new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Kolkata' }).format(date);
}

export function validDateOfBirth(value, today = localCalendarDate()) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value) || value >= today) return false;
  const [year, month, day] = value.split('-').map(Number);
  const parsed = new Date(Date.UTC(year, month - 1, day));
  return parsed.getUTCFullYear() === year && parsed.getUTCMonth() === month - 1 && parsed.getUTCDate() === day;
}

export function ageFromDateOfBirth(value, today = localCalendarDate()) {
  if (!validDateOfBirth(value, today)) return null;
  const [year, month, day] = value.split('-').map(Number);
  const [currentYear, currentMonth, currentDay] = today.split('-').map(Number);
  return currentYear - year - (currentMonth < month || currentMonth === month && currentDay < day ? 1 : 0);
}

const studentCategories = new Set(['student']);
const farmingCategories = new Set(['farmer', 'agricultural-worker']);
const restrictedMinorCategories = new Set(['farmer', 'agricultural-worker', 'labourer', 'construction-worker', 'salaried', 'self-employed', 'entrepreneur']);

export function validateProfilePayload(profile, today = localCalendarDate()) {
  const details = profile?.details ?? {};
  const categories = Array.isArray(profile?.categories) ? profile.categories : [];
  const errors = [];
  if (typeof profile?.name !== 'string' || !profile.name.trim()) errors.push({ field: 'name', code: 'missing_required' });
  if (!validDateOfBirth(details.dateOfBirth, today)) errors.push({ field: 'dateOfBirth', code: 'invalid_date_of_birth' });
  if (!['en', 'kn'].includes(details.preferredLanguage)) errors.push({ field: 'preferredLanguage', code: 'missing_required' });
  if (details.country !== 'India') errors.push({ field: 'country', code: 'missing_required' });
  if (typeof profile?.state !== 'string' || !profile.state.trim()) errors.push({ field: 'state', code: 'missing_required' });
  if (typeof profile?.district !== 'string' || !profile.district.trim()) errors.push({ field: 'district', code: 'missing_required' });
  if (details.pinCode && !validField('pinCode', details.pinCode)) errors.push({ field: 'pinCode', code: 'invalid_pin_code' });
  if (!details.occupationTypes && !details.occupationStatus) errors.push({ field: 'occupationTypes', code: 'missing_required' });
  if (!categories.length) errors.push({ field: 'occupationTypes', code: 'missing_required' });
  if (categories.some(category => studentCategories.has(category)) && !details.educationLevel) errors.push({ field: 'educationLevel', code: 'missing_required' });
  if (categories.some(category => farmingCategories.has(category)) && !details.farmerType) errors.push({ field: 'farmerType', code: 'missing_required' });
  const age = ageFromDateOfBirth(details.dateOfBirth, today);
  if (age !== null && age < 14 && categories.some(category => restrictedMinorCategories.has(category))) {
    errors.push({ field: 'occupationTypes', code: 'age_occupation_mismatch' });
  }
  if (age !== null && age < 18 && categories.includes('construction-worker')) {
    errors.push({ field: 'occupationTypes', code: 'age_occupation_mismatch' });
  }
  return errors;
}

export function profileFields() {
  return fields;
}

export function profileDetails(input, selected) {
  if (!input || typeof input !== 'object' || Array.isArray(input) ||
      Object.keys(input).some(key => !allowed.has(key))) return null;
  const result = {};
  for (const [key, raw] of Object.entries(input)) {
    const value = typeof raw === 'string' ? raw.trim() : raw;
    if (!validField(key, value)) return null;
    if (value) result[key] = value;
  }
  if (Array.isArray(selected) && validateProfilePayload({ name: 'valid', state: 'valid', district: 'valid', categories: selected, details: result }).length) return null;
  return result;
}

export function profileCompletion(account) {
  const details = account.details ?? {};
  const groups = [
    [Boolean(account.name), Boolean(details.dateOfBirth), Boolean(details.preferredLanguage)],
    [Boolean(account.state), Boolean(account.district), Boolean(details.domicileState), Boolean(details.residenceType)],
    [Boolean(account.categories?.length), Boolean(details.occupationTypes || details.occupationStatus)]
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
