import { profileCompletion, profileSuggestions } from './profile-fields.js';
import { categoryOptions, degreesByLevel, districtsByState, educationLevels, indianStates,
  specializationsByDegree, locationSource, institutionSource } from './profile-master-data.js';

const copy = {
  en: {
    edit: 'Edit profile', cancel: 'Cancel', save: 'Save changes', personal: 'Personal information',
    categories: 'Occupation and beneficiary categories', location: 'Location and domicile',
    education: 'Education information', eligibility: 'Eligibility information', farmer: 'Agricultural information',
    labour: 'Worker information', business: 'Self-employment and enterprise', preferences: 'Make the app easier to use',
    completion: 'Profile completion', verified: 'Verified email', unverifiedInstitution: 'Institution entered manually — recognition not verified',
    optional: 'Optional. Add this only when it helps an eligibility check.', source: 'Master-data source',
    photoPending: 'Profile photo storage is not enabled yet. Your initials are shown instead.'
  },
  kn: {
    edit: 'ಪ್ರೊಫೈಲ್ ಸಂಪಾದಿಸಿ', cancel: 'ರದ್ದುಮಾಡಿ', save: 'ಬದಲಾವಣೆಗಳನ್ನು ಉಳಿಸಿ', personal: 'ವೈಯಕ್ತಿಕ ಮಾಹಿತಿ',
    categories: 'ಉದ್ಯೋಗ ಮತ್ತು ಫಲಾನುಭವಿ ವರ್ಗಗಳು', location: 'ಸ್ಥಳ ಮತ್ತು ವಾಸಸ್ಥಳ', education: 'ಶಿಕ್ಷಣ ಮಾಹಿತಿ',
    eligibility: 'ಅರ್ಹತಾ ಮಾಹಿತಿ', farmer: 'ಕೃಷಿ ಮಾಹಿತಿ', labour: 'ಕಾರ್ಮಿಕ ಮಾಹಿತಿ',
    business: 'ಸ್ವಯಂ ಉದ್ಯೋಗ ಮತ್ತು ಉದ್ಯಮ', preferences: 'ಆ್ಯಪ್ ಬಳಸಲು ಸುಲಭಗೊಳಿಸಿ',
    completion: 'ಪ್ರೊಫೈಲ್ ಪೂರ್ಣತೆ', verified: 'ಪರಿಶೀಲಿಸಿದ ಇಮೇಲ್',
    unverifiedInstitution: 'ಸಂಸ್ಥೆಯನ್ನು ಕೈಯಾರೆ ನಮೂದಿಸಲಾಗಿದೆ — ಮಾನ್ಯತೆ ಪರಿಶೀಲಿಸಿಲ್ಲ',
    optional: 'ಐಚ್ಛಿಕ. ಅರ್ಹತಾ ಪರಿಶೀಲನೆಗೆ ಸಹಾಯವಾದಾಗ ಮಾತ್ರ ಸೇರಿಸಿ.', source: 'ಮಾಸ್ಟರ್ ಡೇಟಾ ಮೂಲ',
    photoPending: 'ಪ್ರೊಫೈಲ್ ಚಿತ್ರ ಸಂಗ್ರಹ ಇನ್ನೂ ಸಕ್ರಿಯವಾಗಿಲ್ಲ. ಬದಲಿಗೆ ಮೊದಲಕ್ಷರಗಳನ್ನು ತೋರಿಸಲಾಗಿದೆ.'
  }
};

const escape = value => String(value ?? '').replace(/[&<>"]/g, character => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'
})[character]);

const value = (account, key) => account.details?.[key] ?? ({ state: account.state, district: account.district }[key] ?? '');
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
  const categoryCheckboxes = categoryOptions.map(([key, en, kn]) =>
    `<label><input type="checkbox" name="categories" value="${key}"${account.categories.includes(key) ? ' checked' : ''}> ${language === 'kn' ? kn : en}</label>`).join('');

  const personal = input(account, 'name', language === 'kn' ? 'ಪೂರ್ಣ ಹೆಸರು' : 'Full name', 'required maxlength="100" autocomplete="name"') +
    input(account, 'dateOfBirth', language === 'kn' ? 'ಜನ್ಮ ದಿನಾಂಕ' : 'Date of birth', 'type="date"') +
    `<div class="profile-field"><span>${language === 'kn' ? 'ವಯಸ್ಸು' : 'Age'}</span><output id="profile-age">—</output></div>` +
    select(account, 'gender', language === 'kn' ? 'ಲಿಂಗ' : 'Gender', ['Female', 'Male', 'Non-binary', 'Prefer not to disclose', 'Other']) +
    `<label class="profile-field"><span>${language === 'kn' ? 'ನೋಂದಾಯಿತ ಇಮೇಲ್' : 'Registered email'}</span><input value="${escape(account.email)}" disabled></label>` +
    input(account, 'mobile', language === 'kn' ? 'ದೇಶ ಕೋಡ್ ಸಹಿತ ಮೊಬೈಲ್' : 'Mobile with country code', 'type="tel" placeholder="+919876543210" maxlength="16"') +
    `<label class="profile-field"><span>${language === 'kn' ? 'ಆದ್ಯತೆಯ ಭಾಷೆ' : 'Preferred language'}</span><select name="preferredLanguage"><option value="">${language === 'kn' ? 'ಆಯ್ಕೆಮಾಡಿ' : 'Select'}</option><option value="en"${value(account, 'preferredLanguage') === 'en' ? ' selected' : ''}>English</option><option value="kn"${value(account, 'preferredLanguage') === 'kn' ? ' selected' : ''}>ಕನ್ನಡ</option></select></label>` +
    input(account, 'occupationStatus', language === 'kn' ? 'ಪ್ರಸ್ತುತ ಉದ್ಯೋಗ ಅಥವಾ ಸ್ಥಿತಿ' : 'Occupation or current status', 'maxlength="60"');

  const location = `<label class="profile-field"><span>Country</span><input name="country" value="India" readonly></label>` +
    `<label class="profile-field"><span>${language === 'kn' ? 'ಪ್ರಸ್ತುತ ರಾಜ್ಯ' : 'Current residence state'}</span><input name="state" list="state-list" value="${escape(account.state)}" maxlength="80" autocomplete="off"><datalist id="state-list">${stateOptions.map(item => `<option value="${item}">`).join('')}</datalist></label>` +
    `<label class="profile-field"><span>${language === 'kn' ? 'ಜಿಲ್ಲೆ' : 'District'}</span><input name="district" list="district-list" value="${escape(account.district)}" maxlength="80" autocomplete="off"><datalist id="district-list"></datalist><small id="district-help"></small></label>` +
    select(account, 'domicileState', language === 'kn' ? 'ವಾಸಸ್ಥಳದ ರಾಜ್ಯ' : 'Domicile state', stateOptions) +
    input(account, 'taluk', language === 'kn' ? 'ತಾಲೂಕು ಅಥವಾ ಉಪಜಿಲ್ಲೆ' : 'Taluk or subdistrict', 'maxlength="80"') +
    input(account, 'locality', language === 'kn' ? 'ನಗರ, ಪಟ್ಟಣ ಅಥವಾ ಗ್ರಾಮ' : 'City, town or village', 'maxlength="120"') +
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
    input(account, 'existingScholarship', language === 'kn' ? 'ಪ್ರಸ್ತುತ ವಿದ್ಯಾರ್ಥಿವೇತನ ಅಥವಾ ಪ್ರಯೋಜನ' : 'Existing scholarship or benefit', 'maxlength="120"');

  const farmer = select(account, 'farmerType', 'Farmer type', ['Landowner', 'Tenant farmer', 'Agricultural worker', 'Other']) +
    select(account, 'landOwnership', 'Agricultural land', ['Owned', 'Leased', 'Household-owned', 'None', 'Prefer not to disclose']) +
    input(account, 'landArea', 'Land area', 'type="number" min="0" step="0.01"') +
    select(account, 'landUnit', 'Land unit', ['Acre', 'Hectare', 'Gunta', 'Cent', 'Other']) +
    select(account, 'irrigation', 'Agriculture type', ['Irrigated', 'Rain-fed', 'Mixed', 'Not applicable']) +
    input(account, 'cropType', 'Crop type', 'maxlength="120"') + yesNo(account, 'farmerRegistration', 'Farmer registration available?') +
    yesNo(account, 'fruitsRegistration', 'FRUITS registration available?') + input(account, 'livestock', 'Livestock ownership', 'maxlength="120"');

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
      <button class="secondary-action" id="upload-profile-photo" type="button">${account.has_profile_photo ? (language === 'kn' ? 'ಚಿತ್ರ ಬದಲಿಸಿ' : 'Change photo') : (language === 'kn' ? 'ಚಿತ್ರ ಅಪ್‌ಲೋಡ್ ಮಾಡಿ' : 'Upload photo')}</button>
      ${account.has_profile_photo ? `<button class="secondary-action" id="remove-profile-photo" type="button">${language === 'kn' ? 'ಚಿತ್ರ ತೆಗೆದುಹಾಕಿ' : 'Remove photo'}</button>` : ''}</div>
      <p id="profile-photo-status" class="profile-help" role="status"></p></div></div>
    ${suggestions.length ? `<ul class="profile-suggestions">${suggestions.map(item => `<li>${escape(item)}</li>`).join('')}</ul>` : ''}
    ${view}
    <form id="profile-form"${onboarding ? '' : ' hidden'}>
      ${section(t.personal, personal)}
      ${section(t.categories, `<div class="category-grid">${categoryCheckboxes}</div>`, 'profile-categories')}
      ${section(t.location, location)}
      ${section(t.education, education, '', 'student')}
      ${section(t.eligibility, eligibility)}
      ${section(t.farmer, farmer, '', 'farmer agricultural-worker')}
      ${section(t.labour, labour, '', 'labourer construction-worker')}
      ${section(t.business, business, '', 'entrepreneur self-employed')}
      ${section(language === 'kn' ? 'ಅಂಗವಿಕಲತೆ ಮಾಹಿತಿ' : 'Disability information',
        input(account, 'disabilityPercentage', language === 'kn' ? 'ಅಂಗವೈಕಲ್ಯ ಶೇಕಡಾವಾರು' : 'Disability percentage', 'type="number" min="0" max="100" step="0.01"') +
        yesNo(account, 'disabilityCertificate', language === 'kn' ? 'ಅಂಗವೈಕಲ್ಯ ಪ್ರಮಾಣಪತ್ರ ಲಭ್ಯವಿದೆಯೇ?' : 'Disability certificate available?'), '', 'disability')}
      ${section(t.preferences, preferences)}
      <div class="profile-form-actions"><button class="action" type="submit">${t.save}</button>${onboarding ? '' : `<button class="secondary-action" type="button" id="cancel-profile">${t.cancel}</button>`}</div>
      <p class="profile-help">${t.source}: <a href="${locationSource.url}" target="_blank" rel="noopener">${locationSource.name}</a> · Institution directory: <a href="${institutionSource.url}" target="_blank" rel="noopener">AISHE</a></p>
    </form>`;
}

export function bindProfileEditor(form, account, language) {
  const state = form.elements.namedItem('state');
  const district = form.elements.namedItem('district');
  const districtList = form.querySelector('#district-list');
  const districtHelp = form.querySelector('#district-help');
  const education = form.elements.namedItem('educationLevel');
  const degree = form.elements.namedItem('degree');
  const degreeList = form.querySelector('#degree-list');
  const specialization = form.elements.namedItem('specialization');
  const specializationList = form.querySelector('#specialization-list');
  const birth = form.elements.namedItem('dateOfBirth');
  const age = form.querySelector('#profile-age');

  function updateDistricts(reset = false) {
    const options = districtsByState[state.value] ?? [];
    districtList.replaceChildren(...options.map(name => Object.assign(document.createElement('option'), { value: name })));
    districtHelp.textContent = options.length ? (language === 'kn' ? 'ಆಯ್ದ ರಾಜ್ಯದ ಅಧಿಕೃತ ಜಿಲ್ಲೆಗಳು.' : 'Official districts for the selected state.')
      : (language === 'kn' ? 'ಈ ರಾಜ್ಯದ ಜಿಲ್ಲೆ ಡೇಟಾ ಇನ್ನೂ ಆಮದು ಆಗಿಲ್ಲ; ಕೈಯಾರೆ ನಮೂದಿಸಿ.' : 'District data for this state is not imported yet; enter it manually.');
    if (reset) district.value = '';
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
    if (!birth.value) return void (age.value = '—');
    const born = new Date(birth.value + 'T00:00:00');
    const today = new Date();
    let years = today.getFullYear() - born.getFullYear();
    if (today < new Date(today.getFullYear(), born.getMonth(), born.getDate())) years--;
    age.value = years >= 0 ? String(years) : '—';
  }
  function updateSections() {
    const selected = new Set(new FormData(form).getAll('categories'));
    for (const section of form.querySelectorAll('[data-profile-categories]')) {
      section.hidden = !section.dataset.profileCategories.split(' ').some(category => selected.has(category));
      for (const control of section.querySelectorAll('input,select')) control.disabled = section.hidden;
    }
  }

  state.addEventListener('change', () => updateDistricts(true));
  education.addEventListener('change', () => updateDegrees(true));
  degree.addEventListener('change', () => updateSpecializations(true));
  birth.addEventListener('change', updateAge);
  for (const checkbox of form.querySelectorAll('input[name=categories]')) checkbox.addEventListener('change', updateSections);
  updateDistricts(); updateDegrees(); updateSpecializations(); updateAge(); updateSections();
}

export function bindProfilePhoto(language, refresh) {
  const input = document.querySelector('#profile-photo-input');
  const upload = document.querySelector('#upload-profile-photo');
  const remove = document.querySelector('#remove-profile-photo');
  const status = document.querySelector('#profile-photo-status');
  if (!input || !upload) return;
  upload.onclick = async () => {
    const file = input.files?.[0];
    if (!file || !['image/jpeg', 'image/png'].includes(file.type) || file.size > 1024 * 1024) {
      status.textContent = language === 'kn' ? '1 MB ಒಳಗಿನ JPG ಅಥವಾ PNG ಚಿತ್ರವನ್ನು ಆಯ್ಕೆಮಾಡಿ.' : 'Choose a JPG or PNG image no larger than 1 MB.';
      return;
    }
    upload.disabled = true;
    status.textContent = language === 'kn' ? 'ಚಿತ್ರವನ್ನು ಅಪ್‌ಲೋಡ್ ಮಾಡಲಾಗುತ್ತಿದೆ…' : 'Uploading photograph…';
    try {
      const response = await fetch('/api/profile-photo', { method: 'POST', headers: { 'Content-Type': file.type }, body: file });
      if (!response.ok) throw new Error((await response.json()).error);
      await refresh();
    } catch {
      status.textContent = language === 'kn' ? 'ಚಿತ್ರವನ್ನು ಉಳಿಸಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ.' : 'The photograph could not be saved.';
      upload.disabled = false;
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
  const categories = data.getAll('categories');
  const details = { ...existingDetails };
  for (const control of form.querySelectorAll('[name]')) {
    const key = control.name;
    if (['name', 'state', 'district', 'categories'].includes(key) || control.disabled) continue;
    const fieldValue = String(control.value).trim();
    if (fieldValue) details[key] = fieldValue;
    else delete details[key];
  }
  return { name: data.get('name'), state: data.get('state'), district: data.get('district'), categories, details };
}
