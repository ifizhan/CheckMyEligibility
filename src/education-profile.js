import { educationLevels } from './profile-master-data.js';

const schoolLevels = new Map([
  ['Primary education', [1, 2, 3, 4, 5]],
  ['Upper primary education', [6, 7, 8]],
  ['Secondary education', [9, 10]],
  ['Higher secondary education', [11, 12]],
  ['PUC or Class 11-12', [11, 12]]
]);

const advanced = /undergraduate|postgraduate|doctoral|integrated degree|professional education|research/i;
const vocational = /iti|vocational|certificate programme|diploma|polytechnic/i;
const collegeActivities = new Set(['college-student', 'university-student', 'research-student']);
export const studyingActivities = new Set(['preschool-child', 'anganwadi-child', 'school-student', ...collegeActivities]);
export const studyStatuses = ['current', 'past', 'break', 'never', 'not-sure'];
export const schoolBoards = ['karnataka', 'other-state', 'cbse', 'cisce', 'nios', 'other', 'not-sure'];
export const gradingFormats = ['marks', 'percentage', 'letter', 'pass-fail', 'waiting', 'not-applicable', 'sgpa', 'cgpa'];
export const academicStructures = ['annual', 'semester', 'trimester', 'other', 'not-sure'];
const collegeQualifications = ['iti', 'certificate', 'diploma', 'undergraduate', 'postgraduate', 'doctorate'];
const schoolQualifications = ['none', 'preschool', ...Array.from({ length: 12 }, (_, i) => 'class-' + (i + 1))];
export const qualificationOptions = [...schoolQualifications, ...collegeQualifications, 'other'];

export const educationFieldLimits = {
  studyStatus: 12, schoolClass: 2, schoolBoard: 16, schoolBoardName: 80, pucStream: 20, subjects: 120,
  qualificationCode: 20, qualificationNote: 120, academicStructure: 12, academicTerm: 2,
  gradingFormat: 16, marksObtained: 9, maximumMarks: 9, letterGrade: 20, passResult: 8, sgpa: 6, sgpaScale: 6
};

export function classesFor(level, board) {
  if (level === 'Secondary education' && board === 'karnataka') return [8, 9, 10];
  return schoolLevels.get(level) ?? [];
}

export function educationLevelForClass(value, board) {
  const year = Number(value);
  if (!Number.isInteger(year) || year < 1 || year > 12) return '';
  if (year >= 11) return board === 'karnataka' ? 'PUC or Class 11-12' : 'Higher secondary education';
  if (year >= (board === 'karnataka' ? 8 : 9)) return 'Secondary education';
  return year >= 6 ? 'Upper primary education' : 'Primary education';
}

export function levelMatchesActivity(level, activities) {
  if (!level || level === 'Not currently enrolled') return true;
  if (activities.some(key => ['preschool-child', 'anganwadi-child'].includes(key))) return level === 'Pre-primary education';
  if (activities.includes('school-student')) return schoolLevels.has(level);
  if (activities.some(key => collegeActivities.has(key))) return level !== 'Pre-primary education' &&
    (!schoolLevels.has(level) || classesFor(level)[0] >= 11);
  return true;
}

export function ageEducationFit(level, age) {
  if (!level || age === null || level === 'Not currently enrolled') return 'allowed';
  if (age === 0 || age < 3 && schoolLevels.has(level) ||
      age < 6 && (advanced.test(level) || vocational.test(level) || Number(classesFor(level)[0]) >= 11)) return 'blocked';
  if (age < 14 && advanced.test(level) || age < 6 && schoolLevels.has(level)) return 'review';
  return 'allowed';
}

export function studyStatusFor(details, occupations = String(details.occupationTypes ?? '').split('|')) {
  if (details.studyStatus) return details.studyStatus;
  if (occupations.some(key => studyingActivities.has(key))) return 'current';
  if (occupations.includes('not-yet-school')) return 'never';
  if (details.educationLevel && details.educationLevel !== 'Not currently enrolled') return 'current';
  if (details.highestQualification || details.educationHistory === 'yes') return 'past';
  if (details.educationHistory === 'no') return 'never';
  return '';
}

export function educationContext(details, age) {
  const status = studyStatusFor(details);
  const current = age !== 0 && status === 'current';
  const level = details.educationLevel;
  const early = current && level === 'Pre-primary education';
  const classes = current ? classesFor(level, details.schoolBoard) : [];
  const school = classes.length > 0;
  const higher = current && Boolean(level) && !early && !school && level !== 'Not currently enrolled';
  const qualification = age !== 0 && ['current', 'past', 'break'].includes(status);
  const grades = school || higher;
  return { status, current, early, classes, school, higher, qualification, grades,
    seniorSchool: school && classes[0] >= 11,
    formats: grades ? gradingFormats.filter(format => higher || !['sgpa', 'cgpa'].includes(format)) : [] };
}

export function qualificationsFor(details, age) {
  const context = educationContext(details, age);
  if (!context.qualification) return [];
  const currentClass = Number(details.schoolClass);
  if (context.school) return [...schoolQualifications.slice(0, 2 + (context.classes.includes(currentClass) ? currentClass : context.classes.at(-1))), 'other'];
  if (context.early) return ['none', 'preschool', 'other'];
  if (context.higher) {
    const level = String(details.educationLevel);
    const max = /doctoral|postdoctoral|research/i.test(level) ? 6
      : /postgraduate/i.test(level) ? 5 : /undergraduate|integrated|professional/i.test(level) ? 4 : 3;
    return [...schoolQualifications, ...collegeQualifications.slice(0, max), 'other'];
  }
  const byAge = age !== null && age < 6 ? schoolQualifications.slice(0, 3) : schoolQualifications;
  return [...byAge, ...(age === null || age >= 14 ? collegeQualifications : []), 'other'];
}

export function suggestedQualification(details, age) {
  const context = educationContext(details, age);
  const year = Number(details.schoolClass);
  return context.school && context.classes.includes(year) ? year === 1 ? 'preschool' : 'class-' + (year - 1) : '';
}

export function educationValueValid(key, value) {
  if (key === 'studyStatus') return studyStatuses.includes(value);
  if (key === 'schoolClass' || key === 'academicTerm') return /^(?:[1-9]|1[0-2])$/.test(value);
  if (key === 'schoolBoard') return schoolBoards.includes(value);
  if (key === 'pucStream') return ['arts', 'commerce', 'science', 'vocational', 'other'].includes(value);
  if (key === 'qualificationCode') return qualificationOptions.includes(value);
  if (key === 'academicStructure') return academicStructures.includes(value);
  if (key === 'gradingFormat') return gradingFormats.includes(value);
  if (key === 'passResult') return ['pass', 'fail'].includes(value);
  if (['marksObtained', 'maximumMarks', 'sgpa', 'sgpaScale'].includes(key)) return /^\d+(?:\.\d{1,2})?$/.test(value) && Number(value) >= 0;
  return true;
}

export function educationIssues(details, age, { draft = false } = {}) {
  const { educationLevel: level, educationReview, schoolClass, qualificationCode, gradingFormat: format } = details;
  const issue = (field, code) => [{ field, code }];
  const fit = ageEducationFit(level, age);
  const context = educationContext(details, age);
  if (fit === 'blocked' || fit === 'review' && educationReview !== 'yes' && !draft) return issue('educationLevel', 'age_education_mismatch');
  // A stored profile created before these controls can still be opened and edited.
  if (!details.studyStatus) return [];
  if (context.current && level && !educationLevels.includes(level)) return issue('educationLevel', 'invalid_request');
  if (context.current && !levelMatchesActivity(level, String(details.occupationTypes ?? '').split('|'))) {
    return issue('educationLevel', 'contradictory_study_status');
  }
  if (context.current && (!level || level === 'Not currently enrolled') && !draft) return issue('educationLevel', 'missing_required');
  if (context.school && ((!schoolClass && !draft) || schoolClass && !context.classes.includes(Number(schoolClass)))) {
    return issue('schoolClass', 'invalid_school_class');
  }
  if (context.qualification && qualificationCode && !qualificationsFor(details, age).includes(qualificationCode)) {
    return issue('qualificationCode', 'invalid_qualification');
  }
  if (context.school && details.schoolBoard && !schoolBoards.includes(details.schoolBoard)) return issue('schoolBoard', 'invalid_request');
  if (context.grades && format && !context.formats.includes(format)) return issue('gradingFormat', 'invalid_grading_format');
  if (context.grades && format === 'marks') {
    if (!draft && (Boolean(details.marksObtained) !== Boolean(details.maximumMarks)) ||
      details.maximumMarks && Number(details.maximumMarks) <= 0 || details.marksObtained && details.maximumMarks && Number(details.marksObtained) > Number(details.maximumMarks)) {
      return issue('maximumMarks', 'invalid_marks');
    }
  }
  if (context.higher && ['cgpa', 'sgpa'].includes(format)) {
    const score = details[format];
    const scale = details[format + 'Scale'];
    if (!draft && score && !scale || scale && (Number(scale) <= 0 || Number(score) > Number(scale))) return issue(format + 'Scale', 'invalid_grading_scale');
  }
  return [];
}
