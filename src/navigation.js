import { profileCompletion, validDateOfBirth } from './profile-fields.js';

const publicScreens = new Set(['#login', '#register', '#forgot-password', '#reset-password', '#verify-email', '#privacy', '#terms',
  '#google-unavailable', '#google-existing-account', '#google-register-first']);

export function resolveScreen(route, account) {
  const page = route.split('/')[0];
  if (publicScreens.has(page)) return ['#login', '#register'].includes(page) && account ? resolveScreen('', account) : route;
  if (!account) return route ? '#login' : '#register';
  if (account.requires_email_verification !== false && !account.email_verified_at) return '#verify-account';
  if (profileCompletion(account) < 100) {
    if (page === '#docs' && validDateOfBirth(account.details?.dateOfBirth)) return route;
    return ['#profile', '#onboarding', '#logout', '#privacy', '#terms'].includes(page) ? page : '#onboarding';
  }
  if (!account.categories.length) return page === '#profile' ? page : '#onboarding';
  if (page === '#profile-complete') return page;
  if (!page || page === '#verify-account') return '#home';
  if (page === '#onboarding' && profileCompletion(account) >= 100) return '#home';
  if (page === '#admin' && !account.admin) return '#home';
  return route;
}

let cursor = -1;
let sequence = 0;

export function trackAppHistory() {
  const state = history.state ?? {};
  if (!Number.isInteger(state.cmeIndex)) history.replaceState({ ...state, cmeIndex: cursor + 1 }, '');
  cursor = history.state.cmeIndex;
}

export function pushAppView(view) {
  trackAppHistory();
  history.pushState({ ...history.state, ...view, cmeIndex: cursor + 1 }, '');
  cursor++;
}

export function backInApp(fallback) {
  const dropdown = document.querySelector('#show-institutions[aria-expanded=true], .location-picker [role=combobox][aria-expanded=true]');
  if (dropdown) {
    dropdown.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    return;
  }
  const dialog = document.querySelector('dialog[open]');
  if (dialog) { dialog.close(); return; }
  const hasSelectedFile = [...document.querySelectorAll('#vault-upload input[type=file]')].some(field => field.files.length);
  if (hasSelectedFile && !window.confirm(document.documentElement.lang === 'kn'
    ? 'ಆಯ್ಕೆ ಮಾಡಿದ ಫೈಲ್ ಇನ್ನೂ ಅಪ್‌ಲೋಡ್ ಆಗಿಲ್ಲ. ಈ ಪುಟದಿಂದ ಹೊರಹೋಗಬೇಕೇ?'
    : 'The selected file has not been uploaded. Leave this page?')) return;
  if ((history.state?.cmeIndex ?? 0) > 0) history.back();
  else if (fallback) location.hash = fallback;
}

export function trackBackLayer(close) {
  const layer = ++sequence;
  pushAppView({ cmeLayer: layer });
  let active = true;
  function onBack(event) {
    if (event.state?.cmeLayer === layer) return;
    active = false;
    window.removeEventListener('popstate', onBack);
    close();
  }
  window.addEventListener('popstate', onBack);
  return () => {
    if (!active) return;
    active = false;
    window.removeEventListener('popstate', onBack);
    if (history.state?.cmeLayer === layer) history.back();
  };
}

export function showAppDialog(dialog) {
  dialog.showModal();
  const release = trackBackLayer(() => { if (dialog.open) dialog.close(); });
  dialog.addEventListener('close', release, { once: true });
}
