let recognition;
let pendingPrompt;
const voiceOutputKey = 'cme-voice-output';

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
  pendingPrompt = undefined;
  window.speechSynthesis?.cancel();
}

export function stopSpeech() {
  recognition?.abort();
  stopVoiceOutput();
}

export function speak(text, language, onEnd, onError) {
  if (!text || !window.speechSynthesis || !voiceOutputEnabled()) {
    onEnd?.();
    return;
  }
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = language === 'kn' ? 'kn-IN' : 'en-IN';
  utterance.rate = document.documentElement.dataset.speechSlow === 'true' ? 0.75 : 1;
  const voice = speechSynthesis.getVoices().find(item => item.lang.toLowerCase().startsWith(language));
  if (voice) utterance.voice = voice;
  stopVoiceOutput();
  const prompt = { onEnd };
  const complete = () => {
    if (pendingPrompt !== prompt) return;
    pendingPrompt = undefined;
    onEnd?.();
  };
  pendingPrompt = prompt;
  utterance.onend = complete;
  utterance.onerror = event => {
    if (pendingPrompt !== prompt || ['interrupted', 'canceled'].includes(event.error)) return;
    onError?.();
    complete();
  };
  speechSynthesis.speak(utterance);
}

export function listen(button, language, onAnswer, onError, onEnd) {
  const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!Recognition || recognition) {
    onError(Recognition ? 'busy' : 'unsupported');
    return;
  }
  stopVoiceOutput();
  const session = new Recognition();
  recognition = session;
  session.lang = language === 'kn' ? 'kn-IN' : 'en-IN';
  session.continuous = false;
  session.interimResults = false;
  button.disabled = true;
  let answer;
  let failure;
  session.onresult = event => { answer = event.results[event.resultIndex ?? 0]?.[0]?.transcript.trim(); };
  session.onerror = event => {
    failure = event.error;
  };
  session.onend = () => {
    if (recognition === session) recognition = undefined;
    button.disabled = false;
    if (!button.isConnected) return;
    if (answer) onAnswer(answer);
    else if (failure !== 'aborted') onError(failure || 'no-speech');
    onEnd?.();
  };
  try {
    session.start();
  } catch {
    failure = 'not-allowed';
    session.onend();
  }
}
