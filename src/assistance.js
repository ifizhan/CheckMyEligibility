import { listen, speak as speakText, stopSpeech, voiceOutputEnabled } from './speech.js';
import { findGuideTopics } from './guide-data.js';
import { profileUrl } from './managed-profiles.js';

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
    <button id="assist-speak" type="button" class="secondary-action" aria-expanded="false" aria-controls="assist-voice">🎙 ${t.speak}</button>
    <form id="assist-voice" class="assist-voice" hidden>
      <label for="assist-language">${language === 'kn' ? 'ಮಾತನಾಡುವ ಭಾಷೆ' : 'Language you’ll speak'}</label>
      <select id="assist-language"><option value="en" lang="en">English</option><option value="kn" lang="kn">ಕನ್ನಡ</option></select>
      <label for="assist-question">${language === 'kn' ? 'ನಿಮ್ಮ ಪ್ರಶ್ನೆ' : 'Your question'}</label>
      <input id="assist-question" maxlength="300" autocomplete="off" required>
      <small>${language === 'kn' ? 'ಖಾಸಗಿ ಮಾಹಿತಿಯನ್ನು ಹಂಚಿಕೊಳ್ಳಬೇಡಿ. ಪ್ರಶ್ನೆಯನ್ನು ಉತ್ತರಕ್ಕಾಗಿ AI ಸೇವೆಗೆ ಕಳುಹಿಸಬಹುದು.' : 'Leave out private information. Your question may be sent to the AI provider for an answer.'}</small>
      <div class="hero-actions">
        <button id="assist-mic" class="action" type="button">${language === 'kn' ? '🎙 ಮಾತನಾಡಿ' : '🎙 Tap to speak'}</button>
        <button id="assist-record" class="secondary-action" type="button">${language === 'kn' ? 'AI ಮೂಲಕ ಮಾತನ್ನು ಗುರುತಿಸಿ' : 'Use AI to hear me'}</button>
        <button class="secondary-action" type="submit">${language === 'kn' ? 'ಕೇಳಿ' : 'Ask'}</button>
      </div>
      <small>${language === 'kn' ? 'AI ಧ್ವನಿ ಆಯ್ಕೆ ನಿಮ್ಮ ಚಿಕ್ಕ ಧ್ವನಿ ದಾಖಲೆಯನ್ನು Google Gemini ಗೆ ಕಳುಹಿಸುತ್ತದೆ.' : 'The AI microphone sends a short recording to Google Gemini.'}</small>
      <p id="assist-heard" role="status"></p>
    </form>
    <button id="assist-toggle" type="button" class="secondary-action" aria-expanded="false" aria-controls="assist-tools">? ${t.toggle}</button>
    <div id="assist-tools" class="assist-tools" hidden>
      <button id="assist-read" type="button" class="secondary-action">🔊 ${t.read}</button>
      <button id="assist-guide" type="button" class="secondary-action">? ${t.guide}</button><button id="assist-slow" aria-pressed="false" type="button" class="secondary-action">${t.slow}</button>
      <button id="assist-previous" type="button" class="secondary-action" hidden>${t.back}</button><button id="assist-repeat" type="button" class="secondary-action" hidden>${t.repeat}</button>
      <button id="assist-skip" type="button" class="secondary-action" hidden>${t.skip}</button><button id="assist-stop" type="button" class="secondary-action">${t.stop}</button>
    </div><span id="assist-status" role="status"></span><span id="assist-confirm"></span></aside>`;
}

export function bindAssistance(language, profileId) {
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
    if (!voiceOutputEnabled()) {
      paused = false;
      read.textContent = '🔊 ' + t.read;
      status.textContent = language === 'kn' ? 'ಧ್ವನಿ ಆಫ್ ಆಗಿದೆ. ಮೇಲಿನ ಧ್ವನಿ ಗುಂಡಿಯಿಂದ ಆನ್ ಮಾಡಿ.' : 'Voice is off. Use the Voice button at the top to turn it on.';
      return;
    }
    if (speechSynthesis.speaking && !speechSynthesis.paused) { speechSynthesis.pause(); paused = true; read.textContent = '▶ ' + t.resume; return; }
    if (paused) {
      paused = false;
      read.textContent = '🔊 ' + t.read;
      if (speechSynthesis.paused && speechSynthesis.speaking) { speechSynthesis.resume(); return; }
    }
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
  const voiceForm = find('#assist-voice');
  const microphone = find('#assist-mic');
  const spokenLanguage = find('#assist-language');
  const question = find('#assist-question');
  const heard = find('#assist-heard');
  const record = find('#assist-record');
  let recorder;
  let discardRecording = false;
  let waitingForMic = false;
  spokenLanguage.value = sessionStorage.getItem('cme-voice-language') || language;
  spokenLanguage.onchange = () => sessionStorage.setItem('cme-voice-language', spokenLanguage.value);
  voice.onclick = () => {
    voiceForm.hidden = !voiceForm.hidden;
    voice.setAttribute('aria-expanded', String(!voiceForm.hidden));
    if (voiceForm.hidden) {
      stopSpeech();
      discardRecording = true;
      if (recorder?.state === 'recording') recorder.stop();
    }
    else spokenLanguage.focus();
  };
  const showTranscript = (transcript, lang) => {
    question.value = transcript.slice(0, 300);
    heard.textContent = (lang === 'kn' ? 'ಕೇಳಿದ್ದು — ' : 'I heard — ') + question.value;
    voiceForm.querySelector('[type=submit]').focus();
  };
  microphone.onclick = () => {
    const lang = spokenLanguage.value;
    heard.textContent = labels[lang].listening;
    listen(microphone, lang, transcript => showTranscript(transcript, lang), code => {
      if (['not-allowed', 'service-not-allowed', 'audio-capture'].includes(code)) {
        heard.textContent = lang === 'kn' ? 'ಮೈಕ್ ಅನುಮತಿಯನ್ನು ಪರಿಶೀಲಿಸಿ ಅಥವಾ ಪ್ರಶ್ನೆಯನ್ನು ಟೈಪ್ ಮಾಡಿ.' :
          'Allow microphone access in your browser or type your question.';
      } else {
        heard.textContent = code === 'no-speech'
          ? (lang === 'kn' ? 'ಧ್ವನಿ ಕೇಳಿಸಲಿಲ್ಲ. ಮತ್ತೆ ಮಾತನಾಡಿ ಅಥವಾ ಟೈಪ್ ಮಾಡಿ.' : 'I didn’t hear anything. Tap to speak again or type your question.')
          : labels[lang].unavailable;
      }
    });
  };
  const recorderFormat = ['audio/webm', 'audio/ogg', 'audio/mp4'].find(type => window.MediaRecorder?.isTypeSupported(type));
  record.hidden = !recorderFormat || !navigator.mediaDevices?.getUserMedia;
  record.onclick = async () => {
    if (recorder?.state === 'recording') { recorder.stop(); return; }
    if (waitingForMic) return;
    const lang = spokenLanguage.value;
    const kn = lang === 'kn';
    const original = record.textContent;
    discardRecording = false;
    let stream;
    waitingForMic = true;
    microphone.disabled = true;
    stopSpeech();
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      if (discardRecording || !voiceForm.isConnected) return;
      recorder = new MediaRecorder(stream, { mimeType: recorderFormat, audioBitsPerSecond: 32000 });
      const chunks = [];
      recorder.ondataavailable = event => chunks.push(event.data);
      const session = recorder;
      session.start();
      record.textContent = kn ? 'ಮುಗಿಸಿ ಮತ್ತು ಕಳುಹಿಸಿ' : 'Finish and send';
      heard.textContent = labels[lang].listening;
      const timer = setTimeout(() => { if (session.state === 'recording') session.stop(); }, 12_000);
      await new Promise((resolve, reject) => { session.onstop = resolve; session.onerror = reject; }).finally(() => clearTimeout(timer));
      stream.getTracks().forEach(track => track.stop());
      if (discardRecording || !voiceForm.isConnected) return;
      record.disabled = true;
      heard.textContent = kn ? 'ಮಾತನ್ನು ಗುರುತಿಸಲಾಗುತ್ತಿದೆ…' : 'Recognizing your speech…';
      const blob = new Blob(chunks);
      if (blob.size > 290_000) throw new Error('recording_too_large');
      const audio = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result.split(',')[1]);
        reader.onerror = reject;
        reader.readAsDataURL(blob);
      });
      const response = await fetch('/api/account?view=speech', { method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ audio, mimeType: recorderFormat === 'audio/mp4' ? 'audio/m4a' : recorderFormat, language: lang }) });
      if (!response.ok) throw new Error('speech_unavailable');
      const { transcript } = await response.json();
      if (discardRecording || !voiceForm.isConnected) return;
      if (transcript) showTranscript(transcript, lang);
      else heard.textContent = kn ? 'ಧ್ವನಿ ಕೇಳಿಸಲಿಲ್ಲ. ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.' : 'I didn’t hear speech. Try again.';
    } catch {
      if (!discardRecording) heard.textContent = kn ? 'ಮೈಕ್ ಅನುಮತಿಯನ್ನು ಪರಿಶೀಲಿಸಿ ಅಥವಾ ಪ್ರಶ್ನೆಯನ್ನು ಟೈಪ್ ಮಾಡಿ.' :
        'Could not recognize this recording. Check microphone permission, try the other microphone or type your question.';
    } finally {
      stream?.getTracks().forEach(track => track.stop());
      waitingForMic = false;
      recorder = undefined;
      microphone.disabled = false;
      record.disabled = false;
      record.textContent = original;
    }
  };
  voiceForm.onsubmit = event => {
    event.preventDefault();
    const value = question.value.trim();
    if (value) handleCommand(value, /[\u0C80-\u0CFF]/u.test(value) ? 'kn' : spokenLanguage.value);
  };
  let latestQuestion = 0;
  async function answerQuestion(questionText, responseLanguage) {
    const request = ++latestQuestion;
    const topics = findGuideTopics(questionText);
    const fallback = topics.slice(0, 2).map(topic => topic[responseLanguage]).join(' ') ||
      (responseLanguage === 'kn' ? 'ವಿದ್ಯಾರ್ಥಿವೇತನ, ಸರ್ಕಾರಿ ಯೋಜನೆ ಅಥವಾ ಅರ್ಜಿ ಸಲ್ಲಿಸುವ ಬಗ್ಗೆ ಕೇಳಿ.' :
        'Try asking about scholarships, government benefits or how to apply.');
    status.textContent = responseLanguage === 'kn' ? 'ಉತ್ತರ ಹುಡುಕಲಾಗುತ್ತಿದೆ…' : 'Finding an answer…';
    let answer = fallback;
    if (topics.length) {
      try {
        const response = await fetch(profileUrl('/api/account', profileId), { method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ action: 'guide', question: questionText, language: responseLanguage }) });
        if (response.ok) answer = (await response.json()).answer || fallback;
      } catch { /* The verified reference notes are still available. */ }
    }
    if (request === latestQuestion && status.isConnected && !voiceForm.hidden) {
      status.textContent = answer;
      speakText(answer, responseLanguage);
    }
  }
  function handleCommand(transcript, responseLanguage) {
    const command = transcript.toLowerCase().replace(/[.!?।]+$/u, '');
    status.textContent = '';
    if (confirmVoice) {
      if (/^(yes|confirm|ಹೌದು|ದೃಢೀಕರಿಸಿ)$/iu.test(command)) return confirmVoice.accept();
      if (/^(no|cancel|ಇಲ್ಲ|ರದ್ದುಮಾಡಿ)$/iu.test(command)) return confirmVoice.cancel();
      status.textContent = language === 'kn' ? 'ಹೌದು ಅಥವಾ ಇಲ್ಲ ಎಂದು ಹೇಳಿ.' : 'Say confirm or cancel.';
      return;
    }
    if (/[?？]$|^(how|where|when|why|who|what|can i|am i)\b|ಹೇಗೆ|ಎಲ್ಲಿ|ಯಾವಾಗ|ಏಕೆ|ಯಾವುದು/iu.test(transcript) &&
        !/^what.*next$/iu.test(command)) return answerQuestion(transcript, responseLanguage);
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
    if (/^(?:(?:switch|change) to )?kannada$|^ಕನ್ನಡ(?:ಕ್ಕೆ ಬದಲಿಸಿ)?$/iu.test(command) && language !== 'kn') return find('#language')?.click();
    if (/^(?:(?:switch|change) to )?english$|^ಇಂಗ್ಲಿಷ್(?:ಗೆ ಬದಲಿಸಿ)?$/iu.test(command) && language !== 'en') return find('#language')?.click();
    if (/read|ಓದಿ/iu.test(command)) return read.click(); if (/show.*what|what.*next|ಏನು.*ಮಾಡ|ಮುಂದೇನು/iu.test(command)) return guide.click();
    if (/go back|ಹಿಂದೆ/iu.test(command)) { if (!click('#previous-profile-step, .apply-previous, .page-context a')) history.back(); return; }
    const mode = /find.*scholarship|ವಿದ್ಯಾರ್ಥಿವೇತನ.*ಹುಡು/iu.test(command) ? 'scholarship'
      : /find.*(government|scheme)|ಸರ್ಕಾರಿ.*(?:ಯೋಜನೆ|ಪ್ರಯೋಜನ).*ಹುಡು/iu.test(command) ? 'scheme' : '';
    if (mode) {
      if (location.hash === '#find-benefits' && click('[data-benefit-mode="' + mode + '"]')) return;
      sessionStorage.setItem('cme-benefit-mode', mode);
      location.hash = '#find-benefits';
      return;
    }
    const routes = [[/home|ಮುಖಪುಟ/iu, '#home'], [/explore.*scholarship|ವಿದ್ಯಾರ್ಥಿವೇತನ.*ನೋಡು/iu, '#explore-scholarships'], [/explore.*(government|scheme)|ಯೋಜನೆ.*ನೋಡು/iu, '#explore-schemes'],
      [/benefit|eligib|ಪ್ರಯೋಜನ|ಅರ್ಹ/iu, '#find-benefits'], [/profile|ಪ್ರೊಫೈಲ್/iu, '#profile'], [/document|ದಾಖಲೆ/iu, '#docs'], [/activity|application|ಚಟುವಟಿಕೆ|ಅರ್ಜಿ/iu, '#activity'],
      [/link|scam|ಲಿಂಕ್|ವಂಚನೆ/iu, '#scam'], [/help|ಸಹಾಯ/iu, '#guide']];
    const route = routes.find(([pattern]) => pattern.test(command)); if (route) { location.hash = route[1]; return; }
    return answerQuestion(transcript, responseLanguage);
  }
}
