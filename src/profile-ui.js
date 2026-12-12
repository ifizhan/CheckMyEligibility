import { bindLocationPickers, locationField } from './location-picker.js';
import { profileUrl } from './managed-profiles.js';
import { listen, speak } from './speech.js';
import { profileIcon } from './profile-icons.js';
import { updateProactiveGuidance } from './proactive-guidance.js';
import { ageFromDateOfBirth, localCalendarDate, normalizeIndianMobile, profileCompletion, profileSuggestions, validDateOfBirth } from './profile-fields.js';
import { agricultureTypes, beneficiaryOptions, categoryOptions, cropOptions, degreesByLevel, districtLocationSource,
  educationLevels, farmerTypes, irrigationSources, institutionSource,
  livestockOptions, locationSource, occupationOptions, specializationsByDegree } from './profile-master-data.js';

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
const option = (item, current, label = item) => `<option value="${escape(item)}"${item === current ? ' selected' : ''}>${escape(label)}</option>`;

function input(account, key, label, attributes = '') {
  return `<label class="profile-field"><span>${label}</span><input name="${key}" value="${escape(value(account, key))}" ${attributes}></label>`;
}

const kannadaOptions = {
  yes: 'ಹೌದು', no: 'ಇಲ್ಲ', 'not-sure': 'ಖಚಿತವಿಲ್ಲ', 'Not Sure': 'ಖಚಿತವಿಲ್ಲ', Other: 'ಇತರೆ',
  General: 'ಸಾಮಾನ್ಯ', 'Not applicable': 'ಅನ್ವಯಿಸುವುದಿಲ್ಲ', 'Prefer not to disclose': 'ತಿಳಿಸಲು ಇಷ್ಟವಿಲ್ಲ',
  Rural: 'ಗ್ರಾಮೀಣ', Urban: 'ನಗರ', Karnataka: 'ಕರ್ನಾಟಕ', 'Dakshina Kannada': 'ದಕ್ಷಿಣ ಕನ್ನಡ',
  'Landowning Farmer': 'ಸ್ವಂತ ಜಮೀನು ಇರುವ ರೈತ', 'Tenant Farmer': 'ಗುತ್ತಿಗೆ ರೈತ', Sharecropper: 'ಬೆಳೆ ಪಾಲು ರೈತ',
  'Agricultural Labourer': 'ಕೃಷಿ ಕಾರ್ಮಿಕ', 'Member of a Farming Household': 'ರೈತ ಕುಟುಂಬದ ಸದಸ್ಯ', 'Livestock Farmer': 'ಪಶು ಸಾಕಣೆ ರೈತ',
  Owned: 'ಸ್ವಂತ ಜಮೀನು', Leased: 'ಗುತ್ತಿಗೆ ಜಮೀನು', 'Household-owned': 'ಕುಟುಂಬದ ಜಮೀನು', None: 'ಜಮೀನು ಇಲ್ಲ',
  Acre: 'ಎಕರೆ', Gunta: 'ಗುಂಟೆ', Hectare: 'ಹೆಕ್ಟೇರ್', 'Square metre': 'ಚದರ ಮೀಟರ್',
  'Rainfed Farming': 'ಮಳೆಯಾಶ್ರಿತ ಕೃಷಿ', 'Irrigated Farming': 'ನೀರಾವರಿ ಕೃಷಿ', Both: 'ಎರಡೂ',
  'Not currently enrolled': 'ಈಗ ಓದುತ್ತಿಲ್ಲ', 'Pre-primary education': 'ಪೂರ್ವ ಪ್ರಾಥಮಿಕ ಶಿಕ್ಷಣ', 'Primary education': 'ಪ್ರಾಥಮಿಕ ಶಿಕ್ಷಣ',
  'Upper primary education': 'ಹಿರಿಯ ಪ್ರಾಥಮಿಕ ಶಿಕ್ಷಣ', 'Secondary education': 'ಪ್ರೌಢ ಶಿಕ್ಷಣ', 'Higher secondary education': 'ಉನ್ನತ ಪ್ರೌಢ ಶಿಕ್ಷಣ',
  'PUC or Class 11-12': 'ಪಿಯುಸಿ ಅಥವಾ 11–12ನೇ ತರಗತಿ', Diploma: 'ಡಿಪ್ಲೊಮಾ', Undergraduate: 'ಪದವಿ', Postgraduate: 'ಸ್ನಾತಕೋತ್ತರ ಪದವಿ',
  normal: 'ಸಾಮಾನ್ಯ', large: 'ದೊಡ್ಡದು', 'extra-large': 'ಇನ್ನೂ ದೊಡ್ಡದು', system: 'ಸಾಧನದ ಆಯ್ಕೆ', light: 'ಬೆಳಕು', dark: 'ಕತ್ತಲೆ'
};

function selectField(account, key, label, options, language, required = false) {
  const current = value(account, key);
  return `<label class="profile-field"><span>${label}</span><select name="${key}"${required ? ' required' : ''}><option value="">${language === 'kn' ? 'ಆಯ್ಕೆಮಾಡಿ' : 'Select'}</option>${options.map(item => option(item, current, language === 'kn' ? kannadaOptions[item] || item : item)).join('')}</select></label>`;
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
  const select = (profile, key, label, options, required = false) => selectField(profile, key, label, options, language, required);
  const yesNo = (profile, key, label) => select(profile, key, label, ['yes', 'no']);
  const yesNoSure = (profile, key, label) => select(profile, key, label, ['yes', 'no', 'not-sure']);
  const t = copy[language];
  const details = account.details ?? {};
  const completion = profileCompletion(account);
  const initials = account.name.split(/\s+/).slice(0, 2).map(part => part[0]).join('').toUpperCase();
  const categoryLabels = account.categories.map(key => categoryOptions.find(item => item[0] === key)?.[language === 'kn' ? 2 : 1] ?? key);
  const beneficiaryCheckboxes = beneficiaryOptions.map(([key, en, kn]) =>
    `<label class="illustrated-choice"><input type="checkbox" name="categories" value="${key}"${account.categories.includes(key) ? ' checked' : ''}>${profileIcon(key)}<span>${language === 'kn' ? kn : en}</span></label>`).join('');
  const existingOccupationTypes = splitValues(details.occupationTypes);
  const fallbackOccupations = existingOccupationTypes.length ? existingOccupationTypes : occupationOptions
    .filter(([, , , category]) => account.categories.includes(category)).map(([key]) => key);
  const occupationCheckboxes = occupationOptions.map(([key, en, kn]) =>
    `<label class="occupation-option illustrated-choice" data-search="${escape(`${en} ${kn}`.toLowerCase())}"><input type="checkbox" name="occupationChoice" value="${key}"${fallbackOccupations.includes(key) ? ' checked' : ''}>${profileIcon(key)}<span>${language === 'kn' ? kn : en}</span></label>`).join('');
  const yesterday = new Date(localCalendarDate() + 'T00:00:00+05:30');
  yesterday.setDate(yesterday.getDate() - 1);
  const maxBirthDate = localCalendarDate(yesterday);

  const personal = input(account, 'name', language === 'kn' ? 'ಪೂರ್ಣ ಹೆಸರು *' : 'Full name *', 'required maxlength="100" autocomplete="name"') +
    input(account, 'dateOfBirth', language === 'kn' ? 'ಜನ್ಮ ದಿನಾಂಕ *' : 'Date of birth *', `type="date" required max="${maxBirthDate}"`) +
    `<div class="profile-field"><span>${language === 'kn' ? 'ವಯಸ್ಸು' : 'Age'}</span><output id="profile-age">—</output></div>` +
    select(account, 'gender', language === 'kn' ? 'ಲಿಂಗ *' : 'Gender *', ['Female', 'Male', 'Non-binary', 'Prefer not to disclose', 'Other'], true) +
    `<label class="profile-field"><span>${language === 'kn' ? 'ನೋಂದಾಯಿತ ಇಮೇಲ್' : 'Registered email'}</span><input value="${escape(account.email)}" disabled></label>` +
    input(account, 'mobile', language === 'kn' ? 'ಮೊಬೈಲ್ ಸಂಖ್ಯೆ (+91) *' : 'Mobile number (+91) *', 'type="tel" required inputmode="tel" autocomplete="tel" placeholder="10-digit number" maxlength="16" aria-describedby="mobile-help"') +
    `<small id="mobile-help">${language === 'kn' ? '10 ಅಂಕೆಗಳು. +91 ಸ್ವಯಂಚಾಲಿತವಾಗಿ ಬಳಸಲಾಗುತ್ತದೆ; +91 ಇರುವ ಸಂಖ್ಯೆಯನ್ನೂ ಅಂಟಿಸಬಹುದು. ಮಗುವಿಗೆ ಪೋಷಕರ ಸಂಖ್ಯೆಯನ್ನು ನೀಡಿ.' : 'Enter 10 digits. +91 is used automatically; you can paste it with +91 too. For a child, use a parent or guardian’s number.'}</small>` +
    `<label class="profile-field"><span>${language === 'kn' ? 'ಆದ್ಯತೆಯ ಭಾಷೆ *' : 'Preferred language *'}</span><select name="preferredLanguage" required><option value="">${language === 'kn' ? 'ಆಯ್ಕೆಮಾಡಿ' : 'Select'}</option><option value="en"${value(account, 'preferredLanguage') === 'en' ? ' selected' : ''}>English</option><option value="kn"${value(account, 'preferredLanguage') === 'kn' ? ' selected' : ''}>ಕನ್ನಡ</option></select></label>`;

  const location = `<label class="profile-field"><span>${language === 'kn' ? 'ದೇಶ' : 'Country'} *</span><input name="country" value="India" readonly required></label>` +
    locationField('state', language === 'kn' ? 'ಪ್ರಸ್ತುತ ರಾಜ್ಯ ಅಥವಾ ಕೇಂದ್ರಾಡಳಿತ ಪ್ರದೇಶ *' : 'State or Union Territory *', escape(account.state), language, true) +
    locationField('district', language === 'kn' ? 'ಜಿಲ್ಲೆ *' : 'District *', escape(account.district), language, true) +
    locationField('taluk', language === 'kn' ? 'ತಾಲೂಕು ಅಥವಾ ಉಪಜಿಲ್ಲೆ' : 'Taluk or subdistrict', escape(details.taluk ?? ''), language) +
    locationField('locality', language === 'kn' ? 'ನಗರ, ಪಟ್ಟಣ ಅಥವಾ ಗ್ರಾಮ' : 'City, town or village', escape(details.locality ?? ''), language) +
    `<p class="profile-help">${language === 'kn' ? 'ನಿಮ್ಮ ಅಧಿಕೃತ ಶಾಶ್ವತ ನಿವಾಸ ಯಾವ ರಾಜ್ಯ? ಇದು ಈಗಿನ ವಾಸಸ್ಥಳಕ್ಕಿಂತ ಭಿನ್ನವಾಗಿರಬಹುದು.' : 'Which state officially recognizes you as a permanent resident? This can differ from where you live now.'}</p>` +
    select(account, 'domicileSameAsCurrent', language === 'kn' ? 'ಅಧಿಕೃತ ನಿವಾಸ ಮತ್ತು ಈಗಿನ ರಾಜ್ಯ ಒಂದೇನಾ?' : 'Is your official domicile the same as your current state?', ['yes', 'no']) +
    locationField('domicileState', language === 'kn' ? 'ಅಧಿಕೃತ ನಿವಾಸದ ರಾಜ್ಯ' : 'Official domicile state', escape(details.domicileState ?? ''), language) +
    input(account, 'pinCode', language === 'kn' ? 'ಪಿನ್ ಕೋಡ್' : 'PIN code', 'inputmode="numeric" autocomplete="postal-code" pattern="[0-9]{6}" maxlength="6"') +
    select(account, 'residenceType', language === 'kn' ? 'ವಾಸಸ್ಥಳದ ಪ್ರಕಾರ' : 'Residence type', ['Rural', 'Urban', 'Prefer not to disclose']);

  const education = select(account, 'educationLevel', language === 'kn' ? 'ಪ್ರಸ್ತುತ ಶಿಕ್ಷಣ ಮಟ್ಟ' : 'Current education level', educationLevels) +
    `<label class="inline-check"><input type="checkbox" id="show-unusual-education"${details.educationReview === 'yes' ? ' checked' : ''}>${language === 'kn' ? 'ಬೇರೆ ಶಿಕ್ಷಣ ಮಟ್ಟ ತೋರಿಸಿ (ವಿಶೇಷ ಪರಿಸ್ಥಿತಿ)' : 'Show other education levels (unusual circumstances)'}</label><input type="hidden" name="educationReview" value="${details.educationReview === 'yes' ? 'yes' : 'no'}">` +
    `<p class="profile-help">${language === 'kn' ? 'ನೀವು ಯಶಸ್ವಿಯಾಗಿ ಪೂರ್ಣಗೊಳಿಸಿದ ಅತ್ಯುನ್ನತ ಶಿಕ್ಷಣ ಮಟ್ಟ ಯಾವುದು? ಇದು ಐಚ್ಛಿಕ.' : 'What is the highest level of education you have successfully completed? This is optional.'}</p>` +
    input(account, 'highestQualification', language === 'kn' ? 'ಪೂರ್ಣಗೊಳಿಸಿದ ಉನ್ನತ ಅರ್ಹತೆ' : 'Highest completed qualification', 'maxlength="100"') +
    `<label class="profile-field"><span>${language === 'kn' ? 'ಪದವಿ ಅಥವಾ ಅರ್ಹತೆ' : 'Degree or qualification'}</span><input name="degree" list="degree-list" value="${escape(details.degree ?? details.course ?? '')}" maxlength="100"><datalist id="degree-list"></datalist></label>` +
    `<label class="profile-field"><span>${language === 'kn' ? 'ಕೋರ್ಸ್ ಅಥವಾ ವಿಶೇಷತೆ' : 'Course or specialization'}</span><input name="specialization" list="specialization-list" value="${escape(details.specialization ?? '')}" maxlength="120"><datalist id="specialization-list"></datalist></label>` +
    `<p class="profile-help">${language === 'kn' ? 'ಸಂಪೂರ್ಣ ಪರಿಶೀಲಿತ ಸಂಸ್ಥೆಗಳ ಪಟ್ಟಿ ಲಭ್ಯವಿಲ್ಲ. ಹೆಸರನ್ನು ಕೈಯಾರೆ ನಮೂದಿಸಿ; ಪರಿಶೀಲಿತವೆಂದು ಊಹಿಸಲಾಗುವುದಿಲ್ಲ.' : 'A complete verified institution directory is not connected. Enter the name manually; it will not be treated as verified.'}</p>` +
    input(account, 'institution', language === 'kn' ? 'ಶಿಕ್ಷಣ ಸಂಸ್ಥೆ' : 'Institution', 'maxlength="160" autocomplete="organization"') +
    select(account, 'institutionStatus', language === 'kn' ? 'ಸಂಸ್ಥೆಯ ಆಯ್ಕೆ' : 'Institution listing status', ['not-listed-manual']) +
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
    select(account, 'incomeCertificate', language === 'kn' ? 'ಆದಾಯ ಪ್ರಮಾಣಪತ್ರದ ಸ್ಥಿತಿ' : 'Income certificate status', ['yes', 'no', 'expired', 'applied', 'not-sure']) +
    `<p class="profile-help">${language === 'kn' ? 'ದಾಖಲೆಗಳನ್ನು ಖಾಸಗಿ ದಾಖಲೆ ಸಂಗ್ರಹದಲ್ಲಿ ಸೇರಿಸಬಹುದು. ಅರ್ಹತೆ ಪರಿಶೀಲಿಸಲು ಅಪ್‌ಲೋಡ್ ಕಡ್ಡಾಯವಲ್ಲ.' : 'You can add a certificate in My Documents. Uploading is not required for an initial eligibility check.'} <a href="#docs">${language === 'kn' ? 'ನನ್ನ ದಾಖಲೆಗಳು ತೆರೆಯಿರಿ' : 'Open My Documents'}</a></p>` +
    yesNo(account, 'domicileCertificate', language === 'kn' ? 'ವಾಸಸ್ಥಳ ಪ್ರಮಾಣಪತ್ರ ಲಭ್ಯವಿದೆಯೇ?' : 'Domicile certificate available?') +
    yesNoSure(account, 'existingBenefitStatus', language === 'kn' ? 'ನೀವು ಈಗ ಯಾವುದೇ ವಿದ್ಯಾರ್ಥಿವೇತನ ಅಥವಾ ಸರ್ಕಾರಿ ಪ್ರಯೋಜನ ಪಡೆಯುತ್ತಿದ್ದೀರಾ?' : 'Are you currently receiving any scholarship or government benefit?') +
    `<div class="profile-field existing-benefits" id="existing-benefits-panel" hidden><span>${language === 'kn' ? 'ಪಡೆಯುತ್ತಿರುವ ಪ್ರಯೋಜನಗಳನ್ನು ಆಯ್ಕೆಮಾಡಿ' : 'Select benefits you currently receive'}</span><small>${language === 'kn' ? 'ನಕಲಿ ಅಥವಾ ಸಂಘರ್ಷದ ಪ್ರಯೋಜನ ನಿಯಮಗಳನ್ನು ಪರಿಶೀಲಿಸಲು ಇದನ್ನು ಕೇಳುತ್ತೇವೆ.' : 'We ask this to check duplicate-benefit and conflict rules.'}</small><input id="existing-benefits-search" type="search" placeholder="${language === 'kn' ? 'ಪ್ರಯೋಜನಗಳನ್ನು ಹುಡುಕಿ' : 'Search benefits'}"><select id="existing-benefits-options" multiple size="6" aria-label="Existing benefits"></select></div>` +
    input(account, 'otherBenefit', language === 'kn' ? 'ಪಟ್ಟಿಯಲ್ಲಿ ಇಲ್ಲದ ಇತರೆ ಪ್ರಯೋಜನ' : 'Other benefit not listed', 'maxlength="160"');

  const farmer = select(account, 'farmerType', language === 'kn' ? 'ರೈತರ ಪ್ರಕಾರ *' : 'Type of farmer *', farmerTypes) +
    select(account, 'landOwnership', language === 'kn' ? 'ಕೃಷಿ ಜಮೀನು' : 'Agricultural land', ['Owned', 'Leased', 'Household-owned', 'None', 'Prefer not to disclose']) +
    input(account, 'landArea', language === 'kn' ? 'ನೀವು ಎಷ್ಟು ಕೃಷಿ ಭೂಮಿಯನ್ನು ಹೊಂದಿದ್ದೀರಿ ಅಥವಾ ಬೆಳೆಸುತ್ತೀರಿ?' : 'How much agricultural land do you own or cultivate?', 'type="number" min="0" step="0.01"') +
    select(account, 'landUnit', language === 'kn' ? 'ಜಮೀನಿನ ಅಳತೆ' : 'Land unit', ['Acre', 'Gunta', 'Hectare', 'Square metre', 'Other']) +
    multiCheck(account, 'agricultureTypes', language === 'kn' ? 'ನೀವು ಮಾಡುವ ಕೃಷಿ ಚಟುವಟಿಕೆಗಳು' : 'Types of agriculture', agricultureTypes) +
    select(account, 'irrigation', language === 'kn' ? 'ನೀರಾವರಿ' : 'Irrigation', ['Rainfed Farming', 'Irrigated Farming', 'Both', 'Not Sure', 'Not applicable']) +
    multiCheck(account, 'irrigationSources', language === 'kn' ? 'ನೀರಾವರಿಯ ಮೂಲಗಳು' : 'Irrigation sources', irrigationSources) +
    multiCheck(account, 'crops', language === 'kn' ? 'ನೀವು ಯಾವ ಬೆಳೆಗಳನ್ನು ಬೆಳೆಯುತ್ತೀರಿ?' : 'What crops do you grow?', cropOptions, t.cropHelp) +
    yesNo(account, 'farmerRegistration', language === 'kn' ? 'ರೈತ ನೋಂದಣಿ ಇದೆಯೇ?' : 'Farmer registration available?') +
    yesNo(account, 'fruitsRegistration', language === 'kn' ? 'FRUITS ನೋಂದಣಿ ಇದೆಯೇ?' : 'FRUITS registration available?') +
    yesNoSure(account, 'livestockStatus', language === 'kn' ? 'ನೀವು ಪ್ರಾಣಿಗಳನ್ನು ಹೊಂದಿದ್ದೀರಾ ಅಥವಾ ಸಾಕುತ್ತೀರಾ?' : 'Do you own or rear any animals?') +
    multiCheck(account, 'livestockTypes', language === 'kn' ? 'ಪ್ರಾಣಿಗಳ ಪ್ರಕಾರ' : 'Animal types', livestockOptions);

  const labour = input(account, 'workType', language === 'kn' ? 'ಕೆಲಸದ ಪ್ರಕಾರ' : 'Type of work', 'maxlength="100"') + input(account, 'employmentSector', language === 'kn' ? 'ಉದ್ಯೋಗದ ಕ್ಷೇತ್ರ' : 'Employment sector', 'maxlength="80"') +
    select(account, 'employmentOrganization', 'Employment organization', ['Organized', 'Unorganized', 'Not sure']) +
    yesNo(account, 'labourCard', language === 'kn' ? 'ಕಾರ್ಮಿಕ ಕಾರ್ಡ್ ಇದೆಯೇ?' : 'Labour card available?') + yesNo(account, 'welfareBoardRegistration', 'Welfare board registration available?') +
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
  const readiness = {
    en: { yes: 'Available', no: 'Unavailable', expired: 'Expired', applied: 'Applied for', 'not-sure': 'Unsure' },
    kn: { yes: 'ಲಭ್ಯವಿದೆ', no: 'ಲಭ್ಯವಿಲ್ಲ', expired: 'ಅವಧಿ ಮುಗಿದಿದೆ', applied: 'ಅರ್ಜಿ ಸಲ್ಲಿಸಲಾಗಿದೆ', 'not-sure': 'ಖಚಿತವಿಲ್ಲ' }
  }[language];
  const view = `<section id="profile-view"${onboarding ? ' hidden' : ''}>
    <h2>${language === 'kn' ? 'ಅರ್ಹತಾ ವಿವರಪತ್ರ' : 'Eligibility Passport'}</h2>
    <p>${language === 'kn' ? 'ಅರ್ಹತೆ ಪರೀಕ್ಷೆಗೆ ನೀವು ನೀಡಿದ ಮಾಹಿತಿ.' : 'The information you provided for your eligibility checks.'}</p>
    <dl class="profile-summary">
      ${summaryValue(t.categories, categoryLabels.join(', '))}${summaryValue(t.location, [details.locality, details.taluk, account.district, account.state, details.pinCode].filter(Boolean).join(', '))}
      ${summaryValue(language === 'kn' ? 'ಆದಾಯ ಪ್ರಮಾಣಪತ್ರದ ಸ್ಥಿತಿ' : 'Income certificate status', readiness[details.incomeCertificate])}
      ${summaryValue(language === 'kn' ? 'ನಿವಾಸ ಪ್ರಮಾಣಪತ್ರದ ಸ್ಥಿತಿ' : 'Domicile certificate status', readiness[details.domicileCertificate])}
      ${account.categories.includes('student') ? summaryValue(t.education, [details.degree || details.course, details.educationLevel || details.education, details.institution].filter(Boolean).join(' · ')) : ''}</dl>
    <div class="source-links"><button type="button" class="action" id="edit-profile">${t.edit}</button>
      <a href="#docs">${language === 'kn' ? 'ನನ್ನ ದಾಖಲೆಗಳನ್ನು ನೋಡಿ' : 'Review My Documents'} →</a>
      <a href="#find-benefits">${language === 'kn' ? 'ಅರ್ಹತಾ ಷರತ್ತುಗಳನ್ನು ನೋಡಿ' : 'Review eligibility conditions'} →</a></div></section>`;

  const avatar = account.has_profile_photo
    ? `<img class="profile-avatar profile-avatar-image" src="${profileUrl('/api/profile-photo', account.id)}" alt="${language === 'kn' ? 'ಪ್ರೊಫೈಲ್ ಚಿತ್ರ' : 'Profile photograph'}">`
    : `<div class="profile-avatar" aria-label="Profile initials">${escape(initials)}</div>`;
  return `<div class="profile-hero">${avatar}<div>
      <h1>${escape(account.name)}</h1><p>${escape(account.email)}${account.email_verified_at ? ` · ${t.verified}` : ''}</p>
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
      <div class="source-links" role="group" aria-label="${language === 'kn' ? 'ಭಾಷೆ ಆಯ್ಕೆಮಾಡಿ' : 'Choose a language'}">
        <button type="button" class="secondary-action" data-onboarding-language="en" lang="en" aria-pressed="${language === 'en'}">English</button>
        <button type="button" class="secondary-action" data-onboarding-language="kn" lang="kn" aria-pressed="${language === 'kn'}">ಕನ್ನಡ</button>
      </div>
      <p>${t.matchingNotice}</p><label class="inline-check"><input id="enable-spoken-setup" type="checkbox"${details.spokenInstructions === 'yes' ? ' checked' : ''}> ${language === 'kn' ? 'ಆ್ಯಪ್ ಸೂಚನೆಗಳನ್ನು ಓದಿ ಹೇಳಿ ಮಾರ್ಗದರ್ಶನ ನೀಡಬೇಕೇ?' : 'Would you like the app to read instructions aloud and guide you?'}</label>
      <button class="action" id="start-profile" type="button">${hasDraft ? (language === 'kn' ? 'ನನ್ನ ಪ್ರೊಫೈಲ್ ಮುಂದುವರಿಸಿ' : 'Continue My Profile') : (language === 'kn' ? 'ನನ್ನ ಪ್ರೊಫೈಲ್ ಪ್ರಾರಂಭಿಸಿ' : 'Start My Profile')}</button></section>` : ''}
    ${view}
    <form id="profile-form" hidden novalidate>
      <div class="profile-data-notice"><strong>${t.required}</strong><p>${t.matchingNotice}</p></div>
      ${onboarding ? `<div class="profile-wizard-status"><div><strong id="profile-step-title" tabindex="-1"></strong><span id="profile-step-count"></span></div><progress id="profile-step-progress" aria-labelledby="profile-step-title profile-step-count" max="100" value="0">0%</progress>
        <div class="source-links"><button class="secondary-action" id="read-profile-step" type="button">🔊 ${language === 'kn' ? 'ಈ ಹಂತ ಓದಿ' : 'Read this step'}</button><button class="secondary-action" id="voice-profile-answer" type="button">🎙 ${language === 'kn' ? 'ಉತ್ತರ ಹೇಳಿ' : 'Answer by voice'}</button></div><p id="profile-voice-status" role="status"></p><div id="profile-voice-confirm" class="source-links"></div></div>` : ''}
      ${section(t.personal, personal)}
      ${section(t.location, location)}
      ${section(t.categories, `<fieldset class="profile-choice-group"><legend>${t.occupationQuestion} *</legend><input id="occupation-search" type="search" aria-label="${language === 'kn' ? 'ಉದ್ಯೋಗ ಹುಡುಕಿ' : 'Search occupations'}" placeholder="${language === 'kn' ? 'ಉದ್ಯೋಗ ಹುಡುಕಿ' : 'Search occupations'}"><div class="category-grid">${occupationCheckboxes}</div></fieldset>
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
  const resolveLocation = bindLocationPickers(form, language);
  const education = form.elements.namedItem('educationLevel');
  const showUnusualEducation = form.querySelector('#show-unusual-education');
  const educationReview = form.elements.namedItem('educationReview');
  const degree = form.elements.namedItem('degree');
  const degreeList = form.querySelector('#degree-list');
  const specialization = form.elements.namedItem('specialization');
  const specializationList = form.querySelector('#specialization-list');
  const birth = form.elements.namedItem('dateOfBirth');
  const domicileSame = form.elements.namedItem('domicileSameAsCurrent');
  const domicileState = form.elements.namedItem('domicileState');
  const currentState = form.elements.namedItem('state');
  if (domicileSame.value === 'yes') domicileState.value = currentState.value;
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
  function showWizardStep(requested = stepIndex, moveFocus = false) {
    if (!wizard || form.hidden) return;
    const sections = relevantSections(); stepIndex = Math.max(0, Math.min(requested, sections.length - 1));
    for (const section of wizardSections) section.hidden = section !== sections[stepIndex];
    const current = sections[stepIndex]; const position = stepIndex + 1;
    stepTitle.textContent = current.querySelector('h2')?.textContent ?? '';
    stepCount.textContent = ` ${position}/${sections.length}`; stepProgress.value = Math.round(position * 100 / sections.length);
    previousStep.disabled = stepIndex === 0; nextStep.hidden = stepIndex === sections.length - 1; complete.hidden = stepIndex !== sections.length - 1;
    if (!moveFocus) return;
    stepTitle.focus();
    const action = nextStep.hidden ? complete : nextStep;
    const instruction = language === 'kn' ? stepTitle.textContent + '. ಈ ಹಂತವನ್ನು ಪೂರ್ಣಗೊಳಿಸಿ.' : 'Complete this step: ' + stepTitle.textContent + '.';
    updateProactiveGuidance(language, instruction, action.textContent.trim(), '#' + action.id);
    if (form.elements.namedItem('spokenInstructions').value === 'yes') speak(instruction, language);

  }
  function stepError(section) {
    const mobileField = form.elements.namedItem('mobile');
    if (mobileField && section.contains(mobileField) && !normalizeIndianMobile(mobileField.value)) return ['mobile', language === 'kn' ? 'ದಯವಿಟ್ಟು 10 ಅಂಕಿಗಳ ಸರಿಯಾದ ಮೊಬೈಲ್ ಸಂಖ್ಯೆಯನ್ನು ನಮೂದಿಸಿ.' : 'Please enter a valid 10-digit mobile number.'];
    const checks = [
      ['name', value => Boolean(value.trim())], ['dateOfBirth', value => validDateOfBirth(value)],
      ['gender', Boolean], ['mobile', value => Boolean(normalizeIndianMobile(value))], ['preferredLanguage', Boolean], ['state', value => Boolean(value.trim())], ['district', value => Boolean(value.trim())]
    ];
    for (const [name, valid] of checks) {
      const field = form.elements.namedItem(name); if (field && section.contains(field) && !valid(field.value)) return name === 'dateOfBirth' ? ['dateOfBirth', language === 'kn' ? 'ಸರಿಯಾದ ಜನ್ಮ ದಿನಾಂಕ ನಮೂದಿಸಿ.' : 'Please enter a valid date of birth.'] : [name, language === 'kn' ? 'ಈ ಅಗತ್ಯ ಮಾಹಿತಿಯನ್ನು ಪೂರ್ಣಗೊಳಿಸಿ.' : 'Please complete this required information.'];
    }
    if (section.classList.contains('profile-categories')) {
      const selected = new FormData(form).getAll('occupationChoice');
      const study = selected.filter(key => ['preschool-child', 'not-yet-school', 'anganwadi-child', 'school-student', 'school-not-attending', 'college-student', 'university-student', 'research-student'].includes(key));
      const work = selected.filter(key => ['farmer', 'agricultural-worker', 'daily-wage-worker', 'construction-worker', 'factory-worker', 'domestic-worker', 'driver', 'street-vendor', 'fisherperson', 'artisan', 'government-employee', 'private-employee', 'self-employed', 'small-business', 'entrepreneur', 'homemaker', 'job-seeker', 'retired'].includes(key));
      if (study.length > 1 || selected.includes('not-working') && work.length) return ['occupationTypes', 'These activities conflict. Choose one current study status and remove any conflicting work status.'];
      const years = ageFromDateOfBirth(birth.value);
      if (years !== null && years < 14 && work.length) return ['occupationTypes', 'These work options need an adult profile. Choose a household membership where that applies.'];
      if (years !== null && years < 14 && selected.some(key => ['college-student', 'university-student', 'research-student'].includes(key)) || years !== null && years >= 14 && selected.some(key => ['preschool-child', 'not-yet-school', 'anganwadi-child'].includes(key))) return ['occupationTypes', 'Choose an age-appropriate current activity, or review the selected date of birth.'];
    }
    const pin = form.elements.namedItem('pinCode');
    if (section.contains(pin) && pin.value && !/^\d{6}$/.test(pin.value)) return ['pinCode', language === 'kn' ? 'ಆರು ಅಂಕಿಗಳ ಪಿನ್ ಕೋಡ್ ನಮೂದಿಸಿ.' : 'Enter a six-digit PIN code.'];
    if (section.classList.contains('profile-categories') && !new FormData(form).getAll('occupationChoice').length) return ['occupationTypes', language === 'kn' ? 'ನೀವು ಈಗ ಏನು ಮಾಡುತ್ತೀರಿ ಎಂದು ಆಯ್ಕೆಮಾಡಿ.' : 'Please select what you currently do.'];
    if (section.dataset.profileCategories?.includes('student') && !education.value) return ['educationLevel', language === 'kn' ? 'ಪ್ರಸ್ತುತ ಶಿಕ್ಷಣ ಮಟ್ಟ ಆಯ್ಕೆಮಾಡಿ.' : 'Please select your current education level.'];
    const years = ageFromDateOfBirth(birth.value);
    const tertiaryChoice = /undergraduate|postgraduate|doctoral|phd|postdoctoral|integrated degree|professional education/i.test(education.value);
    const youngSchoolChoice = years !== null && years < 6 && /primary|secondary|higher secondary|puc|iti|diploma|polytechnic/i.test(education.value);
    if (section.dataset.profileCategories?.includes('student') && years !== null && showUnusualEducation && !showUnusualEducation.checked && (years < 14 && tertiaryChoice || youngSchoolChoice)) return ['educationLevel', 'This education level is unusual for the age entered. Confirm “Show other education levels” if it is correct.'];
    if (section.dataset.profileCategories?.includes('farmer') && !form.elements.namedItem('farmerType').value) return ['farmerType', language === 'kn' ? 'ರೈತರ ಪ್ರಕಾರ ಆಯ್ಕೆಮಾಡಿ.' : 'Please select the type of farmer.'];
    return null;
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
    const years = ageFromDateOfBirth(birth.value);
    age.value = years ?? '—';
    const restrictedEducation = /undergraduate|postgraduate|doctoral|phd|postdoctoral|integrated degree|professional education|primary|secondary|higher secondary|puc|iti|diploma|polytechnic/i;
    for (const option of education.options) {
      const mismatch = years !== null && (years < 14 && /undergraduate|postgraduate|doctoral|phd|postdoctoral|integrated degree|professional education/i.test(option.value) || years < 6 && restrictedEducation.test(option.value));
      option.hidden = mismatch && !showUnusualEducation.checked;
    }
    educationReview.value = showUnusualEducation.checked ? 'yes' : 'no';
    for (const label of form.querySelectorAll('.occupation-option')) {
      const input = label.querySelector('input');
      const adultOnly = ['farmer', 'agricultural-worker', 'daily-wage-worker', 'construction-worker', 'factory-worker', 'domestic-worker', 'driver', 'street-vendor', 'fisherperson', 'artisan', 'government-employee', 'private-employee', 'self-employed', 'small-business', 'entrepreneur', 'homemaker', 'job-seeker', 'retired'].includes(input?.value);
      const higherStudy = ['college-student', 'university-student', 'research-student'].includes(input?.value);
      const earlyChildhood = ['preschool-child', 'not-yet-school', 'anganwadi-child'].includes(input?.value);
      const ageUnavailable = years !== null && (years < 14 && (adultOnly || higherStudy) || years >= 14 && earlyChildhood);
      label.hidden = ageUnavailable && !input.checked;
    }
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

  education.addEventListener('change', () => updateDegrees(true));
  degree.addEventListener('change', () => updateSpecializations(true));
  birth.addEventListener('change', updateAge);
  domicileSame.addEventListener('change', () => { if (domicileSame.value === 'yes') domicileState.value = currentState.value; });
  currentState.addEventListener('change', () => { if (domicileSame.value === 'yes') domicileState.value = currentState.value; });
  showUnusualEducation.addEventListener('change', updateAge);
  benefitStatus.addEventListener('change', updateBenefitPanel);
  livestockStatus.addEventListener('change', updateFarmerQuestions);
  irrigation.addEventListener('change', updateFarmerQuestions);
  for (const checkbox of form.querySelectorAll('input[name=categories]')) checkbox.addEventListener('change', updateSections);
  for (const checkbox of form.querySelectorAll('input[name=occupationChoice]')) checkbox.addEventListener('change', () => { updateAge(); updateSections(); });
  if (wizard) {
    start.onclick = () => {
      welcome.hidden = true; form.hidden = false;
      const spoken = document.querySelector('#enable-spoken-setup').checked;
      form.elements.namedItem('spokenInstructions').value = spoken ? 'yes' : 'no';
      form.elements.namedItem('voiceAssistance').value = spoken ? 'yes' : (form.elements.namedItem('voiceAssistance').value || 'no');
      const resumeAt = relevantSections().findIndex(section => stepError(section));
      showWizardStep(resumeAt < 0 ? 0 : resumeAt, true);
    };
    previousStep.onclick = () => showWizardStep(stepIndex - 1, true);
    nextStep.onclick = () => { const error = stepError(relevantSections()[stepIndex]); if (error) { focusProfileField(form, ...error); if (form.elements.namedItem('spokenInstructions').value === 'yes') speak(error[1], language); return; } showWizardStep(stepIndex + 1, true); };
    const read = form.querySelector('#read-profile-step');
    const voice = form.querySelector('#voice-profile-answer');
    const voiceStatus = form.querySelector('#profile-voice-status');
    const confirmation = form.querySelector('#profile-voice-confirm');
    const normalize = text => text.normalize('NFKC').toLowerCase().replace(/[.!?।]+$/u, '').trim();
    const fieldLabel = field => field.labels?.[0]?.querySelector('span')?.textContent || field.labels?.[0]?.textContent.trim() || field.name;
    const currentField = () => {
      const section = relevantSections()[stepIndex];
      const fields = [...section.querySelectorAll('input, select, textarea')].filter(field =>
        !field.disabled && !field.readOnly && !field.multiple && field.getClientRects().length &&
        !['hidden', 'search', 'checkbox', 'file'].includes(field.type));
      const missing = stepError(section)?.[0];
      return fields.find(field => field.name === missing) || fields.find(field => !field.value);
    };
    let pending;
    const clearAnswer = () => {
      pending = undefined;
      confirmation.replaceChildren();
      voiceStatus.textContent = '';
    };
    const prompt = () => {
      const field = currentField();
      if (field) {
        const hint = field.type === 'date' ? (language === 'kn' ? ' ವರ್ಷ, ತಿಂಗಳು, ದಿನ ಕ್ರಮದಲ್ಲಿ ಸಂಖ್ಯೆಗಳನ್ನು ಹೇಳಿ.' : ' Say the year, month and day as numbers.') : '';
        return fieldLabel(field) + '.' + hint;
      }
      if (relevantSections()[stepIndex].classList.contains('profile-categories') && !new FormData(form).getAll('occupationChoice').length) {
        return language === 'kn' ? 'ನೀವು ಯಾವ ಕೆಲಸ ಮಾಡುತ್ತೀರಿ?' : 'What work do you do?';
      }
      return language === 'kn' ? 'ಈ ಹಂತದ ಅಗತ್ಯ ಉತ್ತರಗಳನ್ನು ನೋಡಿ. ನಂತರ ಮುಂದೆ ಒತ್ತಿ.' : 'Review your answers, then choose Next.';
    };
    read.onclick = () => speak(prompt(), language);
    read.hidden = !window.speechSynthesis;
    previousStep.addEventListener('click', clearAnswer);
    nextStep.addEventListener('click', clearAnswer);
    if (!(window.SpeechRecognition || window.webkitSpeechRecognition)) voice.hidden = true;
    voice.onclick = () => {
      const unavailable = () => { voiceStatus.textContent = language === 'kn' ? 'ಧ್ವನಿ ಲಭ್ಯವಿಲ್ಲ. ಆಯ್ಕೆ ಅಥವಾ ಟೈಪಿಂಗ್ ಬಳಸಿ.' : 'Voice is unavailable. Use the selectable controls or type instead.'; };
      if (pending) {
        listen(voice, language, heard => {
          if (/^(yes|confirm|ಹೌದು|ದೃಢೀಕರಿಸಿ)$/iu.test(normalize(heard))) pending?.accept();
          else if (/^(no|cancel|ಇಲ್ಲ|ರದ್ದುಮಾಡಿ)$/iu.test(normalize(heard))) clearAnswer();
          else voiceStatus.textContent = language === 'kn' ? 'ಹೌದು ಅಥವಾ ಇಲ್ಲ ಎಂದು ಹೇಳಿ.' : 'Say confirm or cancel.';
        }, unavailable);
        return;
      }
      const section = relevantSections()[stepIndex];
      const occupation = section.classList.contains('profile-categories') && !new FormData(form).getAll('occupationChoice').length;
      const field = occupation ? null : currentField();
      if (!field && !occupation) { read.click(); return; }
      const question = occupation ? (language === 'kn' ? 'ನೀವು ಯಾವ ಕೆಲಸ ಮಾಡುತ್ತೀರಿ?' : 'What work do you do?') : prompt();
      voiceStatus.textContent = question;
      const record = () => listen(voice, language, heard => {
        if (section !== relevantSections()[stepIndex]) return;
        let target = field;
        let value = field ? resolveLocation(field, heard) : heard;
        if (occupation) {
          const choice = occupationOptions.find(([key, en, kn]) => [key, en, kn].some(label => normalize(label) === normalize(heard)));
          target = choice && [...form.querySelectorAll('input[name=occupationChoice]')].find(item => item.value === choice[0]);
        } else if (field.tagName === 'SELECT' || field.list) {
          const options = [...(field.options || field.list.options)];
          const choice = options.find(option => option.value && [option.value, option.textContent, kannadaOptions[option.value]].some(label => label && normalize(label) === normalize(heard)));
          value = choice?.value ?? (field.tagName === 'SELECT' ? '' : heard);
        } else if (field.type === 'date') {
          const parts = heard.replace(/[೦-೯]/gu, digit => String(digit.charCodeAt(0) - 0x0CE6)).match(/\d+/gu);
          value = parts?.length === 3 && parts[0].length === 4 ? parts.map((part, index) => index ? part.padStart(2, '0') : part).join('-') : '';
          if (!validDateOfBirth(value)) value = '';
        }
        if (!target || !value || (target.type === 'number' && !Number.isFinite(Number(value)))) {
          voiceStatus.textContent = language === 'kn' ? 'ಉತ್ತರ ಹೊಂದಲಿಲ್ಲ. ಮತ್ತೆ ಹೇಳಿ ಅಥವಾ ಆಯ್ಕೆಮಾಡಿ.' : 'That answer did not match. Try again or choose an option.';
          speak(voiceStatus.textContent, language);
          return;
        }
        const announced = (language === 'kn' ? 'ಕೇಳಿದ್ದು: ' : 'I heard: ') + heard + '. ' + (language === 'kn' ? 'ದೃಢೀಕರಿಸಲು ಹೌದು ಎಂದು ಹೇಳಿ ಅಥವಾ ಗುಂಡಿ ಒತ್ತಿ.' : 'Press the microphone again and say confirm, or use the buttons.');
        voiceStatus.textContent = announced;
        speak(announced, language);
        const confirm = document.createElement('button');
        confirm.type = 'button'; confirm.className = 'action'; confirm.textContent = language === 'kn' ? 'ದೃಢೀಕರಿಸಿ' : 'Confirm answer';
        const cancel = document.createElement('button');
        cancel.type = 'button'; cancel.className = 'secondary-action'; cancel.textContent = language === 'kn' ? 'ಮತ್ತೆ ಹೇಳಿ' : 'Try again';
        confirm.onclick = () => {
          clearAnswer();
          if (target.type === 'checkbox') target.checked = true;
          else target.value = value;
          target.dispatchEvent(new Event('input', { bubbles: true }));
          target.dispatchEvent(new Event('change', { bubbles: true }));
          voice.focus();
        };
        cancel.onclick = () => { clearAnswer(); voice.focus(); };
        pending = { accept: confirm.onclick };
        confirmation.replaceChildren(confirm, cancel);
      }, unavailable);
      if (!window.speechSynthesis) record();
      else speak(question, language, record);
    };

  }
  updateDegrees(); updateSpecializations(); updateAge(); updateSections(); updateBenefitPanel(); updateFarmerQuestions(); loadBenefits();
}

export function bindProfilePhoto(language, profileId, refresh) {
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
      const response = await fetch(profileUrl('/api/profile-photo', profileId), { method: 'POST', headers: { 'Content-Type': 'image/jpeg' }, body: blob });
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
      const response = await fetch(profileUrl('/api/profile-photo', profileId), { method: 'DELETE' });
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
  form.querySelectorAll('[aria-invalid=true]').forEach(node => {
    node.removeAttribute('aria-invalid');
    node.removeAttribute('aria-errormessage');
  });
  const named = form.elements.namedItem(field);
  const control = named instanceof RadioNodeList ? named[0] : named;
  const target = control || (field === 'occupationTypes' ? form.querySelector('[name="occupationChoice"]') : null);
  const wrapper = target?.closest('.profile-field, fieldset') ?? target;
  wrapper?.classList.add('profile-field-error');
  target?.focus({ preventScroll: true }); wrapper?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  if (target) {
    target.setAttribute('aria-invalid', 'true');
    target.setAttribute('aria-errormessage', 'account-status');
  }
  const status = document.querySelector('#account-status'); if (status) status.textContent = message;
}
