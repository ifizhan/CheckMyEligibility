const labels = {
  en: { read: 'Read this for me', speak: 'Let me speak', help: 'Show me what to do', pause: 'Pause', resume: 'Continue', stop: 'Stop', slow: 'Speak slowly', listening: 'Listening…', unavailable: 'Voice help is not available in this browser.',
    hint: 'Choose the large Find Benefits button to get personalized scholarships and government benefits. You can return Home from the bottom navigation.' },
  kn: { read: 'ಇದನ್ನು ಓದಿ ಹೇಳಿ', speak: 'ನಾನು ಮಾತನಾಡುತ್ತೇನೆ', help: 'ಏನು ಮಾಡಬೇಕೆಂದು ತೋರಿಸಿ', pause: 'ವಿರಾಮ', resume: 'ಮುಂದುವರಿಸಿ', stop: 'ನಿಲ್ಲಿಸಿ', slow: 'ನಿಧಾನವಾಗಿ ಹೇಳಿ', listening: 'ಕೇಳಲಾಗುತ್ತಿದೆ…', unavailable: 'ಈ ಬ್ರೌಸರ್‌ನಲ್ಲಿ ಧ್ವನಿ ಸಹಾಯ ಲಭ್ಯವಿಲ್ಲ.',
    hint: 'ವೈಯಕ್ತಿಕ ವಿದ್ಯಾರ್ಥಿವೇತನ ಮತ್ತು ಸರ್ಕಾರಿ ಪ್ರಯೋಜನಗಳಿಗೆ ದೊಡ್ಡ ಪ್ರಯೋಜನ ಹುಡುಕಿ ಬಟನ್ ಆಯ್ಕೆಮಾಡಿ. ಕೆಳಗಿನ ನ್ಯಾವಿಗೇಶನ್‌ನಿಂದ ಮುಖಪುಟಕ್ಕೆ ಮರಳಬಹುದು.' }
};

export function assistanceBar(language) {
  const t = labels[language];
  return `<aside class="assistance-bar" aria-label="${language === 'kn' ? 'ಸಹಾಯ' : 'Help'}">
    <button id="assist-read" type="button" class="secondary-action">🔊 ${t.read}</button>
    <button id="assist-speak" type="button" class="secondary-action">🎙 ${t.speak}</button>
    <button id="assist-help" type="button" class="secondary-action">? ${t.help}</button>
    <button id="assist-slow" type="button" class="secondary-action">${t.slow}</button>
    <button id="assist-stop" type="button" class="secondary-action">${t.stop}</button>
    <span id="assist-status" role="status"></span></aside>`;
}

export function bindAssistance(language) {
  const t = labels[language];
  const read = document.querySelector('#assist-read');
  const speak = document.querySelector('#assist-speak');
  const help = document.querySelector('#assist-help');
  const slow = document.querySelector('#assist-slow');
  const stop = document.querySelector('#assist-stop');
  const status = document.querySelector('#assist-status');
  if (!read) return;
  let paused = false;
  read.onclick = () => {
    if (!('speechSynthesis' in window)) { status.textContent = t.unavailable; return; }
    if (speechSynthesis.speaking && !speechSynthesis.paused) { speechSynthesis.pause(); paused = true; read.textContent = '▶ ' + t.resume; return; }
    if (paused) { speechSynthesis.resume(); paused = false; read.textContent = '🔊 ' + t.read; return; }
    const text = document.querySelector('main')?.innerText.slice(0, 5000) ?? '';
    const utterance = new SpeechSynthesisUtterance(text); utterance.lang = language === 'kn' ? 'kn-IN' : 'en-IN';
    utterance.rate = document.documentElement.dataset.speechSlow === 'true' ? .75 : 1;
    utterance.onend = () => { paused = false; read.textContent = '🔊 ' + t.read; };
    speechSynthesis.cancel(); speechSynthesis.speak(utterance);
  };
  slow.onclick = () => { document.documentElement.dataset.speechSlow = document.documentElement.dataset.speechSlow === 'true' ? 'false' : 'true'; slow.setAttribute('aria-pressed', document.documentElement.dataset.speechSlow); };
  stop.onclick = () => { window.speechSynthesis?.cancel(); paused = false; read.textContent = '🔊 ' + t.read; };
  help.onclick = () => {
    status.textContent = t.hint;
    const target = document.querySelector('.primary-benefit-action, [data-benefit-mode="all"]');
    target?.classList.add('guided-target'); target?.focus();
    setTimeout(() => target?.classList.remove('guided-target'), 6000);
  };
  const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!Recognition) { speak.disabled = true; speak.title = t.unavailable; return; }
  speak.onclick = () => {
    const recognition = new Recognition(); recognition.lang = language === 'kn' ? 'kn-IN' : 'en-IN'; status.textContent = t.listening;
    recognition.onresult = event => {
      const command = event.results[0][0].transcript.toLowerCase();
      const routes = [
        [/home|ಮುಖಪುಟ/, '#home'], [/scholarship|ವಿದ್ಯಾರ್ಥಿವೇತನ/, '#explore-scholarships'], [/scheme|benefit|ಯೋಜನೆ|ಪ್ರಯೋಜನ/, '#find-benefits'],
        [/application|ಅರ್ಜಿ/, '#library'], [/link|scam|ಲಿಂಕ್|ವಂಚನೆ/, '#scam'], [/help|ಸಹಾಯ/, '#guide'], [/back|ಹಿಂದೆ/, '#home']
      ];
      const match = routes.find(([pattern]) => pattern.test(command));
      if (match) location.hash = match[1]; else status.textContent = command;
    };
    recognition.onerror = () => { status.textContent = t.unavailable; };
    recognition.onend = () => { if (status.textContent === t.listening) status.textContent = ''; };
    recognition.start();
  };
}
