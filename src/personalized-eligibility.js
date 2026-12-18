import { ageFromDateOfBirth } from './profile-fields.js';

const questions = {
  boardTop80: ['Were you above your Class XII board’s 80th percentile for your stream?', 'ನಿಮ್ಮ 12ನೇ ತರಗತಿ ವಿಭಾಗದಲ್ಲಿ ಮಂಡಳಿಯ 80ನೇ ಪರ್ಸೆಂಟೈಲ್‌ಗಿಂತ ಮೇಲಿದ್ದೀರಾ?', 'PM-USP uses the board percentile as an official requirement.'],
  recognizedInstitution: ['Is your institution recognised by the relevant regulator?', 'ನಿಮ್ಮ ಶಿಕ್ಷಣ ಸಂಸ್ಥೆಗೆ ಸಂಬಂಧಿತ ನಿಯಂತ್ರಕರ ಮಾನ್ಯತೆ ಇದೆಯೇ?', 'Some scholarships require study at a recognised institution.'],
  pragatiEntry: ['Are you in the first year, or did you enter the second year directly through lateral entry?', 'ನೀವು ಮೊದಲ ವರ್ಷದಲ್ಲಿದ್ದೀರಾ ಅಥವಾ ಲ್ಯಾಟರಲ್ ಎಂಟ್ರಿ ಮೂಲಕ ನೇರವಾಗಿ ಎರಡನೇ ವರ್ಷಕ್ಕೆ ಸೇರಿದ್ದೀರಾ?', 'Pragati accepts these admission routes for fresh applications.'],
  pragatiApprovedCourse: ['Is your technical course at an AICTE-approved institution for your admission year?', 'ನಿಮ್ಮ ಪ್ರವೇಶ ವರ್ಷದ ತಾಂತ್ರಿಕ ಕೋರ್ಸ್ AICTE ಮಾನ್ಯತೆ ಪಡೆದ ಸಂಸ್ಥೆಯಲ್ಲಿದೆಯೇ?', 'Check your admission letter or ask your institution.'],
  pragatiFamilyLimit: ['Are you one of at most two girls in your family applying for or receiving Pragati?', 'ನಿಮ್ಮ ಕುಟುಂಬದಲ್ಲಿ ಪ್ರಗತಿ ವಿದ್ಯಾರ್ಥಿವೇತನಕ್ಕೆ ಅರ್ಜಿ ಸಲ್ಲಿಸುವ ಅಥವಾ ಪಡೆಯುವ ಗರಿಷ್ಠ ಇಬ್ಬರು ಹೆಣ್ಣುಮಕ್ಕಳಲ್ಲಿ ನೀವು ಒಬ್ಬರೇ?', 'AICTE limits the scholarship to two girls per family.'],
  pragatiIncome: ['Is your annual family income ₹8 lakh or less, and do you have a valid government income certificate?', 'ನಿಮ್ಮ ವಾರ್ಷಿಕ ಕುಟುಂಬದ ಆದಾಯ ₹8 ಲಕ್ಷ ಅಥವಾ ಕಡಿಮೆಯೇ ಮತ್ತು ಮಾನ್ಯ ಸರ್ಕಾರಿ ಆದಾಯ ಪ್ರಮಾಣಪತ್ರ ಇದೆಯೇ?', 'Pragati requires income from all sources to be within this limit.'],
  pragatiGap: ['Was the gap between passing your qualifying exam and joining your course two years or less?', 'ಅರ್ಹತಾ ಪರೀಕ್ಷೆಯಲ್ಲಿ ಉತ್ತೀರ್ಣರಾದ ಮತ್ತು ಕೋರ್ಸ್ ಸೇರಿದ ನಡುವಿನ ಅಂತರ ಎರಡು ವರ್ಷ ಅಥವಾ ಕಡಿಮೆಯೇ?', 'The guidelines limit the gap before admission to two years.'],
  pragatiOtherAid: ['Do you receive any other scholarship, stipend, salary or financial assistance while studying?', 'ಓದುತ್ತಿರುವಾಗ ನೀವು ಬೇರೆ ವಿದ್ಯಾರ್ಥಿವೇತನ, ಸ್ಟೈಪೆಂಡ್, ಸಂಬಳ ಅಥವಾ ಹಣಕಾಸು ನೆರವು ಪಡೆಯುತ್ತೀರಾ?', 'AICTE restricts overlapping financial support.'],
  receivesOtherScholarship: ['Are you receiving another scholarship or fee reimbursement?', 'ನೀವು ಇನ್ನೊಂದು ವಿದ್ಯಾರ್ಥಿವೇತನ ಅಥವಾ ಶುಲ್ಕ ಮರುಪಾವತಿ ಪಡೆಯುತ್ತಿದ್ದೀರಾ?', 'PM-USP does not permit certain overlapping benefits.'],
  pmKisanExcluded: ['Does a PM-KISAN exclusion apply to your farmer family?', 'ನಿಮ್ಮ ರೈತ ಕುಟುಂಬಕ್ಕೆ PM-KISAN ಹೊರತಾಗಿಸುವ ಷರತ್ತು ಅನ್ವಯಿಸುತ್ತದೆಯೇ?', 'The official scheme excludes specified higher-income and institutional categories.'],
  udidAvailable: ['Do you have a UDID card or enrolment number?', 'ನಿಮ್ಮ ಬಳಿ UDID ಕಾರ್ಡ್ ಅಥವಾ ನೋಂದಣಿ ಸಂಖ್ಯೆ ಇದೆಯೇ?', 'Niramaya requires UDID identification or enrolment.'],
  unemployed180: ['Have you remained unemployed for at least 180 days after qualifying?', 'ಅರ್ಹತೆ ಪಡೆದ ನಂತರ ಕನಿಷ್ಠ 180 ದಿನ ನಿರುದ್ಯೋಗಿಯಾಗಿದ್ದೀರಾ?', 'Yuva Nidhi uses an unemployment waiting period.'],
  pursuingFurther: ['Are you currently pursuing further education?', 'ನೀವು ಪ್ರಸ್ತುತ ಮುಂದಿನ ಶಿಕ್ಷಣ ಪಡೆಯುತ್ತಿದ್ದೀರಾ?', 'Current study can affect Yuva Nidhi eligibility.'],
  eligibleCountry: ['Is your country included in the programme’s eligible-country list?', 'ನಿಮ್ಮ ದೇಶ ಕಾರ್ಯಕ್ರಮದ ಅರ್ಹ ದೇಶಗಳ ಪಟ್ಟಿಯಲ್ಲಿದೆಯೇ?', 'DAAD publishes a country eligibility list.'],
  relatedExperience: ['Do you have at least two years of related work experience after your first degree?', 'ಮೊದಲ ಪದವಿಯ ನಂತರ ಕನಿಷ್ಠ ಎರಡು ವರ್ಷ ಸಂಬಂಧಿತ ಕೆಲಸದ ಅನುಭವ ಇದೆಯೇ?', 'DAAD EPOS requires relevant post-degree experience.'],
  topThird: ['Were your first-degree results in the top third?', 'ನಿಮ್ಮ ಮೊದಲ ಪದವಿಯ ಫಲಿತಾಂಶ ಉನ್ನತ ಮೂರನೇ ಭಾಗದಲ್ಲಿತ್ತೇ?', 'DAAD EPOS publishes an academic-performance requirement.'],
  bachelorReady: ['Do you have a bachelor’s degree, recognised equivalent, or are you in the final year?', 'ನಿಮ್ಮ ಬಳಿ ಸ್ನಾತಕ ಪದವಿ, ಮಾನ್ಯ ಸಮಾನ ಅರ್ಹತೆ ಇದೆಯೇ ಅಥವಾ ಅಂತಿಮ ವರ್ಷದಲ್ಲಿದ್ದೀರಾ?', 'Erasmus Mundus requires a qualifying degree before the programme begins.']
};

const yes = value => String(value ?? '').toLowerCase() === 'yes';
const no = value => String(value ?? '').toLowerCase() === 'no';
const contains = (value, pattern) => pattern.test(String(value ?? ''));
const answered = value => yes(value) ? true : no(value) ? false : null;
const studyYear = value => ({
  first: 1, second: 2, third: 3, fourth: 4, fifth: 5
})[String(value ?? '').trim().toLowerCase().split(/\s+/)[0]] ??
  Number(String(value ?? '').trim().match(/^(?:year\s*)?(\d+)(?:st|nd|rd|th)?(?:\s+year)?$/i)?.[1] || 0);

function condition(key, label, value) {
  return { key, label, value };
}

function explicitConditions(record, account, answers) {
  const d = account.details ?? {};
  switch (record.slug) {
    case 'aicte-pragati-technical-degree':
    case 'aicte-pragati-technical-diploma': {
      const year = studyYear(d.yearOfStudy);
      const incomeKnown = d.annualIncome !== undefined && d.annualIncome !== '';
      const income = incomeKnown ? Number(d.annualIncome) : null;
      return [
        condition('pragatiEntry', 'First year or second-year lateral entry.', year === 1 ? true : year > 2 ? false : answered(answers.pragatiEntry)),
        condition('pragatiApprovedCourse', 'Technical course at an AICTE-approved institution.', answered(answers.pragatiApprovedCourse)),
        condition('pragatiFamilyLimit', 'Within the two-girls-per-family limit.', answered(answers.pragatiFamilyLimit)),
        condition('pragatiIncome', 'Annual family income is ₹8 lakh or less and supported by a valid government certificate.',
          income > 800000 ? false : income !== null && yes(d.incomeCertificate) ? true : answered(answers.pragatiIncome)),
        condition('pragatiGap', 'The gap between the qualifying exam and admission is at most two years.', answered(answers.pragatiGap)),
        condition('pragatiOtherAid', 'You receive no conflicting financial assistance.', yes(answers.pragatiOtherAid) ? false : no(answers.pragatiOtherAid) ? true : null)
      ];
    }
    case 'pm-usp-csss':
      return [
        condition(null, 'You are a student.', account.categories.includes('student')),
        condition(null, 'Your family income is ₹4,50,000 or less.', d.annualIncome ? Number(d.annualIncome) <= 450000 : null),
        condition(null, 'You are in the first year of an undergraduate course.', studyYear(d.yearOfStudy) ? studyYear(d.yearOfStudy) === 1 && contains(d.educationLevel, /undergraduate|bachelor|degree/i) : null),
        condition('boardTop80', questions.boardTop80[0], yes(answers.boardTop80) ? true : no(answers.boardTop80) ? false : null),
        condition('recognizedInstitution', questions.recognizedInstitution[0], yes(answers.recognizedInstitution) ? true : no(answers.recognizedInstitution) ? false : null),
        condition('receivesOtherScholarship', 'You are not receiving a conflicting scholarship benefit.', yes(answers.receivesOtherScholarship) ? false : no(answers.receivesOtherScholarship) ? true : null)
      ];
    case 'pm-kisan':
      return [
        condition(null, 'Your profile identifies you as a farmer.', account.categories.includes('farmer')),
        condition(null, 'Your profile records agricultural land ownership.', d.landOwnership ? contains(d.landOwnership, /own|owner|yes/i) : null),
        condition('pmKisanExcluded', 'No stated PM-KISAN exclusion applies.', yes(answers.pmKisanExcluded) ? false : no(answers.pmKisanExcluded) ? true : null)
      ];
    case 'niramaya-health-insurance':
      return [
        condition(null, 'Your profile includes disability support.', account.categories.includes('disability')),
        condition(null, 'You have a disability certificate.', d.disabilityCertificate ? yes(d.disabilityCertificate) : null),
        condition('udidAvailable', 'You have a UDID card or enrolment number.', yes(answers.udidAvailable) ? true : no(answers.udidAvailable) ? false : null)
      ];
    case 'yuva-nidhi':
      return [
        condition(null, 'You are a Karnataka resident.', /karnataka/i.test(account.state) || /karnataka/i.test(d.domicileState)),
        condition(null, 'Your profile identifies you as unemployed.', account.categories.includes('unemployed') || contains(d.occupationStatus, /unemployed/i)),
        condition(null, 'You hold a degree or diploma.', completedQualification(d, true)),
        condition('unemployed180', questions.unemployed180[0], yes(answers.unemployed180) ? true : no(answers.unemployed180) ? false : null),
        condition('pursuingFurther', 'You are not currently pursuing further education.', d.studyStatus === 'current' || yes(answers.pursuingFurther) ? false : no(answers.pursuingFurther) ? true : null)
      ];
    case 'daad-epos':
      return [
        condition(null, 'You hold a bachelor’s degree.', completedQualification(d)),
        condition('eligibleCountry', questions.eligibleCountry[0], yes(answers.eligibleCountry) ? true : no(answers.eligibleCountry) ? false : null),
        condition('relatedExperience', questions.relatedExperience[0], yes(answers.relatedExperience) ? true : no(answers.relatedExperience) ? false : null),
        condition('topThird', questions.topThird[0], yes(answers.topThird) ? true : no(answers.topThird) ? false : null)
      ];
    case 'erasmus-mundus':
      return [condition('bachelorReady', questions.bachelorReady[0], yes(answers.bachelorReady) ? true : no(answers.bachelorReady) ? false : null)];
    default:
      return null;
  }
}

function completedQualification(details, acceptDiploma = false) {
  if (details.studyStatus === 'never') return false;
  const completed = ['undergraduate', 'postgraduate', 'doctorate', ...(acceptDiploma ? ['diploma'] : [])];
  if (details.qualificationCode && details.qualificationCode !== 'other') return completed.includes(details.qualificationCode);
  const legacy = String(details.highestQualification ?? '').trim();
  return legacy && /\b(bachelor|undergraduate|postgraduate|master|doctorate|phd|degree)\b/i.test(legacy) ? true
    : legacy && acceptDiploma && /\bdiploma\b/i.test(legacy) ? true : null;
}

function relevant(record, account) {
  const tags = new Set(record.category_tags ?? []);
  const categories = new Set(account.categories ?? []);
  if (record.kind === 'scholarship' && (!categories.has('student') || ageFromDateOfBirth(account.details?.dateOfBirth) === 0 || account.details?.studyStatus === 'never')) return false;
  if (record.kind === 'scholarship' && !educationMatches(record.slug, account.details ?? {})) return false;
  if (tags.has('women')) {
    const gender = String(account.details?.gender ?? '').toLowerCase();
    if (gender === 'male' || !['female', 'woman'].some(value => gender.includes(value))) return false;
  }
  if (tags.has('disability') && !categories.has('disability')) return false;
  return [...categories].some(category => tags.has(category) || tagAliases[category]?.some(tag => tags.has(tag))) ||
    (record.kind === 'scholarship' && categories.has('student'));
}

function educationMatches(slug, details) {
  const level = String(details.educationLevel ?? details.education ?? '').toLowerCase();
  if (!level) return true;
  if (level === 'pre-primary education' || level === 'not currently enrolled' && details.studyStatus === 'never') return false;
  if (slug === 'aicte-pragati-technical-degree') return /undergraduate|bachelor|integrated degree|professional education/.test(level);
  if (slug === 'aicte-pragati-technical-diploma') return /^diploma$|polytechnic|technical diploma/.test(level);
  const postgraduate = ['chevening-india', 'national-scholarship-postgraduate-studies'].includes(slug);
  const college = ['reliance-foundation-ug', 'pm-usp-csss', 'ffe-wsp-scholarship',
    'aicte-saksham-technical-degree', 'aicte-saksham-technical-diploma',
    'aicte-swanath-technical-degree', 'aicte-swanath-technical-diploma', 'pm-yasasvi-top-class-college',
    'top-class-education-sc-students', 'top-class-education-students-with-disabilities',
    'post-matric-students-with-disabilities', 'workers-education-assistance-post-matric'].includes(slug);
  const school = ['pm-yasasvi-top-class-school', 'national-means-cum-merit-scholarship',
    'pre-matric-students-with-disabilities', 'workers-education-assistance-pre-matric'].includes(slug);
  if (postgraduate) return /postgraduate|doctoral|phd|master/i.test(level);
  if (college) return /undergraduate|puc|higher secondary|diploma|polytechnic|iti|postgraduate|doctoral|professional|integrated/i.test(level);
  if (school) return /primary|secondary|school|puc|higher secondary|class/i.test(level);
  return true;
}

const tagAliases = {
  'construction-worker': ['worker', 'labourer'], labourer: ['worker'], 'agricultural-worker': ['farmer'],
  'self-employed': ['entrepreneur'], senior: ['senior-citizen'], woman: ['women']
};

export function availability(record, today) {
  if (['closed', 'discontinued'].includes(record.application_status) || record.deadline && record.deadline < today) return 'closed';
  if (record.opens_on > today || record.application_status === 'upcoming') return 'upcoming';
  if (record.application_type === 'renewal-only' || record.application_status === 'renewal-only') return 'renewal-only';
  const daysSinceVerification = (Date.parse(today) - Date.parse(record.last_verified_on)) / 86_400_000;
  if (record.application_status === 'open' && (record.deadline || record.rolling_confirmed === 'true' || record.rolling_confirmed === true) &&
      daysSinceVerification >= 0 && daysSinceVerification <= 30 && /^https:\/\//i.test(record.source_url ?? '')) return 'open';
  return 'verify';
}

export function matchOpportunities(account, records, { mode = 'all', answers = {}, today = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Kolkata' }).format(new Date()) } = {}) {
  const filtered = records.filter(record => (mode === 'all' || record.kind === mode) && relevant(record, account) && availability(record, today) === 'open');
  const results = [];
  const needed = new Set();
  for (const record of filtered) {
    const conditions = explicitConditions(record, account, answers);
    let status = 'information-needed';
    let reasons = [];
    let missing = [];
    if (conditions) {
      reasons = conditions.filter(item => item.value === true).map(item => item.label);
      const failed = conditions.filter(item => item.value === false);
      missing = conditions.filter(item => item.value === null);
      if (!failed.length) {
        for (const item of missing) if (item.key) needed.add(item.key);
      }
      status = failed.length ? 'future' : missing.length ? 'may-qualify' : 'meets';
      if (failed.length) reasons = failed.map(item => 'Not currently met: ' + item.label);
    } else {
      reasons = ['This verified opportunity matches your profile categories, but its complete official rules are not yet encoded for an automated decision.'];
    }
    if (status === 'future') continue;
    results.push({ ...record, eligibility_status: status, availability: 'open', reasons,
      missing: missing.map(item => item.label), rule_based: Boolean(conditions) });
  }
  const order = { meets: 0, 'may-qualify': 1, 'information-needed': 2, future: 3 };
  results.sort((a, b) => order[a.eligibility_status] - order[b.eligibility_status] || a.title.localeCompare(b.title));
  return { results, questions: [...needed].map(key => ({ key, en: questions[key][0], kn: questions[key][1], reason: questions[key][2] })) };
}
