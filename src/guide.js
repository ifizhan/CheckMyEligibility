import { findGuideTopics } from './guide-data.js';
import { speak } from './speech.js';
import { profileUrl } from './managed-profiles.js';

const words = {
  en: { title: 'Opportunity guide', question: 'Ask about scholarships, Yuva Nidhi, or deadlines', search: 'Find guidance',
    voice: 'Use microphone', listening: 'Listening…', listen: 'Read guidance aloud', official: 'Official source',
    micNotice: 'Your browser may send audio to its speech service.', voiceError: 'Speech is unavailable in this browser or language.',
    none: 'No matching guidance. Try PM-USP, Yuva Nidhi, or deadlines.', ai: 'Ask AI about these sources',
    wait: 'Generating…', aiError: 'AI guidance is unavailable. Use the sources below.',
    aiNotice: 'Your question and recent turns from the selected conversation are sent to the configured AI provider. Leave out personal information.',
    conversations: 'Conversations', noConversation: 'Ask without saving', titleLabel: 'Conversation name',
    create: 'New conversation', rename: 'Rename', delete: 'Delete conversation', confirm: 'Delete this conversation and its messages?' },
  kn: { title: 'ಅವಕಾಶಗಳ ಮಾರ್ಗದರ್ಶಿ', question: 'ವಿದ್ಯಾರ್ಥಿವೇತನ, ಯುವ ನಿಧಿ ಅಥವಾ ಕೊನೆಯ ದಿನಾಂಕಗಳ ಬಗ್ಗೆ ಕೇಳಿ', search: 'ಮಾರ್ಗದರ್ಶನ ಹುಡುಕಿ',
    voice: 'ಮೈಕ್ರೊಫೋನ್ ಬಳಸಿ', listening: 'ಆಲಿಸಲಾಗುತ್ತಿದೆ…', listen: 'ಮಾರ್ಗದರ್ಶನವನ್ನು ಓದಿ', official: 'ಅಧಿಕೃತ ಮೂಲ',
    micNotice: 'ನಿಮ್ಮ ಬ್ರೌಸರ್ ಧ್ವನಿಯನ್ನು ಅದರ ಮಾತು ಗುರುತಿಸುವ ಸೇವೆಗೆ ಕಳುಹಿಸಬಹುದು.', voiceError: 'ಈ ಬ್ರೌಸರ್ ಅಥವಾ ಭಾಷೆಯಲ್ಲಿ ಧ್ವನಿ ಲಭ್ಯವಿಲ್ಲ.',
    none: 'ಹೊಂದುವ ಮಾಹಿತಿ ಸಿಗಲಿಲ್ಲ. ಪಿಎಂ-ಯುಎಸ್‌ಪಿ, ಯುವ ನಿಧಿ ಅಥವಾ ಕೊನೆಯ ದಿನಾಂಕ ಎಂದು ಪ್ರಯತ್ನಿಸಿ.', ai: 'ಈ ಮೂಲಗಳ ಬಗ್ಗೆ AI ಕೇಳಿ',
    wait: 'ಉತ್ತರ ಸಿದ್ಧವಾಗುತ್ತಿದೆ…', aiError: 'AI ಮಾರ್ಗದರ್ಶನ ಲಭ್ಯವಿಲ್ಲ. ಕೆಳಗಿನ ಮೂಲಗಳನ್ನು ಬಳಸಿ.',
    aiNotice: 'ನಿಮ್ಮ ಪ್ರಶ್ನೆ ಮತ್ತು ಆಯ್ದ ಸಂಭಾಷಣೆಯ ಇತ್ತೀಚಿನ ಸಂದೇಶಗಳನ್ನು AI ಸೇವೆಗೆ ಕಳುಹಿಸಲಾಗುತ್ತದೆ. ವೈಯಕ್ತಿಕ ಮಾಹಿತಿಯನ್ನು ಸೇರಿಸಬೇಡಿ.',
    conversations: 'ಸಂಭಾಷಣೆಗಳು', noConversation: 'ಉಳಿಸದೆ ಕೇಳಿ', titleLabel: 'ಸಂಭಾಷಣೆಯ ಹೆಸರು',
    create: 'ಹೊಸ ಸಂಭಾಷಣೆ', rename: 'ಹೆಸರು ಬದಲಿಸಿ', delete: 'ಸಂಭಾಷಣೆ ಅಳಿಸಿ', confirm: 'ಈ ಸಂಭಾಷಣೆ ಮತ್ತು ಸಂದೇಶಗಳನ್ನು ಅಳಿಸಬೇಕೇ?' }
};

export function guideSection(language) {
  const t = words[language];
  const kn = language === 'kn';
  const suggestions = kn ? ['ಪಿಎಂ-ಯುಎಸ್‌ಪಿ', 'ಯುವ ನಿಧಿ', 'ಕೊನೆಯ ದಿನಾಂಕ'] : ['PM-USP scholarship', 'Yuva Nidhi', 'Application deadlines'];
  return `<section class="discovery" id="guide">
    <div class="route-hero guide-hero"><div><h1>${t.title}</h1>
      <p>${kn ? 'ಅರ್ಹತೆ, ದಾಖಲೆಗಳು ಮತ್ತು ಅರ್ಜಿ ದಿನಾಂಕಗಳ ಬಗ್ಗೆ ಕೇಳಿ.' : 'Ask about eligibility, documents and application dates.'}</p></div>
      <span class="guide-wave" aria-hidden="true"><i></i><i></i><i></i></span></div>
    <div class="guide-workspace">
    <section id="guide-conversations" hidden>
      <h3>${t.conversations}</h3>
      <div class="catalog-filters"><select id="guide-active" aria-label="${t.conversations}"></select>
        <input id="guide-title" aria-label="${t.titleLabel}" placeholder="${t.titleLabel}" maxlength="80"></div>
      <div class="hero-actions">
        <button class="secondary-action" id="guide-create" type="button">${t.create}</button>
        <button class="secondary-action" id="guide-rename" type="button">${t.rename}</button>
        <button class="secondary-action" id="guide-delete" type="button">${t.delete}</button>
      </div>
      <p id="guide-conversation-status" role="status"></p>
      <div id="guide-history" aria-live="polite"></div>
    </section>
    <article class="guide-desk"><form id="guide-form"><label for="guide-query">${t.question}</label>
      <input id="guide-query" type="search" maxlength="300" required>
      <div class="hero-actions"><button class="action">${t.search}</button>
        <button id="guide-microphone" class="secondary-action" type="button" hidden>${t.voice}</button></div>
    </form><p id="guide-voice-notice" hidden>${t.micNotice}</p>
    <div class="guide-prompts" role="group" aria-label="${kn ? 'ಸೂಚಿಸಿದ ಪ್ರಶ್ನೆಗಳು' : 'Suggested questions'}">
      ${suggestions.map(question => `<button type="button" class="secondary-action" data-guide-prompt>${question}</button>`).join('')}
    </div>
    <div id="guide-result" aria-live="polite"></div>
  </article></div></section>`;
}

export function bindGuide(language, account) {
  const t = words[language];
  const form = document.querySelector('#guide-form');
  const field = document.querySelector('#guide-query');
  const output = document.querySelector('#guide-result');
  const microphone = document.querySelector('#guide-microphone');
  const guide = form.closest('#guide');
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  let aiEnabled = false;
  let active = '';
  let conversationBusy = false;
  const tools = document.querySelector('#guide-conversations');
  const picker = document.querySelector('#guide-active');
  const name = document.querySelector('#guide-title');
  const conversationStatus = document.querySelector('#guide-conversation-status');
  const history = document.querySelector('#guide-history');
  const create = document.querySelector('#guide-create');
  const rename = document.querySelector('#guide-rename');
  const remove = document.querySelector('#guide-delete');
  if (account) {
    fetch(profileUrl('/api/account?view=guide', account?.id)).then(response => response.json()).then(data => {
      aiEnabled = data.enabled === true;
      if (aiEnabled) {
        tools.hidden = false;
        performConversation(loadConversations);
      }
    }).catch(() => {});
  }
  function add(parent, tag, text) {
    const element = document.createElement(tag);
    element.textContent = text;
    parent.append(element);
    return element;
  }
  async function api(query = '', body) {
    const response = await fetch(profileUrl('/api/account' + query, account?.id), body ? {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body)
    } : undefined);
    if (!response.ok) throw new Error('Guide unavailable');
    return response.json();
  }
  function appendSources(parent, sources, labels) {
    for (const source of sources ?? []) {
      const url = URL.parse(source.url);
      if (url?.protocol !== 'https:') continue;
      const link = add(parent, 'a', labels.official + ' · ' + source.verifiedOn + ' ↗');
      link.href = url.href;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
    }
  }
  async function loadHistory() {
    history.replaceChildren();
    if (!active) return;
    const { conversation } = await api('?view=conversation&id=' + encodeURIComponent(active));
    for (const turn of conversation.turns) {
      const entry = add(history, 'article', '');
      entry.className = 'guide-turn';
      add(entry, 'h4', turn.question).className = 'guide-question';
      add(entry, 'p', turn.answer).className = 'guide-answer';
      appendSources(entry, turn.sources, t);
    }
  }
  async function loadConversations() {
    const { conversations } = await api('?view=conversations');
    picker.replaceChildren();
    add(picker, 'option', t.noConversation).value = '';
    for (const conversation of conversations) add(picker, 'option', conversation.title).value = conversation.id;
    if (!conversations.some(conversation => conversation.id === active)) active = '';
    picker.value = active;
    name.value = active ? picker.selectedOptions[0].textContent : '';
    await loadHistory();
  }
  async function performConversation(task) {
    if (conversationBusy) return;
    conversationBusy = true;
    picker.disabled = create.disabled = rename.disabled = remove.disabled = true;
    conversationStatus.textContent = t.wait;
    try {
      await task();
      conversationStatus.textContent = '';
    } catch {
      conversationStatus.textContent = t.aiError;
    } finally {
      conversationBusy = false;
      picker.disabled = create.disabled = false;
      rename.disabled = remove.disabled = !active;
    }
  }
  picker.onchange = () => performConversation(async () => {
    active = picker.value;
    name.value = active ? picker.selectedOptions[0].textContent : '';
    output.replaceChildren();
    await loadHistory();
  });
  create.onclick = () => performConversation(async () => {
    const { conversation } = await api('', { action: 'guide-create', title: name.value.trim() || t.create });
    active = conversation.id;
    output.replaceChildren();
    await loadConversations();
  });
  rename.onclick = () => performConversation(async () => {
    await api('', { action: 'guide-rename', id: active, title: name.value.trim() });
    await loadConversations();
  });
  remove.onclick = () => {
    if (!window.confirm(t.confirm)) return;
    performConversation(async () => {
      await api('', { action: 'guide-delete', id: active });
      active = '';
      output.replaceChildren();
      await loadConversations();
    });
  };
  form.onsubmit = event => {
    event.preventDefault();
    const question = field.value.trim();
    const responseLanguage = /[\u0C80-\u0CFF]/u.test(question) ? 'kn' : language;
    const responseCopy = words[responseLanguage];
    const topics = findGuideTopics(question);
    output.replaceChildren();
    add(output, 'p', question).className = 'guide-question';
    if (!topics.length && !(aiEnabled && active)) {
      add(output, 'p', responseCopy.none);
      return;
    }
    for (const topic of topics) {
      add(output, 'p', topic[responseLanguage]);
      const link = add(output, 'a', responseCopy.official + ' · ' + topic.verifiedOn + ' ↗');
      link.href = topic.source;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
    }
    const actions = add(output, 'div', '');
    actions.className = 'hero-actions';
    if (topics.length && 'speechSynthesis' in window) {
      const read = add(actions, 'button', responseCopy.listen);
      read.className = 'secondary-action';
      read.onclick = () => speak(topics.map(topic => topic[responseLanguage]).join(' '), responseLanguage,
        undefined, () => add(output, 'p', responseCopy.voiceError));
    }
    if (aiEnabled) {
      add(output, 'p', responseCopy.aiNotice);
      const ai = add(actions, 'button', responseCopy.ai);
      ai.className = 'secondary-action';
      ai.onclick = async () => {
        ai.disabled = true;
        const answer = add(output, 'p', responseCopy.wait);
        answer.className = 'guide-answer';
        answer.setAttribute('aria-busy', 'true');
        const conversationId = active || undefined;
        try {
          const result = await api('', { action: 'guide', question, language: responseLanguage, conversationId });
          answer.textContent = result.answer ?? responseCopy.aiError;
          if (result.answer) {
            appendSources(output, result.sources, responseCopy);
            if (conversationId && conversationId === active) await loadHistory();
          }
        } catch {
          answer.textContent = responseCopy.aiError;
          ai.disabled = false;
        } finally {
          answer.removeAttribute('aria-busy');
        }
      };
    }
  };
  for (const button of guide.querySelectorAll('[data-guide-prompt]')) {
    button.onclick = () => {
      field.value = button.textContent;
      form.requestSubmit();
    };
  }
  if (SpeechRecognition) {
    microphone.hidden = false;
    document.querySelector('#guide-voice-notice').hidden = false;
    microphone.onclick = () => {
      const recognition = new SpeechRecognition();
      recognition.lang = language === 'kn' ? 'kn-IN' : 'en-IN';
      microphone.textContent = t.listening;
      microphone.disabled = true;
      const reset = () => {
        delete guide.dataset.listening;
        microphone.textContent = t.voice;
        microphone.disabled = false;
      };
      recognition.onresult = event => {
        field.value = event.results[0][0].transcript.slice(0, 300);
      };
      recognition.onerror = () => add(output, 'p', t.voiceError);
      recognition.onend = reset;
      recognition.onstart = () => { guide.dataset.listening = 'true'; };
      try {
        recognition.start();
      } catch {
        reset();
        add(output, 'p', t.voiceError);
      }
    };
  }
}
