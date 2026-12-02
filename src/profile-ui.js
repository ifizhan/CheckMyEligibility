import { ageFromDateOfBirth, localCalendarDate, profileCompletion, profileSuggestions, validDateOfBirth } from './profile-fields.js';
import { agricultureTypes, beneficiaryOptions, categoryOptions, cropOptions, degreesByLevel, districtLocationSource,
  districtsByState, educationLevels, farmerTypes, indianStates, irrigationSources, institutionSource,
  livestockOptions, localitiesByTaluk, locationSource, occupationOptions, specializationsByDegree,
  taluksByDistrict } from './profile-master-data.js';

const copy = {
  en: {
    edit: 'Edit profile', cancel: 'Cancel', save: 'Save changes', personal: 'Personal information',
    categories: 'Occupation and beneficiary categories', location: 'Location and domicile',
    education: 'Education information', eligibility: 'Eligibility information', farmer: 'Agricultural information',
    labour: 'Worker information', business: 'Self-employment and enterprise', preferences: 'Make the app easier to use',
    completion: 'Profile completion', verified: 'Verified email', unverifiedInstitution: 'Institution entered manually — recognition not verified',
    optional: 'Optional. Add this only when it helps an eligibility check.', source: 'Master-data source',
    photoPending: 'Profile photo storage is not enabled yet. Your initials are shown instead.',
    required: '* Required information', matchingNotice: 'We use these answers to match you with scholarships and government schemes. We never submit an application or send your profile to a provider automatically.',
    occupationQuestion: 'What do you currently do?', beneficiaryQuestion: 'Other beneficiary categories',
    cropHelp: 'Choose the crops you grow. Select all that apply.', photoHelp: 'Your photo is optional and is only used inside your private profile. It is not used to decide eligibility.',
    cropPhoto: 'Adjust and crop photo', cropSave: 'Use this photo', profileReady: 'Your profile is ready!', profileNext: 'Now let’s find scholarships and government schemes that match your information.'
  },
  kn: {
    edit: 'ಪ್ರೊಫೈಲ್ ಸಂಪಾದಿಸಿ', cancel: 'ರದ್ದುಮಾಡಿ', save: 'ಬದಲಾವಣೆಗಳನ್ನು ಉಳಿಸಿ', personal: 'ವೈಯಕ್ತಿಕ ಮಾಹಿತಿ',
    categories: 'ಉದ್ಯೋಗ ಮತ್ತು ಫಲಾನುಭವಿ ವರ್ಗಗಳು', location: 'ಸ್ಥಳ ಮತ್ತು ವಾಸಸ್ಥಳ', education: 'ಶಿಕ್ಷಣ ಮಾಹಿತಿ',
    eligibility: 'ಅರ್ಹತಾ ಮಾಹಿತಿ', farmer: 'ಕೃಷಿ ಮಾಹಿತಿ', labour: 'ಕಾರ್ಮಿಕ ಮಾಹಿತಿ',
    business: 'ಸ್ವಯಂ ಉದ್ಯೋಗ ಮತ್ತು ಉದ್ಯಮ', preferences: 'ಆ್ಯಪ್ ಬಳಸಲು ಸುಲಭಗೊಳಿಸಿ',
    completion: 'ಪ್ರೊಫೈಲ್ ಪೂರ್ಣತೆ', verified: 'ಪರಿಶೀಲಿಸಿದ ಇಮೇಲ್',
    unverifiedInstitution: 'ಸಂಸ್ಥೆಯನ್ನು ಕೈಯಾರೆ ನಮೂದಿಸಲಾಗಿದೆ — ಮಾನ್ಯತೆ ಪರಿಶೀಲಿಸಿಲ್ಲ',
    optional: 'ಐಚ್ಛಿಕ. ಅರ್ಹತಾ ಪರಿಶೀಲನೆಗೆ ಸಹಾಯವಾದಾಗ ಮಾತ್ರ ಸೇರಿಸಿ.', source: 'ಮಾಸ್ಟರ್ ಡೇಟಾ ಮೂಲ',
    photoPending: 'ಪ್ರೊಫೈಲ್ ಚಿತ್ರ ಸಂಗ್ರಹ ಇನ್ನೂ ಸಕ್ರಿಯವಾಗಿಲ್ಲ. ಬದಲಿಗೆ ಮೊದಲಕ್ಷರಗಳನ್ನು ತೋರಿಸಲಾಗಿದೆ.',
    required: '* ಅಗತ್ಯ ಮಾಹಿತಿ', matchingNotice: 'ನಿಮಗೆ ಹೊಂದುವ ವಿದ್ಯಾರ್ಥಿವೇತನ ಮತ್ತು ಸರ್ಕಾರಿ ಯೋಜನೆಗಳನ್ನು ಹುಡುಕಲು ಈ ಉತ್ತರಗಳನ್ನು ಬಳಸುತ್ತೇವೆ. ನಿಮ್ಮ ಅನುಮತಿಯಿಲ್ಲದೆ ಅರ್ಜಿ ಸಲ್ಲಿಸುವುದಿಲ್ಲ ಅಥವಾ ಪ್ರೊಫೈಲ್ ಅನ್ನು ಸಂಸ್ಥೆಗೆ ಕಳುಹಿಸುವುದಿಲ್ಲ.',
    occupationQuestion: 'ನೀವು ಈಗ ಏನು ಮಾಡುತ್ತೀರಿ?', beneficiaryQuestion: 'ಇತರೆ ಫಲಾನುಭವಿ ವರ್ಗಗಳು',
    cropHelp: 'ನೀವು ಬೆಳೆಯುವ ಬೆಳೆಗಳನ್ನು ಆಯ್ಕೆಮಾಡಿ. ಅನ್ವಯಿಸುವ ಎಲ್ಲವನ್ನೂ ಆಯ್ಕೆಮಾಡಬಹುದು.', photoHelp: 'ಚಿತ್ರ ಐಚ್ಛಿಕ ಮತ್ತು ನಿಮ್ಮ ಖಾಸಗಿ ಪ್ರೊಫೈಲ್‌ನಲ್ಲಿ ಮಾತ್ರ ಬಳಸಲಾಗುತ್ತದೆ. ಅರ್ಹತೆ ನಿರ್ಧರಿಸಲು ಬಳಸುವುದಿಲ್ಲ.',
    cropPhoto: 'ಚಿತ್ರವನ್ನು ಸರಿಹೊಂದಿಸಿ ಮತ್ತು ಕತ್ತರಿಸಿ', cropSave: 'ಈ ಚಿತ್ರ ಬಳಸಿ', profileReady: 'ನಿಮ್ಮ ಪ್ರೊಫೈಲ್ ಸಿದ್ಧವಾಗಿದೆ!', profileNext: 'ಈಗ ನಿಮ್ಮ ಮಾಹಿತಿಗೆ ಹೊಂದುವ ವಿದ್ಯಾರ್ಥಿವೇತನ ಮತ್ತು ಸರ್ಕಾರಿ ಯೋಜನೆಗಳನ್ನು ಹುಡುಕೋಣ.'
  }
};

const escape = value => String(value ?? '').replace(/[&<>"]/g, character => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'
})[character]);

const value = (account, key) => account.details?.[key] ?? ({ name: account.name, state: account.state, district: account.district }[key] ?? '');
const option = (item, current) => `<option value="${escape(item)}"${item === current ? ' selected' : ''}>${escape(item)}</option>`;

function input(account, key, label, attributes = '') {
  return `<label class="profile-field"><span>${label}</span><input name="${key}" value="${escape(value(account, key))}" ${attributes}></label>`;
}

function select(account, key, label, options, blank = 'Select') {
  const current = value(account, key);
  return `<label class="profile-field"><span>${label}</span><select name="${key}"><option value="">${blank}</option>${options.map(item => option(item, current)).join('')}</select></label>`;
}

function yesNo(account, key, label) {
  return select(account, key, label, ['yes', 'no'], 'Choose');
}

function yesNoSure(account, key, label) {
  return select(account, key, label, ['yes', 'no', 'not-sure'], 'Choose');
}

const splitValues = raw => String(raw ?? '').split('|').map(item => item.trim()).filter(Boolean);

function multiCheck(account, key, label, options, help = '') {
  const selected = new Set(splitValues(value(account, key)));
  const all = [...options, ...[...selected].filter(item => !options.includes(item))];
  return `<fieldset class="profile-field profile-multi" id="profile-multi-${key}" data-multi-key="${key}"><legend>${label}</legend>${help ? `<small>${help}</small>` : ''}<div class="option-grid">${all.map(item =>
    `<label><input type="checkbox" name="${key}Option" value="${escape(item)}"${selected.has(item) ? ' checked' : ''}> ${escape(item)}${options.includes(item) ? '' : ' (previously entered)'}</label>`).join('')}</div></fieldset>`;
}

function section(title, body, classes = '', categories = '') {
  return `<section class="profile-section ${classes}"${categories ? ` data-profile-categories="${categories}"` : ''}><h2>${title}</h2><div class="profile-fields">${body}</div></section>`;
}

function summaryValue(label, content) {
  return `<div><dt>${label}</dt><dd>${escape(content || 'Not provided')}</dd></div>`;
}

export function profilePanel(account, language, onboarding = false) {
  const t = copy[language];
  const details = account.details ?? {};
  const completion = profileCompletion(account);
  const initials = account.name.split(/\s+/).slice(0, 2).map(part => part[0]).join('').toUpperCase();
  const categoryLabels = account.categories.map(key => categoryOptions.find(item => item[0] === key)?.[language === 'kn' ? 2 : 1] ?? key);
  const stateOptions = indianStates.map(item => item[1]);
  const beneficiaryCheckboxes = beneficiaryOptions.map(([key, en, kn]) =>
    `<label><input type="checkbox" name="categories" value="${key}"${account.categories.includes(key) ? ' checked' : ''}> ${language === 'kn' ? kn : en}</label>`).join('');
  const existingOccupationTypes = splitValues(details.occupationTypes);
  const fallbackOccupations = existingOccupationTypes.length ? existingOccupationTypes : occupationOptions
    .filter(([, , , category]) => account.categories.includes(category)).map(([key]) => key);
  const occupationCheckboxes = occupationOptions.map(([key, en, kn]) =>
    `<label class="occupation-option" data-search="${escape(`${en} ${kn}`.toLowerCase())}"><input type="checkbox" name="occupationChoice" value="${key}"${fallbackOccupations.includes(key) ? ' checked' : ''}> ${language === 'kn' ? kn : en}</label>`).join('');
  const yesterday = new Date(localCalendarDate() + 'T00:00:00+05:30');
  yesterday.setDate(yesterday.getDate() - 1);
  const maxBirthDate = localCalendarDate(yesterday);

  const personal = input(account, 'name', language === 'kn' ? 'ಪೂರ್ಣ ಹೆಸರು *' : 'Full name *', 'required maxlength="100" autocomplete="name"') +
    input(account, 'dateOfBirth', language === 'kn' ? 'ಜನ್ಮ ದಿನಾಂಕ *' : 'Date of birth *', `type="date" required max="${maxBirthDate}"`) +
    `<div class="profile-field"><span>${language === 'kn' ? 'ವಯಸ್ಸು' : 'Age'}</span><output id="profile-age">—</output></div>` +
    select(account, 'gender', language === 'kn' ? 'ಲಿಂಗ' : 'Gender', ['Female', 'Male', 'Non-binary', 'Prefer not to disclose', 'Other']) +
    `<label class="profile-field"><span>${language === 'kn' ? 'ನೋಂದಾಯಿತ ಇಮೇಲ್' : 'Registered email'}</span><input value="${escape(account.email)}" disabled></label>` +
    input(account, 'mobile', language === 'kn' ? 'ದೇಶ ಕೋಡ್ ಸಹಿತ ಮೊಬೈಲ್' : 'Mobile with country code', 'type="tel" placeholder="+919876543210" maxlength="16"') +
    `<label class="profile-field"><span>${language === 'kn' ? 'ಆದ್ಯತೆಯ ಭಾಷೆ *' : 'Preferred language *'}</span><select name="preferredLanguage" required><option value="">${language === 'kn' ? 'ಆಯ್ಕೆಮಾಡಿ' : 'Select'}</option><option value="en"${value(account, 'preferredLanguage') === 'en' ? ' selected' : ''}>English</option><option value="kn"${value(account, 'preferredLanguage') === 'kn' ? ' selected' : ''}>ಕನ್ನಡ</option></select></label>`;

  const location = `<label class="profile-field"><span>Country *</span><input name="country" value="India" readonly required></label>` +
    `<label class="profile-field"><span>${language === 'kn' ? 'ಪ್ರಸ್ತುತ ರಾಜ್ಯ *' : 'Current residence state *'}</span><input name="state" list="state-list" value="${escape(account.state)}" maxlength="80" autocomplete="off" required><datalist id="state-list">${stateOptions.map(item => `<option value="${item}">`).join('')}</datalist></label>` +
    `<label class="profile-field"><span>${language === 'kn' ? 'ಜಿಲ್ಲೆ *' : 'District *'}</span><input name="district" list="district-list" value="${escape(account.district)}" maxlength="80" autocomplete="off" required><datalist id="district-list"></datalist><small id="district-help"></small></label>` +
    select(account, 'domicileState', language === 'kn' ? 'ವಾಸಸ್ಥಳದ ರಾಜ್ಯ' : 'Domicile state', stateOptions) +
    `<label class="profile-field"><span>${language === 'kn' ? 'ತಾಲೂಕು ಅಥವಾ ಉಪಜಿಲ್ಲೆ' : 'Taluk or subdistrict'}</span><input name="taluk" list="taluk-list" value="${escape(details.taluk ?? '')}" maxlength="80"><datalist id="taluk-list"></datalist><small id="taluk-help"></small></label>` +
    `<label class="profile-field"><span>${language === 'kn' ? 'ನಗರ, ಪಟ್ಟಣ ಅಥವಾ ಗ್ರಾಮ' : 'City, town or village'}</span><input name="locality" list="locality-list" value="${escape(details.locality ?? '')}" maxlength="120"><datalist id="locality-list"></datalist><small id="locality-help"></small></label>` +
    input(account, 'pinCode', language === 'kn' ? 'ಪಿನ್ ಕೋಡ್' : 'PIN code', 'inputmode="numeric" pattern="[1-9][0-9]{5}" maxlength="6"') +
    select(account, 'residenceType', language === 'kn' ? 'ವಾಸಸ್ಥಳದ ಪ್ರಕಾರ' : 'Residence type', ['Rural', 'Urban', 'Prefer not to disclose']);

  const education = select(account, 'educationLevel', language === 'kn' ? 'ಪ್ರಸ್ತುತ ಶಿಕ್ಷಣ ಮಟ್ಟ' : 'Current education level', educationLevels) +
    input(account, 'highestQualification', language === 'kn' ? 'ಪೂರ್ಣಗೊಳಿಸಿದ ಉನ್ನತ ಅರ್ಹತೆ' : 'Highest completed qualification', 'maxlength="100"') +
    `<label class="profile-field"><span>${language === 'kn' ? 'ಪದವಿ ಅಥವಾ ಅರ್ಹತೆ' : 'Degree or qualification'}</span><input name="degree" list="degree-list" value="${escape(details.degree ?? details.course ?? '')}" maxlength="100"><datalist id="degree-list"></datalist></label>` +
    `<label class="profile-field"><span>${language === 'kn' ? 'ಕೋರ್ಸ್ ಅಥವಾ ವಿಶೇಷತೆ' : 'Course or specialization'}</span><input name="specialization" list="specialization-list" value="${escape(details.specialization ?? '')}" maxlength="120"><datalist id="specialization-list"></datalist></label>` +
    input(account, 'institution', language === 'kn' ? 'ಶಿಕ್ಷಣ ಸಂಸ್ಥೆ' : 'Institution', 'maxlength="160" autocomplete="organization"') +
    select(account, 'institutionStatus', language === 'kn' ? 'ಸಂಸ್ಥೆಯ ಆಯ್ಕೆ' : 'Institution selection status', ['verified-directory', 'not-listed-manual']) +
    input(account, 'institutionState', language === 'kn' ? 'ಸಂಸ್ಥೆಯ ರಾಜ್ಯ' : 'Institution state', 'maxlength="80"') +
    input(account, 'institutionDistrict', language === 'kn' ? 'ಸಂಸ್ಥೆಯ ಜಿಲ್ಲೆ' : 'Institution district', 'maxlength="80"') +
    select(account, 'institutionType', language === 'kn' ? 'ಸಂಸ್ಥೆಯ ಪ್ರಕಾರ' : 'Institution type', ['School', 'PU college', 'ITI', 'Polytechnic', 'College', 'University', 'Research institution', 'Other']) +
    input(account, 'affiliatingUniversity', language === 'kn' ? 'ಸಂಯೋಜಿತ ವಿಶ್ವವಿದ್ಯಾಲಯ' : 'Affiliating university', 'maxlength="160"') +
    input(account, 'academicYear', language === 'kn' ? 'ಪ್ರಸ್ತುತ ಶೈಕ್ಷಣಿಕ ವರ್ಷ' : 'Current academic year', 'placeholder="2026-27" maxlength="20"') +
    input(account, 'admissionYear', language === 'kn' ? 'ಪ್ರವೇಶ ವರ್ಷ' : 'Admission year', 'inputmode="numeric" maxlength="4"') +
    input(account, 'graduationYear', language === 'kn' ? 'ನಿರೀಕ್ಷಿತ ಪದವಿ ವರ್ಷ' : 'Expected graduation year', 'inputmode="numeric" maxlength="4"') +
    input(account, 'yearOfStudy', language === 'kn' ? 'ಅಧ್ಯಯನದ ವರ್ಷ' : 'Year of study', 'maxlength="20"') +
    input(account, 'semester', language === 'kn' ? 'ಸೆಮಿಸ್ಟರ್' : 'Semester', 'type="number" min="1" max="12"') +
    input(account, 'percentage', language === 'kn' ? 'ಶೇಕಡಾವಾರು' : 'Percentage', 'type="number" min="0" max="100" step="0.01"') +
    input(account, 'cgpa', 'CGPA', 'type="number" min="0" max="100" step="0.01"') +
    select(account, 'cgpaScale', language === 'kn' ? 'CGPA ಮಾಪಕ' : 'CGPA scale', ['4', '5', '10', '100']) +
    input(account, 'attendance', language === 'kn' ? 'ಹಾಜರಾತಿ ಶೇಕಡಾವಾರು' : 'Attendance percentage', 'type="number" min="0" max="100" step="0.01"') +
    select(account, 'studyMode', language === 'kn' ? 'ಅಧ್ಯಯನ ವಿಧಾನ' : 'Mode of study', ['Regular full-time', 'Regular part-time', 'Distance', 'Online', 'Other']) +
    select(account, 'studentResidence', language === 'kn' ? 'ವಿದ್ಯಾರ್ಥಿ ವಾಸಸ್ಥಿತಿ' : 'Student residence', ['Hostel resident', 'Day scholar', 'Other']);

  const eligibility = `<p class="profile-help">${t.optional}</p>` +
    select(account, 'socialCategory', language === 'kn' ? 'ಕೇಂದ್ರ ಸಾಮಾಜಿಕ ವರ್ಗ' : 'Central social category', ['General', 'EWS', 'OBC', 'SC', 'ST', 'Prefer not to disclose']) +
    select(account, 'karnatakaCategory', language === 'kn' ? 'ಕರ್ನಾಟಕ ಮೀಸಲಾತಿ ವರ್ಗ' : 'Karnataka reservation category', ['1', '2A', '2B', '3A', '3B', 'SC', 'ST', 'General', 'Not applicable', 'Prefer not to disclose']) +
    input(account, 'annualIncome', language === 'kn' ? 'ವಾರ್ಷಿಕ ಕುಟುಂಬ ಆದಾಯ (₹)' : 'Annual family income (₹)', 'type="number" min="0" step="1"') +
    yesNo(account, 'incomeCertificate', language === 'kn' ? 'ಆದಾಯ ಪ್ರಮಾಣಪತ್ರ ಲಭ್ಯವಿದೆಯೇ?' : 'Income certificate available?') +
    yesNo(account, 'domicileCertificate', language === 'kn' ? 'ವಾಸಸ್ಥಳ ಪ್ರಮಾಣಪತ್ರ ಲಭ್ಯವಿದೆಯೇ?' : 'Domicile certificate available?') +
    yesNoSure(account, 'existingBenefitStatus', language === 'kn' ? 'ನೀವು ಈಗ ಯಾವುದೇ ವಿದ್ಯಾರ್ಥಿವೇತನ ಅಥವಾ ಸರ್ಕಾರಿ ಪ್ರಯೋಜನ ಪಡೆಯುತ್ತಿದ್ದೀರಾ?' : 'Are you currently receiving any scholarship or government benefit?') +
    `<div class="profile-field existing-benefits" id="existing-benefits-panel" hidden><span>${language === 'kn' ? 'ಪಡೆಯುತ್ತಿರುವ ಪ್ರಯೋಜನಗಳನ್ನು ಆಯ್ಕೆಮಾಡಿ' : 'Select benefits you currently receive'}</span><small>${language === 'kn' ? 'ನಕಲಿ ಅಥವಾ ಸಂಘರ್ಷದ ಪ್ರಯೋಜನ ನಿಯಮಗಳನ್ನು ಪರಿಶೀಲಿಸಲು ಇದನ್ನು ಕೇಳುತ್ತೇವೆ.' : 'We ask this to check duplicate-benefit and conflict rules.'}</small><input id="existing-benefits-search" type="search" placeholder="${language === 'kn' ? 'ಪ್ರಯೋಜನಗಳನ್ನು ಹುಡುಕಿ' : 'Search benefits'}"><select id="existing-benefits-options" multiple size="6" aria-label="Existing benefits"></select></div>` +
    input(account, 'otherBenefit', language === 'kn' ? 'ಪಟ್ಟಿಯಲ್ಲಿ ಇಲ್ಲದ ಇತರೆ ಪ್ರಯೋಜನ' : 'Other benefit not listed', 'maxlength="160"');

  const farmer = select(account, 'farmerType', language === 'kn' ? 'ರೈತರ ಪ್ರಕಾರ *' : 'Type of farmer *', farmerTypes) +
    select(account, 'landOwnership', 'Agricultural land', ['Owned', 'Leased', 'Household-owned', 'None', 'Prefer not to disclose']) +
    input(account, 'landArea', language === 'kn' ? 'ನೀವು ಎಷ್ಟು ಕೃಷಿ ಭೂಮಿಯನ್ನು ಹೊಂದಿದ್ದೀರಿ ಅಥವಾ ಬೆಳೆಸುತ್ತೀರಿ?' : 'How much agricultural land do you own or cultivate?', 'type="number" min="0" step="0.01"') +
    select(account, 'landUnit', 'Land unit', ['Acre', 'Gunta', 'Hectare', 'Square metre', 'Other']) +
    multiCheck(account, 'agricultureTypes', language === 'kn' ? 'ನೀವು ಮಾಡುವ ಕೃಷಿ ಚಟುವಟಿಕೆಗಳು' : 'Types of agriculture', agricultureTypes) +
    select(account, 'irrigation', 'Irrigation', ['Rainfed Farming', 'Irrigated Farming', 'Both', 'Not Sure', 'Not applicable']) +
    multiCheck(account, 'irrigationSources', 'Irrigation sources', irrigationSources) +
    multiCheck(account, 'crops', language === 'kn' ? 'ನೀವು ಯಾವ ಬೆಳೆಗಳನ್ನು ಬೆಳೆಯುತ್ತೀರಿ?' : 'What crops do you grow?', cropOptions, t.cropHelp) +
    yesNo(account, 'farmerRegistration', 'Farmer registration available?') +
    yesNo(account, 'fruitsRegistration', 'FRUITS registration available?') +
    yesNoSure(account, 'livestockStatus', language === 'kn' ? 'ನೀವು ಪ್ರಾಣಿಗಳನ್ನು ಹೊಂದಿದ್ದೀರಾ ಅಥವಾ ಸಾಕುತ್ತೀರಾ?' : 'Do you own or rear any animals?') +
    multiCheck(account, 'livestockTypes', language === 'kn' ? 'ಪ್ರಾಣಿಗಳ ಪ್ರಕಾರ' : 'Animal types', livestockOptions);

  const labour = input(account, 'workType', 'Type of work', 'maxlength="100"') + input(account, 'employmentSector', 'Employment sector', 'maxlength="80"') +
    select(account, 'employmentOrganization', 'Employment organization', ['Organized', 'Unorganized', 'Not sure']) +
    yesNo(account, 'labourCard', 'Labour card available?') + yesNo(account, 'welfareBoardRegistration', 'Welfare board registration available?') +
    yesNo(account, 'eshramRegistration', 'e-Shram registration available?');

  const business = input(account, 'businessType', 'Business or self-employment type', 'maxlength="100"') +
    select(account, 'businessStage', 'Business stage', ['Planning', 'New business', 'Operating business', 'Expanding business', 'Other']);

  const preferences = select(account, 'preferredTheme', language === 'kn' ? 'ಬೆಳಕು ಅಥವಾ ಕತ್ತಲೆ ರೂಪ' : 'Choose light or dark appearance', ['system', 'light', 'dark']) +
    yesNo(account, 'emailReminders', language === 'kn' ? 'ಇಮೇಲ್ ಜ್ಞಾಪನೆಗಳು' : 'Send deadline reminders by email') + yesNo(account, 'pushNotifications', language === 'kn' ? 'ಪುಷ್ ಜ್ಞಾಪನೆಗಳು' : 'Show phone or browser reminders') +
    yesNo(account, 'localReminders', language === 'kn' ? 'ಆಂಡ್ರಾಯ್ಡ್ ಜ್ಞಾಪನೆಗಳು' : 'Show Android reminders') + yesNo(account, 'voiceAssistance', language === 'kn' ? 'ಮಾತನಾಡಿ ಉತ್ತರಿಸಲು ಅವಕಾಶ' : 'Let me answer by speaking') +
    yesNo(account, 'spokenInstructions', language === 'kn' ? 'ಸೂಚನೆಗಳನ್ನು ಓದಿ ಹೇಳಿ' : 'Read instructions aloud') + select(account, 'textSize', language === 'kn' ? 'ಪಠ್ಯ ದೊಡ್ಡದಾಗಿಸಿ' : 'Make text bigger', ['normal', 'large', 'extra-large']) +
    select(account, 'speechRate', language === 'kn' ? 'ಮಾತಿನ ವೇಗ' : 'Speaking speed', ['0.75', '1', '1.25', '1.5']) + yesNo(account, 'reducedMotion', language === 'kn' ? 'ಚಲನೆಯನ್ನು ಕಡಿಮೆ ಮಾಡಿ' : 'Reduce moving effects');

  const suggestions = profileSuggestions(account);
  const hasDraft = Object.keys(details).length > 0 || account.state || account.district || account.categories.length;
  const view = `<section id="profile-view"${onboarding ? ' hidden' : ''}>
    <dl class="profile-summary">${summaryValue(t.personal, account.name)}${summaryValue('Email', account.email)}
      ${summaryValue(t.categories, categoryLabels.join(', '))}${summaryValue(t.location, [account.district, account.state].filter(Boolean).join(', '))}
      ${account.categories.includes('student') ? summaryValue(t.education, [details.degree || details.course, details.educationLevel || details.education, details.institution].filter(Boolean).join(' · ')) : ''}</dl>
    <button type="button" class="action" id="edit-profile">${t.edit}</button></section>`;

  const avatar = account.has_profile_photo
    ? `<img class="profile-avatar profile-avatar-image" src="/api/profile-photo" alt="${language === 'kn' ? 'ಪ್ರೊಫೈಲ್ ಚಿತ್ರ' : 'Profile photograph'}">`
    : `<div class="profile-avatar" aria-label="Profile initials">${escape(initials)}</div>`;
  return `<div class="profile-hero">${avatar}<div>
      <h1>${escape(account.name)}</h1><p>${escape(account.email)} · ${t.verified}</p>
      <label for="profile-progress">${t.completion}: ${completion}%</label><progress id="profile-progress" max="100" value="${completion}">${completion}%</progress>
      <div class="profile-photo-actions"><input id="profile-photo-input" type="file" accept="image/jpeg,image/png" aria-label="${language === 'kn' ? 'ಪ್ರೊಫೈಲ್ ಚಿತ್ರ ಆಯ್ಕೆಮಾಡಿ' : 'Choose profile photograph'}">
      <button class="secondary-action" id="upload-profile-photo" type="button">${account.has_profile_photo ? (language === 'kn' ? 'ಚಿತ್ರ ಬದಲಿಸಿ ಮತ್ತು ಕತ್ತರಿಸಿ' : 'Change and crop photo') : (language === 'kn' ? 'ಚಿತ್ರ ಆಯ್ಕೆಮಾಡಿ ಮತ್ತು ಕತ್ತರಿಸಿ' : 'Choose and crop photo')}</button>
      ${account.has_profile_photo ? `<button class="secondary-action" id="remove-profile-photo" type="button">${language === 'kn' ? 'ಚಿತ್ರ ತೆಗೆದುಹಾಕಿ' : 'Remove photo'}</button>` : ''}</div>
      <p class="profile-help">${t.photoHelp}</p><p id="profile-photo-status" class="profile-help" role="status"></p></div></div>
    <dialog id="profile-photo-crop" class="photo-crop-dialog"><form method="dialog"><h2>${t.cropPhoto}</h2><p>${language === 'kn' ? 'ಚಿತ್ರವನ್ನು ಎಳೆಯಿರಿ ಮತ್ತು ಜೂಮ್ ಬಳಸಿ ಸರಿಹೊಂದಿಸಿ.' : 'Drag the image and use zoom to position it.'}</p><canvas id="profile-photo-canvas" width="512" height="512"></canvas>
      <label>${language === 'kn' ? 'ಜೂಮ್' : 'Zoom'}<input id="profile-photo-zoom" type="range" min="1" max="3" step="0.01" value="1"></label>
      <div class="source-links"><button class="action" id="confirm-profile-photo" type="button">${t.cropSave}</button><button class="secondary-action" value="cancel">${t.cancel}</button></div></form></dialog>
    ${suggestions.length ? `<ul class="profile-suggestions">${suggestions.map(item => `<li>${escape(item)}</li>`).join('')}</ul>` : ''}
    ${onboarding ? `<section class="profile-welcome" id="profile-welcome"><span class="eyebrow">${language === 'kn' ? 'ಸ್ವಾಗತ' : 'Welcome'}</span><h2>${language === 'kn' ? `ನಮಸ್ಕಾರ, ${escape(account.name)}` : `Welcome, ${escape(account.name)}`}</h2>
      <p>${t.matchingNotice}</p><label class="inline-check"><input id="enable-spoken-setup" type="checkbox"${details.spokenInstructions === 'yes' ? ' checked' : ''}> ${language === 'kn' ? 'ಆ್ಯಪ್ ಸೂಚನೆಗಳನ್ನು ಓದಿ ಹೇಳಿ ಮಾರ್ಗದರ್ಶನ ನೀಡಬೇಕೇ?' : 'Would you like the app to read instructions aloud and guide you?'}</label>
      <button class="action" id="start-profile" type="button">${hasDraft ? (language === 'kn' ? 'ನನ್ನ ಪ್ರೊಫೈಲ್ ಮುಂದುವರಿಸಿ' : 'Continue My Profile') : (language === 'kn' ? 'ನನ್ನ ಪ್ರೊಫೈಲ್ ಪ್ರಾರಂಭಿಸಿ' : 'Start My Profile')}</button></section>` : ''}
    ${view}
    <form id="profile-form" hidden novalidate>
      <div class="profile-data-notice"><strong>${t.required}</strong><p>${t.matchingNotice}</p></div>
      ${onboarding ? `<div class="profile-wizard-status"><div><strong id="profile-step-title"></strong><span id="profile-step-count"></span></div><progress id="profile-step-progress" max="100" value="0">0%</progress>
        <div class="source-links"><button class="secondary-action" id="read-profile-step" type="button">🔊 ${language === 'kn' ? 'ಈ ಹಂತ ಓದಿ' : 'Read this step'}</button><button class="secondary-action" id="voice-profile-answer" type="button">🎙 ${language === 'kn' ? 'ಉತ್ತರ ಹೇಳಿ' : 'Answer by voice'}</button></div><p id="profile-voice-confirm" role="status"></p></div>` : ''}
      ${section(t.personal, personal)}
      ${section(t.location, location)}
      ${section(t.categories, `<fieldset class="profile-choice-group"><legend>${t.occupationQuestion} *</legend><input id="occupation-search" type="search" placeholder="${language === 'kn' ? 'ಉದ್ಯೋಗ ಹುಡುಕಿ' : 'Search occupations'}"><div class="category-grid">${occupationCheckboxes}</div></fieldset>
        <label class="profile-field"><span>${language === 'kn' ? 'ಇತರೆ ಉದ್ಯೋಗ' : 'Other occupation'}</span><input name="occupationOther" value="${escape(details.occupationOther ?? '')}" maxlength="100"></label>
        <fieldset class="profile-choice-group"><legend>${t.beneficiaryQuestion}</legend><div class="category-grid">${beneficiaryCheckboxes}</div></fieldset>`, 'profile-categories')}
      ${section(t.education, education, '', 'student')}
      ${section(t.eligibility, eligibility)}
      ${section(t.farmer, farmer, '', 'farmer agricultural-worker')}
      ${section(t.labour, labour, '', 'labourer construction-worker')}
      ${section(t.business, business, '', 'entrepreneur self-employed')}
      ${section(language === 'kn' ? 'ಅಂಗವಿಕಲತೆ ಮಾಹಿತಿ' : 'Disability information',
        input(account, 'disabilityPercentage', language === 'kn' ? 'ಅಂಗವೈಕಲ್ಯ ಶೇಕಡಾವಾರು' : 'Disability percentage', 'type="number" min="0" max="100" step="0.01"') +
        yesNo(account, 'disabilityCertificate', language === 'kn' ? 'ಅಂಗವೈಕಲ್ಯ ಪ್ರಮಾಣಪತ್ರ ಲಭ್ಯವಿದೆಯೇ?' : 'Disability certificate available?'), '', 'disability')}
      ${section(t.preferences, preferences)}
      <div class="profile-form-actions">${onboarding ? `<button class="secondary-action" type="button" id="previous-profile-step">← ${language === 'kn' ? 'ಹಿಂದೆ' : 'Back'}</button><button class="action" type="button" id="next-profile-step">${language === 'kn' ? 'ಮುಂದೆ' : 'Next'} →</button>` : ''}<button class="action" id="complete-profile" type="submit">${onboarding ? (language === 'kn' ? 'ಪರಿಶೀಲಿಸಿ ಮತ್ತು ಪ್ರೊಫೈಲ್ ಪೂರ್ಣಗೊಳಿಸಿ' : 'Review and complete profile') : t.save}</button><button class="secondary-action" type="button" id="save-profile-draft">${language === 'kn' ? 'ಕರಡು ಉಳಿಸಿ' : 'Save draft'}</button>${onboarding ? '' : `<button class="secondary-action" type="button" id="cancel-profile">${t.cancel}</button>`}</div>
      <p class="profile-help">${t.source}: <a href="${locationSource.url}" target="_blank" rel="noopener">${locationSource.name}</a> · <a href="${districtLocationSource.url}" target="_blank" rel="noopener">${districtLocationSource.name}</a> · Institution directory: <a href="${institutionSource.url}" target="_blank" rel="noopener">AISHE</a></p>
    </form>`;
}

export function bindProfileEditor(form, account, language) {
  const welcome = document.querySelector('#profile-welcome');
  const start = document.querySelector('#start-profile');
  const wizard = Boolean(welcome);
  const state = form.elements.namedItem('state');
  const district = form.elements.namedItem('district');
  const districtList = form.querySelector('#district-list');
  const districtHelp = form.querySelector('#district-help');
  const taluk = form.elements.namedItem('taluk');
  const talukList = form.querySelector('#taluk-list');
  const talukHelp = form.querySelector('#taluk-help');
  const locality = form.elements.namedItem('locality');
  const localityList = form.querySelector('#locality-list');
  const localityHelp = form.querySelector('#locality-help');
  const education = form.elements.namedItem('educationLevel');
  const degree = form.elements.namedItem('degree');
  const degreeList = form.querySelector('#degree-list');
  const specialization = form.elements.namedItem('specialization');
  const specializationList = form.querySelector('#specialization-list');
  const birth = form.elements.namedItem('dateOfBirth');
  const age = form.querySelector('#profile-age');
  const benefitStatus = form.elements.namedItem('existingBenefitStatus');
  const benefitPanel = form.querySelector('#existing-benefits-panel');
  const benefitOptions = form.querySelector('#existing-benefits-options');
  const benefitSearch = form.querySelector('#existing-benefits-search');
  const occupationSearch = form.querySelector('#occupation-search');
  const livestockStatus = form.elements.namedItem('livestockStatus');
  const livestockTypes = form.querySelector('#profile-multi-livestockTypes');
  const irrigation = form.elements.namedItem('irrigation');
  const irrigationSourcesPanel = form.querySelector('#profile-multi-irrigationSources');
  const wizardSections = [...form.querySelectorAll('.profile-section')];
  const previousStep = form.querySelector('#previous-profile-step');
  const nextStep = form.querySelector('#next-profile-step');
  const complete = form.querySelector('#complete-profile');
  const stepTitle = form.querySelector('#profile-step-title');
  const stepCount = form.querySelector('#profile-step-count');
  const stepProgress = form.querySelector('#profile-step-progress');
  let stepIndex = 0;

  function relevantSections() { return wizardSections.filter(section => section.dataset.relevant !== 'false'); }
  function showWizardStep(requested = stepIndex) {
    if (!wizard || form.hidden) return;
    const sections = relevantSections(); stepIndex = Math.max(0, Math.min(requested, sections.length - 1));
    for (const section of wizardSections) section.hidden = section !== sections[stepIndex];
    const current = sections[stepIndex]; const position = stepIndex + 1;
    stepTitle.textContent = current.querySelector('h2')?.textContent ?? '';
    stepCount.textContent = ` ${position}/${sections.length}`; stepProgress.value = Math.round(position * 100 / sections.length);
    previousStep.disabled = stepIndex === 0; nextStep.hidden = stepIndex === sections.length - 1; complete.hidden = stepIndex !== sections.length - 1;
    current.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
  function stepError(section) {
    const checks = [
      ['name', value => Boolean(value.trim())], ['dateOfBirth', value => validDateOfBirth(value)],
      ['preferredLanguage', Boolean], ['state', value => Boolean(value.trim())], ['district', value => Boolean(value.trim())]
    ];
    for (const [name, valid] of checks) {
      const field = form.elements.namedItem(name); if (field && section.contains(field) && !valid(field.value)) return name === 'dateOfBirth' ? ['dateOfBirth', language === 'kn' ? 'ಸರಿಯಾದ ಜನ್ಮ ದಿನಾಂಕ ನಮೂದಿಸಿ.' : 'Please enter a valid date of birth.'] : [name, language === 'kn' ? 'ಈ ಅಗತ್ಯ ಮಾಹಿತಿಯನ್ನು ಪೂರ್ಣಗೊಳಿಸಿ.' : 'Please complete this required information.'];
    }
    if (section.classList.contains('profile-categories') && !new FormData(form).getAll('occupationChoice').length) return ['occupationTypes', language === 'kn' ? 'ನೀವು ಈಗ ಏನು ಮಾಡುತ್ತೀರಿ ಎಂದು ಆಯ್ಕೆಮಾಡಿ.' : 'Please select what you currently do.'];
    if (section.dataset.profileCategories?.includes('student') && !education.value) return ['educationLevel', language === 'kn' ? 'ಪ್ರಸ್ತುತ ಶಿಕ್ಷಣ ಮಟ್ಟ ಆಯ್ಕೆಮಾಡಿ.' : 'Please select your current education level.'];
    if (section.dataset.profileCategories?.includes('farmer') && !form.elements.namedItem('farmerType').value) return ['farmerType', language === 'kn' ? 'ರೈತರ ಪ್ರಕಾರ ಆಯ್ಕೆಮಾಡಿ.' : 'Please select the type of farmer.'];
    return null;
  }

  function updateDistricts(reset = false) {
    const options = districtsByState[state.value] ?? [];
    districtList.replaceChildren(...options.map(name => Object.assign(document.createElement('option'), { value: name })));
    districtHelp.textContent = options.length ? (language === 'kn' ? 'ಆಯ್ದ ರಾಜ್ಯದ ಅಧಿಕೃತ ಜಿಲ್ಲೆಗಳು.' : 'Official districts for the selected state.')
      : (language === 'kn' ? 'ಈ ರಾಜ್ಯದ ಜಿಲ್ಲೆ ಡೇಟಾ ಇನ್ನೂ ಆಮದು ಆಗಿಲ್ಲ; ಕೈಯಾರೆ ನಮೂದಿಸಿ.' : 'District data for this state is not imported yet; enter it manually.');
    if (reset) district.value = '';
    updateTaluks(reset);
  }
  function updateTaluks(reset = false) {
    const options = state.value === 'Karnataka' ? taluksByDistrict[district.value] ?? [] : [];
    talukList.replaceChildren(...options.map(name => Object.assign(document.createElement('option'), { value: name })));
    talukHelp.textContent = options.length
      ? (language === 'kn' ? 'ದಕ್ಷಿಣ ಕನ್ನಡ ಜಿಲ್ಲಾಡಳಿತದಿಂದ ಪರಿಶೀಲಿಸಿದ ತಾಲೂಕುಗಳು.' : 'Taluks verified from the Dakshina Kannada district administration.')
      : (language === 'kn' ? 'ಈ ಜಿಲ್ಲೆಗೆ ತಾಲೂಕು ಪಟ್ಟಿ ಇನ್ನೂ ಲಭ್ಯವಿಲ್ಲ; ಕೈಯಾರೆ ನಮೂದಿಸಬಹುದು.' : 'A verified taluk list is not available for this district yet; you may enter it manually.');
    if (reset) taluk.value = '';
    updateLocalities(reset);
  }
  function updateLocalities(reset = false) {
    const options = localitiesByTaluk[taluk.value] ?? [];
    localityList.replaceChildren(...options.map(name => Object.assign(document.createElement('option'), { value: name })));
    localityHelp.textContent = options.length
      ? (language === 'kn' ? 'ಬೆಂಬಲಿತ ಪಟ್ಟಣ/ನಗರ ಆಯ್ಕೆಗಳು. ಗ್ರಾಮ ಪಟ್ಟಿ ಪೂರ್ಣವಾಗಿಲ್ಲ; ಕೈಯಾರೆ ನಮೂದಿಸಬಹುದು.' : 'Supported city/town choices. Village coverage is not complete; manual entry is allowed.')
      : (language === 'kn' ? 'ಸ್ಥಳವನ್ನು ಕೈಯಾರೆ ನಮೂದಿಸಿದರೆ ಅದು ಪರಿಶೀಲಿಸದ ನಮೂದು ಆಗಿರುತ್ತದೆ.' : 'A manually entered locality is kept as unverified profile information.');
    if (reset) locality.value = '';
  }
  function updateDegrees(reset = false) {
    const options = degreesByLevel[education.value] ?? ['Other'];
    degreeList.replaceChildren(...options.map(name => Object.assign(document.createElement('option'), { value: name })));
    if (reset) { degree.value = ''; specialization.value = ''; }
    updateSpecializations();
  }
  function updateSpecializations(reset = false) {
    const options = specializationsByDegree[degree.value] ?? ['Other'];
    specializationList.replaceChildren(...options.map(name => Object.assign(document.createElement('option'), { value: name })));
    if (reset) specialization.value = '';
  }
  function updateAge() {
    age.value = ageFromDateOfBirth(birth.value) ?? '—';
  }
  function updateSections() {
    const selected = new Set(new FormData(form).getAll('categories'));
    for (const choice of new FormData(form).getAll('occupationChoice')) {
      const category = occupationOptions.find(([key]) => key === choice)?.[3];
      if (category) selected.add(category);
    }
    for (const section of form.querySelectorAll('[data-profile-categories]')) {
      const relevant = section.dataset.profileCategories.split(' ').some(category => selected.has(category));
      section.dataset.relevant = String(relevant);
      if (!wizard) section.hidden = !relevant;
      for (const control of section.querySelectorAll('input,select')) control.disabled = !relevant;
    }
    showWizardStep();
  }

  async function loadBenefits() {
    try {
      const response = await fetch('/api/opportunities');
      if (!response.ok) return;
      const { opportunities } = await response.json();
      const selected = new Set(splitValues(account.details?.existingBenefits));
      benefitOptions.replaceChildren(...opportunities.map(record => Object.assign(document.createElement('option'), {
        value: record.slug, textContent: record.title + ' — ' + record.provider, selected: selected.has(record.slug)
      })));
    } catch { /* Manual fallback remains available. */ }
  }
  function updateBenefitPanel() { benefitPanel.hidden = benefitStatus.value !== 'yes'; }
  function updateFarmerQuestions() {
    livestockTypes.hidden = livestockStatus.value !== 'yes';
    irrigationSourcesPanel.hidden = !['Irrigated Farming', 'Both'].includes(irrigation.value);
  }
  occupationSearch.addEventListener('input', () => {
    const query = occupationSearch.value.trim().toLowerCase();
    for (const option of form.querySelectorAll('.occupation-option')) option.hidden = Boolean(query) && !option.dataset.search.includes(query);
  });
  benefitSearch.addEventListener('input', () => {
    const query = benefitSearch.value.trim().toLowerCase();
    for (const option of benefitOptions.options) option.hidden = Boolean(query) && !option.textContent.toLowerCase().includes(query);
  });

  state.addEventListener('change', () => updateDistricts(true));
  district.addEventListener('change', () => updateTaluks(true));
  taluk.addEventListener('change', () => updateLocalities(true));
  education.addEventListener('change', () => updateDegrees(true));
  degree.addEventListener('change', () => updateSpecializations(true));
  birth.addEventListener('change', updateAge);
  benefitStatus.addEventListener('change', updateBenefitPanel);
  livestockStatus.addEventListener('change', updateFarmerQuestions);
  irrigation.addEventListener('change', updateFarmerQuestions);
  for (const checkbox of form.querySelectorAll('input[name=categories]')) checkbox.addEventListener('change', updateSections);
  for (const checkbox of form.querySelectorAll('input[name=occupationChoice]')) checkbox.addEventListener('change', updateSections);
  if (wizard) {
    start.onclick = () => {
      welcome.hidden = true; form.hidden = false;
      const spoken = document.querySelector('#enable-spoken-setup').checked;
      form.elements.namedItem('spokenInstructions').value = spoken ? 'yes' : (form.elements.namedItem('spokenInstructions').value || 'no');
      form.elements.namedItem('voiceAssistance').value = spoken ? 'yes' : (form.elements.namedItem('voiceAssistance').value || 'no');
      const resumeAt = relevantSections().findIndex(section => stepError(section));
      showWizardStep(resumeAt < 0 ? 0 : resumeAt);
    };
    previousStep.onclick = () => showWizardStep(stepIndex - 1);
    nextStep.onclick = () => { const error = stepError(relevantSections()[stepIndex]); if (error) return focusProfileField(form, ...error); showWizardStep(stepIndex + 1); };
    const read = form.querySelector('#read-profile-step'); const voice = form.querySelector('#voice-profile-answer'); const voiceStatus = form.querySelector('#profile-voice-confirm');
    read.onclick = () => { if (!('speechSynthesis' in window)) return; const speech = new SpeechSynthesisUtterance(relevantSections()[stepIndex].innerText); speech.lang = language === 'kn' ? 'kn-IN' : 'en-IN'; speechSynthesis.cancel(); speechSynthesis.speak(speech); };
    const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!Recognition) voice.hidden = true;
    else voice.onclick = () => {
      const target = [...relevantSections()[stepIndex].querySelectorAll('input:not([type=checkbox]):not([type=date]),textarea')].find(field => !field.disabled && !field.readOnly && !field.value);
      if (!target) { voiceStatus.textContent = language === 'kn' ? 'ಈ ಹಂತದಲ್ಲಿ ಧ್ವನಿಯಿಂದ ತುಂಬಬಹುದಾದ ಖಾಲಿ ಮಾಹಿತಿ ಇಲ್ಲ.' : 'There is no empty text answer on this step.'; return; }
      const recognition = new Recognition(); recognition.lang = language === 'kn' ? 'kn-IN' : 'en-IN'; voice.disabled = true;
      recognition.onresult = event => { const heard = event.results[0][0].transcript.trim(); voiceStatus.replaceChildren(document.createTextNode((language === 'kn' ? 'ಕೇಳಿದ್ದು: ' : 'Heard: ') + heard + ' ')); const confirm = document.createElement('button'); confirm.type = 'button'; confirm.className = 'action'; confirm.textContent = language === 'kn' ? 'ದೃಢೀಕರಿಸಿ' : 'Confirm'; confirm.onclick = () => { target.value = heard; target.dispatchEvent(new Event('change', { bubbles: true })); voiceStatus.textContent = ''; target.focus(); }; voiceStatus.append(confirm); };
      recognition.onerror = () => { voiceStatus.textContent = language === 'kn' ? 'ಧ್ವನಿ ಲಭ್ಯವಿಲ್ಲ. ಆಯ್ಕೆ ಅಥವಾ ಟೈಪಿಂಗ್ ಬಳಸಿ.' : 'Voice is unavailable. Use the selectable controls or type instead.'; };
      recognition.onend = () => { voice.disabled = false; }; recognition.start();
    };
  }
  updateDistricts(); updateDegrees(); updateSpecializations(); updateAge(); updateSections(); updateBenefitPanel(); updateFarmerQuestions(); loadBenefits();
}

export function bindProfilePhoto(language, refresh) {
  const input = document.querySelector('#profile-photo-input');
  const upload = document.querySelector('#upload-profile-photo');
  const remove = document.querySelector('#remove-profile-photo');
  const status = document.querySelector('#profile-photo-status');
  const dialog = document.querySelector('#profile-photo-crop');
  const canvas = document.querySelector('#profile-photo-canvas');
  const zoom = document.querySelector('#profile-photo-zoom');
  const confirm = document.querySelector('#confirm-profile-photo');
  if (!input || !upload) return;
  const context = canvas.getContext('2d');
  let image; let objectUrl; let scale = 1; let offsetX = 0; let offsetY = 0; let dragging = false; let lastX = 0; let lastY = 0;
  const draw = () => {
    if (!image) return;
    const base = Math.max(canvas.width / image.naturalWidth, canvas.height / image.naturalHeight);
    const width = image.naturalWidth * base * scale; const height = image.naturalHeight * base * scale;
    const maxX = Math.max(0, (width - canvas.width) / 2); const maxY = Math.max(0, (height - canvas.height) / 2);
    offsetX = Math.max(-maxX, Math.min(maxX, offsetX)); offsetY = Math.max(-maxY, Math.min(maxY, offsetY));
    context.clearRect(0, 0, canvas.width, canvas.height);
    context.drawImage(image, (canvas.width - width) / 2 + offsetX, (canvas.height - height) / 2 + offsetY, width, height);
  };
  const openCropper = file => {
    if (!file || !['image/jpeg', 'image/png'].includes(file.type) || file.size > 8 * 1024 * 1024) {
      status.textContent = language === 'kn' ? '8 MB ಒಳಗಿನ JPG ಅಥವಾ PNG ಚಿತ್ರವನ್ನು ಆಯ್ಕೆಮಾಡಿ.' : 'Choose a JPG or PNG image no larger than 8 MB.';
      input.value = ''; return;
    }
    if (objectUrl) URL.revokeObjectURL(objectUrl);
    objectUrl = URL.createObjectURL(file); image = new Image();
    image.onload = () => { scale = 1; offsetX = offsetY = 0; zoom.value = '1'; draw(); dialog.showModal(); };
    image.onerror = () => { status.textContent = language === 'kn' ? 'ಈ ಚಿತ್ರವನ್ನು ಓದಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ.' : 'This image could not be read.'; };
    image.src = objectUrl;
  };
  upload.onclick = () => input.click();
  input.onchange = () => openCropper(input.files?.[0]);
  zoom.oninput = () => { scale = Number(zoom.value); draw(); };
  canvas.onpointerdown = event => { dragging = true; lastX = event.clientX; lastY = event.clientY; canvas.setPointerCapture(event.pointerId); };
  canvas.onpointermove = event => { if (!dragging) return; offsetX += event.clientX - lastX; offsetY += event.clientY - lastY; lastX = event.clientX; lastY = event.clientY; draw(); };
  canvas.onpointerup = canvas.onpointercancel = () => { dragging = false; };
  dialog.addEventListener('close', () => { if (objectUrl) { URL.revokeObjectURL(objectUrl); objectUrl = undefined; } input.value = ''; });
  confirm.onclick = async () => {
    confirm.disabled = true; status.textContent = language === 'kn' ? 'ಚಿತ್ರವನ್ನು ಉಳಿಸಲಾಗುತ್ತಿದೆ…' : 'Saving photograph…';
    try {
      const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/jpeg', .86));
      if (!blob) throw new Error('crop_failed');
      const response = await fetch('/api/profile-photo', { method: 'POST', headers: { 'Content-Type': 'image/jpeg' }, body: blob });
      if (!response.ok) throw new Error((await response.json()).error);
      dialog.close(); await refresh();
    } catch {
      status.textContent = language === 'kn' ? 'ಚಿತ್ರವನ್ನು ಉಳಿಸಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ.' : 'The photograph could not be saved.';
      confirm.disabled = false;
    }
  };
  if (remove) remove.onclick = async () => {
    remove.disabled = true;
    try {
      const response = await fetch('/api/profile-photo', { method: 'DELETE' });
      if (!response.ok) throw new Error('remove_failed');
      await refresh();
    } catch {
      status.textContent = language === 'kn' ? 'ಚಿತ್ರವನ್ನು ತೆಗೆದುಹಾಕಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ.' : 'The photograph could not be removed.';
      remove.disabled = false;
    }
  };
}

export function collectProfile(form, existingDetails = {}) {
  const data = new FormData(form);
  const categories = new Set(data.getAll('categories'));
  const occupations = data.getAll('occupationChoice');
  for (const occupation of occupations) {
    const category = occupationOptions.find(([key]) => key === occupation)?.[3];
    if (category) categories.add(category);
  }
  const details = { ...existingDetails };
  details.occupationTypes = occupations.join('|');
  const benefitSelect = form.querySelector('#existing-benefits-options');
  details.existingBenefits = benefitSelect ? [...benefitSelect.selectedOptions].map(option => option.value).join('|') : '';
  for (const group of form.querySelectorAll('[data-multi-key]')) {
    details[group.dataset.multiKey] = [...group.querySelectorAll('input:checked')].map(control => control.value).join('|');
  }
  for (const control of form.querySelectorAll('[name]')) {
    const key = control.name;
    if (['name', 'state', 'district', 'categories', 'occupationChoice'].includes(key) || key.endsWith('Option') || control.disabled || control.type === 'checkbox') continue;
    const fieldValue = String(control.value).trim();
    if (fieldValue) details[key] = fieldValue;
    else delete details[key];
  }
  for (const key of ['occupationTypes', 'existingBenefits', 'agricultureTypes', 'irrigationSources', 'crops', 'livestockTypes']) if (!details[key]) delete details[key];
  return { name: data.get('name'), state: data.get('state'), district: data.get('district'), categories: [...categories], details };
}

export function focusProfileField(form, field, message) {
  form.querySelectorAll('.profile-field-error').forEach(node => node.classList.remove('profile-field-error'));
  const named = form.elements.namedItem(field);
  const control = named instanceof RadioNodeList ? named[0] : named;
  const target = control || (field === 'occupationTypes' ? form.querySelector('[name="occupationChoice"]') : null);
  const wrapper = target?.closest('.profile-field, fieldset') ?? target;
  wrapper?.classList.add('profile-field-error');
  target?.focus({ preventScroll: true }); wrapper?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  if (target) target.setAttribute('aria-invalid', 'true');
  const status = document.querySelector('#account-status'); if (status) status.textContent = message;
}
