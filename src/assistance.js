import { listen, speak as speakText, stopSpeech } from './speech.js';

const labels = {
  en: { toggle: 'Help & voice', read: 'Read for Me', speak: 'Voice Assistant', guide: 'Show Me What to Do', resume: 'Continue', stop: 'Stop', slow: 'Speak slowly', repeat: 'Repeat', back: 'Previous step', skip: 'Skip step', listening: 'Listening…', unavailable: 'Voice help is not available in this browser.', confirm: 'Please confirm:', yes: 'Confirm', no: 'Cancel', done: 'Guidance complete.' },
  kn: { toggle: 'ಸಹಾಯ ಮತ್ತು ಧ್ವನಿ', read: 'ಓದಿ ಹೇಳಿ', speak: 'ಧ್ವನಿ ಸಹಾಯಕ', guide: 'ಏನು ಮಾಡಬೇಕೆಂದು ತೋರಿಸಿ', resume: 'ಮುಂದುವರಿಸಿ', stop: 'ನಿಲ್ಲಿಸಿ', slow: 'ನಿಧಾನವಾಗಿ ಹೇಳಿ', repeat: 'ಮತ್ತೆ ಹೇಳಿ', back: 'ಹಿಂದಿನ ಹಂತ', skip: 'ಈ ಹಂತ ಬಿಡಿ', listening: 'ಕೇಳಲಾಗುತ್ತಿದೆ…', unavailable: 'ಈ ಬ್ರೌಸರ್‌ನಲ್ಲಿ ಧ್ವನಿ ಸಹಾಯ ಲಭ್ಯವಿಲ್ಲ.', confirm: 'ದೃಢೀಕರಿಸಿ:', yes: 'ದೃಢೀಕರಿಸಿ', no: 'ರದ್ದುಮಾಡಿ', done: 'ಮಾರ್ಗದರ್ಶನ ಪೂರ್ಣಗೊಂಡಿದೆ.' }
};

const tours = {
  en: [
    ['#home', '.primary-benefit-action', 'Select Check My Eligibility to find scholarships and government schemes using your profile.'],
    ['#find-benefits', '[data-benefit-mode="all"]', 'Choose this option to check both scholarships and government benefits.'],
    ['#find-benefits', '#benefit-results article .source-links button', 'Review why an opportunity matches. You can save it or open Help Me Apply.'],
    ['#find-benefits', 'nav a[href="#activity"]', 'Open My Activity to manage saved opportunities, applications, documents and reminders.'],
    ['#activity', '.activity-grid article a', 'Choose the personal activity you want to manage.']
  ],
  kn: [
    ['#home', '.primary-benefit-action', 'ನಿಮ್ಮ ಪ್ರೊಫೈಲ್ ಬಳಸಿ ವಿದ್ಯಾರ್ಥಿವೇತನ ಮತ್ತು ಸರ್ಕಾರಿ ಯೋಜನೆಗಳನ್ನು ಹುಡುಕಲು ನನ್ನ ಅರ್ಹತೆ ಪರಿಶೀಲಿಸಿ ಆಯ್ಕೆಮಾಡಿ.'],
    ['#find-benefits', '[data-benefit-mode="all"]', 'ವಿದ್ಯಾರ್ಥಿವೇತನ ಮತ್ತು ಸರ್ಕಾರಿ ಪ್ರಯೋಜನ ಎರಡನ್ನೂ ಪರಿಶೀಲಿಸಲು ಈ ಆಯ್ಕೆಮಾಡಿ.'],
    ['#find-benefits', '#benefit-results article .source-links button', 'ಅವಕಾಶ ಏಕೆ ಹೊಂದಿಕೆಯಾಗುತ್ತದೆ ಎಂದು ನೋಡಿ. ಅದನ್ನು ಉಳಿಸಬಹುದು ಅಥವಾ ಅರ್ಜಿ ಸಹಾಯ ತೆರೆಯಬಹುದು.'],
    ['#find-benefits', 'nav a[href="#activity"]', 'ಉಳಿಸಿದ ಅವಕಾಶಗಳು, ಅರ್ಜಿಗಳು, ದಾಖಲೆಗಳು ಮತ್ತು ಜ್ಞಾಪನೆಗಳಿಗೆ ನನ್ನ ಚಟುವಟಿಕೆ ತೆರೆಯಿರಿ.'],
    ['#activity', '.activity-grid article a', 'ನೀವು ನಿರ್ವಹಿಸಬೇಕಾದ ಚಟುವಟಿಕೆಯನ್ನು ಆಯ್ಕೆಮಾಡಿ.']
  ]
};

export function assistanceBar(language) {
  const t = labels[language];
  return `<aside class="assistance-bar" aria-label="${language === 'kn' ? 'ಸಹಾಯ' : 'Help'}">
    <button id="assist-speak" type="button" class="secondary-action">🎙 ${t.speak}</button>
    <button id="assist-toggle" type="button" class="secondary-action" aria-expanded="false" aria-controls="assist-tools">? ${t.toggle}</button>
    <div id="assist-tools" class="assist-tools" hidden>
      <button id="assist-read" type="button" class="secondary-action">🔊 ${t.read}</button>
      <button id="assist-guide" type="button" class="secondary-action">? ${t.guide}</button><button id="assist-slow" aria-pressed="false" type="button" class="secondary-action">${t.slow}</button>
      <button id="assist-previous" type="button" class="secondary-action" hidden>${t.back}</button><button id="assist-repeat" type="button" class="secondary-action" hidden>${t.repeat}</button>
      <button id="assist-skip" type="button" class="secondary-action" hidden>${t.skip}</button><button id="assist-stop" type="button" class="secondary-action">${t.stop}</button>
    </div><span id="assist-status" role="status"></span><span id="assist-confirm"></span></aside>`;
}

export function bindAssistance(language) {
  const t = labels[language];
  const find = id => document.querySelector(id);
  const toggle = find('#assist-toggle'); const tools = find('#assist-tools'); const read = find('#assist-read'); const voice = find('#assist-speak');
  const guide = find('#assist-guide'); const slow = find('#assist-slow'); const previous = find('#assist-previous'); const repeat = find('#assist-repeat');
  const skip = find('#assist-skip'); const stop = find('#assist-stop'); const status = find('#assist-status'); const confirmation = find('#assist-confirm');
  if (!toggle) return;
  let paused = false; let observer; let tourClick; let confirmVoice;
  slow.setAttribute('aria-pressed', String(document.documentElement.dataset.speechSlow === 'true'));
  toggle.onclick = () => { tools.hidden = !tools.hidden; toggle.setAttribute('aria-expanded', String(!tools.hidden)); if (!tools.hidden) read.focus(); };
  read.onclick = () => {
    if (!('speechSynthesis' in window)) { status.textContent = t.unavailable; return; }
    if (speechSynthesis.speaking && !speechSynthesis.paused) { speechSynthesis.pause(); paused = true; read.textContent = '▶ ' + t.resume; return; }
    if (paused) { speechSynthesis.resume(); paused = false; read.textContent = '🔊 ' + t.read; return; }
    speakText(document.querySelector('main')?.innerText.slice(0, 5000) ?? '', language);
  };
  slow.onclick = () => { document.documentElement.dataset.speechSlow = document.documentElement.dataset.speechSlow === 'true' ? 'false' : 'true'; slow.setAttribute('aria-pressed', document.documentElement.dataset.speechSlow); };
  stop.onclick = () => { stopSpeech(); stopTour(); confirmVoice?.cancel(); paused = false; read.textContent = '🔊 ' + t.read; status.textContent = ''; };

  function tourState() { try { return JSON.parse(sessionStorage.getItem('cme-guidance')) ?? null; } catch { return null; } }
  function saveTour(index) { sessionStorage.setItem('cme-guidance', JSON.stringify({ index })); }
  function stopTour() {
    observer?.disconnect(); tourClick?.abort(); observer = undefined; sessionStorage.removeItem('cme-guidance'); document.querySelector('.guided-target')?.classList.remove('guided-target');
    previous.hidden = repeat.hidden = skip.hidden = true;
  }
  function showStep() {
    observer?.disconnect(); tourClick?.abort(); const state = tourState(); if (!state) return; const step = tours[language][state.index];
    if (!step) { status.textContent = t.done; speakText(t.done, language); stopTour(); return; }
    if (location.hash !== step[0]) { location.hash = step[0]; return; }
    const reveal = () => {
      const target = document.querySelector(step[1]); if (!target) return false;
      document.querySelector('.guided-target')?.classList.remove('guided-target'); target.classList.add('guided-target');
      target.scrollIntoView({ block: 'center', behavior: 'smooth' }); target.focus({ preventScroll: true }); status.textContent = step[2]; speakText(step[2], language);
      tourClick = new AbortController();
      target.addEventListener('click', () => { saveTour(state.index + 1); setTimeout(() => { if (toggle.isConnected) showStep(); }, 150); }, { once: true, signal: tourClick.signal }); previous.hidden = repeat.hidden = skip.hidden = false; return true;
    };
    if (!reveal()) { observer = new MutationObserver(() => { if (!toggle.isConnected || reveal()) observer.disconnect(); }); observer.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['hidden'] }); }
  }
  guide.onclick = () => { saveTour(0); tools.hidden = false; showStep(); }; repeat.onclick = showStep;
  previous.onclick = () => { const state = tourState(); if (state) { saveTour(Math.max(0, state.index - 1)); showStep(); } };
  skip.onclick = () => { const state = tourState(); if (state) { saveTour(state.index + 1); showStep(); } };
  if (tourState()) { tools.hidden = false; toggle.setAttribute('aria-expanded', 'true'); showStep(); }

  function confirmAction(description, action) {
    confirmation.replaceChildren(); status.textContent = t.confirm + ' ' + description; speakText(status.textContent, language);
    const yes = document.createElement('button'); yes.className = 'action'; yes.textContent = t.yes;
    const no = document.createElement('button'); no.className = 'secondary-action'; no.textContent = t.no;
    const clear = () => { confirmation.replaceChildren(); status.textContent = ''; confirmVoice = undefined; voice.focus(); };
    yes.onclick = () => { clear(); action(); };
    no.onclick = clear;
    confirmVoice = { accept: yes.onclick, cancel: clear };
    confirmation.append(yes, no); yes.focus();
  }
  const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!Recognition) { voice.hidden = true; return; }
  voice.onclick = () => {
    status.textContent = t.listening;
    listen(voice, language, handleCommand, () => { status.textContent = t.unavailable; }, () => {
      if (status.textContent === t.listening) status.textContent = '';
    });
  };
  function handleCommand(transcript) {
    const command = transcript.toLowerCase().replace(/[.!?।]+$/u, '');
    status.textContent = '';
    if (confirmVoice) {
      if (/^(yes|confirm|ಹೌದು|ದೃಢೀಕರಿಸಿ)$/iu.test(command)) return confirmVoice.accept();
      if (/^(no|cancel|ಇಲ್ಲ|ರದ್ದುಮಾಡಿ)$/iu.test(command)) return confirmVoice.cancel();
      status.textContent = language === 'kn' ? 'ಹೌದು ಅಥವಾ ಇಲ್ಲ ಎಂದು ಹೇಳಿ.' : 'Say confirm or cancel.';
      return;
    }
    const click = selector => {
      const button = [...document.querySelectorAll(selector)].find(item => !item.disabled && item.getClientRects().length);
      if (!button) return false;
      button.click();
      return true;
    };
    if (/^(what.*next|ಮುಂದೇನು|ಏನು ಮಾಡಬೇಕು)$/iu.test(command)) {
      const next = find('#next-step-title') || find('.home-feature > p:not(.home-product-name)');
      if (next) return speakText(next.textContent, language);
    }
    if (/^(next|continue|ಮುಂದೆ|ಮುಂದುವರಿಸಿ)$/iu.test(command) && (click('#next-profile-step, .apply-next') || click('#next-step-action, .home-feature .primary-benefit-action'))) return;
    if (/^(start.*profile|continue.*profile|ಪ್ರೊಫೈಲ್ ಪ್ರಾರಂಭಿಸಿ|ಪ್ರೊಫೈಲ್ ಮುಂದುವರಿಸಿ)$/iu.test(command) && click('#start-profile')) return;
    if (/^(answer|ಉತ್ತರ)$/iu.test(command) && click('#voice-profile-answer, #voice-benefit-answer')) return;
    if (/^(track this application|ಈ ಅರ್ಜಿಯನ್ನು ಟ್ರ್ಯಾಕ್ ಮಾಡಿ)$/iu.test(command)) {
      const track = find('.apply-help li:not([hidden]) [data-track-application]');
      if (track && !track.disabled) return confirmAction(track.textContent, () => {
        if (track.isConnected) track.click();
      });
    }
    if (/^(track.*application|ಅರ್ಜಿ ಸ್ಥಿತಿ|ಅರ್ಜಿಗಳನ್ನು ನೋಡಿ)$/iu.test(command)) { location.hash = '#library/applications'; return; }
    if (/^(read.*results|ಫಲಿತಾಂಶ.*ಓದಿ)$/iu.test(command) && find('#benefit-results')?.innerText) {
      return speakText(find('#benefit-results').innerText.slice(0, 4000), language);
    }
    const requested = /save|ಉಳಿಸಿ/iu.test(command) ? 'save' : /remind|ಜ್ಞಾಪನೆ/iu.test(command) ? 'reminder' : /help.*apply|ಅರ್ಜಿ.*ಸಹಾಯ/iu.test(command) ? 'apply' : /view.*details|ವಿವರ.*ನೋಡಿ/iu.test(command) ? 'apply' : '';
    if (requested) {
      const cards = [...document.querySelectorAll('#benefit-results article')];
      const named = cards.filter(card => command.includes(card.querySelector('h3').textContent.toLowerCase()));
      const selected = named.length ? named : cards.filter(card => card.querySelector('.apply-help'));
      const candidates = selected.length ? selected : cards;
      const action = candidates.length === 1 && candidates[0].querySelector('[data-voice-action="' + requested + '"]');
      if (action && !action.disabled) {
        if (requested === 'apply') return action.click();
        return confirmAction(action.textContent + ' · ' + candidates[0].querySelector('h3').textContent, () => {
          if (action.isConnected) action.click();
        });
      }
      status.textContent = language === 'kn' ? 'ಮೊದಲು ಒಂದು ಅವಕಾಶ ಆಯ್ಕೆಮಾಡಿ.' : 'Open Help me apply on one opportunity, or say its full name.';
      return;
    }
    if (/kannada|ಕನ್ನಡ/iu.test(command) && language !== 'kn') return find('#language')?.click();
    if (/english|ಇಂಗ್ಲಿಷ್/iu.test(command) && language !== 'en') return find('#language')?.click();
    if (/read|ಓದಿ/iu.test(command)) return read.click(); if (/show.*what|what.*next|ಏನು.*ಮಾಡ|ಮುಂದೇನು/iu.test(command)) return guide.click();
    if (/go back|ಹಿಂದೆ/iu.test(command)) { if (!click('#previous-profile-step, .apply-previous, .page-context a')) history.back(); return; }
    if (/find.*scholarship|ವಿದ್ಯಾರ್ಥಿವೇತನ.*ಹುಡು/iu.test(command)) { sessionStorage.setItem('cme-benefit-mode', 'scholarship'); location.hash = '#find-benefits'; return; }
    if (/find.*(government|scheme)|ಸರ್ಕಾರಿ.*(ಯೋಜನೆ|ಪ್ರಯೋಜನ)/iu.test(command)) { sessionStorage.setItem('cme-benefit-mode', 'scheme'); location.hash = '#find-benefits'; return; }
    const routes = [[/home|ಮುಖಪುಟ/iu, '#home'], [/explore.*scholarship|ವಿದ್ಯಾರ್ಥಿವೇತನ.*ನೋಡು/iu, '#explore-scholarships'], [/explore.*(government|scheme)|ಯೋಜನೆ.*ನೋಡು/iu, '#explore-schemes'],
      [/benefit|eligib|ಪ್ರಯೋಜನ|ಅರ್ಹ/iu, '#find-benefits'], [/profile|ಪ್ರೊಫೈಲ್/iu, '#profile'], [/document|ದಾಖಲೆ/iu, '#docs'], [/activity|application|ಚಟುವಟಿಕೆ|ಅರ್ಜಿ/iu, '#activity'],
      [/link|scam|ಲಿಂಕ್|ವಂಚನೆ/iu, '#scam'], [/help|ಸಹಾಯ/iu, '#guide']];
    const route = routes.find(([pattern]) => pattern.test(command)); if (route) { location.hash = route[1]; return; }
    status.textContent = language === 'kn' ? 'ಈ ಆಜ್ಞೆ ಅರ್ಥವಾಗಲಿಲ್ಲ. ಮತ್ತೆ ಸರಳವಾಗಿ ಹೇಳಿ.' : 'I did not understand that command. Please try a shorter phrase.';
  }
}
