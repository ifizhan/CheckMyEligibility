const fields = [
  ['dateOfBirth', 10], ['gender', 30], ['mobile', 16], ['preferredLanguage', 2],
  ['occupationStatus', 60], ['occupationTypes', 600], ['occupationOther', 100],
  ['country', 80], ['domicileState', 80], ['taluk', 80], ['locality', 120],
  ['locationStatus', 20], ['pinCode', 6], ['residenceType', 20],
  ['educationLevel', 80], ['highestQualification', 100], ['degree', 100],
  ['educationReview', 5],
  ['specialization', 120], ['institution', 160], ['institutionStatus', 20],
  ['institutionState', 80], ['institutionDistrict', 80], ['institutionType', 80], ['domicileSameAsCurrent', 5],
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

export function normalizeIndianMobile(value) {
  if (typeof value !== 'string') return null;
  const compact = value.trim().replace(/[\s()-]/g, '');
  const digits = compact.startsWith('+91') ? compact.slice(3) : compact.startsWith('91') && compact.length === 12 ? compact.slice(2) : compact;
  return /^[6-9]\d{9}$/.test(digits) ? digits : null;
}

function validField(key, value) {
  const field = allowed.get(key);
  if (!field || typeof value !== 'string' || value.length > field.max) return false;
  if (!value) return true;
  if (key === 'dateOfBirth') return validDateOfBirth(value);
  if (key === 'mobile') return normalizeIndianMobile(value) !== null;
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
  if (key === 'educationReview') return ['yes', 'no'].includes(value);
  if (key === 'preferredTheme') return ['light', 'dark', 'system'].includes(value);
  if (key === 'incomeCertificate') return ['yes', 'no', 'expired', 'applied', 'not-sure'].includes(value);
  if (['domicileCertificate', 'domicileSameAsCurrent', 'farmerRegistration', 'fruitsRegistration',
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
const adultOccupationKeys = new Set(['farmer', 'agricultural-worker', 'daily-wage-worker', 'construction-worker', 'factory-worker', 'domestic-worker', 'driver', 'street-vendor', 'fisherperson', 'artisan', 'government-employee', 'private-employee', 'self-employed', 'small-business', 'entrepreneur', 'homemaker', 'job-seeker', 'retired']);
const studentKeys = new Set(['preschool-child', 'anganwadi-child', 'school-student', 'college-student', 'university-student', 'research-student']);
const studyStatusKeys = new Set([...studentKeys, 'not-yet-school', 'school-not-attending']);
const knownOccupationKeys = new Set(['preschool-child', 'not-yet-school', 'anganwadi-child', 'school-student', 'school-not-attending', 'college-student', 'university-student', 'research-student', 'farmer', 'agricultural-worker', 'farming-family', 'labourer-family', 'daily-wage-worker', 'construction-worker', 'factory-worker', 'domestic-worker', 'driver', 'street-vendor', 'fisherperson', 'artisan', 'government-employee', 'private-employee', 'self-employed', 'small-business', 'entrepreneur', 'homemaker', 'job-seeker', 'not-working', 'retired', 'other']);

export function validateProfilePayload(profile, today = localCalendarDate()) {
  const details = profile?.details ?? {};
  const categories = Array.isArray(profile?.categories) ? profile.categories : [];
  const errors = [];
  if (typeof profile?.name !== 'string' || !profile.name.trim()) errors.push({ field: 'name', code: 'missing_required' });
  if (!validDateOfBirth(details.dateOfBirth, today)) errors.push({ field: 'dateOfBirth', code: 'invalid_date_of_birth' });
  if (!['Female', 'Male', 'Non-binary', 'Prefer not to disclose', 'Other'].includes(details.gender)) errors.push({ field: 'gender', code: 'missing_required' });
  if (!normalizeIndianMobile(details.mobile)) errors.push({ field: 'mobile', code: 'invalid_indian_mobile' });
  if (!['en', 'kn'].includes(details.preferredLanguage)) errors.push({ field: 'preferredLanguage', code: 'missing_required' });
  if (details.country !== 'India') errors.push({ field: 'country', code: 'missing_required' });
  if (typeof profile?.state !== 'string' || !profile.state.trim()) errors.push({ field: 'state', code: 'missing_required' });
  if (typeof profile?.district !== 'string' || !profile.district.trim()) errors.push({ field: 'district', code: 'missing_required' });
  if (details.pinCode && !validField('pinCode', details.pinCode)) errors.push({ field: 'pinCode', code: 'invalid_pin_code' });
  const occupationTypes = String(details.occupationTypes ?? '').split('|').filter(Boolean);
  if (!occupationTypes.length && !details.occupationStatus) errors.push({ field: 'occupationTypes', code: 'missing_required' });
  if (occupationTypes.some(type => !knownOccupationKeys.has(type))) errors.push({ field: 'occupationTypes', code: 'invalid_occupation' });
  const age = ageFromDateOfBirth(details.dateOfBirth, today);
  if (occupationTypes.filter(type => studyStatusKeys.has(type)).length > 1 || occupationTypes.includes('not-working') && occupationTypes.some(type => adultOccupationKeys.has(type))) {
    errors.push({ field: 'occupationTypes', code: 'contradictory_occupation' });
  }
  if (age !== null && age < 14 && occupationTypes.some(type => adultOccupationKeys.has(type))) errors.push({ field: 'occupationTypes', code: 'age_occupation_mismatch' });
  if (age !== null && age < 14 && occupationTypes.some(type => ['college-student', 'university-student', 'research-student'].includes(type)) || age !== null && age >= 14 && occupationTypes.some(type => ['preschool-child', 'not-yet-school', 'anganwadi-child'].includes(type))) errors.push({ field: 'occupationTypes', code: 'age_occupation_mismatch' });
  if (age !== null && age < 18 && occupationTypes.includes('construction-worker')) errors.push({ field: 'occupationTypes', code: 'age_occupation_mismatch' });
  if (age !== null && details.educationLevel && details.educationReview !== 'yes') {
    const tertiary = /undergraduate|postgraduate|doctoral|phd|postdoctoral|integrated degree|professional education/i.test(details.educationLevel);
    const schoolAgeMismatch = age < 6 && /primary|secondary|higher secondary|puc|iti|diploma|polytechnic/i.test(details.educationLevel);
    if (age < 14 && tertiary || schoolAgeMismatch) errors.push({ field: 'educationLevel', code: 'age_education_mismatch' });
  }
  if (!categories.length) errors.push({ field: 'occupationTypes', code: 'missing_required' });
  if (categories.some(category => studentCategories.has(category)) && !details.educationLevel) errors.push({ field: 'educationLevel', code: 'missing_required' });
  if (categories.some(category => farmingCategories.has(category)) && !details.farmerType) errors.push({ field: 'farmerType', code: 'missing_required' });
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
    if (value) result[key] = key === 'mobile' ? normalizeIndianMobile(value) : value;
  }
  if (Array.isArray(selected) && validateProfilePayload({ name: 'valid', state: 'valid', district: 'valid', categories: selected, details: result }).length) return null;
  return result;
}

export function profileCompletion(account) {
  const details = account.details ?? {};
  const values = [Boolean(account.name?.trim()), validDateOfBirth(details.dateOfBirth), Boolean(details.gender),
    Boolean(normalizeIndianMobile(details.mobile)), Boolean(['en', 'kn'].includes(details.preferredLanguage)),
    details.country === 'India', Boolean(account.state), Boolean(account.district), Boolean(account.categories?.length),
    Boolean(details.occupationTypes || details.occupationStatus)];
  if (account.categories?.includes('student')) values.push(Boolean(details.educationLevel || details.education));
  if (account.categories?.some(category => ['farmer', 'agricultural-worker'].includes(category))) values.push(Boolean(details.farmerType));
  const completion = Math.round(values.filter(Boolean).length * 100 / values.length);
  return validateProfilePayload(account).length ? Math.min(completion, 99) : completion;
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
