import { profileCompletion } from './profile-fields.js';

const guidance = {
  en: {
    onboarding: ['Tell us a little about yourself so we can find scholarships and government benefits for you.', 'Start My Profile', '#start-profile', '#onboarding'],
    complete: ['Your profile is ready. Now check which scholarships and government schemes match you.', 'Check My Eligibility', '#profile-ready-action', '#find-benefits'],
    home: ['Your next recommended step is to check all verified benefits using your profile.', 'Check My Eligibility', '.primary-benefit-action', '#find-benefits'],
    benefits: ['We will check your profile automatically. Answer only the extra questions that appear.', 'Check My Eligibility', '[data-benefit-mode="all"]', '#find-benefits'],
    explore: ['Choose scholarships or government schemes to browse verified opportunities.', 'Browse scholarships', '#explore-hub .explore-option', '#explore-scholarships'],
    saved: ['Review a saved opportunity and set a reminder before its deadline.', 'Review Saved Opportunities', '#catalog-results article', '#library/saved'],
    applications: ['Keep your application status and document checklist up to date.', 'Track My Applications', '#catalog-results article', '#library/applications'],
    documents: ['Add only permitted supporting documents, then return to your application checklist.', 'Review My Activity', '#docs form', '#activity'],
    profile: ['Keep your profile accurate so matching and eligibility checks use the right information.', 'Edit My Profile', '#edit-profile', '#profile'],
    default: ['Continue with the highlighted recommended action. You can skip it and use any other section.', 'Continue', null, '#home']
  },
  kn: {
    onboarding: ['ನಿಮಗೆ ಹೊಂದುವ ವಿದ್ಯಾರ್ಥಿವೇತನ ಮತ್ತು ಸರ್ಕಾರಿ ಪ್ರಯೋಜನಗಳನ್ನು ಹುಡುಕಲು ನಿಮ್ಮ ಬಗ್ಗೆ ಸ್ವಲ್ಪ ತಿಳಿಸಿ.', 'ನನ್ನ ಪ್ರೊಫೈಲ್ ಪ್ರಾರಂಭಿಸಿ', '#start-profile', '#onboarding'],
    complete: ['ನಿಮ್ಮ ಪ್ರೊಫೈಲ್ ಸಿದ್ಧವಾಗಿದೆ. ಈಗ ನಿಮಗೆ ಹೊಂದುವ ವಿದ್ಯಾರ್ಥಿವೇತನ ಮತ್ತು ಯೋಜನೆಗಳನ್ನು ಪರಿಶೀಲಿಸಿ.', 'ನನ್ನ ಅರ್ಹತೆ ಪರಿಶೀಲಿಸಿ', '#profile-ready-action', '#find-benefits'],
    home: ['ನಿಮ್ಮ ಪ್ರೊಫೈಲ್ ಬಳಸಿ ಎಲ್ಲಾ ಪರಿಶೀಲಿತ ಪ್ರಯೋಜನಗಳನ್ನು ನೋಡುವುದು ಮುಂದಿನ ಉತ್ತಮ ಹೆಜ್ಜೆ.', 'ನನ್ನ ಅರ್ಹತೆ ಪರಿಶೀಲಿಸಿ', '.primary-benefit-action', '#find-benefits'],
    benefits: ['ನಿಮ್ಮ ಪ್ರೊಫೈಲ್ ಅನ್ನು ಸ್ವಯಂಚಾಲಿತವಾಗಿ ಪರಿಶೀಲಿಸುತ್ತೇವೆ. ಕಾಣುವ ಹೆಚ್ಚುವರಿ ಪ್ರಶ್ನೆಗಳಿಗೆ ಮಾತ್ರ ಉತ್ತರಿಸಿ.', 'ನನ್ನ ಅರ್ಹತೆ ಪರಿಶೀಲಿಸಿ', '[data-benefit-mode="all"]', '#find-benefits'],
    explore: ['ಪರಿಶೀಲಿತ ಅವಕಾಶಗಳನ್ನು ನೋಡಲು ವಿದ್ಯಾರ್ಥಿವೇತನ ಅಥವಾ ಸರ್ಕಾರಿ ಯೋಜನೆ ಆಯ್ಕೆಮಾಡಿ.', 'ವಿದ್ಯಾರ್ಥಿವೇತನಗಳನ್ನು ನೋಡಿ', '#explore-hub .explore-option', '#explore-scholarships'],
    saved: ['ಉಳಿಸಿದ ಅವಕಾಶವನ್ನು ಪರಿಶೀಲಿಸಿ ಮತ್ತು ಕೊನೆಯ ದಿನಾಂಕಕ್ಕೂ ಮೊದಲು ಜ್ಞಾಪನೆ ಇಡಿ.', 'ಉಳಿಸಿದ ಅವಕಾಶಗಳನ್ನು ನೋಡಿ', '#catalog-results article', '#library/saved'],
    applications: ['ಅರ್ಜಿಯ ಸ್ಥಿತಿ ಮತ್ತು ದಾಖಲೆ ಪಟ್ಟಿಯನ್ನು ನವೀಕರಿಸಿ.', 'ನನ್ನ ಅರ್ಜಿಗಳನ್ನು ನೋಡಿ', '#catalog-results article', '#library/applications'],
    documents: ['ಅನುಮತಿಸಿದ ದಾಖಲೆಗಳನ್ನು ಮಾತ್ರ ಸೇರಿಸಿ, ನಂತರ ಅರ್ಜಿ ಪಟ್ಟಿಗೆ ಹಿಂತಿರುಗಿ.', 'ನನ್ನ ಚಟುವಟಿಕೆ ನೋಡಿ', '#docs form', '#activity'],
    profile: ['ಸರಿಯಾದ ಹೊಂದಾಣಿಕೆಗಾಗಿ ನಿಮ್ಮ ಪ್ರೊಫೈಲ್ ಮಾಹಿತಿಯನ್ನು ನವೀಕರಿಸಿ.', 'ಪ್ರೊಫೈಲ್ ಸಂಪಾದಿಸಿ', '#edit-profile', '#profile'],
    default: ['ಗುರುತಿಸಿದ ಮುಂದಿನ ಹೆಜ್ಜೆಯನ್ನು ಮುಂದುವರಿಸಿ. ನೀವು ಬಯಸಿದರೆ ಅದನ್ನು ಬಿಟ್ಟು ಬೇರೆ ವಿಭಾಗ ಬಳಸಬಹುದು.', 'ಮುಂದುವರಿಸಿ', null, '#home']
  }
};

function keyFor(route, account) {
  if (route === '#profile-complete') return 'complete';
  if (route === '#onboarding' || profileCompletion(account) < 100) return 'onboarding';
  if (route === '#home') return 'home';
  if (route === '#find-benefits') return 'benefits';
  if (route === '#explore' || route.startsWith('#explore-')) return 'explore';
  if (route === '#library/saved') return 'saved';
  if (route === '#library/applications') return 'applications';
  if (route === '#docs') return 'documents';
  if (route === '#profile') return 'profile';
  return 'default';
}

export function proactiveGuidance(language, route, account) {
  if (!account || route === '#verify-account') return '';
  const [message, label, selector, href] = guidance[language][keyFor(route, account)];
  return `<aside class="next-step-guide" id="next-step-guide" data-target='${selector ?? ''}' aria-labelledby="next-step-title">
    <div><span class="eyebrow">${language === 'kn' ? 'ಮುಂದಿನ ಉತ್ತಮ ಹೆಜ್ಜೆ' : 'Recommended next step'}</span><p id="next-step-title">${message}</p></div>
    <a class="action" id="next-step-action" href="${href}">${label} →</a>
    <button class="secondary-action" id="dismiss-next-step" type="button">${language === 'kn' ? 'ಈಗ ಬೇಡ' : 'Not now'}</button></aside>`;
}

export function bindProactiveGuidance(language, account) {
  const panel = document.querySelector('#next-step-guide');
  if (!panel) return;
  const target = panel.dataset.target ? document.querySelector(panel.dataset.target) : null;
  target?.classList.add('recommended-action');
  document.querySelector('#dismiss-next-step').onclick = () => { target?.classList.remove('recommended-action'); panel.remove(); };
  const routeKey = location.hash.split('/')[0] || '#home';
  if (account.details?.spokenInstructions === 'yes' && 'speechSynthesis' in window && sessionStorage.getItem('cme-spoken-next') !== routeKey) {
    const speech = new SpeechSynthesisUtterance(document.querySelector('#next-step-title').textContent);
    speech.lang = language === 'kn' ? 'kn-IN' : 'en-IN'; speech.rate = Number(account.details?.speechRate || 1);
    speechSynthesis.cancel(); speechSynthesis.speak(speech); sessionStorage.setItem('cme-spoken-next', routeKey);
  }
}

export function updateProactiveGuidance(language, message, label, selector) {
  const panel = document.querySelector('#next-step-guide');
  const target = document.querySelector(selector);
  if (!panel || !target) return;
  document.querySelector('.recommended-action')?.classList.remove('recommended-action');
  panel.querySelector('#next-step-title').textContent = message;
  const action = panel.querySelector('#next-step-action'); action.textContent = label + ' →'; action.href = '#';
  action.onclick = event => { event.preventDefault(); target.scrollIntoView({ behavior: 'smooth', block: 'center' }); target.focus(); };
  target.classList.add('recommended-action'); panel.dataset.target = selector;
}
