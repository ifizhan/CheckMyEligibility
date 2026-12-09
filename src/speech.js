let recognition;

export function stopSpeech() {
  recognition?.abort();
  window.speechSynthesis?.cancel();
}

export function speak(text, language, onEnd) {
  if (!text || !window.speechSynthesis) return;
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = language === 'kn' ? 'kn-IN' : 'en-IN';
  utterance.rate = document.documentElement.dataset.speechSlow === 'true' ? 0.75 : 1;
  const voice = speechSynthesis.getVoices().find(item => item.lang.toLowerCase().startsWith(language));
  if (voice) utterance.voice = voice;
  utterance.onend = onEnd;
  utterance.onerror = event => {
    if (event.error !== 'interrupted' && event.error !== 'canceled') onEnd?.();
  };
  speechSynthesis.cancel();
  speechSynthesis.speak(utterance);
}

export function listen(button, language, onAnswer, onError, onEnd) {
  const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!Recognition || recognition) {
    onError(Recognition ? 'busy' : 'unsupported');
    return;
  }
  window.speechSynthesis?.cancel();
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
