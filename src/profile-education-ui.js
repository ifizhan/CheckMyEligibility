import { ageEducationFit, educationContext, educationLevelForClass, levelMatchesActivity, qualificationsFor, studyStatusFor, suggestedQualification } from './education-profile.js';
import { degreesByLevel, educationLevels, specializationsByDegree } from './profile-master-data.js';
import { institutionField } from './institution-directory.js';

const labels = {
  current: ['Currently studying', 'ಪ್ರಸ್ತುತ ಓದುತ್ತಿದ್ದಾರೆ'], past: ['Studied before', 'ಹಿಂದೆ ಓದಿದ್ದಾರೆ'],
  break: ['On a break from studies', 'ಅಧ್ಯಯನದಿಂದ ವಿರಾಮ ಪಡೆದಿದ್ದಾರೆ'], never: ['Never attended school or a programme', 'ಶಾಲೆ ಅಥವಾ ಕೋರ್ಸ್‌ಗೆ ಎಂದಿಗೂ ಹೋಗಿಲ್ಲ'],
  'not-sure': ['Not sure', 'ಖಚಿತವಿಲ್ಲ'],
  karnataka: ['Karnataka State Board', 'ಕರ್ನಾಟಕ ರಾಜ್ಯ ಮಂಡಳಿ'], 'other-state': ['Other State Board', 'ಇತರೆ ರಾಜ್ಯ ಮಂಡಳಿ'],
  cbse: ['CBSE', 'CBSE'], cisce: ['CISCE (ICSE or ISC)', 'CISCE (ICSE ಅಥವಾ ISC)'], nios: ['NIOS / Open School', 'NIOS / ಮುಕ್ತ ಶಾಲೆ'],
  other: ['Other', 'ಇತರೆ'], arts: ['Arts', 'ಕಲಾ ವಿಭಾಗ'], commerce: ['Commerce', 'ವಾಣಿಜ್ಯ ವಿಭಾಗ'], science: ['Science', 'ವಿಜ್ಞಾನ ವಿಭಾಗ'],
  vocational: ['Vocational', 'ವೃತ್ತಿಪರ'], annual: ['Annual or year-based', 'ವಾರ್ಷಿಕ'], semester: ['Semester', 'ಸೆಮಿಸ್ಟರ್'], trimester: ['Trimester', 'ತ್ರೈಮಾಸಿಕ'],
  marks: ['Marks obtained and maximum marks', 'ಪಡೆದ ಅಂಕಗಳು ಮತ್ತು ಗರಿಷ್ಠ ಅಂಕಗಳು'], percentage: ['Percentage', 'ಶೇಕಡಾವಾರು'],
  letter: ['Letter grade', 'ಅಕ್ಷರ ಶ್ರೇಣಿ'], 'pass-fail': ['Pass or fail', 'ಉತ್ತೀರ್ಣ ಅಥವಾ ಅನುತ್ತೀರ್ಣ'],
  waiting: ['Results awaited', 'ಫಲಿತಾಂಶ ಬಾಕಿ'], 'not-applicable': ['Not applicable', 'ಅನ್ವಯಿಸುವುದಿಲ್ಲ'],
  sgpa: ['SGPA', 'SGPA'], cgpa: ['CGPA', 'CGPA'], pass: ['Pass', 'ಉತ್ತೀರ್ಣ'], fail: ['Fail', 'ಅನುತ್ತೀರ್ಣ'],
  none: ['No formal education completed', 'ಔಪಚಾರಿಕ ಶಿಕ್ಷಣ ಪೂರ್ಣಗೊಳಿಸಿಲ್ಲ'], preschool: ['Preschool completed', 'ಪೂರ್ವಪ್ರಾಥಮಿಕ ಪೂರ್ಣಗೊಂಡಿದೆ'],
  iti: ['ITI completed', 'ಐಟಿಐ ಪೂರ್ಣಗೊಂಡಿದೆ'], certificate: ['Certificate programme completed', 'ಪ್ರಮಾಣಪತ್ರ ಕೋರ್ಸ್ ಪೂರ್ಣಗೊಂಡಿದೆ'],
  diploma: ['Diploma completed', 'ಡಿಪ್ಲೊಮಾ ಪೂರ್ಣಗೊಂಡಿದೆ'], undergraduate: ['Undergraduate degree completed', 'ಪದವಿ ಪೂರ್ಣಗೊಂಡಿದೆ'],
  postgraduate: ['Postgraduate qualification completed', 'ಸ್ನಾತಕೋತ್ತರ ಅರ್ಹತೆ ಪೂರ್ಣಗೊಂಡಿದೆ'], doctorate: ['Doctorate completed', 'ಡಾಕ್ಟರೇಟ್ ಪೂರ್ಣಗೊಂಡಿದೆ']
};

function labelFor(key, language, board) {
  const kn = language === 'kn';
  if (key.startsWith('class-')) {
    const n = Number(key.slice(6));
    if (n === 10 && board === 'karnataka') return kn ? '10ನೇ ತರಗತಿ / ಎಸ್‌ಎಸ್‌ಎಲ್‌ಸಿ ಪೂರ್ಣಗೊಂಡಿದೆ' : 'Class 10 / SSLC completed';
    if (n === 10 && board === 'cisce') return kn ? '10ನೇ ತರಗತಿ / ICSE ಪೂರ್ಣಗೊಂಡಿದೆ' : 'Class 10 / ICSE completed';
    if (n === 12 && board === 'cisce') return kn ? '12ನೇ ತರಗತಿ / ISC ಪೂರ್ಣಗೊಂಡಿದೆ' : 'Class 12 / ISC completed';
    return kn ? `${n}ನೇ ತರಗತಿ ಪೂರ್ಣಗೊಂಡಿದೆ` : `Class ${n} completed`;
  }
  return labels[key]?.[kn ? 1 : 0] ?? key;
}

export function profileEducationSummary(details, age, language) {
  const context = educationContext(details, age);
  const level = context.current ? details.educationLevel : '';
  const school = context.school && details.schoolClass ? (language === 'kn' ? details.schoolClass + 'ನೇ ತರಗತಿ' : 'Class ' + details.schoolClass) : '';
  const board = context.school && details.schoolBoard ? labelFor(details.schoolBoard, language) : '';
  const qualification = context.qualification && details.qualificationCode && details.qualificationCode !== 'other'
    ? labelFor(details.qualificationCode, language, details.schoolBoard) : context.qualification && details.highestQualification;
  return [level, school, board, context.higher && (details.degree || details.course),
    context.current && details.institution, qualification].filter(Boolean).join(' · ');
}

export function educationForm(account, language, { input, select, escape }) {
  const details = account.details ?? {};
  const kn = language === 'kn';
  const copy = (en, local) => kn ? local : en;
  const field = (name, title, options = []) => `<label class="profile-field"><span>${title}</span><select name="${name}">
    <option value="">${copy('Select', 'ಆಯ್ಕೆಮಾಡಿ')}</option>${options.map(value =>
      `<option value="${value}"${details[name] === value ? ' selected' : ''}>${labelFor(value, language)}</option>`).join('')}</select></label>`;
  const group = (name, fields) => `<div data-education-group="${name}">${fields}</div>`;
  const optionalNumber = (name, title, attributes = '') => input(account, name, title, 'type="number" min="0" step="0.01" ' + attributes);
  return field('studyStatus', copy('Education status', 'ಶಿಕ್ಷಣದ ಸ್ಥಿತಿ'), ['current', 'past', 'break', 'never', 'not-sure']) +
    group('current', select(account, 'educationLevel', copy('Current education level', 'ಪ್ರಸ್ತುತ ಶಿಕ್ಷಣ ಮಟ್ಟ'), educationLevels) +
      `<label class="profile-field inline-check" id="unusual-education-choice"><input type="checkbox" id="show-unusual-education"${details.educationReview === 'yes' ? ' checked' : ''}>
        ${copy('Show other education levels for unusual circumstances', 'ವಿಶೇಷ ಸಂದರ್ಭಗಳಿಗೆ ಬೇರೆ ಶಿಕ್ಷಣ ಮಟ್ಟಗಳನ್ನು ತೋರಿಸಿ')}</label>
      <input type="hidden" name="educationReview" value="${details.educationReview === 'yes' ? 'yes' : 'no'}">`) +
    group('school-class', field('schoolClass', copy('Which class are you in?', 'ನೀವು ಯಾವ ತರಗತಿಯಲ್ಲಿ ಓದುತ್ತಿದ್ದೀರಿ?'))) +
    group('school', field('schoolBoard', copy('School board', 'ಶಾಲಾ ಮಂಡಳಿ'), ['karnataka', 'other-state', 'cbse', 'cisce', 'nios', 'other', 'not-sure'])) +
    group('other-board', input(account, 'schoolBoardName', copy('Name of the board', 'ಮಂಡಳಿಯ ಹೆಸರು'), 'maxlength="80"')) +
    group('senior-school', field('pucStream', copy('Stream', 'ಅಧ್ಯಯನ ವಿಭಾಗ'), ['arts', 'commerce', 'science', 'vocational', 'other']) +
      input(account, 'subjects', copy('Subject combination', 'ವಿಷಯ ಸಂಯೋಜನೆ'), 'maxlength="120"')) +
    group('qualification', field('qualificationCode', copy('Highest completed qualification', 'ಪೂರ್ಣಗೊಳಿಸಿದ ಉನ್ನತ ಅರ್ಹತೆ')) +
      '<small class="profile-help" id="qualification-suggestion" role="status"></small>') +
    group('other-qualification', input(account, 'highestQualification', copy('Name of your completed qualification', 'ಪೂರ್ಣಗೊಳಿಸಿದ ಅರ್ಹತೆಯ ಹೆಸರು'), 'maxlength="100"') +
      input(account, 'qualificationNote', copy('Additional details (optional)', 'ಹೆಚ್ಚುವರಿ ವಿವರಗಳು (ಐಚ್ಛಿಕ)'), 'maxlength="120"')) +
    group('higher', `<label class="profile-field"><span>${copy('Degree or programme', 'ಪದವಿ ಅಥವಾ ಕೋರ್ಸ್')}</span><input name="degree" list="degree-list" value="${escape(details.degree ?? details.course ?? '')}" maxlength="100"><datalist id="degree-list"></datalist></label>
      <label class="profile-field"><span>${copy('Branch, trade or specialization', 'ಶಾಖೆ, ವೃತ್ತಿ ಅಥವಾ ವಿಶೇಷತೆ')}</span><input name="specialization" list="specialization-list" value="${escape(details.specialization ?? '')}" maxlength="120"><datalist id="specialization-list"></datalist></label>` +
      select(account, 'institutionType', copy('Institution type', 'ಸಂಸ್ಥೆಯ ಪ್ರಕಾರ'), ['ITI', 'Polytechnic', 'College', 'University', 'Research institution', 'Other', 'School', 'PU college']) +
      input(account, 'affiliatingUniversity', copy('Affiliating university or autonomous status', 'ಸಂಯೋಜಿತ ವಿಶ್ವವಿದ್ಯಾಲಯ ಅಥವಾ ಸ್ವಾಯತ್ತ ಸ್ಥಿತಿ'), 'maxlength="160"') +
      input(account, 'admissionYear', copy('Admission year', 'ಪ್ರವೇಶ ವರ್ಷ'), 'inputmode="numeric" maxlength="4"') +
      input(account, 'graduationYear', copy('Expected graduation year', 'ನಿರೀಕ್ಷಿತ ಪದವಿ ವರ್ಷ'), 'inputmode="numeric" maxlength="4"') +
      input(account, 'yearOfStudy', copy('Year of study', 'ಅಧ್ಯಯನದ ವರ್ಷ'), 'maxlength="20"') +
      field('academicStructure', copy('Academic structure', 'ಶೈಕ್ಷಣಿಕ ವಿನ್ಯಾಸ'), ['annual', 'semester', 'trimester', 'other', 'not-sure']) +
      select(account, 'studyMode', copy('Mode of study', 'ಅಧ್ಯಯನ ವಿಧಾನ'), ['Regular full-time', 'Regular part-time', 'Distance', 'Online', 'Other'])) +
    group('semester', input(account, 'semester', copy('Semester', 'ಸೆಮಿಸ್ಟರ್'), 'type="number" min="1" max="12"')) +
    group('trimester', input(account, 'academicTerm', copy('Current trimester or term', 'ಪ್ರಸ್ತುತ ತ್ರೈಮಾಸಿಕ ಅಥವಾ ಅವಧಿ'), 'type="number" min="1" max="12"')) +
    group('institution', institutionField(language, escape(details.institution ?? ''), details.institutionStatus) +
      input(account, 'institutionState', copy('Institution state', 'ಸಂಸ್ಥೆಯ ರಾಜ್ಯ'), 'maxlength="80"') +
      input(account, 'institutionDistrict', copy('Institution district', 'ಸಂಸ್ಥೆಯ ಜಿಲ್ಲೆ'), 'maxlength="80"')) +
    group('school-year', input(account, 'academicYear', copy('Current academic year', 'ಪ್ರಸ್ತುತ ಶೈಕ್ಷಣಿಕ ವರ್ಷ'), 'maxlength="20"') +
      optionalNumber('attendance', copy('Attendance percentage', 'ಹಾಜರಾತಿ ಶೇಕಡಾವಾರು'), 'max="100"') +
      select(account, 'studentResidence', copy('Student residence', 'ವಿದ್ಯಾರ್ಥಿ ವಾಸಸ್ಥಿತಿ'), ['Hostel resident', 'Day scholar', 'Other'])) +
    group('grading', field('gradingFormat', copy('Latest completed examination result format', 'ಕೊನೆಯ ಪೂರ್ಣಗೊಂಡ ಪರೀಕ್ಷೆಯ ಫಲಿತಾಂಶದ ಸ್ವರೂಪ')) +
      '<small class="profile-help" id="grading-help"></small>') +
    group('marks', optionalNumber('marksObtained', copy('Marks obtained', 'ಪಡೆದ ಅಂಕಗಳು')) +
      optionalNumber('maximumMarks', copy('Maximum marks', 'ಗರಿಷ್ಠ ಅಂಕಗಳು'))) +
    group('percentage', optionalNumber('percentage', copy('Percentage', 'ಶೇಕಡಾವಾರು'), 'max="100"')) +
    group('letter', input(account, 'letterGrade', copy('Letter grade', 'ಅಕ್ಷರ ಶ್ರೇಣಿ'), 'maxlength="20"')) +
    group('pass-fail', field('passResult', copy('Examination result', 'ಪರೀಕ್ಷೆಯ ಫಲಿತಾಂಶ'), ['pass', 'fail'])) +
    group('sgpa', optionalNumber('sgpa', 'SGPA') + optionalNumber('sgpaScale', copy('SGPA scale (for example 10)', 'SGPA ಮಾಪಕ (ಉದಾಹರಣೆಗೆ 10)'))) +
    group('cgpa', optionalNumber('cgpa', 'CGPA') + optionalNumber('cgpaScale', copy('CGPA scale (for example 10)', 'CGPA ಮಾಪಕ (ಉದಾಹರಣೆಗೆ 10)'), 'max="100"'));
}

export function bindEducation(form, account, language) {
  const field = name => form.elements.namedItem(name);
  const education = field('educationLevel');
  const status = field('studyStatus');
  const qualification = field('qualificationCode');
  const board = field('schoolBoard');
  const schoolClass = field('schoolClass');
  const grade = field('gradingFormat');
  const section = education.closest('.profile-section');
  const unusual = form.querySelector('#show-unusual-education');
  const kn = language === 'kn';
  const pick = (en, local) => kn ? local : en;
  const saved = account.details ?? {};
  status.value ||= studyStatusFor(saved);
  if (education.value === 'Not currently enrolled') education.value = '';
  if (!qualification.value && saved.highestQualification) qualification.dataset.legacy = 'true';
  if (!grade.value && saved.percentage) grade.dataset.legacy = 'percentage';
  if (!grade.value && saved.cgpa && !grade.dataset.legacy) grade.dataset.legacy = 'cgpa';
  if (!field('academicStructure').value && saved.semester) field('academicStructure').value = 'semester';
  function options(select, choices, display, fallback = '') {
    const value = select.value || fallback;
    const entries = choices.map(key => [key, display(key)]);
    if (select.options.length !== entries.length + 1 ||
        entries.some(([key, text], i) => select.options[i + 1].value !== key || select.options[i + 1].text !== text)) {
      select.replaceChildren(new Option(pick('Select', 'ಆಯ್ಕೆಮಾಡಿ'), ''),
        ...entries.map(([key, text]) => new Option(text, key)));
    }
    if (choices.includes(value)) select.value = value;
    else select.value = '';
  }
  function show(name, visible) {
    const group = section.querySelector(`[data-education-group="${name}"]`);
    group.hidden = !visible;
    for (const control of group.querySelectorAll('input,select,button')) control.disabled = !visible;
  }
  function suggestProgrammes() {
    for (const [id, choices] of [['degree-list', degreesByLevel[education.value]], ['specialization-list', specializationsByDegree[field('degree').value]]]) {
      form.querySelector('#' + id).replaceChildren(...(choices ?? ['Other']).map(value => new Option(value, value)));
    }
  }
  function sync(age) {
    const activities = new FormData(form).getAll('occupationChoice');
    const directClass = status.value === 'current' && activities.includes('school-student');
    education.closest('label').hidden = directClass;
    if (directClass) education.value = educationLevelForClass(schoolClass.value || schoolClass.dataset.initial, board.value);
    if (!levelMatchesActivity(education.value, activities) || ageEducationFit(education.value, age) === 'blocked') education.value = '';
    const details = { studyStatus: status.value, educationLevel: education.value, schoolBoard: board.value, schoolClass: field('schoolClass').value };
    const context = educationContext(details, age);
    const active = age !== 0;
    section.dataset.relevant = String(active);
    status.disabled = !active;
    for (const option of education.options) {
      const fit = ageEducationFit(option.value, age);
      option.disabled = fit === 'blocked' || !levelMatchesActivity(option.value, activities);
      option.hidden = option.value === 'Not currently enrolled' || option.disabled || fit === 'review' && !unusual.checked && !option.selected;
    }
    unusual.parentElement.hidden = directClass || ![...education.options].some(option => !option.disabled && ageEducationFit(option.value, age) === 'review');
    field('educationReview').value = unusual.checked ? 'yes' : 'no';
    show('current', active && context.current);
    show('school-class', active && (directClass || context.school));
    show('school', active && (directClass || context.school));
    show('other-board', context.school && ['other-state', 'other'].includes(board.value));
    show('senior-school', context.seniorSchool);
    const levels = directClass
      ? Array.from({ length: 12 }, (_, i) => String(i + 1)).filter(value => ageEducationFit(educationLevelForClass(value, board.value), age) !== 'blocked')
      : context.classes.map(String);
    options(field('schoolClass'), levels, value => context.seniorSchool && (board.value === 'karnataka' || education.value === 'PUC or Class 11-12')
      ? (value === '11' ? pick('First PUC (Class 11)', 'ಪ್ರಥಮ ಪಿಯುಸಿ (11ನೇ ತರಗತಿ)') : pick('Second PUC (Class 12)', 'ದ್ವಿತೀಯ ಪಿಯುಸಿ (12ನೇ ತರಗತಿ)'))
      : pick(`Class ${value}`, `${value}ನೇ ತರಗತಿ`), field('schoolClass').dataset.initial);
    details.schoolClass = field('schoolClass').value;
    const suggestions = qualificationsFor(details, age);
    options(qualification, suggestions, key => labelFor(key, language, board.value),
      qualification.dataset.initial || (qualification.dataset.legacy ? 'other' : ''));
    const suggested = suggestedQualification(details, age);
    form.querySelector('#qualification-suggestion').textContent = suggested && !qualification.value
      ? pick('Suggested from your current class. Choose the qualification you actually completed.', 'ಪ್ರಸ್ತುತ ತರಗತಿಯನ್ನು ಆಧರಿಸಿದ ಸಲಹೆ. ನಿಜವಾಗಿ ಪೂರ್ಣಗೊಳಿಸಿದ ಅರ್ಹತೆಯನ್ನು ಆಯ್ಕೆಮಾಡಿ.') + ' ' + labelFor(suggested, language, board.value)
      : '';
    show('qualification', context.qualification);
    show('other-qualification', context.qualification && qualification.value === 'other');
    show('higher', context.higher);
    show('semester', context.higher && field('academicStructure').value === 'semester');
    show('trimester', context.higher && ['trimester', 'other'].includes(field('academicStructure').value));
    show('institution', context.current && Boolean(details.educationLevel));
    form.querySelector('label[for="profile-institution"]').textContent = context.school
      ? pick('School name', 'ಶಾಲೆಯ ಹೆಸರು') : pick('Institution name', 'ಸಂಸ್ಥೆಯ ಹೆಸರು');
    form.querySelector('#show-institutions').textContent = context.school
      ? pick('Choose a school', 'ಶಾಲೆ ಆಯ್ಕೆಮಾಡಿ') : pick('Browse institutions', 'ಸಂಸ್ಥೆ ಹುಡುಕಿ');
    show('school-year', context.school || context.higher);
    const formats = [...context.formats];
    if (board.value === 'cbse' && context.school) [formats[0], formats[1]] = [formats[1], formats[0]];
    options(grade, formats, key => labelFor(key, language), grade.dataset.initial || grade.dataset.legacy);
    form.querySelector('#grading-help').textContent = context.school && board.value === 'cbse'
      ? pick('Use the marks or grades on your report. Enter a percentage if your school or application gives one.', 'ವರದಿಯಲ್ಲಿರುವ ಅಂಕಗಳು ಅಥವಾ ಶ್ರೇಣಿಯನ್ನು ಬಳಸಿ. ಶಾಲೆ ಅಥವಾ ಅರ್ಜಿ ಶೇಕಡಾವಾರು ಕೊಟ್ಟಿದ್ದರೆ ನಮೂದಿಸಿ.')
      : pick('Choose the format shown on your latest result. You can leave it blank.', 'ಕೊನೆಯ ಫಲಿತಾಂಶದಲ್ಲಿರುವ ಸ್ವರೂಪವನ್ನು ಆಯ್ಕೆಮಾಡಿ. ಇದನ್ನು ಖಾಲಿ ಬಿಡಬಹುದು.');
    show('grading', context.grades);
    for (const format of ['marks', 'percentage', 'letter', 'pass-fail', 'cgpa', 'sgpa']) show(format, context.grades && grade.value === format);
    suggestProgrammes();
  }
  for (const name of ['schoolClass', 'qualificationCode', 'gradingFormat']) field(name).dataset.initial = saved[name] || '';
  for (const name of ['schoolClass', 'qualificationCode', 'gradingFormat']) field(name).addEventListener('change', () => {
    delete field(name).dataset.initial;
    delete field(name).dataset.legacy;
  });
  return sync;
}
