import { profileCompletion } from './profile-fields.js';

const targets = {
  start: '#start-profile', edit: '#edit-profile', next: '#next-profile-step', complete: '#complete-profile', draft: '#save-profile-draft',
  check: '.home-feature .primary-benefit-action, #profile-ready-action', benefits: '[data-benefit-mode=all]',
  answer: '#benefit-question [data-guide-answer]', results: '#benefit-results [data-guide-match] [data-voice-action=apply]',
  resultsBrowse: '#benefit-results .benefit-kind h2', explore: 'nav a[href="#explore"]',
  scholarship: 'a.explore-option[href="#explore-scholarships"]', scheme: 'a.explore-option[href="#explore-schemes"]',
  detail: '#catalog-results .editorial-link', documents: '[data-guide-documents]', applyNext: '.apply-help .apply-next',
  track: '.apply-help [data-track-application]', upload: '#vault-add', uploadName: '#vault-upload [name=name]', unlock: '#vault-unlock input',
  missing: '#document-plan [data-guide-upload]', official: '#document-plan [data-guide-official]',
  review: '#document-plan [data-guide-review]', scan: '#check-form #value', analyze: '#check-form #analyze',
  activity: 'a[href="#library/applications"]', saved: 'a[href="#library/saved"]', application: '[data-guide-status] select',
  submitted: '[data-guide-status=submitted] select, [data-guide-status=under-review] select',
  deadlines: '[data-guide-deadlines]', calendar: '#library-calendar', guide: '#guide-query',
  verify: '#email-verification-form button', signIn: '#email'
};

const copy = {
  start: ["Let's finish your profile so I can find scholarships and government schemes that fit you.", 'ನಿಮಗೆ ಹೊಂದುವ ವಿದ್ಯಾರ್ಥಿವೇತನ ಮತ್ತು ಸರ್ಕಾರಿ ಯೋಜನೆಗಳನ್ನು ಹುಡುಕಲು ಮೊದಲು ಪ್ರೊಫೈಲ್ ಪೂರ್ಣಗೊಳಿಸೋಣ.', 'Complete my profile', 'ಪ್ರೊಫೈಲ್ ಪೂರ್ಣಗೊಳಿಸಿ'],
  field: ['Fill in the highlighted field, then continue.', 'ಗುರುತಿಸಿದ ಮಾಹಿತಿಯನ್ನು ತುಂಬಿ, ನಂತರ ಮುಂದುವರಿಯಿರಿ.', 'Go to this field', 'ಈ ಮಾಹಿತಿಗೆ ಹೋಗಿ'],
  education: ['Choose your current education level. I’ll show the questions that apply to you.', 'ನಿಮ್ಮ ಪ್ರಸ್ತುತ ಶಿಕ್ಷಣ ಹಂತವನ್ನು ಆಯ್ಕೆಮಾಡಿ. ಅದಕ್ಕೆ ಹೊಂದುವ ಪ್ರಶ್ನೆಗಳು ಕಾಣುತ್ತವೆ.', 'Choose education level', 'ಶಿಕ್ಷಣ ಹಂತ ಆಯ್ಕೆಮಾಡಿ'],
  schoolClass: ['Choose the class you are in now.', 'ನೀವು ಈಗ ಓದುತ್ತಿರುವ ತರಗತಿಯನ್ನು ಆಯ್ಕೆಮಾಡಿ.', 'Choose your class', 'ನಿಮ್ಮ ತರಗತಿಯನ್ನು ಆಯ್ಕೆಮಾಡಿ'],
  edit: ['Open your profile to update any details that have changed.', 'ಬದಲಾಗಿರುವ ಮಾಹಿತಿಯನ್ನು ಸರಿಪಡಿಸಲು ಪ್ರೊಫೈಲ್ ತೆರೆಯಿರಿ.', 'Edit my profile', 'ಪ್ರೊಫೈಲ್ ಸಂಪಾದಿಸಿ'],
  next: ['This step is ready. Tap Next to continue.', 'ಈ ಹಂತ ಸಿದ್ಧವಾಗಿದೆ. ಮುಂದುವರಿಯಲು ಮುಂದೆ ಒತ್ತಿ.', 'Go to the next step', 'ಮುಂದಿನ ಹಂತಕ್ಕೆ ಹೋಗಿ'],
  complete: ['Review your answers and save your profile when you’re ready.', 'ನಿಮ್ಮ ಉತ್ತರಗಳನ್ನು ಪರಿಶೀಲಿಸಿ. ಸಿದ್ಧವಾದಾಗ ಪ್ರೊಫೈಲ್ ಉಳಿಸಿ.', 'Review and save profile', 'ಪರಿಶೀಲಿಸಿ ಮತ್ತು ಉಳಿಸಿ'],
  draft: ['You can save a draft and finish this later.', 'ಕರಡು ಉಳಿಸಿ, ನಂತರ ಪೂರ್ಣಗೊಳಿಸಬಹುದು.', 'Save a draft', 'ಕರಡು ಉಳಿಸಿ'],
  check: ['Your profile is ready. Let’s see which scholarships and government schemes you may qualify for.', 'ನಿಮ್ಮ ಪ್ರೊಫೈಲ್ ಸಿದ್ಧವಾಗಿದೆ. ನಿಮಗೆ ಹೊಂದುವ ವಿದ್ಯಾರ್ಥಿವೇತನ ಮತ್ತು ಸರ್ಕಾರಿ ಯೋಜನೆಗಳನ್ನು ನೋಡೋಣ.', 'Check my eligibility', 'ನನ್ನ ಅರ್ಹತೆ ಪರಿಶೀಲಿಸಿ'],
  answer: ['Answer this question so I can narrow down your results.', 'ನಿಮಗೆ ಹೊಂದುವ ಫಲಿತಾಂಶಗಳನ್ನು ಹುಡುಕಲು ಈ ಪ್ರಶ್ನೆಗೆ ಉತ್ತರಿಸಿ.', 'Go to the question', 'ಪ್ರಶ್ನೆಗೆ ಹೋಗಿ'],
  waiting: ['I’m checking which opportunities fit your profile.', 'ನಿಮ್ಮ ಪ್ರೊಫೈಲ್‌ಗೆ ಹೊಂದುವ ಅವಕಾಶಗಳನ್ನು ಪರಿಶೀಲಿಸುತ್ತಿದ್ದೇನೆ.'],
  results: ['I found matching opportunities. Pick one to see what you need to apply.', 'ಹೊಂದುವ ಅವಕಾಶಗಳು ಸಿಕ್ಕಿವೆ. ಅರ್ಜಿಗೆ ಏನು ಬೇಕೆಂದು ತಿಳಿಯಲು ಒಂದನ್ನು ಆಯ್ಕೆಮಾಡಿ.', 'Review a matching opportunity', 'ಹೊಂದುವ ಅವಕಾಶ ನೋಡಿ'],
  resultsBrowse: ['Review the results to see what else may fit your profile.', 'ನಿಮಗೆ ಹೊಂದಬಹುದಾದ ಇತರ ಅವಕಾಶಗಳನ್ನು ನೋಡಲು ಫಲಿತಾಂಶಗಳನ್ನು ಪರಿಶೀಲಿಸಿ.', 'Review the results', 'ಫಲಿತಾಂಶಗಳನ್ನು ನೋಡಿ'],
  explore: ['Browse scholarships or government schemes to see the available opportunities.', 'ಲಭ್ಯವಿರುವ ಅವಕಾಶಗಳನ್ನು ನೋಡಲು ವಿದ್ಯಾರ್ಥಿವೇತನ ಅಥವಾ ಸರ್ಕಾರಿ ಯೋಜನೆಗಳನ್ನು ಆಯ್ಕೆಮಾಡಿ.', 'Explore opportunities', 'ಅವಕಾಶಗಳನ್ನು ಹುಡುಕಿ'],
  scholarship: ['Start with scholarships for education support.', 'ಶಿಕ್ಷಣ ನೆರವಿಗಾಗಿ ವಿದ್ಯಾರ್ಥಿವೇತನಗಳನ್ನು ನೋಡಿ.', 'Browse scholarships', 'ವಿದ್ಯಾರ್ಥಿವೇತನಗಳನ್ನು ನೋಡಿ'],
  scheme: ['Explore government schemes for support with work, health, and family needs.', 'ಕೆಲಸ, ಆರೋಗ್ಯ ಮತ್ತು ಕುಟುಂಬದ ನೆರವಿಗಾಗಿ ಸರ್ಕಾರಿ ಯೋಜನೆಗಳನ್ನು ನೋಡಿ.', 'Browse government schemes', 'ಸರ್ಕಾರಿ ಯೋಜನೆಗಳನ್ನು ನೋಡಿ'],
  detail: ['Open an opportunity to review its application details.', 'ಅರ್ಜಿ ವಿವರಗಳನ್ನು ನೋಡಲು ಒಂದು ಅವಕಾಶ ತೆರೆಯಿರಿ.', 'View an opportunity', 'ಒಂದು ಅವಕಾಶ ನೋಡಿ'],
  documents: ['Let’s check which documents you need before you apply.', 'ಅರ್ಜಿ ಸಲ್ಲಿಸುವ ಮೊದಲು ಬೇಕಾದ ದಾಖಲೆಗಳನ್ನು ನೋಡೋಣ.', 'Check required documents', 'ಬೇಕಾದ ದಾಖಲೆಗಳನ್ನು ನೋಡಿ'],
  applyNext: ['Continue to the next application step when you’re ready.', 'ನೀವು ಸಿದ್ಧವಾದಾಗ ಅರ್ಜಿಯ ಮುಂದಿನ ಹಂತಕ್ಕೆ ಹೋಗಿ.', 'Next application step', 'ಅರ್ಜಿಯ ಮುಂದಿನ ಹಂತ'],
  track: ['Save your checklist and track this application in My Applications.', 'ದಾಖಲೆ ಪಟ್ಟಿಯನ್ನು ಉಳಿಸಿ. ನನ್ನ ಅರ್ಜಿಗಳಲ್ಲಿ ಈ ಅರ್ಜಿಯ ಸ್ಥಿತಿ ನೋಡಿ.', 'Track this application', 'ಈ ಅರ್ಜಿಯ ಸ್ಥಿತಿ ನೋಡಿ'],
  upload: ['Choose Add a document to store it under this profile.', 'ಈ ಪ್ರೊಫೈಲ್‌ನಲ್ಲಿ ಉಳಿಸಲು ದಾಖಲೆ ಸೇರಿಸಿ ಆಯ್ಕೆಮಾಡಿ.', 'Open the upload form', 'ಅಪ್‌ಲೋಡ್ ಫಾರ್ಮ್ ತೆರೆಯಿರಿ'],
  uploadName: ['Give your document a name, then choose the file from your device.', 'ದಾಖಲೆಗೆ ಹೆಸರು ಕೊಡಿ, ನಂತರ ಸಾಧನದಿಂದ ಫೈಲ್ ಆಯ್ಕೆಮಾಡಿ.', 'Go to the upload form', 'ಅಪ್‌ಲೋಡ್ ಫಾರ್ಮ್‌ಗೆ ಹೋಗಿ'],
  libraryWait: ['Open your document library to review the files for this profile.', 'ಈ ಪ್ರೊಫೈಲ್‌ನ ಫೈಲ್‌ಗಳನ್ನು ನೋಡಲು ದಾಖಲೆ ಸಂಗ್ರಹ ತೆರೆಯಿರಿ.'],
  unlock: ['Unlock My Documents first. Then you can review or upload files for this profile.', 'ಮೊದಲು ನನ್ನ ದಾಖಲೆಗಳನ್ನು ತೆರೆಯಿರಿ. ನಂತರ ಈ ಪ್ರೊಫೈಲ್‌ನ ದಾಖಲೆಗಳನ್ನು ನೋಡಬಹುದು ಅಥವಾ ಸೇರಿಸಬಹುದು.', 'Go to vault unlock', 'ದಾಖಲೆಗಳ ಪ್ರವೇಶಕ್ಕೆ ಹೋಗಿ'],
  missing: ['Some required documents are still missing or need renewal. You can add the highlighted document here.', 'ಬೇಕಾದ ಕೆಲವು ದಾಖಲೆಗಳು ಇನ್ನೂ ಇಲ್ಲ ಅಥವಾ ನವೀಕರಣ ಬೇಕು. ಗುರುತಿಸಿದ ದಾಖಲೆಯನ್ನು ಇಲ್ಲಿ ಸೇರಿಸಬಹುದು.', 'Add the required document', 'ಬೇಕಾದ ದಾಖಲೆ ಸೇರಿಸಿ'],
  income: ['You’ll need a current income certificate for this application. If you have one, you can upload it here.', 'ಈ ಅರ್ಜಿಗೆ ಮಾನ್ಯ ಆದಾಯ ಪ್ರಮಾಣಪತ್ರ ಬೇಕು. ನಿಮ್ಮ ಬಳಿ ಇದ್ದರೆ ಇಲ್ಲಿ ಅಪ್‌ಲೋಡ್ ಮಾಡಿ.', 'Add income certificate', 'ಆದಾಯ ಪ್ರಮಾಣಪತ್ರ ಸೇರಿಸಿ'],
  official: ['Your required documents are ready. Use the official application page when you’re ready to apply.', 'ಬೇಕಾದ ದಾಖಲೆಗಳು ಸಿದ್ಧವಾಗಿವೆ. ಅರ್ಜಿ ಸಲ್ಲಿಸಲು ಸಿದ್ಧವಾದಾಗ ಅಧಿಕೃತ ಪುಟ ತೆರೆಯಿರಿ.', 'Open official application page', 'ಅಧಿಕೃತ ಅರ್ಜಿ ಪುಟ ತೆರೆಯಿರಿ'],
  review: ['Check the official instructions to confirm what you need for this application.', 'ಈ ಅರ್ಜಿಗೆ ಏನು ಬೇಕೆಂದು ಖಚಿತಪಡಿಸಿಕೊಳ್ಳಲು ಅಧಿಕೃತ ಸೂಚನೆಗಳನ್ನು ನೋಡಿ.', 'Check official instructions', 'ಅಧಿಕೃತ ಸೂಚನೆಗಳನ್ನು ನೋಡಿ'],
  scan: ['Paste the scholarship or government scheme link you want to check.', 'ಪರಿಶೀಲಿಸಬೇಕಾದ ವಿದ್ಯಾರ್ಥಿವೇತನ ಅಥವಾ ಸರ್ಕಾರಿ ಯೋಜನೆಯ ಲಿಂಕ್ ಅಂಟಿಸಿ.', 'Go to the link box', 'ಲಿಂಕ್ ಹಾಕುವ ಜಾಗಕ್ಕೆ ಹೋಗಿ'],
  message: ['Paste the message you’re concerned about. Leave out any personal information.', 'ಅನುಮಾನವಿರುವ ಸಂದೇಶವನ್ನು ಅಂಟಿಸಿ. ವೈಯಕ್ತಿಕ ಮಾಹಿತಿ ಹಾಕಬೇಡಿ.', 'Go to the message box', 'ಸಂದೇಶ ಹಾಕುವ ಜಾಗಕ್ಕೆ ಹೋಗಿ'],
  analyze: ['Tap Check to see whether the link or message has signs of a scam.', 'ಲಿಂಕ್ ಅಥವಾ ಸಂದೇಶದಲ್ಲಿ ವಂಚನೆಯ ಗುರುತುಗಳಿವೆಯೇ ಎಂದು ತಿಳಿಯಲು ಪರಿಶೀಲಿಸಿ ಒತ್ತಿ.', 'Check for scam signals', 'ವಂಚನೆಯ ಗುರುತುಗಳನ್ನು ಪರಿಶೀಲಿಸಿ'],
  activity: ['Open My Applications to review your progress.', 'ನಿಮ್ಮ ಅರ್ಜಿಗಳ ಪ್ರಗತಿ ನೋಡಲು ನನ್ನ ಅರ್ಜಿಗಳನ್ನು ತೆರೆಯಿರಿ.', 'Open My Applications', 'ನನ್ನ ಅರ್ಜಿಗಳನ್ನು ತೆರೆಯಿರಿ'],
  saved: ['Open your saved opportunities and choose one to review.', 'ಉಳಿಸಿದ ಅವಕಾಶಗಳನ್ನು ತೆರೆಯಿರಿ ಮತ್ತು ಒಂದನ್ನು ಆಯ್ಕೆಮಾಡಿ.', 'Open saved opportunities', 'ಉಳಿಸಿದ ಅವಕಾಶಗಳನ್ನು ತೆರೆಯಿರಿ'],
  application: ['Update the status when you reach the next stage of your application.', 'ಅರ್ಜಿಯ ಮುಂದಿನ ಹಂತ ತಲುಪಿದಾಗ ಅದರ ಸ್ಥಿತಿಯನ್ನು ನವೀಕರಿಸಿ.', 'Go to application status', 'ಅರ್ಜಿಯ ಸ್ಥಿತಿಗೆ ಹೋಗಿ'],
  submitted: ['You’ve recorded a submitted application. Track its status here or check your reminders for deadlines.', 'ಅರ್ಜಿ ಸಲ್ಲಿಸಿದ್ದನ್ನು ದಾಖಲಿಸಿದ್ದೀರಿ. ಇಲ್ಲಿ ಅದರ ಸ್ಥಿತಿ ನೋಡಿ ಅಥವಾ ಕೊನೆಯ ದಿನಾಂಕಗಳಿಗೆ ಜ್ಞಾಪನೆಗಳನ್ನು ನೋಡಿ.', 'Track application status', 'ಅರ್ಜಿಯ ಸ್ಥಿತಿ ನೋಡಿ'],
  deadlines: ['Open your reminders to see upcoming deadlines.', 'ಮುಂದಿನ ಕೊನೆಯ ದಿನಾಂಕಗಳನ್ನು ನೋಡಲು ಜ್ಞಾಪನೆಗಳನ್ನು ತೆರೆಯಿರಿ.', 'Open reminders', 'ಜ್ಞಾಪನೆಗಳನ್ನು ತೆರೆಯಿರಿ'],
  calendar: ['Review upcoming dates and any reminders you’ve saved.', 'ಮುಂದಿನ ದಿನಾಂಕಗಳು ಮತ್ತು ಉಳಿಸಿದ ಜ್ಞಾಪನೆಗಳನ್ನು ನೋಡಿ.', 'Go to the calendar', 'ಕ್ಯಾಲೆಂಡರ್‌ಗೆ ಹೋಗಿ'],
  guide: ['Ask a question about scholarships, government schemes or documents.', 'ವಿದ್ಯಾರ್ಥಿವೇತನ, ಸರ್ಕಾರಿ ಯೋಜನೆ ಅಥವಾ ದಾಖಲೆಗಳ ಬಗ್ಗೆ ಪ್ರಶ್ನೆ ಕೇಳಿ.', 'Ask a question', 'ಪ್ರಶ್ನೆ ಕೇಳಿ'],
  verify: ['Verify your account to continue with this profile.', 'ಈ ಪ್ರೊಫೈಲ್‌ನೊಂದಿಗೆ ಮುಂದುವರಿಯಲು ಖಾತೆಯನ್ನು ಪರಿಶೀಲಿಸಿ.', 'Verify account', 'ಖಾತೆ ಪರಿಶೀಲಿಸಿ'],
  signIn: ['Sign in to continue with your own profile.', 'ನಿಮ್ಮ ಪ್ರೊಫೈಲ್‌ನೊಂದಿಗೆ ಮುಂದುವರಿಯಲು ಸೈನ್ ಇನ್ ಮಾಡಿ.', 'Go to sign in', 'ಸೈನ್ ಇನ್‌ಗೆ ಹೋಗಿ']
};

export function availableTarget(selector, root = document) {
  if (!selector) return null;
  return [...root.querySelectorAll(selector)].find(isGuidanceTarget) ?? null;
}

export function isGuidanceTarget(element) {
  return Boolean(element?.isConnected && !element.closest('[hidden], [inert], [aria-hidden=true], [aria-disabled=true]') &&
    !element.matches(':disabled') && element.getClientRects().length && getComputedStyle(element).visibility === 'visible');
}

export function guidanceSteps(language, route, account, root = document) {
  const kn = language === 'kn';
  const step = (key, href, target = availableTarget(targets[key], root)) => ({ key, target, href,
    message: copy[key][kn ? 1 : 0], label: copy[key][kn ? 3 : 2] });
  const found = key => availableTarget(targets[key], root);
  const base = route.split('/')[0];
  const profile = root.querySelector('#profile-form');
  if (base === '#verify-account') return [step('verify')];
  if (!account) return [step('signIn', '#login')];
  if (isGuidanceTarget(profile)) {
    const fields = [...new Set(profile.guidanceFields?.() ?? [])].filter(isGuidanceTarget);
    const next = [step('next'), step('complete')].filter(item => item.target);
    const fieldSteps = { educationLevel: 'education', schoolClass: 'schoolClass' };
    return fields.length ? [...fields.map(field => step(fieldSteps[field.name] ?? 'field', null, field)), step('draft')] : next;
  }
  if (base === '#onboarding') return [step('start', '#onboarding')];
  if (base === '#profile') return profileCompletion(account) < 100
    ? [step('start', '#onboarding', found('edit'))] : [step('edit'), step('check', '#find-benefits')];
  if (base === '#profile-complete') return [step('check', '#find-benefits')];
  if (base === '#home') return profileCompletion(account) < 100
    ? [step('start', '#onboarding', found('check'))] : [step('check', '#find-benefits'), step('activity', '#library/applications')];
  if (base === '#find-benefits') {
    if (found('answer')) return [step('answer')];
    if (root.querySelector('#benefit-results[aria-busy=true]')) return [step('waiting')];
    if (found('applyNext') || found('track')) return [step(found('applyNext') ? 'applyNext' : 'track'), step('documents', '#docs')];
    if (found('results')) return [step('results'), step('resultsBrowse')];
    if (found('resultsBrowse')) return [step('resultsBrowse'), step('explore', '#explore')];
    if (availableTarget('#benefit-results .benefit-summary', root)) return [step('explore', '#explore')];
    return [step('check', '#find-benefits', found('benefits'))];
  }
  if (base === '#docs') {
    if (found('unlock')) return [step('unlock')];
    if (found('uploadName')) return [step('uploadName')];
    if (route.includes('opportunity=')) {
      const missing = found('missing');
      if (missing) return [step(missing.dataset.guideUpload === 'income' ? 'income' : 'missing', null, missing), step('review')];
      if (found('official')) return [step('official'), step('review')];
      if (found('review')) return [step('review')];
    }
    return found('upload') ? [step('upload')] : [step('libraryWait')];
  }
  if (base === '#scam') {
    const field = found('scan');
    return field?.value.trim() ? [step('analyze')] : [step(field?.type === 'url' ? 'scan' : 'message', null, field)];
  }
  if (base === '#explore') return [step('scholarship', '#explore-scholarships'), step('scheme', '#explore-schemes')];
  if (base.startsWith('#explore-')) return found('documents') ? [step('documents')] : [step('detail'), step('check', '#find-benefits')];
  if (base === '#activity') return [step('activity', '#library/applications'), step('deadlines', '#library/calendar')];
  if (route === '#library/applications') return [step(found('submitted') ? 'submitted' : 'application'), step('deadlines', '#library/calendar')];
  if (route === '#library/calendar') return [step('calendar'), step('activity', '#library/applications')];
  if (route === '#library/saved' && found('documents')) return [step('documents'), step('deadlines', '#library/calendar')];
  if (base === '#library') return [step('activity', '#library/applications')];
  if (base === '#guide') return [step('guide')];
  return [step('check', '#find-benefits')];
}
