import { documentLabel, documentTypes, vaultCategories, academicStages, academicPeriods, certificateReferences, documentCategoriesForAge } from './document-types.js';
import { academicPrompt, academicRecord, documentPlans, documentReadiness, requirementLabel } from './document-planning.js';
import { academicReviewKeys, ageFromDateOfBirth, localCalendarDate } from './profile-fields.js';
import { profileUrl } from './managed-profiles.js';
import { speak, voiceOutputEnabled } from './speech.js';
import { trackBackLayer } from './navigation.js';

const endpoint = '/api/documents';
const knownClasses = { 10: 'sslc', 11: 'puc1', 12: 'puc2' };
const stageOptions = (items, kn) => '<option value="">—</option>' + items.map(([key, en, local]) => '<option value="' + key + '">' + (kn ? local : en) + '</option>').join('');
const categories = (language, photo = false, allowed = vaultCategories) => [...(photo ? ['passport-photo'] : []), ...allowed].map(key =>
  '<option value="' + key + '">' + documentLabel(key, language) + '</option>').join('');

export function vaultMarkup(language, account, t, params) {
  const kn = language === 'kn';
  const age = ageFromDateOfBirth(account.details?.dateOfBirth);
  return `<main class="profile-page" id="docs">
    <h1>${t.title}</h1><p>${t.intro}</p>
    ${params.has('opportunity') ? `<p><a href="#docs">${kn ? 'ಈ ಪ್ರೊಫೈಲ್‌ನ ಎಲ್ಲಾ ದಾಖಲೆಗಳು' : 'Open this profile’s document library'}</a></p>` : ''}
    <p id="vault-status" role="status"></p>
    <article id="vault-lock" hidden><h2>${kn ? 'ಖಾಸಗಿ ದಾಖಲೆಗಳನ್ನು ತೆರೆಯಿರಿ' : 'Unlock private documents'}</h2>
      <p>${kn ? 'ಹಂಚಿದ ಸಾಧನದಲ್ಲಿ ಪ್ರವೇಶ ಐದು ನಿಮಿಷಗಳವರೆಗೆ ಇರುತ್ತದೆ. ಡೌನ್‌ಲೋಡ್ ಮಾಡಿದ ಫೈಲ್‌ಗಳನ್ನು ಈ ಸಾಧನದಿಂದ ತೆಗೆದುಹಾಕಿ.' : 'On a shared device, access lasts five minutes. Remove any downloaded files from this device when you finish.'}</p>
      <form id="vault-unlock"><label>${kn ? 'ಖಾತೆಯ ಪಾಸ್‌ವರ್ಡ್' : 'Account password'}<input type="password" name="password" autocomplete="current-password" maxlength="128" required></label>
      <button class="action">${kn ? 'ತೆರೆಯಿರಿ' : 'Unlock vault'}</button></form></article>
    <div id="vault-content" hidden>
      <article id="document-plan" hidden></article>
      <article id="vault-reminders" hidden></article>
      <article><h2>${kn ? 'ದಾಖಲೆ ಸೇರಿಸಿ' : 'Add a document'}</h2><p>${t.notice}</p>
        <p>${kn ? 'ಆಧಾರ್, ಪಾಸ್‌ವರ್ಡ್ ಅಥವಾ ಒಟಿಪಿ ಅಪ್‌ಲೋಡ್ ಮಾಡಬೇಡಿ.' : 'Keep Aadhaar, passwords and one-time codes out of your vault.'}
          <a href="#profile">${kn ? 'ಪ್ರೊಫೈಲ್ ಭಾವಚಿತ್ರ ಸೇರಿಸಿ' : 'Add or replace your passport photo'}</a></p>
        <form id="vault-upload"><div class="questions">
          <label>${t.name}<input name="name" required maxlength="100"></label>
          <label>${t.category}<select name="category">${categories(language, false, documentCategoriesForAge(age))}</select></label>
          <label>${t.issued}<input type="date" name="issued"></label>
          <label>${t.expires}<input type="date" name="expires"></label>
        </div><fieldset name="school"><legend>${kn ? 'ಶೈಕ್ಷಣಿಕ ವಿವರಗಳು' : 'Academic details'}</legend><div class="questions">
          ${academicFields(kn)}
        </div></fieldset>
        <label>${t.file}<input name="file" type="file" accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png"></label>
        <label>${t.camera}<input name="photo" type="file" accept="image/jpeg,image/png" capture="environment"></label>
        <label class="inline-check"><input type="checkbox" name="consent" required> ${kn ? 'ಈ ದಾಖಲೆಯು ಆಯ್ದ ವ್ಯಕ್ತಿಗೆ ಸೇರಿದೆ. ಇದನ್ನು ಉಳಿಸಲು ನನಗೆ ಅನುಮತಿ ಇದೆ.' : 'This document belongs to the selected person, and I have permission to store it.'}</label>
        ${age !== null && age < 18 ? `<label class="inline-check"><input type="checkbox" name="guardian" required> ${kn ? 'ನಾನು ಈ ಮಗುವಿನ ಪೋಷಕ ಅಥವಾ ಕಾನೂನು ಪಾಲಕ.' : 'I am this child’s parent or legal guardian and consent to storing this document.'}</label>` : ''}
        <button class="action" type="submit">${t.upload}</button>
        <p id="vault-upload-status" role="status"></p></form><div id="vault-suggestion"></div>
      </article>
      <article${params.has('opportunity') || age === 0 || account.details?.studyStatus === 'never' ? ' hidden' : ''}><details id="academic-review"><summary>${kn ? 'ಶಿಕ್ಷಣ ಇತಿಹಾಸ ಪರಿಶೀಲಿಸಿ' : 'Review education history'}</summary>
        <p id="academic-prompt"></p><form id="academic-form">
          <label>${kn ? 'ಇವರು ಎಂದಾದರೂ ಶಾಲೆ ಅಥವಾ ಕಾಲೇಜಿಗೆ ಹೋಗಿದ್ದಾರೆಯೇ?' : 'Has this person ever attended school, college or training?'}
            <select name="educationHistory" required><option value="">—</option><option value="yes">${kn ? 'ಹೌದು' : 'Yes'}</option>
            <option value="no">${kn ? 'ಇಲ್ಲ' : 'No'}</option><option value="current">${kn ? 'ಈಗ ಓದುತ್ತಿದ್ದಾರೆ' : 'Currently studying'}</option><option value="not-sure">${kn ? 'ಖಚಿತವಿಲ್ಲ' : 'Not sure'}</option></select></label>
          <fieldset name="history"><legend>${kn ? 'ದೃಢೀಕರಿಸಿದ ಪ್ರಗತಿ' : 'Confirmed progress'}</legend>
            <div class="questions">
              <label>${kn ? 'ಪೂರ್ಣಗೊಂಡ ಹಂತ' : 'Last completed stage'}<select name="completedStage">${stageOptions(academicStages.filter(([key]) => key !== 'latest'), kn)}</select></label>
              <label>${kn ? 'ಪೂರ್ಣಗೊಂಡ ತರಗತಿ' : 'Last completed school class'}<input name="completedClass" type="number" min="1" max="12"></label>
              <label>${kn ? 'ಶೈಕ್ಷಣಿಕ ವರ್ಷ' : 'Completed academic year'}<input name="completedAcademicYear" placeholder="2025-26" maxlength="7" pattern="(19|20)[0-9]{2}(-[0-9]{2})?"></label>
              <label>${kn ? 'ಪೂರ್ಣಗೊಂಡ ಅವಧಿ' : 'Completed period'}<select name="completedPeriod">${stageOptions(academicPeriods, kn)}</select></label>
              <label>${kn ? 'ಪೂರ್ಣಗೊಂಡ ಅವಧಿ ಸಂಖ್ಯೆ' : 'Completed term number'}<input name="completedTerm" type="number" min="1" max="12"></label>
              <label>${kn ? 'ಪ್ರಗತಿಯ ಸ್ಥಿತಿ' : 'Progress update'}<select name="academicProgressStatus">${stageOptions([
                ['advanced', 'Moved to the next class or term', 'ಮುಂದಿನ ತರಗತಿ ಅಥವಾ ಅವಧಿಗೆ ಹೋಗಿದ್ದಾರೆ'], ['unchanged', 'Still in the same class', 'ಅದೇ ತರಗತಿಯಲ್ಲಿದ್ದಾರೆ'],
                ['waiting', 'Waiting for results', 'ಫಲಿತಾಂಶಕ್ಕಾಗಿ ಕಾಯುತ್ತಿದ್ದಾರೆ'], ['repeating', 'Repeating the class or term', 'ತರಗತಿ ಅಥವಾ ಅವಧಿ ಪುನರಾವರ್ತನೆ'],
                ['changed', 'Changed course', 'ಕೋರ್ಸ್ ಬದಲಿಸಿದ್ದಾರೆ'], ['discontinued', 'Discontinued studies', 'ಅಧ್ಯಯನ ನಿಲ್ಲಿಸಿದ್ದಾರೆ']
              ], kn)}</select></label>
              <label>${kn ? 'ಮತ್ತೆ ಪರಿಶೀಲಿಸುವ ದಿನ' : 'Remind me to review on'}<input type="date" name="academicReviewOn"></label>
            </div>
            <label class="inline-check"><input type="checkbox" name="confirmed" required> ${kn ? 'ದಾಖಲಿಸಿದ ಹಂತ ನಿಜವಾಗಿಯೂ ಪೂರ್ಣಗೊಂಡಿದೆ ಅಥವಾ ಪ್ರಗತಿ ಖಚಿತವಾಗಿಲ್ಲ.' : 'I’ve recorded only completed study. I can leave fields blank if I’m unsure.'}</label>
          </fieldset>
          <button class="secondary-action">${t.save}</button><p role="status"></p>
        </form></details></article>
      <div class="catalog-filters"${params.has('opportunity') ? ' hidden' : ''}><input id="vault-search" type="search" aria-label="${t.search}" placeholder="${t.search}">
        <select id="vault-category" aria-label="${t.category}"><option value="">${t.all}</option>${categories(language, true)}</select></div>
    <div id="vault-list" class="vault-list"${params.has('opportunity') ? ' hidden' : ''}></div>
    </div>
  </main>`;
}

function academicFields(kn) {
  return `<label>${kn ? 'ಹಂತ' : 'Stage'}<select name="stage">${stageOptions(academicStages, kn)}</select></label>
    <label>${kn ? 'ಶೈಕ್ಷಣಿಕ ವರ್ಷ' : 'Academic year'}<input name="year" placeholder="2025-26" maxlength="7" pattern="(19|20)[0-9]{2}(-[0-9]{2})?"></label>
    <label>${kn ? 'ಅವಧಿ' : 'Period'}<select name="period">${stageOptions(academicPeriods, kn)}</select></label>
    <label>${kn ? 'ವರ್ಷ ಅಥವಾ ಅವಧಿ ಸಂಖ್ಯೆ' : 'Year or term number'}<input type="number" min="1" max="12" name="number"></label>`;
}

const values = (fields, keys) => Object.fromEntries(keys.map(key => [key, String(fields.get(key) ?? '')]));
const academic = fields => values(fields, ['stage', 'year', 'period', 'number']);
const add = (parent, type, value = '') => {
  const element = document.createElement(type);
  element.textContent = value;
  parent.append(element);
  return element;
};
const link = (parent, label, href) => Object.assign(add(parent, 'a', label), { href });
const button = (parent, label, handler) => Object.assign(add(parent, 'button', label),
  { type: 'button', className: 'secondary-action', onclick: handler });

export function mountVault(language, account, params, t) {
  const kn = language === 'kn';
  const pick = (en, local) => kn ? local : en;
  const $ = selector => document.querySelector(selector);
  const upload = $('#vault-upload');
  const status = $('#vault-status');
  const uploadStatus = $('#vault-upload-status');
  const content = $('#vault-content');
  const locked = $('#vault-lock');
  const unlock = $('#vault-unlock');
  const suggestion = $('#vault-suggestion');
  const list = $('#vault-list');
  const search = $('#vault-search');
  const filter = $('#vault-category');
  const planPanel = $('#document-plan');
  const slug = params.get('opportunity');
  const category = params.get('category');
  const age = ageFromDateOfBirth(account.details?.dateOfBirth);
  const form = $('#academic-form');
  let education = academicRecord(account.details);
  let docs = [];
  let planMode = 'fresh';
  let lockTimer;
  let opportunity;
  let fileToReplace;
  const closePreviews = new WeakMap();

  const errors = {
    vault_locked: pick('Unlock the vault to continue.', 'ಮುಂದುವರಿಯಲು ಖಾಸಗಿ ದಾಖಲೆಗಳನ್ನು ತೆರೆಯಿರಿ.'),
    access_expired: pick('The link expired. Open the document again.', 'ಲಿಂಕ್ ಅವಧಿ ಮುಗಿದಿದೆ. ದಾಖಲೆಯನ್ನು ಮತ್ತೆ ತೆರೆಯಿರಿ.'),
    invalid_credentials: pick('Check your account password and try again.', 'ಪಾಸ್‌ವರ್ಡ್ ಪರಿಶೀಲಿಸಿ ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.'),
    birth_date_required: pick('Add this person’s date of birth in My profile first.', 'ಮೊದಲು ಆಯ್ದ ವ್ಯಕ್ತಿಯ ಜನ್ಮ ದಿನಾಂಕವನ್ನು ಪ್ರೊಫೈಲ್‌ನಲ್ಲಿ ಸೇರಿಸಿ.'),
    guardian_consent: pick('Use a child profile and confirm parent or guardian permission.', 'ಮಗುವಿನ ಪ್ರೊಫೈಲ್ ಬಳಸಿ ಮತ್ತು ಪೋಷಕರ ಅನುಮತಿಯನ್ನು ದೃಢೀಕರಿಸಿ.'),
    duplicate_document: pick('This file is already in this profile’s vault.', 'ಈ ಫೈಲ್ ಈಗಾಗಲೇ ಈ ಪ್ರೊಫೈಲ್‌ನಲ್ಲಿದೆ.'),
    prohibited: pick('Restricted information was detected, so the file was rejected.', 'ನಿರ್ಬಂಧಿತ ಮಾಹಿತಿ ಕಂಡುಬಂದಿದೆ. ಫೈಲ್ ತಿರಸ್ಕರಿಸಲಾಗಿದೆ.'),
    sign_in_required: pick('Your session ended. Sign in again.', 'ಅಧಿವೇಶನ ಮುಗಿದಿದೆ. ಮತ್ತೆ ಲಾಗಿನ್ ಮಾಡಿ.')
  };
  async function request(path = '', init, localStatus = status) {
    let response;
    try { response = await fetch(profileUrl(endpoint + path, account.id), init); }
    catch (error) { localStatus.textContent = t.failed; throw error; }
    if (!response.ok) {
      const { error = 'failed' } = await response.json().catch(() => ({}));
      localStatus.textContent = errors[error] || t[error] || t.failed;
      if (error === 'vault_locked' || error === 'sign_in_required') lock(error === 'vault_locked');
      throw new Error(error);
    }
    return response.status === 204 ? null : response.json();
  }
  const json = (method, body) => ({ method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  const lock = (show = true) => {
    if (!content.isConnected) return;
    clearTimeout(lockTimer);
    uploadStatus.textContent = '';
    list.replaceChildren();
    suggestion.replaceChildren();
    planPanel.replaceChildren();
    $('#vault-reminders').replaceChildren();
    upload.reset();
    syncUpload();
    content.hidden = true;
    locked.hidden = !show;
    docs = [];
  };
  const categoryField = upload.elements.namedItem('category');
  const school = upload.elements.namedItem('school');
  const syncUpload = () => {
    school.hidden = school.disabled = !['marksheet', 'degree'].includes(categoryField.value);
  };
  function directUpload(category, stage) {
    categoryField.value = category;
    if (stage) upload.elements.namedItem('stage').value = stage;
    syncUpload();
    upload.elements.namedItem('name').focus();
  }
  function paintPlan() {
    if (!slug) return;
    planPanel.hidden = false;
    planPanel.replaceChildren();
    add(planPanel, 'h2', pick('Prepare your required documents', 'ಬೇಕಾದ ದಾಖಲೆಗಳನ್ನು ಸಿದ್ಧಪಡಿಸಿ'));
    const plan = Object.hasOwn(documentPlans, slug) ? documentPlans[slug] : null;
    if (!plan) {
      add(planPanel, 'p', pick('Check the official provider’s instructions for this application.', 'ಈ ಅರ್ಜಿಗೆ ಅಧಿಕೃತ ಪೂರೈಕೆದಾರರ ಸೂಚನೆಗಳನ್ನು ಪರಿಶೀಲಿಸಿ.'));
      const official = URL.parse(opportunity?.source_url);
      if (official?.protocol === 'https:') {
        Object.assign(link(planPanel, pick('Official application instructions ↗', 'ಅಧಿಕೃತ ಅರ್ಜಿ ಸೂಚನೆಗಳು ↗'), official.href),
          { target: '_blank', rel: 'noopener noreferrer' });
      } else {
        link(planPanel, pick('Explore official opportunities', 'ಅಧಿಕೃತ ಅವಕಾಶಗಳನ್ನು ನೋಡಿ'), '#explore');
      }
      return;
    }
    const source = link(planPanel, plan.referenceOnly ?
      pick('Earlier AICTE photograph instructions ↗', 'ಹಿಂದಿನ AICTE ಭಾವಚಿತ್ರ ಸೂಚನೆಗಳು ↗') :
      pick('Official document instructions ↗', 'ಅಧಿಕೃತ ದಾಖಲೆ ಸೂಚನೆಗಳು ↗'), plan.source);
    source.target = '_blank';
    source.rel = 'noopener noreferrer';
    if (plan.renewal) {
      const label = add(planPanel, 'label', pick('Application type', 'ಅರ್ಜಿಯ ವಿಧ'));
      const selector = add(label, 'select');
      for (const [value, text] of [['fresh', pick('New application', 'ಹೊಸ ಅರ್ಜಿ')], ['renewal', pick('Renewal', 'ನವೀಕರಣ')]]) {
        Object.assign(add(selector, 'option', text), { value, selected: value === planMode });
      }
      selector.onchange = () => { planMode = selector.value; paintPlan(); planPanel.querySelector('select').focus(); };
    }
    const messages = {
      ready: pick('Ready', 'ಸಿದ್ಧ'), missing: pick('Missing', 'ಇನ್ನೂ ಸೇರಿಸಿಲ್ಲ'), expired: pick('Expired', 'ಅವಧಿ ಮುಗಿದಿದೆ'),
      format: pick('Photo needs resizing for the reference format', 'ಭಾವಚಿತ್ರದ ಗಾತ್ರ ಬದಲಿಸಿ'),
      review: pick('Check whether this applies or confirm document details', 'ಇದು ಅನ್ವಯಿಸುತ್ತದೆಯೇ ಅಥವಾ ದಾಖಲೆಯ ವಿವರಗಳನ್ನು ಪರಿಶೀಲಿಸಿ'),
      'not-applicable': pick('Not applicable based on this profile', 'ಈ ಪ್ರೊಫೈಲ್‌ಗೆ ಅನ್ವಯಿಸುವುದಿಲ್ಲ')
    };
    const items = add(planPanel, 'ul');
    for (const requirement of plan[planMode].filter(item => item.category !== 'marksheet' || education.educationHistory !== 'no')) {
      const { status: state, document } = documentReadiness(requirement, docs, education);
      const item = add(items, 'li', requirementLabel(requirement, language) + ' · ' + messages[state] + ' ');
      if (requirement.maximumBytes) add(item, 'p', pick('This reference specifies JPEG under 200 KB.', 'ಈ ಉಲ್ಲೇಖವು 200 KB ಗಿಂತ ಕಡಿಮೆ JPEG ಅನ್ನು ಸೂಚಿಸುತ್ತದೆ.'));
      if (['ready', 'format'].includes(state)) {
        const image = add(item, 'img');
        image.hidden = true;
        image.alt = document.name;
        image.onerror = () => { image.hidden = true; status.textContent = t.failed; };
        button(item, t.preview, async event => {
          const control = event.currentTarget;
          if (!image.hidden) {
            closePreviews.get(image)?.();
            return;
          }
          try { await openFile(document, true, status, image, control); control.textContent = t.hide; } catch { /* Error announced. */ }
        });
        button(item, t.download, () => openFile(document, false, status).catch(() => {}));
      }
      if (state === 'missing' && requirement.category === 'passport-photo') link(item, pick('Add profile photo', 'ಪ್ರೊಫೈಲ್ ಭಾವಚಿತ್ರ ಸೇರಿಸಿ'), '#profile');
      else if (['missing', 'expired'].includes(state)) button(item, pick('Add document', 'ದಾಖಲೆ ಸೇರಿಸಿ'), () => directUpload(requirement.category, requirement.stage));
    }
    if (slug === 'pm-kisan') add(planPanel, 'p', pick('This checklist covers proof of cultivable land for the linked correction form. Follow the official portal for identity checks.', 'ಈ ಪಟ್ಟಿಯು ಲಿಂಕ್ ಮಾಡಿರುವ ತಿದ್ದುಪಡಿ ಅರ್ಜಿಗೆ ಸಾಗುವಳಿ ಭೂಮಿಯ ಪುರಾವೆಯನ್ನು ಒಳಗೊಂಡಿದೆ. ಗುರುತು ಪರಿಶೀಲನೆಗೆ ಅಧಿಕೃತ ಪೋರ್ಟಲ್ ಬಳಸಿ.'));
    if (slug === 'yuva-nidhi') add(planPanel, 'p', pick('The reference is for the original cohort. Confirm the current intake and qualification documents on Seva Sindhu. Enter identity and banking details only there.', 'ಈ ಮೂಲವು ಮೊದಲ ವರ್ಷದ ಪ್ರವೇಶಕ್ಕೆ ಸಂಬಂಧಿಸಿದೆ. ಪ್ರಸ್ತುತ ಪ್ರವೇಶ ಮತ್ತು ಅರ್ಹತಾ ದಾಖಲೆಗಳನ್ನು ಸೇವಾ ಸಿಂಧುವಿನಲ್ಲಿ ಪರಿಶೀಲಿಸಿ.'));
    if (plan.referenceOnly) {
      add(planPanel, 'p', pick('Check the current cycle’s photograph rules on the National Scholarship Portal before submitting.', 'ಸಲ್ಲಿಸುವ ಮೊದಲು ರಾಷ್ಟ್ರೀಯ ವಿದ್ಯಾರ್ಥಿವೇತನ ಪೋರ್ಟಲ್‌ನಲ್ಲಿ ಪ್ರಸ್ತುತ ಭಾವಚಿತ್ರ ನಿಯಮಗಳನ್ನು ಪರಿಶೀಲಿಸಿ.'));
      Object.assign(link(planPanel, pick('National Scholarship Portal ↗', 'ರಾಷ್ಟ್ರೀಯ ವಿದ್ಯಾರ್ಥಿವೇತನ ಪೋರ್ಟಲ್ ↗'), 'https://scholarships.gov.in/All-Scholarships'),
        { target: '_blank', rel: 'noopener noreferrer' });
    }
    add(planPanel, 'p', pick('Download only the files you need, then attach them yourself on the official application portal.', 'ಬೇಕಾದ ಫೈಲ್‌ಗಳನ್ನು ಡೌನ್‌ಲೋಡ್ ಮಾಡಿ, ಅಧಿಕೃತ ಅರ್ಜಿ ಪೋರ್ಟಲ್‌ನಲ್ಲಿ ನೀವೇ ಲಗತ್ತಿಸಿ.'));
    if (window.speechSynthesis) {
      button(planPanel, pick('Read this checklist aloud', 'ಪಟ್ಟಿಯನ್ನು ಓದಿ ಹೇಳಿ'), () => {
        if (voiceOutputEnabled()) speak([...items.children].map(item => item.firstChild.textContent).join('. '), language);
      });
    }
  }
  function paintReminders() {
    if (slug) return;
    const panel = $('#vault-reminders');
    const today = localCalendarDate();
    const soon = localCalendarDate(new Date(Date.now() + 30 * 86400_000));
    const due = docs.filter(doc => doc.state === 'ready' && doc.expiry_date && doc.expiry_date <= soon);
    const prompt = academicPrompt(education, today);
    const stage = education.completedStage || knownClasses[education.completedClass] || 'latest';
    const periodComplete = education.completedPeriod && education.completedTerm;
    const hasCompletedStudy = education.studyStatus !== 'never' && age !== 0 && ['yes', 'current'].includes(education.educationHistory) &&
      (education.completedStage || education.completedClass);
    const recentMark = docs.some(doc => doc.category === 'marksheet' && doc.state === 'ready' && doc.document_meta?.stage === stage &&
      (!education.completedAcademicYear || doc.document_meta.year === education.completedAcademicYear) &&
      (!periodComplete || doc.document_meta.period === education.completedPeriod && doc.document_meta.number === education.completedTerm));
    const needMark = hasCompletedStudy && !recentMark;
    const selected = new Set(account.categories);
    const useful = new Set();
    if (age === 0 && account.details?.birthCertificate === 'yes') useful.add('birth');
    if (selected.has('farmer') || selected.has('agricultural-worker')) {
      useful.add('farmer-registration');
      if (account.details?.landOwnership === 'Owned') useful.add('land-record');
      if (account.details?.livestockStatus === 'yes') useful.add('livestock');
    }
    if (selected.has('labourer') || selected.has('construction-worker')) { useful.add('labour-registration'); useful.add('eshram'); }
    if (selected.has('retired') || selected.has('senior')) { useful.add('pension'); useful.add('domicile'); }
    if (selected.has('low-income')) useful.add('income');
    const missing = [...useful].filter(category => !docs.some(doc => doc.category === category && doc.state === 'ready'));
    panel.hidden = !due.length && !prompt && !needMark && !missing.length;
    panel.replaceChildren();
    if (panel.hidden) return;
    add(panel, 'h2', pick('Document reminders', 'ದಾಖಲೆ ಜ್ಞಾಪನೆಗಳು'));
    for (const doc of due) add(panel, 'p', doc.name + ' · ' + (doc.expiry_date < today
      ? pick('Expired', 'ಅವಧಿ ಮುಗಿದಿದೆ') : pick('Expires soon', 'ಶೀಘ್ರದಲ್ಲೇ ಮುಕ್ತಾಯ')) + ' · ' + doc.expiry_date);
    if (needMark) button(panel, pick('Add marks from completed study', 'ಪೂರ್ಣಗೊಂಡ ಅಧ್ಯಯನದ ಅಂಕಪಟ್ಟಿ ಸೇರಿಸಿ'), () => {
      directUpload('marksheet', stage);
      for (const [name, value] of [['year', education.completedAcademicYear], ['period', education.completedPeriod], ['number', education.completedTerm]]) {
        upload.elements.namedItem(name).value = value || '';
      }
    });
    if (missing.length) {
      const heading = add(panel, 'details');
      add(heading, 'summary', pick('Optional documents for this profile', 'ಈ ಪ್ರೊಫೈಲ್‌ಗೆ ಐಚ್ಛಿಕ ದಾಖಲೆಗಳು'));
      for (const category of missing) button(heading, documentLabel(category, language), () => directUpload(category));
    }
    if (prompt) button(panel, pick('Review education and completed study', 'ಶಿಕ್ಷಣ ಮತ್ತು ಪೂರ್ಣಗೊಂಡ ಹಂತ ಪರಿಶೀಲಿಸಿ'), () => {
      $('#academic-review').open = true;
      form.elements.namedItem('educationHistory').focus();
    });
    $('#academic-prompt').textContent = prompt && prompt !== 'history' && prompt !== 'progress'
      ? pick('Have you completed the next stage? Check before adding a new marks card.', 'ಮುಂದಿನ ಹಂತ ಪೂರ್ಣಗೊಂಡಿದೆಯೇ? ಹೊಸ ಅಂಕಪಟ್ಟಿ ಸೇರಿಸುವ ಮೊದಲು ಪರಿಶೀಲಿಸಿ.') + ' ' + documentLabel('marksheet', language) + ' · ' + academicStages.find(([key]) => key === prompt)[kn ? 2 : 1]
      : pick('Update this after results are confirmed. A reminder date only prompts you to review.', 'ಫಲಿತಾಂಶ ದೃಢಪಟ್ಟ ನಂತರ ಇದನ್ನು ನವೀಕರಿಸಿ. ಜ್ಞಾಪನೆ ದಿನವು ಪರಿಶೀಲನೆಗಾಗಿ ಮಾತ್ರ.');
  }
  async function openFile(doc, preview, localStatus, image, control) {
    const query = '?view=access&id=' + encodeURIComponent(doc.id) + '&preview=' + Number(preview);
    const { url } = await request(query, undefined, localStatus);
    if (!content.isConnected || content.hidden) return;
    if (preview) {
      image.src = url;
      image.hidden = false;
      const hide = () => { image.hidden = true; image.removeAttribute('src'); if (control) control.textContent = t.preview; };
      const release = trackBackLayer(hide);
      closePreviews.set(image, () => { hide(); release(); });
      return;
    }
    const download = link(content, t.download, url);
    download.download = '';
    download.click();
    download.remove();
  }
  function editDocument(card, doc, localStatus) {
    const edit = add(card, 'details');
    add(edit, 'summary', t.edit);
    const editor = add(edit, 'form');
    for (const [name, label, type, value] of [
      ['name', t.name, 'text', doc.name], ['issued', t.issued, 'date', doc.issue_date], ['expires', t.expires, 'date', doc.expiry_date]
    ]) Object.assign(add(add(editor, 'label', label), 'input'), { type, name, value: value || '', maxLength: 100, required: name === 'name' });
    if (['marksheet', 'degree'].includes(doc.category)) {
      editor.insertAdjacentHTML('beforeend', academicFields(kn));
      for (const [key, value] of Object.entries(doc.document_meta || {})) {
        if (['stage', 'year', 'period', 'number'].includes(key)) editor.elements.namedItem(key).value = value;
      }
    }
    add(editor, 'button', t.save).className = 'secondary-action';
    submit(editor, async fields => {
      const { name, issued, expires } = values(fields, ['name', 'issued', 'expires']);
      await request('?id=' + doc.id, json('PATCH', { name, category: doc.category, issued: issued || null, expires: expires || null, academic: academic(fields) }), localStatus);
      await load();
      status.textContent = pick('Changes saved.', 'ಬದಲಾವಣೆಗಳನ್ನು ಉಳಿಸಲಾಗಿದೆ.');
    }, localStatus);
  }
  function paintShare(card, doc, localStatus) {
    if (doc.category !== 'income' || doc.shared || account.profile_owner_id) return;
    const region = add(card, 'details');
    const title = add(region, 'summary', pick('Share with another profile', 'ಇನ್ನೊಂದು ಪ್ರೊಫೈಲ್‌ಗೆ ಹಂಚಿ'));
    region.ontoggle = async () => {
      if (!region.open || region.children.length > 1) return;
      try {
        const response = await fetch('/api/account?view=profiles');
        if (!response.ok) throw new Error();
        const { profiles } = await response.json();
        if (!region.isConnected) return;
        const profilesToShare = profiles.filter(person => !person.primary);
        if (!profilesToShare.length) {
          add(region, 'p', pick('Add another person to this account before sharing.', 'ಹಂಚುವ ಮೊದಲು ಈ ಖಾತೆಗೆ ಮತ್ತೊಬ್ಬರನ್ನು ಸೇರಿಸಿ.'));
          return;
        }
        const select = add(add(region, 'label', pick('Profile', 'ಪ್ರೊಫೈಲ್')), 'select');
        for (const person of profilesToShare) Object.assign(add(select, 'option', person.name), { value: person.id });
        for (const [action, label] of [['share', pick('Allow this profile', 'ಈ ಪ್ರೊಫೈಲ್‌ಗೆ ಅನುಮತಿಸಿ')], ['unshare', pick('Remove access', 'ಪ್ರವೇಶ ತೆಗೆದುಹಾಕಿ')]]) {
          button(region, label, async event => {
            if (!confirm(label + ' · ' + select.selectedOptions[0].textContent + '?')) return;
            event.currentTarget.disabled = true;
            const control = event.currentTarget;
            try {
              await request('?view=' + action, json('POST', { id: doc.id, target: select.value, consent: true }), localStatus);
              localStatus.textContent = pick('Access updated.', 'ಪ್ರವೇಶವನ್ನು ನವೀಕರಿಸಲಾಗಿದೆ.');
            } catch { /* The request already announced the error. */ }
            finally { control.disabled = false; }
          });
        }
      } catch { localStatus.textContent = t.failed; title.focus(); }
    };
  }
  function paint() {
    list.replaceChildren();
    const term = search.value.trim().toLocaleLowerCase(language);
    const visible = docs.filter(doc => (!filter.value || doc.category === filter.value)
      && (doc.name + ' ' + documentLabel(doc.category, language)).toLocaleLowerCase(language).includes(term));
    if (!visible.length) add(list, 'p', t.empty);
    const groups = new Map([
      ['personal', pick('Personal documents', 'ವೈಯಕ್ತಿಕ ದಾಖಲೆಗಳು')], ['eligibility', pick('Eligibility documents', 'ಅರ್ಹತಾ ದಾಖಲೆಗಳು')],
      ['education', pick('Education documents', 'ಶೈಕ್ಷಣಿಕ ದಾಖಲೆಗಳು')], ['work', pick('Work and occupation documents', 'ಉದ್ಯೋಗ ದಾಖಲೆಗಳು')]
    ]);
    for (const [group, name] of groups) {
      const entries = visible.filter(doc => documentTypes[doc.category]?.[0] === group);
      if (!entries.length) continue;
      const section = add(list, 'section');
      add(section, 'h2', name);
      const grid = add(section, 'div');
      grid.className = 'vault-list';
      for (const doc of entries) paintDocument(grid, doc);
    }
  }
  function paintDocument(grid, doc) {
      const card = add(grid, 'article');
      add(card, 'h3', doc.category === 'passport-photo' ? documentLabel(doc.category, language) : doc.name);
      const dates = [doc.issue_date && t.issued + ' ' + doc.issue_date, doc.expiry_date && t.expires + ' ' + doc.expiry_date].filter(Boolean);
      const stage = academicStages.find(([key]) => key === doc.document_meta?.stage);
      if (stage) dates.push(stage[kn ? 2 : 1]);
      if (doc.document_meta?.year) dates.push(doc.document_meta.year);
      add(card, 'p', [documentLabel(doc.category, language), ...dates].join(' · '));
      if (doc.shared) add(card, 'p', pick('Shared by the account owner', 'ಖಾತೆ ಮಾಲೀಕರು ಹಂಚಿದ್ದಾರೆ'));
      const actions = add(card, 'div');
      actions.className = 'source-links';
      const localStatus = add(card, 'p');
      localStatus.setAttribute('role', 'status');
      if (!doc.shared && doc.category !== 'passport-photo') button(actions, t.remove, async () => {
        if (!confirm(t.confirm)) return;
        try { await request('?id=' + doc.id, { method: 'DELETE' }, localStatus); await load(); } catch { /* Error announced. */ }
      });
      if (doc.state !== 'ready') { add(card, 'p', t.processing); return; }
      const image = add(card, 'img');
      image.alt = doc.name;
      image.hidden = true;
      image.onerror = () => { image.hidden = true; localStatus.textContent = t.failed; };
      const preview = button(actions, t.preview, async () => {
        if (!image.hidden) { closePreviews.get(image)?.(); return; }
        try { await openFile(doc, true, localStatus, image, preview); preview.textContent = t.hide; } catch { /* Error announced. */ }
      });
      button(actions, t.download, () => openFile(doc, false, localStatus).catch(() => {}));
      const reference = Object.hasOwn(certificateReferences, doc.category) && certificateReferences[doc.category];
      if (reference) {
        if (education[reference] === doc.id) add(card, 'p', pick('Selected for this profile', 'ಈ ಪ್ರೊಫೈಲ್‌ಗೆ ಆಯ್ಕೆಮಾಡಲಾಗಿದೆ'));
        else button(actions, pick('Use this document', 'ಈ ದಾಖಲೆಯನ್ನು ಬಳಸಿ'), async () => {
          try {
            await request('?view=select', json('POST', { id: doc.id }), localStatus);
            await load();
          } catch { /* Error announced. */ }
        });
      }
      if (!doc.shared && documentCategoriesForAge(age).includes(doc.category)) button(actions, pick('Replace file', 'ಫೈಲ್ ಬದಲಿಸಿ'), () => {
        fileToReplace = doc;
        directUpload(doc.category, doc.document_meta?.stage);
        upload.elements.namedItem('name').value = doc.name;
        uploadStatus.textContent = pick('Upload the replacement before removing the older file.', 'ಹಳೆಯ ಫೈಲ್ ತೆಗೆದುಹಾಕುವ ಮೊದಲು ಬದಲಿ ಫೈಲ್ ಅಪ್‌ಲೋಡ್ ಮಾಡಿ.');
      });
      if (doc.category === 'passport-photo') link(actions, pick('Manage photo', 'ಭಾವಚಿತ್ರ ನಿರ್ವಹಿಸಿ'), '#profile');
      else if (!doc.shared) { editDocument(card, doc, localStatus); paintShare(card, doc, localStatus); }
  }
  async function load() {
    const result = await request(slug ? '?' + new URLSearchParams({ opportunity: slug }) : '');
    if (!content.isConnected) return;
    docs = result.documents;
    Object.assign(education, result.selectedCertificates);
    upload.hidden = !result.configured;
    if (!result.configured) status.textContent = t.storage_unavailable;
    locked.hidden = true;
    content.hidden = false;
    if (result.sharedDevice) {
      clearTimeout(lockTimer);
      lockTimer = setTimeout(() => lock(), Math.max(0, result.unlockRemainingMs ?? 0));
    }
    if (!slug) paint();
    paintPlan();
    paintReminders();
  }
  function submit(target, handler, feedback = status) {
    target.onsubmit = async event => {
      event.preventDefault();
      const control = target.querySelector('button[type=submit], button:not([type])');
      if (control.disabled) return;
      control.disabled = true;
      try { await handler(new FormData(target)); }
      catch (error) { if (!feedback.textContent || feedback.textContent === t.screening) feedback.textContent = errors[error.message] || t.failed; }
      finally { control.disabled = false; }
    };
  }
  submit(unlock, async fields => {
    await request('?view=unlock', json('POST', { password: fields.get('password') }));
    unlock.reset();
    status.textContent = '';
    await load();
  });
  for (const key of academicReviewKeys) form.elements.namedItem(key).value = education[key] || '';
  const history = form.elements.namedItem('history');
  const educationHistory = form.elements.namedItem('educationHistory');
  const syncHistory = () => { history.hidden = history.disabled = !['yes', 'current'].includes(educationHistory.value); };
  educationHistory.onchange = syncHistory;
  syncHistory();
  const academicStatus = form.querySelector('[role=status]');
  submit(form, async fields => {
    academicStatus.textContent = '';
    const details = values(fields, academicReviewKeys);
    details.confirmed = fields.has('confirmed');
    const response = await fetch(profileUrl('/api/account', account.id), json('POST', { action: 'academic-review', details }));
    if (!response.ok) throw new Error('failed');
    education = academicRecord((await response.json()).account.details);
    for (const key of academicReviewKeys) form.elements.namedItem(key).value = education[key] || '';
    academicStatus.textContent = pick('Education history saved.', 'ಶಿಕ್ಷಣ ಇತಿಹಾಸ ಉಳಿಸಲಾಗಿದೆ.');
    paintPlan();
    paintReminders();
  }, academicStatus);
  search.oninput = filter.onchange = paint;
  categoryField.onchange = syncUpload;
  if (vaultCategories.includes(category)) {
    filter.value = category;
    if (documentCategoriesForAge(age).includes(category)) categoryField.value = category;
  }
  syncUpload();
  const fileInput = upload.elements.namedItem('file');
  const cameraInput = upload.elements.namedItem('photo');
  fileInput.onchange = () => { if (fileInput.files.length) cameraInput.value = ''; };
  cameraInput.onchange = () => { if (cameraInput.files.length) fileInput.value = ''; };
  submit(upload, async fields => {
    const file = cameraInput.files[0] ?? fileInput.files[0];
    if (!file?.size || file.size > 3_000_000) { uploadStatus.textContent = t.invalid_file; return; }
    const { name, category, issued, expires } = values(fields, ['name', 'category', 'issued', 'expires']);
    const meta = academic(fields);
    uploadStatus.textContent = t.screening;
    suggestion.replaceChildren();
    const result = await request('', { method: 'POST', body: file, headers: {
      'Content-Type': file.type, 'X-Document-Name': encodeURIComponent(name), 'X-Document-Category': category,
      'X-Document-Issued': issued, 'X-Document-Expires': expires, 'X-Document-Academic': JSON.stringify(meta),
      'X-Document-Consent': '1', 'X-Guardian-Confirmed': fields.has('guardian') ? '1' : '0'
    } }, uploadStatus);
    const replaced = fileToReplace?.category === category ? fileToReplace : null;
    fileToReplace = null;
    upload.reset();
    syncUpload();
    uploadStatus.textContent = t.uploaded;
    await load();
    if (replaced && content.isConnected && !content.hidden) {
      button(suggestion, pick('Remove older file', 'ಹಳೆಯ ಫೈಲ್ ತೆಗೆದುಹಾಕಿ'), async () => {
        if (!confirm(t.confirm)) return;
        try {
          const reference = Object.hasOwn(certificateReferences, category) && certificateReferences[category];
          if (reference && education[reference] === replaced.id) await request('?view=select', json('POST', { id: result.id }), uploadStatus);
          await request('?id=' + replaced.id, { method: 'DELETE' }, uploadStatus);
          suggestion.replaceChildren();
          await load();
        } catch { /* Error announced. */ }
      });
    }
    const proposed = { issued: issued || result.suggested?.issued || null, expires: expires || result.suggested?.expires || null };
    const suggestedAcademic = result.suggested?.academic ?? {};
    const combined = { ...meta, year: meta.year || suggestedAcademic.year || '' };
    if (!meta.period && !meta.number && suggestedAcademic.period) {
      combined.period = suggestedAcademic.period;
      combined.number = suggestedAcademic.number;
    }
    const changes = [
      proposed.issued !== (issued || null) && t.issued + ' ' + proposed.issued,
      proposed.expires !== (expires || null) && t.expires + ' ' + proposed.expires,
      combined.year !== meta.year && pick('Academic year', 'ಶೈಕ್ಷಣಿಕ ವರ್ಷ') + ' ' + combined.year,
      combined.period !== meta.period && academicPeriods.find(([key]) => key === combined.period)[kn ? 2 : 1] + ' ' + combined.number
    ].filter(Boolean);
    if (!changes.length || !content.isConnected || content.hidden) return;
    add(suggestion, 'p', pick('Read from the file. Check these details before saving.', 'ಫೈಲ್‌ನಿಂದ ಓದಿದ ವಿವರಗಳನ್ನು ಉಳಿಸುವ ಮೊದಲು ಪರಿಶೀಲಿಸಿ.') + ' ' + changes.join(' · '));
    button(suggestion, pick('Save these details', 'ಈ ವಿವರಗಳನ್ನು ಉಳಿಸಿ'), async () => {
      try {
        await request('?id=' + result.id, json('PATCH', { name, category, ...proposed, academic: combined }), uploadStatus);
        suggestion.replaceChildren();
        uploadStatus.textContent = pick('Details saved.', 'ವಿವರಗಳನ್ನು ಉಳಿಸಲಾಗಿದೆ.');
        await load();
      } catch { /* Error announced. */ }
    });
    button(suggestion, pick('Dismiss', 'ಮುಚ್ಚಿ'), () => suggestion.replaceChildren());
  }, uploadStatus);
  status.textContent = t.loading;
  load().then(() => {
    if (status.textContent === t.loading) status.textContent = '';
    if (params.get('action') === 'upload' && !content.hidden && !upload.hidden) upload.elements.namedItem('file').focus();
  })
    .catch(() => {});
  if (slug && !Object.hasOwn(documentPlans, slug)) {
    fetch('/api/opportunities').then(response => response.ok ? response.json() : {}).then(({ opportunities }) => {
      opportunity = opportunities?.find(record => record.slug === slug);
      if (content.isConnected && !content.hidden) paintPlan();
    }).catch(() => {});
  }
  return () => {
    clearTimeout(lockTimer);
    docs = [];
  };
}
