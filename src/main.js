import { setVoiceOutputEnabled, stopSpeech, voiceOutputEnabled } from './speech.js';
import { icon } from './icons.js';
import { bindProfileSwitcher, profileSwitcher } from './managed-profiles.js';
import { defineCustomElements } from '@ionic/core/loader';
import { Capacitor } from '@capacitor/core';
import { App } from '@capacitor/app';
import '@ionic/core/css/core.css';
import './mocha-theme.css';
import './style.css';
import './editorial.css';
import { eligibilityCopy, eligibilitySection, showEligibility } from './eligibility.js';
import { accountRequest, accountScreen, accountWords, bindAccountScreen, clearProfileDrafts, rememberOpenProfile } from './account.js';
import { bindCatalog, catalogSection } from './opportunities.js';
import { bindYuva, yuvaSection } from './yuva-nidhi.js';
import { bindGuide, guideSection } from './guide.js';
import { adminSection, bindAdmin } from './admin.js';
import { backInApp, resolveScreen, trackAppHistory } from './navigation.js';
import { bindVault, vaultScreen } from './vault.js';
import { profileCompletion, validateProfilePayload } from './profile-fields.js';
import { bindPostgraduateChecks, daadSection, erasmusSection } from './daad-eligibility.js';
import { bindLocalNotificationNavigation } from './local-notifications.js';
import { benefitsSection, bindBenefits } from './benefits-ui.js';
import { assistanceBar, bindAssistance } from './assistance.js';
import { activityHub, bindFeaturedOpportunity, exploreHub, homeDashboard } from './information-architecture.js';
import { bindProactiveGuidance, proactiveGuidance } from './proactive-guidance.js';

defineCustomElements(window);
bindLocalNotificationNavigation();
if (Capacitor.getPlatform() === 'android') {
  App.addListener('backButton', () => {
    if ((history.state?.cmeIndex ?? 0) === 0 && ['#home', '#login', '#register', ''].includes(location.hash) &&
        !document.querySelector('dialog[open], [aria-expanded=true][role=combobox]')) {
      App.exitApp().catch(() => {});
    } else {
      backInApp('#home');
    }
  }).catch(() => {});
}
const app = document.querySelector('#app');
const copy = {
  en: {
    home: 'Home', explore: 'Explore', scam: 'Scam Check', security: 'Scholarship scam detector',
    title: 'Check Before You Click', intro: 'Received a scholarship link? Check for potential scams before sharing your personal information.',
    url: 'Check a link', message: 'Check a message', linkLabel: 'Scholarship URL', messageLabel: 'Scholarship message',
    placeholder: 'https://example.org/scholarship', messagePlaceholder: 'Paste the announcement. Remove any private information first.',
    analyze: 'Analyze Link', analyzeMessage: 'Analyze Message', busy: 'Checking…', privacy: 'Submitted links are analyzed without opening them.',
    discovery: 'Explore official sources', discoveryIntro: 'Visit official portals to find opportunities and confirm current application details.',
    scholarships: 'National Scholarship Portal', scholarshipInfo: 'Browse scholarships and announcements published by the Government of India.',
    schemes: 'Karnataka Government Schemes', schemeInfo: 'Explore government services through Karnataka’s official Seva Sindhu portal.',
    open: 'Open official portal', error: 'The checker is unavailable. Please try again.', report: 'Security assessment',
    warnings: 'Warning signs', checks: 'Checks performed', precautions: 'Recommended precautions',
    scamExample: 'Use an example', scamHow: 'How the check works',
    scamLinkHow: 'We compare the website name with known scholarship portals and look for misleading addresses.',
    scamMessageHow: 'We look for requests for one-time codes or payment, pressure to act quickly, and promises of guaranteed awards.',
    scamResultHow: 'The result shows warning signs and what to do next. A result with no warning signs cannot confirm the link or message is genuine.'
  },
  kn: {
    home: 'ಮುಖಪುಟ', explore: 'ಅನ್ವೇಷಿಸಿ', scam: 'ವಂಚನೆ ಪರಿಶೀಲನೆ', security: 'ವಿದ್ಯಾರ್ಥಿವೇತನ ವಂಚನೆ ಪರಿಶೀಲಕ',
    title: 'ಕ್ಲಿಕ್ ಮಾಡುವ ಮೊದಲು ಪರಿಶೀಲಿಸಿ', intro: 'ವಿದ್ಯಾರ್ಥಿವೇತನದ ಲಿಂಕ್ ಸಿಕ್ಕಿದೆಯೇ? ವೈಯಕ್ತಿಕ ಮಾಹಿತಿ ಹಂಚಿಕೊಳ್ಳುವ ಮೊದಲು ವಂಚನೆಯ ಸಾಧ್ಯತೆಯನ್ನು ಪರಿಶೀಲಿಸಿ.',
    url: 'ಲಿಂಕ್ ಪರಿಶೀಲಿಸಿ', message: 'ಸಂದೇಶ ಪರಿಶೀಲಿಸಿ', linkLabel: 'ವಿದ್ಯಾರ್ಥಿವೇತನದ ಲಿಂಕ್', messageLabel: 'ವಿದ್ಯಾರ್ಥಿವೇತನದ ಸಂದೇಶ',
    placeholder: 'https://example.org/scholarship', messagePlaceholder: 'ವೈಯಕ್ತಿಕ ಮಾಹಿತಿಯನ್ನು ತೆಗೆದುಹಾಕಿ, ಪ್ರಕಟಣೆಯನ್ನು ಇಲ್ಲಿ ಅಂಟಿಸಿ.',
    analyze: 'ಲಿಂಕ್ ಪರಿಶೀಲಿಸಿ', analyzeMessage: 'ಸಂದೇಶ ಪರಿಶೀಲಿಸಿ', busy: 'ಪರಿಶೀಲಿಸಲಾಗುತ್ತಿದೆ…', privacy: 'ಲಿಂಕ್ ತೆರೆಯದೆಯೇ ಅದನ್ನು ವಿಶ್ಲೇಷಿಸಲಾಗುತ್ತದೆ.',
    discovery: 'ಅಧಿಕೃತ ಮೂಲಗಳನ್ನು ನೋಡಿ', discoveryIntro: 'ಅವಕಾಶಗಳು ಮತ್ತು ಅರ್ಜಿಗಳ ಪ್ರಸ್ತುತ ವಿವರಗಳಿಗಾಗಿ ಅಧಿಕೃತ ಪೋರ್ಟಲ್‌ಗಳನ್ನು ನೋಡಿ.',
    scholarships: 'ರಾಷ್ಟ್ರೀಯ ವಿದ್ಯಾರ್ಥಿವೇತನ ಪೋರ್ಟಲ್', scholarshipInfo: 'ಭಾರತ ಸರ್ಕಾರದ ವಿದ್ಯಾರ್ಥಿವೇತನಗಳು ಮತ್ತು ಪ್ರಕಟಣೆಗಳನ್ನು ನೋಡಿ.',
    schemes: 'ಕರ್ನಾಟಕ ಸರ್ಕಾರಿ ಯೋಜನೆಗಳು', schemeInfo: 'ಕರ್ನಾಟಕದ ಅಧಿಕೃತ ಸೇವಾ ಸಿಂಧು ಪೋರ್ಟಲ್‌ನಲ್ಲಿ ಸರ್ಕಾರಿ ಸೇವೆಗಳನ್ನು ನೋಡಿ.',
    open: 'ಅಧಿಕೃತ ಪೋರ್ಟಲ್ ತೆರೆಯಿರಿ', error: 'ಪರಿಶೀಲನೆ ಲಭ್ಯವಿಲ್ಲ. ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.', report: 'ಸುರಕ್ಷತಾ ವರದಿ',
    warnings: 'ಎಚ್ಚರಿಕೆಗಳು', checks: 'ಮಾಡಿದ ಪರಿಶೀಲನೆಗಳು', precautions: 'ಮುನ್ನೆಚ್ಚರಿಕೆಗಳು',
    scamExample: 'ಉದಾಹರಣೆ ಬಳಸಿ', scamHow: 'ಪರಿಶೀಲನೆ ಹೇಗೆ ನಡೆಯುತ್ತದೆ?',
    scamLinkHow: 'ವೆಬ್‌ಸೈಟ್ ಹೆಸರನ್ನು ತಿಳಿದಿರುವ ವಿದ್ಯಾರ್ಥಿವೇತನ ಪೋರ್ಟಲ್‌ಗಳೊಂದಿಗೆ ಹೋಲಿಸಿ, ತಪ್ಪು ದಾರಿಗೆಳೆಯುವ ವಿಳಾಸಗಳನ್ನು ಹುಡುಕುತ್ತೇವೆ.',
    scamMessageHow: 'ಒಟಿಪಿ ಅಥವಾ ಹಣ ಕೇಳುವ, ತಕ್ಷಣ ಕ್ರಮ ಕೈಗೊಳ್ಳಲು ಒತ್ತಡ ಹಾಕುವ ಅಥವಾ ಖಚಿತ ಬಹುಮಾನ ನೀಡುವುದಾಗಿ ಹೇಳುವ ಪದಗಳನ್ನು ಹುಡುಕುತ್ತೇವೆ.',
    scamResultHow: 'ಫಲಿತಾಂಶವು ಎಚ್ಚರಿಕೆಗಳನ್ನೂ ಮುಂದೇನು ಮಾಡಬೇಕೆಂದೂ ತೋರಿಸುತ್ತದೆ. ಎಚ್ಚರಿಕೆ ಸಿಗದಿದ್ದರೂ ಲಿಂಕ್ ಅಥವಾ ಸಂದೇಶ ಅಸಲಿ ಎಂದು ಖಚಿತವಾಗುವುದಿಲ್ಲ.'
  }
};
let language = localStorage.getItem('language') === 'kn' ? 'kn' : 'en';
let mode = 'url';
let dark = localStorage.getItem('theme') === 'dark';
let draft = '';
let assessment;
let reputationEnabled = false;
let googleEnabled = false;
let eligibilityAnswers = {};
let hasEligibilityResult = false;
let account = null;
let appReady = false;

function applyTheme() {
  document.documentElement.dataset.theme = dark ? 'dark' : 'light';
  document.querySelector('meta[name="theme-color"]').content = '#30221D';
}

function applyAccountPreferences(next) {
  const details = next?.details ?? {};
  if (['en', 'kn'].includes(details.preferredLanguage)) {
    language = details.preferredLanguage;
    localStorage.setItem('language', language);
  }
  const savedTheme = localStorage.getItem('theme');
  dark = (savedTheme ?? details.preferredTheme) === 'dark';
  document.documentElement.dataset.textSize = ['large', 'extra-large'].includes(details.textSize) ? details.textSize : 'normal';
  document.documentElement.dataset.reducedMotion = details.reducedMotion === 'yes' ? 'true' : 'false';
}

function updateAccount(next, route) {
  const previousId = account?.id;
  if (previousId && previousId === next?.id && next.details?.preferredTheme !== account.details?.preferredTheme &&
      ['light', 'dark'].includes(next.details?.preferredTheme)) {
    localStorage.setItem('theme', next.details.preferredTheme);
  }
  const sessionAccountId = sessionStorage.getItem('cme-account-id');
  if (!next || (previousId && previousId !== next.id)) {
    draft = '';
    assessment = undefined;
    eligibilityAnswers = {};
    hasEligibilityResult = false;
  }
  if (!next) clearProfileDrafts();
  if ((previousId && next?.id !== previousId) || (sessionAccountId && next?.id !== sessionAccountId)) {
    sessionStorage.removeItem('cme-guidance');
    sessionStorage.removeItem('cme-benefit-mode');
  }
  if (next?.id) sessionStorage.setItem('cme-account-id', next.id);
  else sessionStorage.removeItem('cme-account-id');
  account = next;
  if (next?.profile_owner_id) sessionStorage.setItem('cme-active-person', next.id);
  else sessionStorage.removeItem('cme-active-person');
  applyAccountPreferences(account);
  if (route) route = resolveScreen(route, account);
  if (route && location.hash !== route) location.hash = route;
  else if (route) render();
}

let renderedRoute;
let signingOut = false;
let watchHeader;
let sharedDeviceMonitor;
let unmountVault;
let unmountAssistance;

function monitorSharedDevice() {
  const owner = account?.shared_device ? account.profile_owner_id ?? account.id : null;
  if (sharedDeviceMonitor?.owner === owner) return;
  sharedDeviceMonitor?.stop();
  sharedDeviceMonitor = undefined;
  if (!owner) return;
  const listeners = new AbortController();
  let timer;
  let lastCheck = Date.now();
  let checking = false;
  function reset() {
    clearTimeout(timer);
    timer = setTimeout(() => {
      accountRequest('POST', { action: 'logout' }).catch(() => {});
      updateAccount(null, '#login');
    }, 10 * 60_000);
  }
  async function activity() {
    if (checking) return;
    if (Date.now() - lastCheck < 45_000) { reset(); return; }
    checking = true;
    try {
      const saved = await accountRequest();
      if (listeners.signal.aborted) return;
      if (!saved) { updateAccount(null, '#login'); return; }
      lastCheck = Date.now();
      reset();
    } catch { /* Keep the existing timeout while the connection is unavailable. */ }
    finally { checking = false; }
  }
  reset();
  for (const name of ['pointerdown', 'keydown']) window.addEventListener(name, activity, { signal: listeners.signal, passive: true });
  sharedDeviceMonitor = { owner, stop() { listeners.abort(); clearTimeout(timer); } };
}

function render() {
  trackAppHistory();
  if (account) rememberOpenProfile();
  stopSpeech();
  unmountAssistance?.();
  unmountAssistance = undefined;
  monitorSharedDevice();
  unmountVault?.();
  unmountVault = undefined;
  const t = copy[language];
  const e = eligibilityCopy[language];
  const a = accountWords(language);
  const route = resolveScreen(location.hash, account);
  const routeChanged = renderedRoute !== route;
  renderedRoute = route;
  const library = route.startsWith('#library') && Boolean(account);
  const activityView = library ? route.split('/')[1] || 'saved' : '';
  const admin = route === '#admin' && account?.admin;
  const vault = route.split('/')[0] === '#docs';
  const vaultParams = vault ? new URLSearchParams(route.split('/')[1]) : null;
  const accountRoute = route.startsWith('#google-') || ['#profile', '#profile-complete', '#onboarding', '#verify-account', '#login', '#register', '#forgot-password', '#reset-password', '#verify-email', '#privacy', '#terms'].includes(route.split('/')[0]);
  const activePage = route.split('/')[0];
  const screen = activePage.slice(1) || 'home';
  const catalogParams = screen === 'explore-search' ? new URLSearchParams(route.split('/')[1]) : new URLSearchParams();
  const searchQuery = catalogParams.get('q') ?? '';
  const opportunity = catalogParams.get('opportunity') ?? '';
  const navLink = (href, label, symbol) => {
    const current = activePage === href || (href === '#explore' && activePage.startsWith('#explore-'))
      || (href === '#activity' && library);
    return `<a href="${href}"${current ? ' aria-current="page"' : ''}>${icon(symbol)}<span>${label}</span></a>`;
  };
  const hasAccountAccess = Boolean(account && (account.email_verified_at || account.requires_email_verification === false));
  const showNavigation = Boolean(hasAccountAccess && account.categories.length);
  const needsProfile = screen === 'home' && Boolean(account && validateProfilePayload(account).length);
  const backTarget = library || vault ? '#activity' : screen.startsWith('explore-') ? '#explore' : '#home';
  document.documentElement.lang = language;
  applyTheme();
  watchHeader?.disconnect();
  app.innerHTML = `
    <button class="skip-link" type="button" id="skip-to-content">${language === 'kn' ? 'ಮುಖ್ಯ ವಿಷಯಕ್ಕೆ ಹೋಗಿ' : 'Skip to main content'}</button>
    <header class="utility-header"><div class="header-inner utility-inner">
      <a class="brand" href="#home"><img class="brand-mark" src="/eligibility-mark.svg" width="40" height="40" alt=""> <span>Check My Eligibility</span></a>
      <div class="utility-actions">
        <button id="voice-output" type="button" aria-label="${language === 'kn' ? 'ಧ್ವನಿ' : 'Voice'}"><span></span></button>
        ${account ? `<button id="logout" type="button"${signingOut ? ' disabled' : ''}>${a.logout}</button>` : ''}
      </div>
    </div><p id="logout-status" class="header-inner" role="status"></p></header>
    <div class="workspace-bar"><div class="header-inner workspace-inner${showNavigation ? ' header-with-search' : ''}">
      ${showNavigation ? `<form id="global-search" class="global-search" role="search">
        <input name="q" type="search" required maxlength="120" aria-label="${language === 'kn' ? 'ಅವಕಾಶಗಳನ್ನು ಹುಡುಕಿ' : 'Search opportunities'}" placeholder="${language === 'kn' ? 'ವಿದ್ಯಾರ್ಥಿವೇತನ ಅಥವಾ ಯೋಜನೆ ಹುಡುಕಿ' : 'Search scholarships and schemes'}">
        <button class="action" type="submit">${icon('search')}${language === 'kn' ? 'ಹುಡುಕಿ' : 'Search'}</button>
      </form>` : ''}
      <div class="preferences"><button id="language" lang="${language === 'en' ? 'kn' : 'en'}">${language === 'en' ? 'ಕನ್ನಡ' : 'English'}</button>
      <button id="theme" aria-label="${language === 'kn' ? 'ಕತ್ತಲೆ ರೂಪ ಬದಲಿಸಿ' : 'Toggle dark mode'}" aria-pressed="${dark}">${dark ? '☀' : '☾'}</button>
      <button id="assisted-view" type="button" aria-pressed="false">${language === 'kn' ? 'ಸರಳ ನೋಟ' : 'Easy view'}</button></div>
      ${showNavigation ? `<div class="header-navigation"><nav aria-label="${language === 'kn' ? 'ಮುಖ್ಯ ಸಂಚರಣೆ' : 'Primary'}">${navLink('#home', t.home, 'home')}${navLink('#explore', t.explore, 'explore')}${navLink('#docs', language === 'kn' ? 'ದಾಖಲೆಗಳು' : 'Documents', 'documents')}${navLink('#activity', language === 'kn' ? 'ನನ್ನ ಚಟುವಟಿಕೆ' : 'My Activity', 'activity')}${navLink('#profile', a.profile, 'profile')}</nav>${assistanceBar(language)}</div>` : ''}
    </div></div>
    ${hasAccountAccess ? profileSwitcher(language, account) : ''}
    ${hasAccountAccess && !showNavigation ? assistanceBar(language) : ''}
    ${hasAccountAccess ? proactiveGuidance(language, route, account) : ''}
    ${showNavigation && route !== '#home' ? `<div class="page-context"><a href="${backTarget}" id="page-back">← ${language === 'kn' ? 'ಹಿಂದೆ' : 'Back'}</a><a href="#guide">${language === 'kn' ? 'ಸಹಾಯ' : 'Help'} →</a></div>` : ''}
    ${admin ? adminSection(language) : vault ? vaultScreen(language, account, vaultParams) : accountRoute ? accountScreen(language, route, googleEnabled, account) : library ? `<main>${catalogSection(language, true, activityView)}</main>` : `<main id="home" data-screen="${screen}">
      ${homeDashboard(language, needsProfile)}
      ${exploreHub(language)}
      ${activityHub(language)}
      ${benefitsSection(language)}
      ${catalogSection(language, false, 'saved', opportunity)}
      ${eligibilitySection(language)}
      ${yuvaSection(language)}
      ${daadSection(language)}
      ${erasmusSection(language)}
      ${guideSection(language)}
      <section id="scam" class="discovery" aria-labelledby="scam-title">
        <div class="route-hero scam-hero"><div><p class="editorial-label">${t.security}</p><h1 id="scam-title">${t.title}</h1><p>${t.intro}</p></div>
          <div class="trust-lens" aria-hidden="true">${icon('shield')}</div></div>
        <div class="scam-layout"><div class="checker">
          <div class="modes" aria-label="${t.security}">
            <button data-mode="url" aria-pressed="${mode === 'url'}">${t.url}</button>
            <button data-mode="message" aria-pressed="${mode === 'message'}">${t.message}</button>
          </div>
          <form id="check-form">
            <label for="value">${mode === 'url' ? t.linkLabel : t.messageLabel}</label>
            ${mode === 'url'
              ? `<input id="value" type="url" maxlength="2048" required placeholder="${t.placeholder}" autocomplete="off" spellcheck="false">`
              : `<textarea id="value" maxlength="6000" rows="4" required placeholder="${t.messagePlaceholder}"></textarea>`}
            <div class="source-links scam-form-actions">
              <button class="action" id="analyze" type="submit">${mode === 'url' ? t.analyze : t.analyzeMessage}</button>
              <button class="secondary-action" id="scam-example" type="button">${t.scamExample}</button>
            </div>
            ${mode === 'url' && reputationEnabled ? `<label class="inline-check"><input id="reputation-opt-in" type="checkbox">
            ${language === 'kn' ? 'ಸೈಟ್ ವಿಳಾಸವನ್ನು Google Safe Browsing ಮೂಲಕ ಪರಿಶೀಲಿಸಿ' : 'Also check the site address with Google Safe Browsing'}</label>` : ''}
          </form>
          ${mode === 'url' ? `<p class="privacy">${t.privacy}</p>` : ''}
        </div><aside class="scam-explanation" aria-labelledby="scam-how-title">
          <h2 id="scam-how-title" class="icon-label">${icon('shield')}${t.scamHow}</h2>
          <p>${mode === 'url' ? t.scamLinkHow : t.scamMessageHow}</p>
          <p>${t.scamResultHow}</p>
        </aside></div>
        <ion-progress-bar id="scan-progress" type="indeterminate" aria-hidden="true" hidden></ion-progress-bar>
        <div id="result" role="status" aria-live="polite"></div>
      </section>
    </main>`}`;
  const utilityHeader = document.querySelector('.utility-header');
  const measureHeader = () => {
    document.documentElement.style.setProperty('--utility-height', utilityHeader.offsetHeight + 'px');
  };
  measureHeader();
  watchHeader = new ResizeObserver(measureHeader);
  watchHeader.observe(utilityHeader);
  const voiceOutput = document.querySelector('#voice-output');
  function renderVoiceOutput() {
    const enabled = voiceOutputEnabled();
    voiceOutput.setAttribute('aria-pressed', String(enabled));
    voiceOutput.querySelector('span').textContent = language === 'kn'
      ? (enabled ? 'ಧ್ವನಿ ಆನ್' : 'ಧ್ವನಿ ಆಫ್')
      : (enabled ? 'Voice on' : 'Voice off');
  }
  renderVoiceOutput();
  const pageBack = document.querySelector('#page-back');
  if (pageBack) pageBack.onclick = event => {
    event.preventDefault();
    backInApp(backTarget);
  };
  voiceOutput.onclick = () => {
    setVoiceOutputEnabled(!voiceOutputEnabled());
    renderVoiceOutput();
  };
  const signOut = document.querySelector('#logout');
  if (signOut) signOut.onclick = async () => {
    if (signingOut) return;
    signingOut = true;
    signOut.disabled = true;
    document.querySelector('#logout-status').textContent = '';
    try {
      const signedOutAccount = await accountRequest('POST', { action: 'logout' });
      updateAccount(signedOutAccount, '#login');
    } catch {
      const status = document.querySelector('#logout-status');
      status.textContent = language === 'kn'
        ? 'ಸೈನ್ ಔಟ್ ಆಗಲಿಲ್ಲ. ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.'
        : 'Could not sign out. Please try again.';
    } finally {
      signingOut = false;
      const currentButton = document.querySelector('#logout');
      if (currentButton) currentButton.disabled = false;
    }
  };
  const searchForm = document.querySelector('#global-search');
  if (searchForm) {
    searchForm.elements.q.value = searchQuery;
    searchForm.onsubmit = event => {
      event.preventDefault();
      const query = searchForm.elements.q.value.trim();
      if (query) location.hash = '#explore-search/' + new URLSearchParams({ q: query });
    };
  }
  const main = document.querySelector('main');
  if (main) {
    main.tabIndex = -1;
    document.querySelector('#skip-to-content').onclick = () => main.focus();
    if (routeChanged) main.focus({ preventScroll: true });
  }
  document.querySelector('#language').onclick = () => {
    language = language === 'en' ? 'kn' : 'en';
    localStorage.setItem('language', language);
    render();
    document.querySelector('#language').focus();
  };
  for (const button of document.querySelectorAll('[data-onboarding-language]')) {
    button.onclick = () => {
      const next = button.dataset.onboardingLanguage;
      if (next === language) return;
      const spoken = document.querySelector('#enable-spoken-setup').checked;
      document.querySelector('#language').click();
      document.querySelector('#enable-spoken-setup').checked = spoken;
      document.querySelector(`[data-onboarding-language="${next}"]`)?.focus();
    };
  }
  document.querySelector('#theme').onclick = () => {
    dark = !dark;
    localStorage.setItem('theme', dark ? 'dark' : 'light');
    applyTheme();
    document.querySelector('#theme').setAttribute('aria-pressed', String(dark));
    document.querySelector('#theme').textContent = dark ? '☀' : '☾';
  };
  const easyView = document.querySelector('#assisted-view');
  const updateEasyView = enabled => {
    document.documentElement.dataset.assisted = String(enabled);
    easyView.setAttribute('aria-pressed', String(enabled));
  };
  updateEasyView(localStorage.getItem('cme-assisted-view') === 'true');
  easyView.onclick = () => {
    const enabled = easyView.getAttribute('aria-pressed') !== 'true';
    localStorage.setItem('cme-assisted-view', String(enabled));
    updateEasyView(enabled);
  };
  bindProactiveGuidance(language, account, route);
  unmountAssistance = bindAssistance(language, account?.id);
  if (screen === 'home') bindFeaturedOpportunity(language, account?.id);
  bindProfileSwitcher(account, language, selected => updateAccount(selected, vault ? '#docs' : '#home'));
  if (admin) {
    bindAdmin(language);
    return;
  }
  if (vault) {
    unmountVault = bindVault(language, account, vaultParams);
    return;
  }
  if (route === '#profile' && account?.admin) {
    const link = document.createElement('a');
    link.href = '#admin';
    link.textContent = language === 'kn' ? 'ಅವಕಾಶಗಳ ನಿರ್ವಹಣೆ' : 'Catalog administration';
    document.querySelector('.profile-page article').append(link);
  }
  if (accountRoute) {
    bindAccountScreen(language, route, account, (next, destination) => {
      if (main?.isConnected) updateAccount(next, destination);
    });
    return;
  }
  bindCatalog(language, account, library, screen === 'explore-scholarships' ? 'scholarship' : screen === 'explore-schemes' ? 'scheme' : catalogParams.get('kind'), activityView, searchQuery, catalogParams.get('category'), opportunity);
  if (library) return;
  bindBenefits(language, screen === 'find-benefits', account?.details?.spokenInstructions === 'yes', account?.id);
  bindYuva(language);
  bindPostgraduateChecks(language);
  bindGuide(language, account);
  if (account) document.querySelector('#greeting').textContent = language === 'kn' ? `ನಮಸ್ಕಾರ, ${account.name}` : `Welcome, ${account.name}`;
  const complete = profileCompletion(account);
  document.querySelector('#profile-progress').textContent = language === 'kn' ? `${complete}% ಪೂರ್ಣ` : `${complete}% complete`;
  const field = document.querySelector('#value');
  field.value = draft;
  field.addEventListener('input', () => { draft = field.value; });
  document.querySelector('#scam-example').onclick = () => {
    draft = mode === 'url' ? 'https://scholarships-gov.example/apply' : 'Send your OTP to claim your guaranteed scholarship.';
    assessment = undefined;
    field.value = draft;
    showAssessment();
    field.focus();
  };
  for (const button of document.querySelectorAll('[data-mode]')) {
    button.onclick = () => {
      if (mode === button.dataset.mode) return;
      mode = button.dataset.mode;
      draft = '';
      assessment = undefined;
      render();
      document.querySelector('#value').focus();
    };
  }
  document.querySelector('#check-form').onsubmit = submit;
  if (assessment) showAssessment();
  const eligibilityForm = document.querySelector('#eligibility-form');
  for (const field of eligibilityForm.elements) {
    if (field.name) field.value = eligibilityAnswers[field.name] ?? '';
  }
  eligibilityForm.onchange = () => {
    eligibilityAnswers = Object.fromEntries(new FormData(eligibilityForm));
    if (hasEligibilityResult) showEligibility(language, eligibilityAnswers);
  };
  eligibilityForm.onsubmit = event => {
    event.preventDefault();
    eligibilityAnswers = Object.fromEntries(new FormData(eligibilityForm));
    hasEligibilityResult = true;
    showEligibility(language, eligibilityAnswers);
  };
  if (hasEligibilityResult) showEligibility(language, eligibilityAnswers);
}

function showAssessment() {
  const report = document.querySelector('#result');
  report.replaceChildren();
  if (!assessment) return;
  const t = copy[language];
  const card = document.createElement('section');
  card.className = 'report';
  function add(tag, value, parent = card) {
    const element = document.createElement(tag);
    element.textContent = value;
    parent.append(element);
    return element;
  }
  if (assessment.error) {
    add('p', assessment.error);
  } else {
    add('h2', t.report);
    const badge = add('p', assessment.category);
    badge.className = ({ dangerous: 'high', suspicious: 'caution', official: 'clear', clear: 'clear' })[assessment.status] || 'unknown';
    if (assessment.host) add('p', assessment.host);
    add('p', assessment.explanation);
    const findings = add('div', '');
    findings.className = 'trust-findings';
    for (const [label, items] of [[t.warnings, assessment.warnings], [t.checks, assessment.checks], [t.precautions, assessment.precautions]]) {
      if (!items.length) continue;
      const group = add('section', '', findings);
      add('h3', label, group);
      const list = add('ul', '', group);
      for (const item of items) add('li', item, list);
    }
  }
  report.append(card);
}

async function submit(event) {
  event.preventDefault();
  const currentForm = event.currentTarget;
  const button = document.querySelector('#analyze');
  if (button.disabled) return;
  const t = copy[language];
  const original = button.textContent;
  button.disabled = true;
  button.textContent = t.busy;
  const scam = currentForm.closest('#scam');
  const progress = scam.querySelector('#scan-progress');
  scam.dataset.scanning = 'true';
  progress.hidden = false;
  assessment = undefined;
  showAssessment();
  try {
    const response = await fetch('/api/scam', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ kind: mode, language, value: currentForm.querySelector('#value').value, checkReputation: Boolean(document.querySelector('#reputation-opt-in')?.checked) })
    });
    const data = await response.json();
    if (currentForm.isConnected) assessment = response.ok ? data : { error: data.error || t.error };
  } catch {
    if (currentForm.isConnected) assessment = { error: t.error };
  } finally {
    if (currentForm.isConnected) {
      button.disabled = false;
      button.textContent = original;
      delete scam.dataset.scanning;
      progress.hidden = true;
      showAssessment();
    }
  }
}

window.addEventListener('popstate', () => {
  trackAppHistory();
  document.querySelector('#profile-form')?.dispatchEvent(new Event('cme-history'));
});
window.addEventListener('beforeunload', event => {
  if (document.querySelector('#profile-form[data-dirty=true]') ||
      [...document.querySelectorAll('#vault-upload input[type=file]')].some(field => field.files.length)) {
    event.preventDefault();
    event.returnValue = '';
  }
});
window.addEventListener('hashchange', () => {
  if (!appReady) return;
  render();
  if (location.hash === '#home') { window.scrollTo(0, 0); return; }
  const section = document.getElementById(location.hash.slice(1));
  if (section) section.scrollIntoView();
  else window.scrollTo(0, 0);
});

const startupStatus = document.querySelector('#app-startup-status');
const startupRetry = document.querySelector('#app-startup-retry');
const startupScreen = startupStatus.closest('main');
applyTheme();
document.documentElement.lang = language;
startupStatus.textContent = language === 'kn' ? 'ನಿಮ್ಮ ಅಧಿವೇಶನವನ್ನು ಪರಿಶೀಲಿಸಲಾಗುತ್ತಿದೆ…' : 'Checking your session…';
startupRetry.textContent = language === 'kn' ? 'ಪುಟವನ್ನು ಮರುಲೋಡ್ ಮಾಡಿ' : 'Reload page';

async function restoreSession() {
  const activeProfile = sessionStorage.getItem('cme-active-person');
  const signal = AbortSignal.timeout(12_000);
  try {
    account = await accountRequest('GET', undefined, activeProfile, signal);
  } catch (error) {
    if (!activeProfile || error.message !== 'not_found') throw error;
    sessionStorage.removeItem('cme-active-person');
    account = await accountRequest('GET', undefined, undefined, signal);
  }
  applyAccountPreferences(account);
}

Promise.all([
  restoreSession(),
  fetch('/api/account?view=google-config', { signal: AbortSignal.timeout(3000) }).then(response => response.json())
    .then(data => { googleEnabled = data.enabled === true; }).catch(() => {}),
  fetch('/api/scam', { signal: AbortSignal.timeout(3000) }).then(response => response.json())
    .then(data => { reputationEnabled = data.reputationEnabled === true; }).catch(() => {})
]).then(() => {
  render();
  appReady = true;
}).catch(error => {
  console.error('Check My Eligibility could not open the session.', error);
  if (!startupStatus.isConnected) app.replaceChildren(startupScreen);
  startupStatus.textContent = language === 'kn' ? 'ಅಧಿವೇಶನ ತೆರೆಯಲಾಗಲಿಲ್ಲ. ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಲು ಪುಟವನ್ನು ಮರುಲೋಡ್ ಮಾಡಿ.' :
    'The session could not load. Reload the page to try again.';
  startupRetry.hidden = false;
});
