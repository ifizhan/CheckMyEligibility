let recognition;
let pendingPrompt;
let recordingCount = 0;
const voiceOutputKey = 'cme-voice-output';

const speechLocale = language => language === 'kn' ? 'kn-IN' : 'en-IN';

export function selectSpeechVoice(voices, language) {
  const locale = speechLocale(language).toLowerCase();
  const preferred = locale.split('-')[0];
  const tag = voice => voice.lang.toLowerCase().replaceAll('_', '-');
  const score = voice => (tag(voice) === locale ? 100 : 0) +
    (/natural|neural|premium|enhanced|wavenet/i.test(voice.name) ? 40 : 0) +
    (/compact|basic|espeak/i.test(voice.name) ? -15 : 0) + (voice.localService ? 4 : 0) + (voice.default ? 1 : 0);
  return voices.filter(voice => tag(voice).split('-')[0] === preferred)
    .sort((a, b) => score(b) - score(a) || a.name.localeCompare(b.name))[0];
}

export function redactSpokenDetails(text) {
  return String(text ?? '')
    .replace(/https?:\/\/\S+|[\w.+-]+@[\w.-]+\.[a-z]{2,}/giu, ' ')
    .replace(/\b[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}\b/giu, ' ')
    .replace(/(?:\+91[ .()-]*)?(?<!\d)\d(?:[ .()-]*\d){9,}(?!\d)/gu, ' ')
    .replace(/(?:\+೯೧[ .()-]*)?[೦-೯](?:[ .()-]*[೦-೯]){9,}/gu, ' ')
    .replace(/[ \t]{2,}/g, ' ').trim();
}

export function holdVoiceOutput() {
  recordingCount++;
  stopVoiceOutput();
  let held = true;
  return () => { if (held) { recordingCount--; held = false; } };
}

export function voiceOutputEnabled() {
  return localStorage.getItem(voiceOutputKey) !== 'off';
}

export function setVoiceOutputEnabled(enabled) {
  localStorage.setItem(voiceOutputKey, enabled ? 'on' : 'off');
  if (enabled) return;
  const continuePrompt = pendingPrompt?.onEnd;
  stopVoiceOutput();
  continuePrompt?.();
}

export function stopVoiceOutput() {
  pendingPrompt?.cleanup?.();
  pendingPrompt = undefined;
  window.speechSynthesis?.cancel();
}

export function stopListening() {
  recognition?.abort();
}

export function stopSpeech() {
  stopListening();
  stopVoiceOutput();
}

export function speak(text, language, onEnd, onError, { localOnly = false } = {}) {
  const phrase = redactSpokenDetails(text).replace(/[*#`]+/g, '').replace(/\s*[•→]\s*/g, '. ').replace(/\s*\n+\s*/g, '. ');
  if (!phrase || !window.speechSynthesis || !voiceOutputEnabled() || recognition || recordingCount) {
    if (!window.speechSynthesis) onError?.('unsupported');
    onEnd?.();
    return;
  }
  stopVoiceOutput();
  const prompt = { onEnd };
  const complete = () => {
    if (pendingPrompt !== prompt) return;
    prompt.cleanup?.();
    pendingPrompt = undefined;
    onEnd?.();
  };
  pendingPrompt = prompt;
  function start(voice) {
    if (pendingPrompt !== prompt) return;
    prompt.cleanup?.();
    if (!voice) { onError?.('voice-unavailable'); complete(); return; }
    const chunks = phrase.match(/.{1,260}(?:[.!?।](?=\s|$)|\s|$)|\S+/gu) ?? [phrase];
    const speakPart = index => {
      if (pendingPrompt !== prompt) return;
      if (index >= chunks.length) { complete(); return; }
      const utterance = new SpeechSynthesisUtterance(chunks[index].trim());
      utterance.lang = speechLocale(language);
      utterance.rate = document.documentElement.dataset.speechSlow === 'true' ? 0.83 : (language === 'kn' ? 0.94 : 0.97);
      utterance.voice = voice;
      const timeout = setTimeout(() => {
        if (pendingPrompt !== prompt) return;
        speechSynthesis.cancel();
        if (pendingPrompt !== prompt) return;
        onError?.('timeout');
        complete();
      }, Math.max(8000, utterance.text.length * 110));
      prompt.cleanup = () => clearTimeout(timeout);
      utterance.onend = () => { clearTimeout(timeout); speakPart(index + 1); };
      utterance.onerror = event => {
        if (pendingPrompt !== prompt) return;
        onError?.(event.error);
        complete();
      };
      try { speechSynthesis.speak(utterance); } catch { onError?.('unavailable'); complete(); }
    };
    speakPart(0);
  }
  const pickVoice = voices => selectSpeechVoice(localOnly ? voices.filter(voice => voice.localService) : voices, language);
  const voices = speechSynthesis.getVoices();
  const voice = pickVoice(voices);
  if (voice || voices.length) start(voice);
  else {
    const ready = () => { const available = speechSynthesis.getVoices(); if (available.length) start(pickVoice(available)); };
    const timeout = setTimeout(() => start(pickVoice(speechSynthesis.getVoices())), 500);
    speechSynthesis.addEventListener('voiceschanged', ready);
    prompt.cleanup = () => { clearTimeout(timeout); speechSynthesis.removeEventListener('voiceschanged', ready); };
  }
}

export function listen(button, language, onAnswer, onError, onEnd) {
  const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!Recognition || recognition) {
    onError(Recognition ? 'busy' : 'unsupported');
    return;
  }
  stopVoiceOutput();
  const session = new Recognition();
  session.lang = speechLocale(language);
  session.continuous = false;
  session.interimResults = false;
  button.disabled = true;
  let answer;
  let failure;
  const originalAbort = session.abort.bind(session);
  recognition = { abort() {
    failure = 'aborted';
    try { originalAbort(); } finally { session.onend(); }
  } };
  const active = recognition;
  const timer = setTimeout(() => {
    if (recognition !== active) return;
    failure = 'no-speech';
    try { originalAbort(); } finally { session.onend(); }
  }, 12_000);
  session.onresult = event => { answer = event.results[event.resultIndex ?? 0]?.[0]?.transcript.trim(); };
  session.onerror = event => { failure ||= event.error; };
  session.onend = () => {
    if (recognition !== active) return;
    clearTimeout(timer);
    recognition = undefined;
    button.disabled = false;
    if (!button.isConnected) return;
    if (failure !== 'aborted') {
      if (answer) onAnswer(answer);
      else onError(failure || 'no-speech');
    }
    onEnd?.();
  };
  try {
    session.start();
  } catch {
    failure = 'not-allowed';
    session.onend();
  }
}
