import { holdVoiceOutput, listen, redactSpokenDetails, speak as speakText, stopListening, stopSpeech, stopVoiceOutput, voiceOutputEnabled } from './speech.js';
import { findGuideTopics } from './guide-data.js';
import { profileUrl } from './managed-profiles.js';
import { availableTarget } from './guidance-context.js';
import { proceedWithGuidance, startContextualGuidance } from './proactive-guidance.js';

const labels = {
  en: { toggle: 'Read This Page', read: 'Read selected section', section: 'Section to read', whole: 'Whole visible page', speak: 'Ask Assistant', guide: 'Show Me What to Do',
    stop: 'Stop Speaking', slow: 'Speak more slowly', repeat: 'Repeat answer', listening: 'Listening…', unavailable: 'Voice help is not available in this browser.',
    noVoice: 'A voice for this language is unavailable. You can read the answer on screen.', muted: 'Voice is off. Turn it on at the top of the screen.',
    empty: 'There is no readable content in this section.', confirm: 'Please confirm:', yes: 'Confirm', no: 'Cancel' },
  kn: { toggle: 'ಈ ಪುಟವನ್ನು ಓದಿ', read: 'ಆಯ್ದ ವಿಭಾಗ ಓದಿ', section: 'ಓದಬೇಕಾದ ವಿಭಾಗ', whole: 'ಕಾಣುವ ಪೂರ್ಣ ಪುಟ', speak: 'ಸಹಾಯಕನನ್ನು ಕೇಳಿ', guide: 'ಏನು ಮಾಡಬೇಕೆಂದು ತೋರಿಸಿ',
    stop: 'ಮಾತು ನಿಲ್ಲಿಸಿ', slow: 'ಸ್ವಲ್ಪ ನಿಧಾನವಾಗಿ ಹೇಳಿ', repeat: 'ಉತ್ತರ ಮತ್ತೆ ಹೇಳಿ', listening: 'ಕೇಳಲಾಗುತ್ತಿದೆ…', unavailable: 'ಈ ಬ್ರೌಸರ್‌ನಲ್ಲಿ ಧ್ವನಿ ಸಹಾಯ ಲಭ್ಯವಿಲ್ಲ.',
    noVoice: 'ಈ ಭಾಷೆಗೆ ಧ್ವನಿ ಲಭ್ಯವಿಲ್ಲ. ಉತ್ತರವನ್ನು ಪರದೆಯಲ್ಲಿ ಓದಬಹುದು.', muted: 'ಧ್ವನಿ ಆಫ್ ಆಗಿದೆ. ಮೇಲಿನ ಧ್ವನಿ ಗುಂಡಿಯಿಂದ ಆನ್ ಮಾಡಿ.',
    empty: 'ಈ ವಿಭಾಗದಲ್ಲಿ ಓದಲು ಪಠ್ಯವಿಲ್ಲ.', confirm: 'ದೃಢೀಕರಿಸಿ:', yes: 'ದೃಢೀಕರಿಸಿ', no: 'ರದ್ದುಮಾಡಿ' }
};

export function assistanceBar(language) {
  const t = labels[language];
  return `<aside class="assistance-bar" aria-label="${language === 'kn' ? 'ಸಹಾಯ' : 'Help'}">
    <button id="assist-speak" type="button" class="secondary-action" aria-expanded="false" aria-controls="assist-voice">🎙 ${t.speak}</button>
    <button id="assist-guide" type="button" class="secondary-action">${t.guide}</button>
    <button id="assist-toggle" type="button" class="secondary-action" aria-expanded="false" aria-controls="assist-tools">${t.toggle}</button>
    <form id="assist-voice" class="assist-voice" hidden>
      <label for="assist-language">${language === 'kn' ? 'ಮಾತನಾಡುವ ಭಾಷೆ' : 'Language you’ll speak'}</label>
      <select id="assist-language"><option value="en" lang="en">English</option><option value="kn" lang="kn">ಕನ್ನಡ</option></select>
      <label for="assist-question">${language === 'kn' ? 'ನಿಮ್ಮ ಪ್ರಶ್ನೆ' : 'Your question'}</label>
      <input id="assist-question" maxlength="300" autocomplete="off" required>
      <small>${language === 'kn' ? 'ಖಾಸಗಿ ಮಾಹಿತಿಯನ್ನು ಹಂಚಿಕೊಳ್ಳಬೇಡಿ. ಪ್ರಶ್ನೆಯನ್ನು ಉತ್ತರಕ್ಕಾಗಿ AI ಸೇವೆಗೆ ಕಳುಹಿಸಬಹುದು.' : 'Leave out private information. Your question may be sent to the AI provider for an answer.'}</small>
      <div class="hero-actions">
        <button id="assist-mic" class="action" type="button">${language === 'kn' ? '🎙 ಮಾತನಾಡಿ' : '🎙 Speak to Assistant'}</button>
        <button id="assist-record" class="secondary-action" type="button">${language === 'kn' ? 'AI ಮೂಲಕ ಮಾತನ್ನು ಗುರುತಿಸಿ' : 'Use AI to hear me'}</button>
        <button class="secondary-action" type="submit">${language === 'kn' ? 'ಕೇಳಿ' : 'Ask'}</button>
        <button id="assist-cancel-mic" class="secondary-action" type="button" hidden>${language === 'kn' ? 'ಮೈಕ್ ರದ್ದುಮಾಡಿ' : 'Cancel microphone'}</button>
      </div>
      <small>${language === 'kn' ? 'AI ಧ್ವನಿ ಆಯ್ಕೆ ನಿಮ್ಮ ಚಿಕ್ಕ ಧ್ವನಿ ದಾಖಲೆಯನ್ನು Google Gemini ಗೆ ಕಳುಹಿಸುತ್ತದೆ.' : 'The AI microphone sends a short recording to Google Gemini.'}</small>
      <p id="assist-heard" role="status"></p>
    </form>
    <div id="assist-tools" class="assist-tools" hidden>
      <label>${t.section}<select id="assist-read-section"></select></label>
      <button id="assist-read" type="button" class="secondary-action">${t.read}</button>
      <button id="assist-slow" aria-pressed="false" type="button" class="secondary-action">${t.slow}</button>
    </div><span id="assist-status" role="status"></span><span id="assist-confirm"></span>
    <div class="assist-tools" id="assist-playback" hidden>
      <button id="assist-stop" type="button" class="secondary-action">${t.stop}</button>
      <button id="assist-repeat" type="button" class="secondary-action" hidden>${t.repeat}</button>
    </div></aside>`;
}

export function bindAssistance(language, profileId) {
  const t = labels[language];
  const find = id => document.querySelector(id);
  const toggle = find('#assist-toggle'); const tools = find('#assist-tools'); const read = find('#assist-read'); const voice = find('#assist-speak');
  const guide = find('#assist-guide'); const slow = find('#assist-slow'); const repeat = find('#assist-repeat');
  const stop = find('#assist-stop'); const status = find('#assist-status'); const confirmation = find('#assist-confirm');
  if (!toggle) return;
  const readingSection = find('#assist-read-section');
  const playback = find('#assist-playback');
  let readSections = [];
  let confirmVoice;
  let lastUtterance;
  let answerRequest;
  function speakAnswer(text, lang) {
    lastUtterance = { text, lang };
    playback.hidden = false;
    repeat.hidden = false;
    if (!voiceOutputEnabled()) return;
    speakText(text, lang, undefined, () => { if (status.isConnected) find('#assist-heard').textContent = labels[lang].noVoice; });
  }
  slow.setAttribute('aria-pressed', String(document.documentElement.dataset.speechSlow === 'true'));
  toggle.onclick = () => {
    tools.hidden = !tools.hidden;
    toggle.setAttribute('aria-expanded', String(!tools.hidden));
    if (tools.hidden) return;
    const main = document.querySelector('main');
    readSections = [...main.querySelectorAll('section, article, details[open]')].filter(section =>
      section.getClientRects().length && !section.closest('[hidden],dialog') && section.querySelector(':scope > :is(h1,h2,h3,summary)')).slice(0, 40);
    readingSection.replaceChildren(new Option(t.whole, ''), ...readSections.map((section, index) =>
      new Option(section.querySelector(':scope > :is(h1,h2,h3,summary)').textContent.trim(), String(index))));
    readingSection.focus();
  };
  read.onclick = () => {
    if (!voiceOutputEnabled()) { status.textContent = t.muted; return; }
    const section = readingSection.value ? readSections[Number(readingSection.value)] : document.querySelector('main');
    if (!section?.getClientRects().length) { status.textContent = t.empty; return; }
    playback.hidden = false;
    repeat.hidden = true;
    status.textContent = '';
    speakText(section.innerText, language, undefined, () => { status.textContent = t.noVoice; },
      { localOnly: Boolean(document.querySelector('#profile-form, #docs, #library-reminders, .profile-verification')) });
  };
  slow.onclick = () => { document.documentElement.dataset.speechSlow = document.documentElement.dataset.speechSlow === 'true' ? 'false' : 'true'; slow.setAttribute('aria-pressed', document.documentElement.dataset.speechSlow); };
  stop.onclick = () => stopVoiceOutput();
  guide.onclick = () => { playback.hidden = false; repeat.hidden = true; startContextualGuidance(); };
  repeat.onclick = () => { if (lastUtterance) speakAnswer(lastUtterance.text, lastUtterance.lang); };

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
  const cancelMic = find('#assist-cancel-mic');
  let recorder;
  let microphoneStream;
  let releaseMicrophoneVoice;
  let transcriptionRequest;
  let discardRecording = false;
  let waitingForMic = false;
  spokenLanguage.value = language;
  const cancelCapture = () => {
    discardRecording = true;
    stopListening();
    if (recorder?.state === 'recording') recorder.stop();
    microphoneStream?.getTracks().forEach(track => track.stop());
    releaseMicrophoneVoice?.();
    transcriptionRequest?.abort();
    cancelMic.hidden = true;
  };
  cancelMic.onclick = () => {
    cancelCapture();
    heard.textContent = language === 'kn' ? 'ಮೈಕ್ ನಿಲ್ಲಿಸಲಾಗಿದೆ.' : 'Microphone stopped.';
  };
  spokenLanguage.onchange = () => { cancelCapture(); stopVoiceOutput(); };
  voice.onclick = () => {
    voiceForm.hidden = !voiceForm.hidden;
    voice.setAttribute('aria-expanded', String(!voiceForm.hidden));
    if (voiceForm.hidden) {
      stopSpeech();
      cancelCapture();
      answerRequest?.abort();
      confirmVoice?.cancel();
      confirmation.replaceChildren();
      playback.hidden = true;
      status.textContent = '';
    }
    else question.focus();
  };
  const showTranscript = (transcript, lang) => {
    question.value = transcript.slice(0, 300);
    heard.textContent = (lang === 'kn' ? 'ಕೇಳಿದ್ದು — ' : 'I heard — ') + question.value;
    voiceForm.querySelector('[type=submit]').focus();
  };
  microphone.onclick = () => {
    const lang = spokenLanguage.value;
    cancelMic.hidden = false;
    answerRequest?.abort();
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
      cancelMic.hidden = true;
    }, () => { cancelMic.hidden = true; });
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
    const releaseAudio = holdVoiceOutput();
    releaseMicrophoneVoice = releaseAudio;
    answerRequest?.abort();
    cancelMic.hidden = false;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      if (discardRecording || !voiceForm.isConnected) return;
      microphoneStream = stream;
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
      transcriptionRequest = new AbortController();
      const response = await fetch(profileUrl('/api/account?view=speech', profileId), { method: 'POST', headers: { 'Content-Type': 'application/json' },
        signal: AbortSignal.any([transcriptionRequest.signal, AbortSignal.timeout(20_000)]),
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
      microphoneStream = undefined;
      releaseAudio();
      releaseMicrophoneVoice = undefined;
      waitingForMic = false;
      recorder = undefined;
      microphone.disabled = false;
      record.disabled = false;
      record.textContent = original;
      cancelMic.hidden = true;
    }
  };
  voiceForm.onsubmit = event => {
    event.preventDefault();
    const value = question.value.trim();
    if (value) {
      cancelCapture();
      heard.textContent = '';
      handleCommand(value, /[\u0C80-\u0CFF]/u.test(value) ? 'kn' : spokenLanguage.value);
    }
  };
  async function answerQuestion(questionText, responseLanguage) {
    answerRequest?.abort();
    const request = new AbortController();
    answerRequest = request;
    const question = redactSpokenDetails(questionText);
    const topics = findGuideTopics(question);
    const fallback = topics.slice(0, 2).map(topic => topic[responseLanguage]).join(' ') ||
      (responseLanguage === 'kn' ? 'ವಿದ್ಯಾರ್ಥಿವೇತನ, ಸರ್ಕಾರಿ ಯೋಜನೆ ಅಥವಾ ಅರ್ಜಿ ಸಲ್ಲಿಸುವ ಬಗ್ಗೆ ಕೇಳಿ.' :
        'Try asking about scholarships, government benefits or how to apply.');
    status.textContent = responseLanguage === 'kn' ? 'ಉತ್ತರ ಹುಡುಕಲಾಗುತ್ತಿದೆ…' : 'Finding an answer…';
    let answer = fallback;
    let sources = topics.slice(0, 2).map(topic => ({ url: topic.source }));
    if (topics.length) {
      try {
        const response = await fetch(profileUrl('/api/account', profileId), { method: 'POST', headers: { 'Content-Type': 'application/json' },
          signal: AbortSignal.any([request.signal, AbortSignal.timeout(17_000)]),
          body: JSON.stringify({ action: 'guide', question, language: responseLanguage }) });
        if (response.ok) {
          const result = await response.json();
          answer = result.answer || fallback;
          if (result.answer && result.sources?.length) sources = result.sources;
        }
      } catch { /* The verified reference notes are still available. */ }
    }
    if (!request.signal.aborted && request === answerRequest && status.isConnected && !voiceForm.hidden) {
      status.textContent = answer;
      for (const source of sources) {
        const url = URL.parse(source.url);
        if (url?.protocol !== 'https:') continue;
        const link = document.createElement('a');
        Object.assign(link, { href: url.href, rel: 'noopener noreferrer', target: '_blank',
          textContent: responseLanguage === 'kn' ? 'ಅಧಿಕೃತ ಮೂಲ' : 'Official source' });
        confirmation.append(link);
      }
      const sentences = answer.match(/[^.!?।]+[.!?।]*\s*/gu);
      speakAnswer((sentences?.slice(0, 3).join('') || answer).slice(0, 650), responseLanguage);
    }
  }
  function offerPage(route, label, message, lang) {
    status.textContent = message;
    const link = document.createElement('a');
    link.className = 'secondary-action';
    link.href = route;
    link.textContent = label + ' →';
    confirmation.replaceChildren(link);
    link.onclick = () => sessionStorage.setItem('cme-guidance', JSON.stringify({ profile: profileId, mode: 'active' }));
    speakAnswer(message, lang);
  }
  function handleCommand(transcript, responseLanguage) {
    answerRequest?.abort();
    const command = transcript.toLowerCase().trim().replace(/[.!?।？]+$/u, '');
    status.textContent = '';
    if (confirmVoice) {
      if (/^(yes|confirm|ಹೌದು|ದೃಢೀಕರಿಸಿ)$/iu.test(command)) return confirmVoice.accept();
      if (/^(no|cancel|ಇಲ್ಲ|ರದ್ದುಮಾಡಿ)$/iu.test(command)) return confirmVoice.cancel();
      status.textContent = language === 'kn' ? 'ಹೌದು ಅಥವಾ ಇಲ್ಲ ಎಂದು ಹೇಳಿ.' : 'Say confirm or cancel.';
      return;
    }
    confirmation.replaceChildren();
    const kn = responseLanguage === 'kn';
    if (/what.*(?:next|do now)|show me what to do|ಮುಂದೇನು|ಏನು ಮಾಡಬೇಕು|ಮುಂದೆ ಏನು/iu.test(command)) {
      guide.click();
      return;
    }
    if (/^(?:stop speaking|ಮಾತು ನಿಲ್ಲಿಸಿ)$/iu.test(command)) return stopVoiceOutput();
    if (/where.*upload|(?:open|take me to|show me).*\bdocuments\b|upload.*certificate|(?:which|what).*documents.*(?:missing|need)|ದಾಖಲೆ.*(?:ತೆರೆ|ಅಪ್‌ಲೋಡ್|ಬೇಕು|ಬಾಕಿ)|ಪ್ರಮಾಣಪತ್ರ.*ಎಲ್ಲಿ/iu.test(command)) {
      if (location.hash.startsWith('#docs')) { guide.click(); return; }
      const income = /income certificate|ಆದಾಯ ಪ್ರಮಾಣಪತ್ರ/iu.test(command);
      const route = income ? '#docs/category=income&action=upload' : '#docs';
      return offerPage(route, kn ? 'ನನ್ನ ದಾಖಲೆಗಳು' : 'My Documents', kn
        ? 'ನನ್ನ ದಾಖಲೆಗಳನ್ನು ತೆರೆಯಿರಿ. ಆಯ್ದ ಪ್ರೊಫೈಲ್‌ಗೆ ಅಲ್ಲಿ ದಾಖಲೆ ಸೇರಿಸಬಹುದು.'
        : 'Open My Documents to upload a file for the selected profile.', responseLanguage);
    }
    if (/\b(?:eligible for|qualify for|can i apply for)\b|ಯಾವ.*(?:ವಿದ್ಯಾರ್ಥಿವೇತನ|ಯೋಜನೆ).*ಅರ್ಹ/iu.test(command) && !findGuideTopics(command).length) {
      if (location.hash === '#find-benefits') { guide.click(); return; }
      return offerPage('#find-benefits', kn ? 'ಅರ್ಹತೆ ಪರಿಶೀಲಿಸಿ' : 'Check My Eligibility', kn
        ? 'ನಿಮ್ಮ ಪ್ರೊಫೈಲ್‌ಗೆ ಹೊಂದುವ ಅವಕಾಶಗಳನ್ನು ಅರ್ಹತೆ ಪರಿಶೀಲನೆಯಲ್ಲಿ ನೋಡಿ.'
        : 'Check My Eligibility to see opportunities that fit the selected profile.', responseLanguage);
    }
    if (/[?？]$|^(how|where|when|why|who|what|can i|am i)\b|ಹೇಗೆ|ಎಲ್ಲಿ|ಯಾವಾಗ|ಏಕೆ|ಯಾವುದು/iu.test(transcript)) return answerQuestion(transcript, responseLanguage);
    const click = selector => {
      const button = availableTarget(selector);
      if (!button) return false;
      button.click();
      return true;
    };
    if (/^(next|continue|ಮುಂದೆ|ಮುಂದುವರಿಸಿ)$/iu.test(command)) return proceedWithGuidance();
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
    if (/^(?:read this page|ಈ ಪುಟವನ್ನು ಓದಿ)$/iu.test(command)) { if (tools.hidden) toggle.click(); return read.click(); }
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
      [/deadline|calendar|reminder|ಕೊನೆಯ ದಿನಾಂಕ|ಕ್ಯಾಲೆಂಡರ್/iu, '#library/calendar'],
      [/benefit|eligib|ಪ್ರಯೋಜನ|ಅರ್ಹ/iu, '#find-benefits'], [/profile|ಪ್ರೊಫೈಲ್/iu, '#profile'], [/document|ದಾಖಲೆ/iu, '#docs'], [/activity|application|ಚಟುವಟಿಕೆ|ಅರ್ಜಿ/iu, '#activity'],
      [/link|scam|ಲಿಂಕ್|ವಂಚನೆ/iu, '#scam'], [/help|ಸಹಾಯ/iu, '#guide']];
    const navigationRequest = /^(?:open|go to|take me to|show)\b|ತೆರೆಯಿರಿ|ತೆರೆ|ತೋರಿಸಿ/iu.test(command) ||
      /^(home|my profile|documents|applications|calendar|ಮುಖಪುಟ|ಪ್ರೊಫೈಲ್|ದಾಖಲೆಗಳು|ಅರ್ಜಿಗಳು|ಕ್ಯಾಲೆಂಡರ್)$/iu.test(command);
    const route = navigationRequest && routes.find(([pattern]) => pattern.test(command));
    if (route) {
      const label = kn ? 'ತೆರೆಯಿರಿ' : 'Open page';
      return offerPage(route[1], label, kn ? 'ಮುಂದುವರಿಯಲು ಈ ಪುಟ ತೆರೆಯಿರಿ.' : 'Open this page to continue.', responseLanguage);
    }
    return answerQuestion(transcript, responseLanguage);
  }
  return () => { answerRequest?.abort(); cancelCapture(); };
}
