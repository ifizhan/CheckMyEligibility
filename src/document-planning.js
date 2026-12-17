import { documentLabel, academicStages } from './document-types.js';
import { ageFromDateOfBirth, localCalendarDate } from './profile-fields.js';

const aictePhotoReference = {
  source: 'https://aicte-qa.aicte-india.org/sites/default/files/prasak-1920-faq.pdf#page=2',
  referenceOnly: true,
  fresh: [{ category: 'passport-photo', mediaType: 'image/jpeg', maximumBytes: 200_000 }]
};

export const documentPlans = {
  'pm-usp-csss': {
    source: 'https://www.education.gov.in/sites/upload_files/mhrd/files/upload_document/FAQs_PM_USP_CSSS_scheme.pdf#page=7',
    fresh: [
      { category: 'marksheet', stage: 'puc2' }, { category: 'income' },
      { category: 'caste', conditional: 'caste' }, { category: 'disability', conditional: 'disability' }
    ],
    renewal: [{ category: 'marksheet', stage: 'undergraduate', previousYear: true }]
  },
  'pm-kisan': {
    source: 'https://pmkisan.gov.in/UpdationOfAddressForIneligible.aspx',
    fresh: [{ category: 'land-record' }]
  },
  'yuva-nidhi': {
    source: 'https://cdnbbsr.s3waas.gov.in/s3ec02640258597cbc50037072712f964c/uploads/2025/07/2025071013.pdf#page=125',
    fresh: [
      { category: 'domicile' }, { category: 'marksheet', stage: 'sslc' },
      { category: 'marksheet', stage: 'puc2', conditional: 'degree-track' },
      { category: 'degree', qualification: true }, { category: 'caste', conditional: 'caste' }, { category: 'income' }
    ]
  },
  'aicte-pragati-technical-degree': aictePhotoReference,
  'aicte-pragati-technical-diploma': aictePhotoReference,
  'aicte-saksham-technical-degree': aictePhotoReference,
  'aicte-saksham-technical-diploma': aictePhotoReference
};

export const documentPlanUrl = slug => '#docs/' + new URLSearchParams({ opportunity: slug });

export function documentReadiness(requirement, docs, details = {}, today = localCalendarDate()) {
  const { category, stage, previousYear, conditional, qualification, mediaType, maximumBytes } = requirement;
  const programme = [details.degree, details.highestQualification, details.educationLevel].filter(Boolean).join(' ');
  const expectedStage = qualification ? (/\bdiploma\b/i.test(programme) && !/undergraduate|bachelor/i.test(programme) ? 'diploma' : 'undergraduate') : stage;
  if (conditional === 'caste' && details.socialCategory === 'General' && !details.karnatakaCategory) return { status: 'not-applicable' };
  if (conditional === 'disability' && details.disabilityPercentage === '0') return { status: 'not-applicable' };
  const docsOfType = docs.filter(doc => doc.category === category && doc.state === 'ready');
  const completedYear = details.completedAcademicYear;
  const candidates = docsOfType.filter(doc => (!expectedStage || doc.document_meta?.stage === expectedStage)
    && (!previousYear || completedYear && doc.document_meta?.year === completedYear && doc.document_meta?.period === 'annual'));
  const current = candidates.filter(doc => !doc.expiry_date || doc.expiry_date >= today);
  const available = current.find(doc => (!mediaType || doc.media_type === mediaType) && (!maximumBytes || doc.byte_size < maximumBytes));
  if (available) return { status: 'ready', document: available };
  if (current.length) return { status: 'format', document: current[0] };
  if (candidates.length) return { status: 'expired', document: candidates[0] };
  if (conditional || previousYear || expectedStage && docsOfType.some(doc => !doc.document_meta?.stage)) return { status: 'review' };
  return { status: 'missing' };
}

export function requirementLabel(requirement, language) {
  const stage = academicStages.find(([key]) => key === requirement.stage);
  const label = documentLabel(requirement.category, language);
  return stage ? label + ' · ' + stage[language === 'kn' ? 2 : 1] : label;
}

export function academicRecord(details = {}) {
  if (details.educationHistory) return { ...details };
  const history = { current: 'current', past: 'yes', break: 'yes', never: 'no', 'not-sure': 'not-sure' }[details.studyStatus];
  const confirmedClass = /^class-(\d+)$/u.exec(details.qualificationCode ?? '')?.[1];
  const confirmedStage = { diploma: 'diploma', undergraduate: 'undergraduate', postgraduate: 'postgraduate', doctorate: 'postgraduate' }[details.qualificationCode];
  return { ...details, educationHistory: history, completedClass: details.completedClass || confirmedClass,
    completedStage: details.completedStage || confirmedStage };
}

export function academicPrompt(details, today = localCalendarDate()) {
  if (details.studyStatus === 'never' || ageFromDateOfBirth(details.dateOfBirth, today) === 0) return null;
  if (['no', 'not-sure'].includes(details.educationHistory)) return null;
  if (['past', 'break'].includes(details.studyStatus) && details.academicProgressStatus !== 'waiting') return null;
  if (!details.educationHistory) return 'history';
  if (details.academicReviewOn && details.academicReviewOn > today) return null;
  if (details.completedClass === '9') return 'sslc';
  if (details.completedStage === 'sslc' || details.completedClass === '10') return 'puc1';
  if (details.completedStage === 'puc1' || details.completedClass === '11') return 'puc2';
  return 'progress';
}
