import { bindLocationPickers, locationField } from './location-picker.js';
import { bindInstitutionDirectory } from './institution-directory.js';
import { bindEducation, educationForm, profileEducationSummary } from './profile-education-ui.js';
import { studyingActivities } from './education-profile.js';
import { profileUrl } from './managed-profiles.js';
import { listen, speak } from './speech.js';
import { profileIcon } from './profile-icons.js';
import { pushAppView, showAppDialog } from './navigation.js';
import { ageDisplay, ageFromDateOfBirth, localCalendarDate, occupationAllowed, profileCompletion, profileSuggestions, validateProfilePayload, validDateOfBirth } from './profile-fields.js';
import { agricultureTypes, beneficiaryOptions, categoryOptions, cropOptions, districtLocationSource,
  farmerTypes, irrigationSources, institutionSource, livestockOptions, locationSource, occupationOptions } from './profile-master-data.js';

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
  normal: 'ಸಾಮಾನ್ಯ', large: 'ದೊಡ್ಡದು', 'extra-large': 'ಇನ್ನೂ ದೊಡ್ಡದು', system: 'ಸಾಧನದ ಆಯ್ಕೆ', light: 'ಬೆಳಕು', dark: 'ಕತ್ತಲೆ',
  parent: 'ಪೋಷಕ', 'legal-guardian': 'ಕಾನೂನು ಪಾಲಕ', 'authorized-carer': 'ಅನುಮೋದಿತ ಆರೈಕೆದಾರ', other: 'ಇತರೆ'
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

function certificateActions(field, category, language, requirement = null) {
  const kn = language === 'kn';
  return `<details class="profile-field profile-certificate" data-certificate-field="${field}"${requirement ? ` data-certificate-value="${requirement.value}"` : ''} hidden>
    <summary>${requirement?.label || (kn ? 'ಈ ದಾಖಲೆಯನ್ನು ನಿರ್ವಹಿಸಿ' : 'Manage this certificate')}</summary>
    <div class="source-links">
      <label>${kn ? 'ದಾಖಲೆ ಆಯ್ಕೆಮಾಡಿ' : 'Choose a document'} <input type="file" accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png" data-certificate-file></label>
      <button type="button" class="secondary-action" data-upload-certificate="${category}"${requirement ? ` data-document-stage="${requirement.stage}" data-document-name="${requirement.label}"` : ''}>${kn ? 'ದಾಖಲೆ ಅಪ್‌ಲೋಡ್ ಮಾಡಿ' : 'Upload document'}</button>
      <span role="status" data-certificate-status></span>
      <a href="#docs/category=${category}" data-profile-document>${kn ? 'ನನ್ನ ದಾಖಲೆಗಳಿಂದ ಆಯ್ಕೆಮಾಡಿ' : 'Select from My Documents'}</a>
      <button type="button" class="secondary-action" data-upload-later>${kn ? 'ನಂತರ ಅಪ್‌ಲೋಡ್ ಮಾಡಿ' : 'Upload later'}</button>
    </div></details>`;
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
  const maxBirthDate = localCalendarDate();

  const personal = input(account, 'name', language === 'kn' ? 'ಪೂರ್ಣ ಹೆಸರು *' : 'Full name *', 'required maxlength="100" autocomplete="name"') +
    input(account, 'dateOfBirth', language === 'kn' ? 'ಜನ್ಮ ದಿನಾಂಕ *' : 'Date of birth *', `type="date" required max="${maxBirthDate}"`) +
    `<div class="profile-field"><span>${language === 'kn' ? 'ವಯಸ್ಸು' : 'Age'}</span><output id="profile-age">—</output></div>` +
    select(account, 'gender', language === 'kn' ? 'ಲಿಂಗ *' : 'Gender *', ['Female', 'Male', 'Non-binary', 'Prefer not to disclose', 'Other'], true) +
    `<label class="profile-field"><span>${language === 'kn' ? 'ಖಾತೆಯ ಇಮೇಲ್' : 'Account email'}</span><input value="${escape(account.email)}" disabled></label>` +
    input(account, 'mobile', language === 'kn' ? 'ಮೊಬೈಲ್ ಸಂಖ್ಯೆ (+91) *' : 'Mobile number (+91) *', 'type="tel" required inputmode="tel" autocomplete="tel" placeholder="10-digit number" maxlength="16" aria-describedby="mobile-help"') +
    `<small id="mobile-help">${language === 'kn' ? '10 ಅಂಕೆಗಳು. +91 ಇರುವ ಸಂಖ್ಯೆಯನ್ನೂ ಅಂಟಿಸಬಹುದು. ಮಗುವಿಗೆ ಪೋಷಕರ ಸಂಖ್ಯೆಯನ್ನು ನೀಡಿ.' : 'Enter 10 digits. You can also paste a number with +91. For a child, use a parent or guardian’s number.'}</small>` +
    `<div data-infant-fields>${select(account, 'guardianRelationship', language === 'kn' ? 'ಮಗುವಿನೊಂದಿಗೆ ನಿಮ್ಮ ಸಂಬಂಧ' : 'Your relationship to the child',
      ['parent', 'legal-guardian', 'authorized-carer', 'other'])}
      ${select(account, 'birthCertificate', language === 'kn' ? 'ಜನನ ಪ್ರಮಾಣಪತ್ರ ಲಭ್ಯವಿದೆಯೇ?' : 'Birth certificate available?', ['yes', 'no', 'not-sure'])}
      ${certificateActions('birthCertificate', 'birth', language)}</div>` +
    `<label class="profile-field"><span>${language === 'kn' ? 'ಆದ್ಯತೆಯ ಭಾಷೆ *' : 'Preferred language *'}</span><select name="preferredLanguage" required><option value="">${language === 'kn' ? 'ಆಯ್ಕೆಮಾಡಿ' : 'Select'}</option><option value="en"${value(account, 'preferredLanguage') !== 'kn' ? ' selected' : ''}>English</option><option value="kn"${value(account, 'preferredLanguage') === 'kn' ? ' selected' : ''}>ಕನ್ನಡ</option></select></label>`;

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

  const education = educationForm(account, language, { input, select, escape }) +
    certificateActions('qualificationCode', 'marksheet', language, { value: 'class-10', stage: 'sslc', label: language === 'kn' ? 'ಎಸ್‌ಎಸ್‌ಎಲ್‌ಸಿ ಅಂಕಪಟ್ಟಿ' : 'SSLC marks card' }) +
    certificateActions('qualificationCode', 'marksheet', language, { value: 'class-12', stage: 'puc2', label: language === 'kn' ? 'ದ್ವಿತೀಯ ಪಿಯುಸಿ ಅಂಕಪಟ್ಟಿ' : 'Class 12 or Second PUC marks card' });

  const eligibility = `<p class="profile-help">${t.optional}</p>` +
    select(account, 'socialCategory', language === 'kn' ? 'ಕೇಂದ್ರ ಸಾಮಾಜಿಕ ವರ್ಗ' : 'Central social category', ['General', 'EWS', 'OBC', 'SC', 'ST', 'Prefer not to disclose']) +
    select(account, 'karnatakaCategory', language === 'kn' ? 'ಕರ್ನಾಟಕ ಮೀಸಲಾತಿ ವರ್ಗ' : 'Karnataka reservation category', ['1', '2A', '2B', '3A', '3B', 'SC', 'ST', 'General', 'Not applicable', 'Prefer not to disclose']) +
    input(account, 'annualIncome', language === 'kn' ? 'ವಾರ್ಷಿಕ ಕುಟುಂಬ ಆದಾಯ (₹)' : 'Annual family income (₹)', 'type="number" min="0" step="1"') +
    select(account, 'incomeCertificate', language === 'kn' ? 'ಆದಾಯ ಪ್ರಮಾಣಪತ್ರದ ಸ್ಥಿತಿ' : 'Income certificate status', ['yes', 'no', 'expired', 'applied', 'not-sure']) +
    certificateActions('incomeCertificate', 'income', language) +
    `<p class="profile-help">${language === 'kn' ? 'ದಾಖಲೆಗಳನ್ನು ಖಾಸಗಿ ದಾಖಲೆ ಸಂಗ್ರಹದಲ್ಲಿ ಸೇರಿಸಬಹುದು. ಅರ್ಹತೆ ಪರಿಶೀಲಿಸಲು ಅಪ್‌ಲೋಡ್ ಕಡ್ಡಾಯವಲ್ಲ.' : 'You can add a certificate in My Documents. Uploading is not required for an initial eligibility check.'} <a href="#docs">${language === 'kn' ? 'ನನ್ನ ದಾಖಲೆಗಳು ತೆರೆಯಿರಿ' : 'Open My Documents'}</a></p>` +
    yesNo(account, 'domicileCertificate', language === 'kn' ? 'ವಾಸಸ್ಥಳ ಪ್ರಮಾಣಪತ್ರ ಲಭ್ಯವಿದೆಯೇ?' : 'Domicile certificate available?') +
    certificateActions('domicileCertificate', 'domicile', language) +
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
    certificateActions('farmerRegistration', 'farmer-registration', language) +
    yesNo(account, 'fruitsRegistration', language === 'kn' ? 'FRUITS ನೋಂದಣಿ ಇದೆಯೇ?' : 'FRUITS registration available?') +
    yesNoSure(account, 'livestockStatus', language === 'kn' ? 'ನೀವು ಪ್ರಾಣಿಗಳನ್ನು ಹೊಂದಿದ್ದೀರಾ ಅಥವಾ ಸಾಕುತ್ತೀರಾ?' : 'Do you own or rear any animals?') +
    multiCheck(account, 'livestockTypes', language === 'kn' ? 'ಪ್ರಾಣಿಗಳ ಪ್ರಕಾರ' : 'Animal types', livestockOptions);

  const labour = input(account, 'workType', language === 'kn' ? 'ಕೆಲಸದ ಪ್ರಕಾರ' : 'Type of work', 'maxlength="100"') + input(account, 'employmentSector', language === 'kn' ? 'ಉದ್ಯೋಗದ ಕ್ಷೇತ್ರ' : 'Employment sector', 'maxlength="80"') +
    select(account, 'employmentOrganization', 'Employment organization', ['Organized', 'Unorganized', 'Not sure']) +
    yesNo(account, 'labourCard', language === 'kn' ? 'ಕಾರ್ಮಿಕ ಕಾರ್ಡ್ ಇದೆಯೇ?' : 'Labour card available?') +
    certificateActions('labourCard', 'labour-registration', language) +
    yesNo(account, 'welfareBoardRegistration', 'Welfare board registration available?') +
    certificateActions('welfareBoardRegistration', 'labour-registration', language) +
    yesNo(account, 'eshramRegistration', 'e-Shram registration available?') + certificateActions('eshramRegistration', 'eshram', language);

  const business = input(account, 'businessType', 'Business or self-employment type', 'maxlength="100"') +
    select(account, 'businessStage', 'Business stage', ['Planning', 'New business', 'Operating business', 'Expanding business', 'Other']);

  const preferences = select(account, 'preferredTheme', language === 'kn' ? 'ಬೆಳಕು ಅಥವಾ ಕತ್ತಲೆ ರೂಪ' : 'Choose light or dark appearance', ['light', 'dark']) +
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
  const educationSummary = profileEducationSummary(details, ageFromDateOfBirth(details.dateOfBirth), language);
  const view = `<section id="profile-view"${onboarding ? ' hidden' : ''}>
    <h2>${language === 'kn' ? 'ಅರ್ಹತಾ ವಿವರಪತ್ರ' : 'Eligibility Passport'}</h2>
    <p>${language === 'kn' ? 'ಅರ್ಹತೆ ಪರೀಕ್ಷೆಗೆ ನೀವು ನೀಡಿದ ಮಾಹಿತಿ.' : 'The information you provided for your eligibility checks.'}</p>
    <dl class="profile-summary">
      ${summaryValue(t.categories, categoryLabels.join(', '))}${summaryValue(t.location, [details.locality, details.taluk, account.district, account.state, details.pinCode].filter(Boolean).join(', '))}
      ${summaryValue(language === 'kn' ? 'ಆದಾಯ ಪ್ರಮಾಣಪತ್ರದ ಸ್ಥಿತಿ' : 'Income certificate status', readiness[details.incomeCertificate])}
      ${summaryValue(language === 'kn' ? 'ನಿವಾಸ ಪ್ರಮಾಣಪತ್ರದ ಸ್ಥಿತಿ' : 'Domicile certificate status', readiness[details.domicileCertificate])}
      ${educationSummary ? summaryValue(t.education, educationSummary) : ''}</dl>
    <div class="source-links"><button type="button" class="action" id="edit-profile">${t.edit}</button>
      <a href="#docs">${language === 'kn' ? 'ನನ್ನ ದಾಖಲೆಗಳನ್ನು ನೋಡಿ' : 'Review My Documents'} →</a>
      <a href="#find-benefits">${language === 'kn' ? 'ಅರ್ಹತಾ ಷರತ್ತುಗಳನ್ನು ನೋಡಿ' : 'Review eligibility conditions'} →</a></div></section>`;

  const avatar = account.has_profile_photo && !account.shared_device
    ? `<img class="profile-avatar profile-avatar-image" src="${profileUrl('/api/profile-photo', account.id)}" alt="${language === 'kn' ? 'ಪ್ರೊಫೈಲ್ ಚಿತ್ರ' : 'Profile photograph'}">`
    : `<div class="profile-avatar" aria-label="Profile initials">${escape(initials)}</div>`;
  return `<div class="profile-hero">${avatar}<div>
      <h1>${escape(account.name)}</h1><p>${escape(account.email)}${account.email_verified_at ? ` · ${t.verified}` : ''}</p>
      <label for="profile-progress">${t.completion}: ${completion}%</label><progress id="profile-progress" max="100" value="${completion}">${completion}%</progress>
      <div class="profile-photo-actions"><input id="profile-photo-input" type="file" accept="image/jpeg,image/png" aria-label="${language === 'kn' ? 'ಪ್ರೊಫೈಲ್ ಚಿತ್ರ ಆಯ್ಕೆಮಾಡಿ' : 'Choose profile photograph'}">
      <input id="profile-photo-camera" type="file" accept="image/jpeg,image/png" capture="user" aria-label="${language === 'kn' ? 'ಕ್ಯಾಮೆರಾದಿಂದ ಚಿತ್ರ ತೆಗೆದುಕೊಳ್ಳಿ' : 'Capture a profile photograph'}">
      <button class="secondary-action" id="upload-profile-photo" type="button">${account.has_profile_photo ? (language === 'kn' ? 'ಚಿತ್ರ ಬದಲಿಸಿ ಮತ್ತು ಕತ್ತರಿಸಿ' : 'Change and crop photo') : (language === 'kn' ? 'ಚಿತ್ರ ಆಯ್ಕೆಮಾಡಿ ಮತ್ತು ಕತ್ತರಿಸಿ' : 'Choose and crop photo')}</button>
      <button class="secondary-action" id="take-profile-photo" type="button">${language === 'kn' ? 'ಫೋಟೋ ತೆಗೆಯಿರಿ' : 'Take a photo'}</button>
      ${account.has_profile_photo ? `<button class="secondary-action" id="remove-profile-photo" type="button">${language === 'kn' ? 'ಚಿತ್ರ ತೆಗೆದುಹಾಕಿ' : 'Remove photo'}</button>` : ''}</div>
      <p class="profile-help">${language === 'kn' ? 'ಫೋಟೋ ಐಚ್ಛಿಕ. ದೃಢೀಕರಣದ ನಂತರ ಅದು ಈ ಪ್ರೊಫೈಲ್‌ನ ದಾಖಲೆಗಳಲ್ಲಿ ಲಭ್ಯವಾಗುತ್ತದೆ.' : 'A photo is optional. Once confirmed, it is available to download in this profile’s My Documents.'}</p><p id="profile-photo-status" class="profile-help" role="status"></p></div></div>
    <dialog id="profile-photo-crop" class="photo-crop-dialog"><form method="dialog"><h2>${t.cropPhoto}</h2><p>${language === 'kn' ? 'ಮುಖವನ್ನು ಮಧ್ಯದಲ್ಲಿ ಇರಿಸಿ. ಉತ್ತಮ ಬೆಳಕಿನಲ್ಲಿ ಒಬ್ಬರ ಸ್ಪಷ್ಟ ಚಿತ್ರ ಬಳಸಿ.' : 'Center one clearly lit face, leaving room above the head. Drag the photo or use the arrow keys and zoom.'}</p><canvas id="profile-photo-canvas" width="420" height="540" tabindex="0" aria-label="${language === 'kn' ? 'ಭಾವಚಿತ್ರ ಪೂರ್ವವೀಕ್ಷಣೆ' : 'Photograph crop preview. Use arrow keys to move.'}"></canvas>
      <label>${language === 'kn' ? 'ಜೂಮ್' : 'Zoom'}<input id="profile-photo-zoom" type="range" min="1" max="3" step="0.01" value="1"></label>
      <label class="inline-check"><input type="checkbox" id="confirm-photo-beneficiary"> ${language === 'kn' ? 'ಈ ಫೋಟೋ ಆಯ್ದ ವ್ಯಕ್ತಿಯದ್ದು ಎಂದು ದೃಢೀಕರಿಸುತ್ತೇನೆ.' : 'I confirm this photograph belongs to the selected person.'}</label>
      ${(ageFromDateOfBirth(details.dateOfBirth) ?? 18) < 18 ? `<label class="inline-check"><input type="checkbox" id="confirm-photo-guardian"> ${language === 'kn' ? 'ನಾನು ಈ ಮಗುವಿನ ಪೋಷಕ ಅಥವಾ ಕಾನೂನು ಪಾಲಕ.' : 'I am this child’s parent or legal guardian and consent to storing this photograph.'}</label>` : ''}
      <p id="photo-crop-status" role="status"></p>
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
      ${section(t.education, education, 'profile-education')}
      ${section(t.eligibility, eligibility)}
      ${section(t.farmer, farmer, '', 'farmer agricultural-worker')}
      ${section(t.labour, labour, '', 'labourer construction-worker')}
      ${section(t.business, business, '', 'entrepreneur self-employed')}
      ${section(language === 'kn' ? 'ಅಂಗವಿಕಲತೆ ಮಾಹಿತಿ' : 'Disability information',
        input(account, 'disabilityPercentage', language === 'kn' ? 'ಅಂಗವೈಕಲ್ಯ ಶೇಕಡಾವಾರು' : 'Disability percentage', 'type="number" min="0" max="100" step="0.01"') +
        yesNo(account, 'disabilityCertificate', language === 'kn' ? 'ಅಂಗವೈಕಲ್ಯ ಪ್ರಮಾಣಪತ್ರ ಲಭ್ಯವಿದೆಯೇ?' : 'Disability certificate available?') +
        certificateActions('disabilityCertificate', 'disability', language), '', 'disability')}
      ${section(t.preferences, preferences)}
      ${onboarding ? section(language === 'kn' ? 'ಪರಿಶೀಲಿಸಿ' : 'Review your profile', '<dl class="profile-summary" id="profile-review"></dl>', 'profile-review') : ''}
      <div class="profile-form-actions">${onboarding ? `<button class="secondary-action" type="button" id="previous-profile-step">← ${language === 'kn' ? 'ಹಿಂದೆ' : 'Back'}</button><button class="action" type="button" id="next-profile-step">${language === 'kn' ? 'ಮುಂದೆ' : 'Next'} →</button>` : ''}<button class="action" id="complete-profile" type="submit">${onboarding ? (language === 'kn' ? 'ಪರಿಶೀಲಿಸಿ ಮತ್ತು ಪ್ರೊಫೈಲ್ ಪೂರ್ಣಗೊಳಿಸಿ' : 'Review and complete profile') : t.save}</button><button class="secondary-action" type="button" id="save-profile-draft">${language === 'kn' ? 'ಕರಡು ಉಳಿಸಿ' : 'Save draft'}</button>${onboarding ? '' : `<button class="secondary-action" type="button" id="cancel-profile">${t.cancel}</button>`}</div>
      <p class="profile-help">${t.source}: <a href="${locationSource.url}" target="_blank" rel="noopener">${locationSource.name}</a> · <a href="${districtLocationSource.url}" target="_blank" rel="noopener">${districtLocationSource.name}</a> · Institution directory: <a href="${institutionSource.url}" target="_blank" rel="noopener">AISHE</a></p>
    </form>`;
}

export function bindProfileEditor(form, account, language, words) {
  const welcome = document.querySelector('#profile-welcome');
  const start = document.querySelector('#start-profile');
  const wizard = Boolean(welcome);
  const resolveLocation = bindLocationPickers(form, language);
  bindInstitutionDirectory(form, language);
  const syncEducation = bindEducation(form, account, language);
  const studyStatus = form.elements.namedItem('studyStatus');
  const educationSection = form.querySelector('.profile-education');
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
  let savingStep = false;
  const wizardRoute = location.hash;
  const stepKey = section => section.querySelector('input[name], select[name]')?.name ?? 'review';

  function relevantSections() { return wizardSections.filter(section => section.dataset.relevant !== 'false'); }
  function showWizardStep(requested = stepIndex, moveFocus = false) {
    if (!wizard || form.hidden) return;
    const sections = relevantSections(); stepIndex = Math.max(0, Math.min(requested, sections.length - 1));
    for (const section of wizardSections) section.hidden = section !== sections[stepIndex];
    const current = sections[stepIndex]; const position = stepIndex + 1;
    const review = current.querySelector('#profile-review');
    if (review) {
      const profile = collectProfile(form, account.details);
      const details = profile.details;
      const educationSummary = profileEducationSummary(details, ageFromDateOfBirth(details.dateOfBirth), language);
      review.innerHTML = summaryValue(copy[language].personal, profile.name) +
        summaryValue(copy[language].location, [profile.district, profile.state].filter(Boolean).join(', ')) +
        summaryValue(copy[language].categories, profile.categories.map(key => categoryOptions.find(([value]) => value === key)?.[language === 'kn' ? 2 : 1] ?? key).join(', ')) +
        (educationSummary ? summaryValue(copy[language].education, educationSummary) : '');
    }
    stepTitle.textContent = current.querySelector('h2')?.textContent ?? '';
    stepCount.textContent = ` ${position}/${sections.length}`; stepProgress.value = Math.round(position * 100 / sections.length);
    previousStep.disabled = savingStep || stepIndex === 0;
    nextStep.hidden = stepIndex === sections.length - 1; complete.hidden = stepIndex !== sections.length - 1;
    if (!moveFocus) return;
    stepTitle.focus();
  }
  function openStep(index, record = true) {
    if (record) pushAppView({ cmeWizard: { id: account.id, step: index } });
    showWizardStep(index, true);
  }
  function fieldSection(name) {
    const control = name === 'occupationTypes' ? form.querySelector('[name=occupationChoice]:not(:disabled)') : form.elements.namedItem(name);
    return control?.closest('.profile-section');
  }
  form.guidanceFields = () => validateProfilePayload(collectProfile(form, account.details)).map(({ field }) =>
    field === 'occupationTypes' ? form.querySelector('#occupation-search') : form.elements.namedItem(visibleEducationField(form, field)));
  function stepError(section) {
    const error = validateProfilePayload(collectProfile(form, account.details)).find(item => fieldSection(item.field) === section);
    if (!error) return null;
    return [visibleEducationField(form, error.field), words[error.code] ?? words.invalid_request];
  }

  function updateAge() {
    const years = ageFromDateOfBirth(birth.value);
    age.value = ageDisplay(birth.value, language);
    const mobile = form.elements.namedItem('mobile');
    mobile.required = years !== 0;
    mobile.labels[0].querySelector('span').textContent = years === 0
      ? (language === 'kn' ? 'ಪೋಷಕರ ಮೊಬೈಲ್ ಸಂಖ್ಯೆ (ಐಚ್ಛಿಕ)' : 'Parent or guardian mobile number (optional)')
      : (language === 'kn' ? 'ಮೊಬೈಲ್ ಸಂಖ್ಯೆ (+91) *' : 'Mobile number (+91) *');
    const infantFields = form.querySelector('[data-infant-fields]');
    infantFields.hidden = years !== 0;
    for (const field of infantFields.querySelectorAll('select')) field.disabled = years !== 0;
    for (const label of form.querySelectorAll('.occupation-option')) {
      const input = label.querySelector('input');
      input.disabled = !occupationAllowed(input.value, years);
      if (input.disabled && input.value === 'government-employee') input.checked = false;
      if (input.value === 'infant' && years === 0) {
        input.checked = !form.querySelector('[name=occupationChoice][value=not-yet-school]').checked;
      }
      label.hidden = input.disabled || (Boolean(occupationSearch.value.trim()) && !label.dataset.search.includes(occupationSearch.value.trim().toLowerCase()));
    }
    const child = years !== null && years < 14;
    for (const category of form.querySelectorAll('[name=categories][value=senior], [name=categories][value=woman]')) {
      category.disabled = child;
      category.closest('label').hidden = child;
    }
  }
  function updateSections() {
    const years = ageFromDateOfBirth(birth.value);
    syncEducation(years);
    if (!wizard) educationSection.hidden = years === 0;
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
    updateAge();
  });
  benefitSearch.addEventListener('input', () => {
    const query = benefitSearch.value.trim().toLowerCase();
    for (const option of benefitOptions.options) option.hidden = Boolean(query) && !option.textContent.toLowerCase().includes(query);
  });

  educationSection.addEventListener('change', event => {
    if (event.target === studyStatus && ['past', 'break', 'never'].includes(studyStatus.value)) {
      const selected = [...form.querySelectorAll('[name=occupationChoice]:checked:not(:disabled)')];
      for (const choice of selected) if (studyingActivities.has(choice.value)) choice.checked = false;
      if (selected.length && selected.every(choice => !choice.checked)) form.querySelector('[name=occupationChoice][value=school-not-attending]').checked = true;
    }
    updateSections();
  });
  birth.addEventListener('change', () => { updateAge(); updateSections(); });
  birth.addEventListener('input', updateAge);
  domicileSame.addEventListener('change', () => { if (domicileSame.value === 'yes') domicileState.value = currentState.value; });
  currentState.addEventListener('change', () => { if (domicileSame.value === 'yes') domicileState.value = currentState.value; });
  benefitStatus.addEventListener('change', updateBenefitPanel);
  livestockStatus.addEventListener('change', updateFarmerQuestions);
  irrigation.addEventListener('change', updateFarmerQuestions);
  for (const checkbox of form.querySelectorAll('input[name=categories]')) checkbox.addEventListener('change', updateSections);
  for (const checkbox of form.querySelectorAll('input[name=occupationChoice]')) checkbox.addEventListener('change', () => {
    if (checkbox.checked && studyingActivities.has(checkbox.value)) studyStatus.value = 'current';
    else if (checkbox.checked && checkbox.value === 'not-yet-school') studyStatus.value = 'never';
    else if (checkbox.checked && checkbox.value === 'school-not-attending' && studyStatus.value === 'current') studyStatus.value = 'break';
    updateAge();
    updateSections();
  });
  for (const panel of form.querySelectorAll('[data-certificate-field]')) {
    const field = form.elements.namedItem(panel.dataset.certificateField);
    const sync = () => {
      panel.hidden = field.disabled || !(panel.dataset.certificateValue ? field.value === panel.dataset.certificateValue : ['yes', 'expired'].includes(field.value));
      if (panel.hidden) panel.open = false;
    };
    panel.querySelector('[data-upload-later]').onclick = () => { panel.open = false; panel.querySelector('summary').focus(); };
    form.addEventListener('change', sync);
    sync();
  }
  if (wizard) {
    start.onclick = () => {
      welcome.hidden = true; form.hidden = false;
      const spoken = document.querySelector('#enable-spoken-setup').checked;
      form.elements.namedItem('spokenInstructions').value = spoken ? 'yes' : 'no';
      form.elements.namedItem('voiceAssistance').value = spoken ? 'yes' : (form.elements.namedItem('voiceAssistance').value || 'no');
      const savedSteps = new Set(String(form.profileDetails?.profileSavedSteps ?? '').split('|'));
      const sections = relevantSections();
      const firstError = sections.findIndex(section => stepError(section));
      const lastSaved = sections.findLastIndex(section => savedSteps.has(stepKey(section)));
      const nextSaved = lastSaved < 0 ? sections.length - 1 : lastSaved + 1;
      const resumeAt = firstError < 0 ? nextSaved : Math.min(firstError, nextSaved);
      for (let i = 0; i < resumeAt; i++) pushAppView({ cmeWizard: { id: account.id, step: i } });
      openStep(resumeAt);
    };
    previousStep.onclick = () => history.state?.cmeWizard?.step === stepIndex ? history.back() : openStep(stepIndex - 1, false);
    nextStep.onclick = async () => {
      if (savingStep) return;
      const section = relevantSections()[stepIndex];
      const error = stepError(section);
      if (error) {
        focusProfileField(form, ...error);
        if (form.elements.namedItem('spokenInstructions').value === 'yes') speak(error[1], language);
        return;
      }
      savingStep = true;
      const index = stepIndex;
      previousStep.disabled = nextStep.disabled = true;
      try {
        const saved = await form.saveProfilePage(section, stepKey(section));
        if (saved && form.isConnected && stepIndex === index && !form.hidden) openStep(index + 1);
      } finally {
        savingStep = false;
        nextStep.disabled = false;
        if (form.isConnected && !form.hidden) previousStep.disabled = stepIndex === 0;
      }
    };
    form.addEventListener('cme-history', () => {
      if (location.hash !== wizardRoute) return;
      const saved = history.state?.cmeWizard;
      if (saved?.id === account.id) {
        if (form.hidden || saved.step !== stepIndex) {
          welcome.hidden = true;
          form.hidden = false;
          openStep(saved.step, false);
        }
      } else if (!form.hidden) {
        form.hidden = true;
        welcome.hidden = false;
        start.focus();
      }
    });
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
        speak(language === 'kn' ? 'ಉತ್ತರ ಸರಿಯಾಗಿದ್ದರೆ ದೃಢೀಕರಿಸಿ.' : 'Confirm when the answer on screen looks right.', language);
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
  updateAge(); updateSections(); updateBenefitPanel(); updateFarmerQuestions(); loadBenefits();
  if (wizard) form.dispatchEvent(new Event('cme-history'));
  return field => {
    const index = relevantSections().indexOf(fieldSection(field));
    if (index >= 0) openStep(index, wizard && index !== stepIndex);
  };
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
  const camera = document.querySelector('#profile-photo-camera');
  const cropStatus = document.querySelector('#photo-crop-status');
  const beneficiary = document.querySelector('#confirm-photo-beneficiary');
  const guardian = document.querySelector('#confirm-photo-guardian');
  const kn = language === 'kn';
  const correction = {
    photo_no_face: ['Choose a portrait where the whole face is visible.', 'ಮುಖ ಪೂರ್ತಿ ಕಾಣುವ ಫೋಟೋ ಆರಿಸಿ.'],
    photo_multiple_faces: ['Choose a photo with just one person.', 'ಒಬ್ಬರೇ ಇರುವ ಚಿತ್ರ ಆರಿಸಿ.'],
    photo_blurry: ['Hold the camera steady and focus on the face.', 'ಕ್ಯಾಮೆರಾ ಸ್ಥಿರವಾಗಿರಿಸಿ ಮುಖವನ್ನು ಸ್ಪಷ್ಟವಾಗಿ ಸೆರೆಹಿಡಿಯಿರಿ.'],
    photo_lighting: ['Use even light from the front.', 'ಮುಂಭಾಗದಿಂದ ಸಮವಾದ ಬೆಳಕನ್ನು ಬಳಸಿ.'],
    photo_position: ['Center the face and adjust the zoom.', 'ಮುಖವನ್ನು ಮಧ್ಯದಲ್ಲಿ ಇರಿಸಿ ಜೂಮ್ ಸರಿಪಡಿಸಿ.'],
    photo_resolution: ['Choose a larger, clear image.', 'ದೊಡ್ಡದಾದ ಸ್ಪಷ್ಟ ಚಿತ್ರ ಆರಿಸಿ.']
  };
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
    if (!file) return;
    if (!['image/jpeg', 'image/png'].includes(file.type) || file.size > 8 * 1024 * 1024) {
      status.textContent = language === 'kn' ? '8 MB ಒಳಗಿನ JPG ಅಥವಾ PNG ಚಿತ್ರವನ್ನು ಆಯ್ಕೆಮಾಡಿ.' : 'Choose a JPG or PNG image no larger than 8 MB.';
      input.value = ''; return;
    }
    if (objectUrl) URL.revokeObjectURL(objectUrl);
    objectUrl = URL.createObjectURL(file); image = new Image();
    image.onload = () => {
      scale = 1; offsetX = offsetY = 0; zoom.value = '1'; beneficiary.checked = false;
      if (guardian) guardian.checked = false;
      cropStatus.textContent = '';
      draw(); showAppDialog(dialog);
    };
    image.onerror = () => { status.textContent = language === 'kn' ? 'ಈ ಚಿತ್ರವನ್ನು ಓದಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ.' : 'This image could not be read.'; };
    image.src = objectUrl;
  };
  upload.onclick = () => input.click();
  document.querySelector('#take-profile-photo').onclick = () => camera.click();
  input.onchange = () => openCropper(input.files?.[0]);
  camera.onchange = () => openCropper(camera.files?.[0]);
  zoom.oninput = () => { scale = Number(zoom.value); draw(); };
  canvas.onpointerdown = event => { dragging = true; lastX = event.clientX; lastY = event.clientY; canvas.setPointerCapture(event.pointerId); };
  canvas.onpointermove = event => {
    if (!dragging) return;
    const scale = canvas.width / canvas.getBoundingClientRect().width;
    offsetX += (event.clientX - lastX) * scale;
    offsetY += (event.clientY - lastY) * scale;
    lastX = event.clientX; lastY = event.clientY; draw();
  };
  canvas.onkeydown = event => {
    const delta = { ArrowLeft: [-8, 0], ArrowRight: [8, 0], ArrowUp: [0, -8], ArrowDown: [0, 8] }[event.key];
    if (!delta) return;
    event.preventDefault();
    offsetX += delta[0]; offsetY += delta[1]; draw();
  };
  canvas.onpointerup = canvas.onpointercancel = () => { dragging = false; };
  dialog.addEventListener('close', () => { if (objectUrl) { URL.revokeObjectURL(objectUrl); objectUrl = undefined; } input.value = camera.value = ''; });
  confirm.onclick = async () => {
    const missing = [beneficiary, guardian].find(field => field && !field.checked);
    if (missing) {
      cropStatus.textContent = kn ? 'ಫೋಟೋ ಉಳಿಸುವ ಮೊದಲು ದೃಢೀಕರಿಸಿ.' : 'Confirm the photograph and any required guardian consent.';
      missing.focus();
      return;
    }
    const base = Math.max(canvas.width / image.naturalWidth, canvas.height / image.naturalHeight) * scale;
    if (canvas.width / base < 300 || canvas.height / base < 380) {
      cropStatus.textContent = correction.photo_resolution[kn ? 1 : 0];
      return;
    }
    confirm.disabled = true;
    cropStatus.textContent = kn ? 'ಫೋಟೋ ಪರಿಶೀಲಿಸಲಾಗುತ್ತಿದೆ…' : 'Checking the crop…';
    try {
      const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/jpeg', .86));
      if (!blob) throw new Error('crop_failed');
      const response = await fetch(profileUrl('/api/profile-photo', profileId), { method: 'POST', headers: {
        'Content-Type': 'image/jpeg', 'X-Beneficiary-Confirmed': '1', 'X-Guardian-Confirmed': guardian?.checked ? '1' : '0'
      }, body: blob });
      if (!response.ok) throw new Error((await response.json()).error);
      dialog.close(); await refresh();
    } catch (error) {
      const reason = correction[error.message];
      cropStatus.textContent = reason
        ? (kn ? 'ದಯವಿಟ್ಟು ಈ ವ್ಯಕ್ತಿಯ ಸ್ಪಷ್ಟ ಪಾಸ್‌ಪೋರ್ಟ್ ಗಾತ್ರದ ಚಿತ್ರವನ್ನು ಅಪ್‌ಲೋಡ್ ಮಾಡಿ. ' : 'Please upload a clear passport-size photograph of the person whose profile you are completing. ') + reason[kn ? 1 : 0]
        : ({
          birth_date_required: kn ? 'ಮೊದಲು ಜನ್ಮ ದಿನಾಂಕ ಉಳಿಸಿ.' : 'Save the profile’s date of birth first.',
          guardian_consent: kn ? 'ಮಗುವಿನ ಪೋಷಕ ಅಥವಾ ಕಾನೂನು ಪಾಲಕರ ಒಪ್ಪಿಗೆ ಬೇಕು.' : 'A parent or legal guardian must save this photo from a managed profile.',
          vault_locked: kn ? 'ನನ್ನ ದಾಖಲೆಗಳಲ್ಲಿ ಮೊದಲು ಪ್ರವೇಶ ತೆರೆಯಿರಿ.' : 'Unlock My Documents before changing this photo on a shared device.',
          photo_validation_unavailable: kn ? 'ಚಿತ್ರ ಪರಿಶೀಲನೆ ತಾತ್ಕಾಲಿಕವಾಗಿ ಲಭ್ಯವಿಲ್ಲ.' : 'Photo validation is temporarily unavailable. Try again later.',
          storage_unavailable: kn ? 'ಖಾಸಗಿ ಸಂಗ್ರಹಣೆಗೆ ಸಂಪರ್ಕ ಸಿಗಲಿಲ್ಲ.' : 'Private storage is temporarily unavailable. Your existing photo is unchanged.'
        })[error.message] ?? (kn ? 'ಚಿತ್ರವನ್ನು ಉಳಿಸಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ.' : 'The photograph could not be saved.');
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
  if (ageFromDateOfBirth(details.dateOfBirth) === 0) details.studyStatus = 'never';
  if (['past', 'break', 'never'].includes(details.studyStatus)) {
    if (details.educationLevel && details.educationLevel !== 'Not currently enrolled') details.education ||= details.educationLevel;
    details.educationLevel = 'Not currently enrolled';
    categories.delete('student');
  } else if (details.studyStatus === 'current' && details.educationLevel) categories.add('student');
  return { name: data.get('name'), state: data.get('state'), district: data.get('district'), categories: [...categories], details };
}

function visibleEducationField(form, field) {
  return field === 'educationLevel' && form.elements.namedItem(field)?.closest('label')?.hidden ? 'schoolClass' : field;
}

export function focusProfileField(form, field, message) {
  form.querySelectorAll('.profile-field-error').forEach(node => node.classList.remove('profile-field-error'));
  form.querySelectorAll('[aria-invalid=true]').forEach(node => {
    node.removeAttribute('aria-invalid');
    node.removeAttribute('aria-errormessage');
  });
  const named = form.elements.namedItem(visibleEducationField(form, field));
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
