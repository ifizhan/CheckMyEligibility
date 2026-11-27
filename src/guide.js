import { findGuideTopics } from './guide-data.js';

const words = {
  en: { title: 'Opportunity guide', question: 'Ask about scholarships, Yuva Nidhi, or deadlines', search: 'Find guidance',
    voice: 'Use microphone', listening: 'Listening…', listen: 'Read guidance aloud', official: 'Official source',
    micNotice: 'Your browser may send audio to its speech service.', voiceError: 'Speech is unavailable in this browser or language.',
    none: 'No matching guidance. Try PM-USP, Yuva Nidhi, or deadlines.', ai: 'Ask AI about these sources',
    wait: 'Generating…', aiError: 'AI guidance is unavailable. Use the sources below.' },
  kn: { title: 'ಅವಕಾಶಗಳ ಮಾರ್ಗದರ್ಶಿ', question: 'ವಿದ್ಯಾರ್ಥಿವೇತನ, ಯುವ ನಿಧಿ ಅಥವಾ ಕೊನೆಯ ದಿನಾಂಕಗಳ ಬಗ್ಗೆ ಕೇಳಿ', search: 'ಮಾರ್ಗದರ್ಶನ ಹುಡುಕಿ',
    voice: 'ಮೈಕ್ರೊಫೋನ್ ಬಳಸಿ', listening: 'ಆಲಿಸಲಾಗುತ್ತಿದೆ…', listen: 'ಮಾರ್ಗದರ್ಶನವನ್ನು ಓದಿ', official: 'ಅಧಿಕೃತ ಮೂಲ',
    micNotice: 'ನಿಮ್ಮ ಬ್ರೌಸರ್ ಧ್ವನಿಯನ್ನು ಅದರ ಮಾತು ಗುರುತಿಸುವ ಸೇವೆಗೆ ಕಳುಹಿಸಬಹುದು.', voiceError: 'ಈ ಬ್ರೌಸರ್ ಅಥವಾ ಭಾಷೆಯಲ್ಲಿ ಧ್ವನಿ ಲಭ್ಯವಿಲ್ಲ.',
    none: 'ಹೊಂದುವ ಮಾಹಿತಿ ಸಿಗಲಿಲ್ಲ. ಪಿಎಂ-ಯುಎಸ್‌ಪಿ, ಯುವ ನಿಧಿ ಅಥವಾ ಕೊನೆಯ ದಿನಾಂಕ ಎಂದು ಪ್ರಯತ್ನಿಸಿ.', ai: 'ಈ ಮೂಲಗಳ ಬಗ್ಗೆ AI ಕೇಳಿ',
    wait: 'ಉತ್ತರ ಸಿದ್ಧವಾಗುತ್ತಿದೆ…', aiError: 'AI ಮಾರ್ಗದರ್ಶನ ಲಭ್ಯವಿಲ್ಲ. ಕೆಳಗಿನ ಮೂಲಗಳನ್ನು ಬಳಸಿ.' }
};

export function guideSection(language) {
  const t = words[language];
  return `<section class="discovery" id="guide"><h2>${t.title}</h2><article>
    <form id="guide-form"><label for="guide-query">${t.question}</label>
      <input id="guide-query" type="search" maxlength="300" required>
      <div class="hero-actions"><button class="action">${t.search}</button>
        <button id="guide-microphone" class="secondary-action" type="button" hidden>${t.voice}</button></div>
    </form><p id="guide-voice-notice" hidden>${t.micNotice}</p>
    <div id="guide-result" aria-live="polite"></div>
  </article></section>`;
}

export function bindGuide(language, account) {
  const t = words[language];
  const form = document.querySelector('#guide-form');
  const field = document.querySelector('#guide-query');
  const output = document.querySelector('#guide-result');
  const microphone = document.querySelector('#guide-microphone');
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  let aiEnabled = false;
  if (account) {
    fetch('/api/account?view=guide').then(response => response.json()).then(data => {
      aiEnabled = data.enabled === true;
    }).catch(() => {});
  }
  function add(parent, tag, text) {
    const element = document.createElement(tag);
    element.textContent = text;
    parent.append(element);
    return element;
  }
  form.onsubmit = event => {
    event.preventDefault();
    const question = field.value.trim();
    const responseLanguage = /[\u0C80-\u0CFF]/u.test(question) ? 'kn' : language;
    const responseCopy = words[responseLanguage];
    const topics = findGuideTopics(question);
    output.replaceChildren();
    if (!topics.length) {
      add(output, 'p', responseCopy.none);
      return;
    }
    for (const topic of topics) {
      add(output, 'p', topic[responseLanguage]);
      const link = add(output, 'a', responseCopy.official + ' ↗');
      link.href = topic.source;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
    }
    const actions = add(output, 'div', '');
    actions.className = 'hero-actions';
    if ('speechSynthesis' in window) {
      const speak = add(actions, 'button', responseCopy.listen);
      speak.className = 'secondary-action';
      speak.onclick = () => {
        const utterance = new SpeechSynthesisUtterance(topics.map(topic => topic[responseLanguage]).join(' '));
        utterance.lang = responseLanguage === 'kn' ? 'kn-IN' : 'en-IN';
        utterance.onerror = () => add(output, 'p', responseCopy.voiceError);
        window.speechSynthesis.cancel();
        window.speechSynthesis.speak(utterance);
      };
    }
    if (aiEnabled) {
      const ai = add(actions, 'button', responseCopy.ai);
      ai.className = 'secondary-action';
      ai.onclick = async () => {
        ai.disabled = true;
        const answer = add(actions, 'p', responseCopy.wait);
        try {
          const response = await fetch('/api/account', { method: 'POST', headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ action: 'guide', question, language: responseLanguage }) });
          if (!response.ok) throw new Error();
          answer.textContent = (await response.json()).answer ?? responseCopy.aiError;
        } catch {
          answer.textContent = responseCopy.aiError;
        }
      };
    }
  };
  if (SpeechRecognition) {
    microphone.hidden = false;
    document.querySelector('#guide-voice-notice').hidden = false;
    microphone.onclick = () => {
      const recognition = new SpeechRecognition();
      recognition.lang = language === 'kn' ? 'kn-IN' : 'en-IN';
      microphone.textContent = t.listening;
      microphone.disabled = true;
      const reset = () => {
        microphone.textContent = t.voice;
        microphone.disabled = false;
      };
      recognition.onresult = event => {
        field.value = event.results[0][0].transcript.slice(0, 300);
      };
      recognition.onerror = () => add(output, 'p', t.voiceError);
      recognition.onend = reset;
      try {
        recognition.start();
      } catch {
        reset();
        add(output, 'p', t.voiceError);
      }
    };
  }
}
