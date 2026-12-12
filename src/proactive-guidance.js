import { speak, stopVoiceOutput } from './speech.js';
import { profileCompletion } from './profile-fields.js';

const guidance = {
  en: {
    onboarding: ['Tell us a little about yourself so we can find scholarships and government benefits for you.', 'Start My Profile', '#start-profile', '#onboarding'],
    complete: ['Your profile is ready. Now check which scholarships and government schemes match you.', 'Check My Eligibility', '#profile-ready-action', '#find-benefits'],
    home: ['Your next recommended step is to check all verified benefits using your profile.', 'Check My Eligibility', '.primary-benefit-action', '#find-benefits'],
    benefits: ['We will check your profile automatically. Answer only the extra questions that appear.', 'Check My Eligibility', '[data-benefit-mode=all]', '#find-benefits'],
    explore: ['Choose scholarships or government schemes to browse verified opportunities.', 'Browse scholarships', '#explore-hub .explore-option', '#explore-scholarships'],
    catalogue: ['Check your profile to see which opportunities you may qualify for.', 'Check My Eligibility', null, '#find-benefits'],
    activity: ['Open your applications to update their status and check your documents.', 'My Applications', '[href="#library/applications"]', '#library/applications'],
    saved: ['Review a saved opportunity and set a reminder before its deadline.', 'Review Saved Opportunities', '#catalog-results article', '#explore'],
    applications: ['Keep your application status and document checklist up to date.', 'Review My Applications', '#catalog-results article', '#activity'],
    calendar: ['Review upcoming deadlines and reminders for saved opportunities.', 'Review Deadlines', '#library-reminders', '#activity'],
    documents: ['Add only permitted supporting documents, then return to your application checklist.', 'Review My Activity', '#docs form', '#activity'],
    profile: ['Keep your profile accurate so matching and eligibility checks use the right information.', 'Edit My Profile', '#edit-profile', '#profile'],
    default: ['Continue with the highlighted recommended action. You can skip it and use any other section.', 'Continue', null, '#home']
  },
  kn: {
    onboarding: ['ನಿಮಗೆ ಹೊಂದುವ ವಿದ್ಯಾರ್ಥಿವೇತನ ಮತ್ತು ಸರ್ಕಾರಿ ಪ್ರಯೋಜನಗಳನ್ನು ಹುಡುಕಲು ನಿಮ್ಮ ಬಗ್ಗೆ ಸ್ವಲ್ಪ ತಿಳಿಸಿ.', 'ನನ್ನ ಪ್ರೊಫೈಲ್ ಪ್ರಾರಂಭಿಸಿ', '#start-profile', '#onboarding'],
    complete: ['ನಿಮ್ಮ ಪ್ರೊಫೈಲ್ ಸಿದ್ಧವಾಗಿದೆ. ಈಗ ನಿಮಗೆ ಹೊಂದುವ ವಿದ್ಯಾರ್ಥಿವೇತನ ಮತ್ತು ಯೋಜನೆಗಳನ್ನು ಪರಿಶೀಲಿಸಿ.', 'ನನ್ನ ಅರ್ಹತೆ ಪರಿಶೀಲಿಸಿ', '#profile-ready-action', '#find-benefits'],
    home: ['ನಿಮ್ಮ ಪ್ರೊಫೈಲ್ ಬಳಸಿ ಎಲ್ಲಾ ಪರಿಶೀಲಿತ ಪ್ರಯೋಜನಗಳನ್ನು ನೋಡುವುದು ಮುಂದಿನ ಉತ್ತಮ ಹೆಜ್ಜೆ.', 'ನನ್ನ ಅರ್ಹತೆ ಪರಿಶೀಲಿಸಿ', '.primary-benefit-action', '#find-benefits'],
    benefits: ['ನಿಮ್ಮ ಪ್ರೊಫೈಲ್ ಅನ್ನು ಸ್ವಯಂಚಾಲಿತವಾಗಿ ಪರಿಶೀಲಿಸುತ್ತೇವೆ. ಕಾಣುವ ಹೆಚ್ಚುವರಿ ಪ್ರಶ್ನೆಗಳಿಗೆ ಮಾತ್ರ ಉತ್ತರಿಸಿ.', 'ನನ್ನ ಅರ್ಹತೆ ಪರಿಶೀಲಿಸಿ', '[data-benefit-mode=all]', '#find-benefits'],
    explore: ['ಪರಿಶೀಲಿತ ಅವಕಾಶಗಳನ್ನು ನೋಡಲು ವಿದ್ಯಾರ್ಥಿವೇತನ ಅಥವಾ ಸರ್ಕಾರಿ ಯೋಜನೆ ಆಯ್ಕೆಮಾಡಿ.', 'ವಿದ್ಯಾರ್ಥಿವೇತನಗಳನ್ನು ನೋಡಿ', '#explore-hub .explore-option', '#explore-scholarships'],
    catalogue: ['ನಿಮಗೆ ಹೊಂದುವ ಅವಕಾಶಗಳನ್ನು ನೋಡಲು ನಿಮ್ಮ ಪ್ರೊಫೈಲ್ ಪರಿಶೀಲಿಸಿ.', 'ನನ್ನ ಅರ್ಹತೆ ಪರಿಶೀಲಿಸಿ', null, '#find-benefits'],
    activity: ['ಅರ್ಜಿಯ ಸ್ಥಿತಿ ಮತ್ತು ದಾಖಲೆಗಳನ್ನು ಪರಿಶೀಲಿಸಲು ನನ್ನ ಅರ್ಜಿಗಳನ್ನು ತೆರೆಯಿರಿ.', 'ನನ್ನ ಅರ್ಜಿಗಳು', '[href="#library/applications"]', '#library/applications'],
    saved: ['ಉಳಿಸಿದ ಅವಕಾಶವನ್ನು ಪರಿಶೀಲಿಸಿ ಮತ್ತು ಕೊನೆಯ ದಿನಾಂಕಕ್ಕೂ ಮೊದಲು ಜ್ಞಾಪನೆ ಇಡಿ.', 'ಉಳಿಸಿದ ಅವಕಾಶಗಳನ್ನು ನೋಡಿ', '#catalog-results article', '#explore'],
    applications: ['ಅರ್ಜಿಯ ಸ್ಥಿತಿ ಮತ್ತು ದಾಖಲೆ ಪಟ್ಟಿಯನ್ನು ನವೀಕರಿಸಿ.', 'ನನ್ನ ಅರ್ಜಿಗಳನ್ನು ನೋಡಿ', '#catalog-results article', '#activity'],
    calendar: ['ಮುಂದಿನ ಕೊನೆಯ ದಿನಾಂಕಗಳು ಮತ್ತು ಜ್ಞಾಪನೆಗಳನ್ನು ನೋಡಿ.', 'ದಿನಾಂಕಗಳನ್ನು ನೋಡಿ', '#library-reminders', '#activity'],
    documents: ['ಅನುಮತಿಸಿದ ದಾಖಲೆಗಳನ್ನು ಮಾತ್ರ ಸೇರಿಸಿ, ನಂತರ ಅರ್ಜಿ ಪಟ್ಟಿಗೆ ಹಿಂತಿರುಗಿ.', 'ನನ್ನ ಚಟುವಟಿಕೆ ನೋಡಿ', '#docs form', '#activity'],
    profile: ['ಸರಿಯಾದ ಹೊಂದಾಣಿಕೆಗಾಗಿ ನಿಮ್ಮ ಪ್ರೊಫೈಲ್ ಮಾಹಿತಿಯನ್ನು ನವೀಕರಿಸಿ.', 'ಪ್ರೊಫೈಲ್ ಸಂಪಾದಿಸಿ', '#edit-profile', '#profile'],
    default: ['ಗುರುತಿಸಿದ ಮುಂದಿನ ಹೆಜ್ಜೆಯನ್ನು ಮುಂದುವರಿಸಿ. ನೀವು ಬಯಸಿದರೆ ಅದನ್ನು ಬಿಟ್ಟು ಬೇರೆ ವಿಭಾಗ ಬಳಸಬಹುದು.', 'ಮುಂದುವರಿಸಿ', null, '#home']
  }
};

function keyFor(route, account) {
  if (route === '#profile-complete') return 'complete';
  if (route === '#onboarding') return 'onboarding';
  if (route === '#home') return profileCompletion(account) < 100 ? 'onboarding' : 'home';
  if (route === '#find-benefits') return 'benefits';
  if (route === '#explore') return 'explore';
  if (route.startsWith('#explore-')) return 'catalogue';
  if (route === '#activity') return 'activity';
  if (route === '#library' || route === '#library/saved') return 'saved';
  if (route === '#library/applications') return 'applications';
  if (route === '#library/calendar') return 'calendar';
  if (route === '#docs') return 'documents';
  if (route === '#profile') return 'profile';
  return null;
}

export function proactiveGuidance(language, route, account) {
  if (!account || route === '#verify-account') return '';
  const key = keyFor(route, account);
  if (!key) return '';
  const [message, label, selector, href] = guidance[language][key];
  return `<aside class="next-step-guide" id="next-step-guide" data-target='${selector ?? ''}' aria-labelledby="next-step-title">
    <div><span class="eyebrow">${language === 'kn' ? 'ಮುಂದಿನ ಉತ್ತಮ ಹೆಜ್ಜೆ' : 'Recommended next step'}</span><p id="next-step-title" role="status">${message}</p></div>
    <a class="action" id="next-step-action" href="${href}">${label} →</a>
    <div class="next-step-tools">
      <button class="secondary-action" id="repeat-next-step" type="button">${language === 'kn' ? 'ಮತ್ತೆ ಕೇಳಿ' : 'Repeat instruction'}</button>
      <button class="secondary-action" id="dismiss-next-step" type="button">${language === 'kn' ? 'ಈಗ ಬೇಡ' : 'Not now'}</button>
    </div></aside>`;
}


function setTarget(panel, selector, activate) {
  panel.querySelector('#next-step-action').onclick = event => {
    const target = selector && document.querySelector(selector);
    if (!target || !target.getClientRects().length || target.disabled) return;
    event.preventDefault();
    if (activate && target.matches('button, a')) target.click();
    else {
      target.tabIndex = target.matches('button, a, input, select, textarea') ? target.tabIndex : -1;
      target.focus();
    }
  };
  document.querySelectorAll('.recommended-action').forEach(node => node.classList.remove('recommended-action'));
  if (selector) document.querySelector(selector)?.classList.add('recommended-action');
}

export function bindProactiveGuidance(language, account) {
  const panel = document.querySelector('#next-step-guide');
  if (!panel) return;
  setTarget(panel, panel.dataset.target, true);
  const repeat = panel.querySelector('#repeat-next-step');
  repeat.hidden = !window.speechSynthesis;
  repeat.onclick = () => speak(panel.querySelector('#next-step-title').textContent, language);
  panel.querySelector('#dismiss-next-step').onclick = () => {
    setTarget(panel, '', false);
    panel.remove();
    document.querySelector('main')?.focus();
    stopVoiceOutput();
  };
  if (account?.details?.spokenInstructions === 'yes') repeat.click();
}

export function updateProactiveGuidance(language, message, label, selector, { activate = true, announce = false } = {}) {
  const panel = document.querySelector('#next-step-guide');
  if (!panel) return;
  panel.querySelector('#next-step-title').textContent = message;
  const action = panel.querySelector('#next-step-action');
  action.textContent = label + ' →';
  action.href = location.hash;
  setTarget(panel, selector, activate);
  if (announce) speak(message, language);
}
