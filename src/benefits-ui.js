import { documents } from './documents.js';

const words = {
  en: {
    title: 'Find benefits for me', intro: 'We use your saved profile and verified programme information. We ask only for missing answers needed by an official rule.',
    all: 'Find everything I can apply for', scholarship: 'Find scholarships for me', scheme: 'Find government benefits for me',
    working: 'Checking your profile…', error: 'We could not check your profile. Please try again.', answer: 'One more answer is needed', whyAsk: 'Why we ask:', yes: 'Yes', no: 'No', skip: 'Skip for now',
    meets: 'You meet the screened requirements', may: 'You may qualify', information: 'More information needed', future: 'Opportunities for the future',
    open: 'Open for applications', closed: 'Applications closed', verify: 'Check current availability', scholarshipType: 'Scholarship', schemeType: 'Government benefit',
    verified: 'Official information checked', deadline: 'Deadline', why: 'Why this result', missing: 'Information still needed',
    details: 'View official details', apply: 'Help me apply', save: 'Save', saved: 'Saved', reminder: 'Set reminder', listen: 'Listen', stop: 'Stop',
    applyHelp: 'How to apply', applyText: 'Review the official page, prepare the listed documents, and submit only through the provider’s official process. The provider makes the final decision.',
    documents: 'Documents to prepare', documentsUnknown: 'Check the official source for the complete document list.', disclaimer: 'This is a pre-check, not guaranteed approval. The official provider makes the final decision.',
    empty: 'No verified opportunities match this profile and selection yet. Update only relevant profile details or explore the verified catalogue.'
  },
  kn: {
    title: 'ನನಗೆ ಸಿಗುವ ಪ್ರಯೋಜನಗಳನ್ನು ಹುಡುಕಿ', intro: 'ನಿಮ್ಮ ಉಳಿಸಿದ ಪ್ರೊಫೈಲ್ ಮತ್ತು ಪರಿಶೀಲಿತ ಅಧಿಕೃತ ಮಾಹಿತಿಯನ್ನು ಬಳಸುತ್ತೇವೆ. ಅಗತ್ಯವಿರುವ ಉತ್ತರಗಳನ್ನು ಮಾತ್ರ ಕೇಳುತ್ತೇವೆ.',
    all: 'ನಾನು ಅರ್ಜಿ ಸಲ್ಲಿಸಬಹುದಾದ ಎಲ್ಲವನ್ನೂ ಹುಡುಕಿ', scholarship: 'ನನಗೆ ವಿದ್ಯಾರ್ಥಿವೇತನಗಳನ್ನು ಹುಡುಕಿ', scheme: 'ನನಗೆ ಸರ್ಕಾರಿ ಪ್ರಯೋಜನಗಳನ್ನು ಹುಡುಕಿ',
    working: 'ನಿಮ್ಮ ಪ್ರೊಫೈಲ್ ಪರಿಶೀಲಿಸಲಾಗುತ್ತಿದೆ…', error: 'ಪ್ರೊಫೈಲ್ ಪರಿಶೀಲಿಸಲಾಗಲಿಲ್ಲ. ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.', answer: 'ಇನ್ನೊಂದು ಉತ್ತರ ಬೇಕಾಗಿದೆ', whyAsk: 'ಏಕೆ ಕೇಳುತ್ತೇವೆ:', yes: 'ಹೌದು', no: 'ಇಲ್ಲ', skip: 'ಈಗ ಬಿಟ್ಟುಬಿಡಿ',
    meets: 'ಪರಿಶೀಲಿಸಿದ ಷರತ್ತುಗಳನ್ನು ನೀವು ಪೂರೈಸುತ್ತೀರಿ', may: 'ನೀವು ಅರ್ಹರಾಗಿರಬಹುದು', information: 'ಹೆಚ್ಚಿನ ಮಾಹಿತಿ ಬೇಕಾಗಿದೆ', future: 'ಭವಿಷ್ಯದ ಅವಕಾಶಗಳು',
    open: 'ಅರ್ಜಿಗಳಿಗೆ ತೆರೆದಿದೆ', closed: 'ಅರ್ಜಿಗಳು ಮುಚ್ಚಿವೆ', verify: 'ಪ್ರಸ್ತುತ ಲಭ್ಯತೆ ಪರಿಶೀಲಿಸಿ', scholarshipType: 'ವಿದ್ಯಾರ್ಥಿವೇತನ', schemeType: 'ಸರ್ಕಾರಿ ಪ್ರಯೋಜನ',
    verified: 'ಅಧಿಕೃತ ಮಾಹಿತಿ ಪರಿಶೀಲಿಸಿದ ದಿನ', deadline: 'ಕೊನೆಯ ದಿನಾಂಕ', why: 'ಈ ಫಲಿತಾಂಶದ ಕಾರಣ', missing: 'ಇನ್ನೂ ಬೇಕಿರುವ ಮಾಹಿತಿ',
    details: 'ಅಧಿಕೃತ ವಿವರ ನೋಡಿ', apply: 'ಅರ್ಜಿ ಸಲ್ಲಿಸಲು ಸಹಾಯ', save: 'ಉಳಿಸಿ', saved: 'ಉಳಿಸಲಾಗಿದೆ', reminder: 'ಜ್ಞಾಪನೆ ಹೊಂದಿಸಿ', listen: 'ಕೇಳಿ', stop: 'ನಿಲ್ಲಿಸಿ',
    applyHelp: 'ಅರ್ಜಿ ಸಲ್ಲಿಸುವ ವಿಧಾನ', applyText: 'ಅಧಿಕೃತ ಪುಟ ನೋಡಿ, ಅಗತ್ಯ ದಾಖಲೆಗಳನ್ನು ಸಿದ್ಧಪಡಿಸಿ ಮತ್ತು ಅಧಿಕೃತ ವಿಧಾನದಲ್ಲೇ ಅರ್ಜಿ ಸಲ್ಲಿಸಿ. ಅಂತಿಮ ನಿರ್ಧಾರವನ್ನು ಒದಗಿಸುವ ಸಂಸ್ಥೆ ಮಾಡುತ್ತದೆ.',
    documents: 'ಸಿದ್ಧಪಡಿಸಬೇಕಾದ ದಾಖಲೆಗಳು', documentsUnknown: 'ಸಂಪೂರ್ಣ ದಾಖಲೆಗಳ ಪಟ್ಟಿಗೆ ಅಧಿಕೃತ ಮೂಲ ನೋಡಿ.', disclaimer: 'ಇದು ಪ್ರಾಥಮಿಕ ಪರಿಶೀಲನೆ ಮಾತ್ರ; ಅನುಮೋದನೆಯ ಖಾತರಿಯಲ್ಲ. ಅಂತಿಮ ನಿರ್ಧಾರವನ್ನು ಅಧಿಕೃತ ಸಂಸ್ಥೆ ಮಾಡುತ್ತದೆ.',
    empty: 'ಈ ಆಯ್ಕೆ ಮತ್ತು ಪ್ರೊಫೈಲ್‌ಗೆ ಹೊಂದುವ ಪರಿಶೀಲಿತ ಅವಕಾಶಗಳು ಇನ್ನೂ ಸಿಗಲಿಲ್ಲ.'
  }
};

export function benefitsSection(language) {
  const t = words[language];
  return `<section class="discovery benefit-finder" id="benefit-finder" aria-labelledby="benefit-title">
    <span class="eyebrow">${language === 'kn' ? 'ವೈಯಕ್ತಿಕ ಫಲಿತಾಂಶಗಳು' : 'Personalized results'}</span>
    <h1 id="benefit-title">${t.title}</h1><p>${t.intro}</p>
    <div class="benefit-options" role="group" aria-label="${t.title}">
      <button class="benefit-option" data-benefit-mode="all"><strong>${t.all}</strong><span>${language === 'kn' ? 'ವಿದ್ಯಾರ್ಥಿವೇತನ ಮತ್ತು ಯೋಜನೆಗಳು' : 'Scholarships and government benefits'}</span></button>
      <button class="benefit-option" data-benefit-mode="scholarship"><strong>${t.scholarship}</strong><span>${language === 'kn' ? 'ಶಿಕ್ಷಣ ಮತ್ತು ಆರ್ಥಿಕ ನೆರವು' : 'Education and financial support'}</span></button>
      <button class="benefit-option" data-benefit-mode="scheme"><strong>${t.scheme}</strong><span>${language === 'kn' ? 'ಕೃಷಿ, ಉದ್ಯೋಗ, ಆರೋಗ್ಯ ಮತ್ತು ಇತರೆ' : 'Farming, work, health and more'}</span></button>
    </div>
    <div id="benefit-question" class="checker" hidden></div>
    <p id="benefit-status" role="status"></p><div id="benefit-results" aria-live="polite"></div>
  </section>`;
}

const add = (parent, tag, text) => { const node = document.createElement(tag); node.textContent = text; parent.append(node); return node; };

export function bindBenefits(language) {
  const t = words[language];
  const status = document.querySelector('#benefit-status');
  const output = document.querySelector('#benefit-results');
  const questionBox = document.querySelector('#benefit-question');
  if (!status || !output || !questionBox) return;
  let mode = 'all';
  let answers = {};
  let lastData;
  async function run() {
    status.textContent = t.working;
    output.replaceChildren();
    questionBox.hidden = true;
    try {
      const response = await fetch('/api/eligibility', { method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mode, answers: Object.fromEntries(Object.entries(answers).filter(([, value]) => value === 'yes' || value === 'no')) }) });
      if (!response.ok) throw new Error();
      lastData = await response.json();
      status.textContent = '';
      askNext(lastData.questions.find(question => answers[question.key] === undefined));
      paint(lastData.results);
    } catch {
      status.textContent = t.error;
    }
  }
  function askNext(question) {
    questionBox.replaceChildren();
    if (!question) { questionBox.hidden = true; return; }
    questionBox.hidden = false;
    add(questionBox, 'h2', t.answer);
    add(questionBox, 'p', language === 'kn' ? question.kn : question.en);
    const reason = add(questionBox, 'p', t.whyAsk + ' ' + question.reason);
    reason.className = 'privacy';
    const actions = add(questionBox, 'div', '');
    actions.className = 'hero-actions';
    for (const [value, label] of [['yes', t.yes], ['no', t.no]]) {
      const button = add(actions, 'button', label);
      button.className = value === 'yes' ? 'action' : 'secondary-action';
      button.onclick = () => { answers[question.key] = value; run(); };
    }
    const skip = add(actions, 'button', t.skip);
    skip.className = 'secondary-action';
    skip.onclick = () => { answers[question.key] = 'skipped'; askNext(lastData.questions.find(item => answers[item.key] === undefined)); };
    const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (Recognition) {
      const voice = add(actions, 'button', language === 'kn' ? '🎙 ಮಾತನಾಡಿ ಉತ್ತರಿಸಿ' : '🎙 Answer by speaking');
      voice.className = 'secondary-action';
      voice.onclick = () => {
        const recognition = new Recognition(); recognition.lang = language === 'kn' ? 'kn-IN' : 'en-IN'; voice.disabled = true;
        recognition.onresult = event => {
          const heard = event.results[0][0].transcript;
          const value = /^(yes|ಹೌದು)/iu.test(heard.trim()) ? 'yes' : /^(no|ಇಲ್ಲ)/iu.test(heard.trim()) ? 'no' : '';
          if (!value) { reason.textContent = (language === 'kn' ? 'ಮತ್ತೆ ಹೌದು ಅಥವಾ ಇಲ್ಲ ಎಂದು ಹೇಳಿ. ಕೇಳಿದ್ದು: ' : 'Please say Yes or No again. Heard: ') + heard; return; }
          reason.textContent = (language === 'kn' ? 'ನಾನು ಕೇಳಿದ್ದು: ' : 'I heard: ') + (value === 'yes' ? t.yes : t.no) + '. ' + (language === 'kn' ? 'ದೃಢೀಕರಿಸಲು ಕೆಳಗಿನ ಗುಂಡಿ ಒತ್ತಿ.' : 'Press the matching button to confirm.');
          actions.querySelector(value === 'yes' ? '.action' : 'button:nth-child(2)')?.focus();
        };
        recognition.onerror = () => { reason.textContent = language === 'kn' ? 'ಧ್ವನಿ ಉತ್ತರ ಲಭ್ಯವಿಲ್ಲ. ಗುಂಡಿ ಬಳಸಿ.' : 'Voice answering is unavailable. Use a button instead.'; };
        recognition.onend = () => { voice.disabled = false; };
        recognition.start();
      };
    }
  }
  function paint(records) {
    output.replaceChildren();
    if (!records.length) { add(output, 'p', t.empty); return; }
    const groups = [['meets', t.meets], ['may-qualify', t.may], ['information-needed', t.information], ['future', t.future]];
    for (const [key, heading] of groups) {
      const items = records.filter(record => record.eligibility_status === key);
      if (!items.length) continue;
      const section = add(output, 'section', '');
      section.className = 'benefit-result-group';
      add(section, 'h2', heading);
      const grid = add(section, 'div', '');
      grid.className = 'sources';
      for (const record of items) paintCard(grid, record);
    }
    add(output, 'p', t.disclaimer).className = 'privacy benefit-disclaimer';
  }
  function paintCard(parent, record) {
    const card = add(parent, 'article', '');
    add(card, 'p', (record.kind === 'scheme' ? t.schemeType : t.scholarshipType) + ' · ' + t[record.availability]).className = 'catalog-category';
    add(card, 'h3', record.title);
    add(card, 'p', record.provider);
    add(card, 'p', language === 'kn' ? record.summary_kn || record.summary : record.summary);
    add(card, 'p', t.verified + ': ' + record.last_verified_on + (record.deadline ? ' · ' + t.deadline + ': ' + record.deadline : ''));
    add(card, 'h4', t.why);
    const reasons = add(card, 'ul', '');
    record.reasons.forEach(reason => add(reasons, 'li', reason));
    if (record.missing.length) {
      add(card, 'h4', t.missing);
      const missing = add(card, 'ul', '');
      record.missing.forEach(item => add(missing, 'li', item));
    }
    const actions = add(card, 'div', '');
    actions.className = 'source-links';
    const official = add(actions, 'a', t.details + ' ↗');
    official.href = record.source_url; official.target = '_blank'; official.rel = 'noopener noreferrer';
    const apply = add(actions, 'button', t.apply);
    apply.className = 'secondary-action';
    apply.onclick = () => showApply(card, record);
    const save = add(actions, 'button', t.save);
    save.className = 'secondary-action';
    save.onclick = async () => {
      save.disabled = true;
      const response = await fetch('/api/account', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'save', slug: record.slug }) });
      save.textContent = response.ok ? t.saved : t.error;
      if (!response.ok) save.disabled = false;
    };
    const reminder = add(actions, 'button', t.reminder + ' →');
    reminder.className = 'secondary-action';
    reminder.onclick = async () => {
      reminder.disabled = true;
      const response = await fetch('/api/account', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'save', slug: record.slug }) });
      if (response.ok) location.hash = '#library';
      else { reminder.textContent = t.error; reminder.disabled = false; }
    };
    const listen = add(actions, 'button', t.listen);
    listen.className = 'secondary-action';
    listen.onclick = () => speak([record.title, ...record.reasons, record.summary].join('. '), language);
  }
  function showApply(card, record) {
    let panel = card.querySelector('.apply-help');
    if (panel) { panel.remove(); return; }
    panel = add(card, 'section', ''); panel.className = 'apply-help';
    add(panel, 'h4', t.applyHelp); add(panel, 'p', t.applyText); add(panel, 'h4', t.documents);
    const list = documents[record.slug];
    if (!list) add(panel, 'p', t.documentsUnknown);
    else { const ul = add(panel, 'ul', ''); list.forEach(item => add(ul, 'li', item[language === 'kn' ? 2 : 1])); }
  }
  document.querySelectorAll('[data-benefit-mode]').forEach(button => {
    button.onclick = () => { mode = button.dataset.benefitMode; answers = {}; document.querySelectorAll('[data-benefit-mode]').forEach(item => item.setAttribute('aria-pressed', String(item === button))); run(); };
  });
  const requestedMode = sessionStorage.getItem('cme-benefit-mode');
  if (['all', 'scholarship', 'scheme'].includes(requestedMode)) {
    sessionStorage.removeItem('cme-benefit-mode');
    document.querySelector(`[data-benefit-mode="${requestedMode}"]`)?.click();
  }
}

function speak(text, language, rate = 1) {
  if (!('speechSynthesis' in window)) return;
  speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = language === 'kn' ? 'kn-IN' : 'en-IN'; utterance.rate = rate;
  speechSynthesis.speak(utterance);
}
