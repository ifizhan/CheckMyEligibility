import { documents } from './documents.js';
import { updateProactiveGuidance } from './proactive-guidance.js';

const words = {
  en: {
    title: 'Find benefits for me', intro: 'We use your saved profile and verified programme information. We ask only for missing answers needed by an official rule.',
    all: 'Find everything I can apply for', scholarship: 'Find scholarships for me', scheme: 'Find government benefits for me',
    working: 'Checking your profile…', error: 'We could not check your profile. Please try again.', answer: 'One more answer is needed', whyAsk: 'Why we ask:', yes: 'Yes', no: 'No', skip: 'Skip for now',
    meets: 'You can apply now', may: 'You may qualify', information: 'More information needed', future: 'Coming soon', closedGroup: 'Currently closed', unknownDates: 'Application dates not confirmed',
    open: 'Open for applications', closed: 'Applications closed', verify: 'Check current availability', scholarshipType: 'Scholarship', schemeType: 'Government benefit',
    verified: 'Official information checked', deadline: 'Deadline', why: 'Why this result', missing: 'Information still needed',
    details: 'View official details', apply: 'Help me apply', save: 'Save', saved: 'Saved', reminder: 'Set reminder', listen: 'Listen', stop: 'Stop',
    applyHelp: 'How to apply', applyText: 'Review the official page, prepare the listed documents, and submit only through the provider’s official process. The provider makes the final decision.',
    documents: 'Documents to prepare', documentsUnknown: 'Check the official source for the complete document list.', disclaimer: 'This is a pre-check, not guaranteed approval. The official provider makes the final decision.',
    empty: 'No currently available verified opportunities match yet. We will keep closed and unconfirmed relevant opportunities separate so you can review them safely.',
    found: 'We found verified opportunities that match your information.', chooseNext: 'These opportunities match your information. Select Help Me Apply to check documents and application steps.', track: 'Track this application', officialStep: 'Open the official application page or use the official office process shown by the provider.', saveStep: 'Save this opportunity, set a reminder, or start tracking it.'
  },
  kn: {
    title: 'ನನಗೆ ಸಿಗುವ ಪ್ರಯೋಜನಗಳನ್ನು ಹುಡುಕಿ', intro: 'ನಿಮ್ಮ ಉಳಿಸಿದ ಪ್ರೊಫೈಲ್ ಮತ್ತು ಪರಿಶೀಲಿತ ಅಧಿಕೃತ ಮಾಹಿತಿಯನ್ನು ಬಳಸುತ್ತೇವೆ. ಅಗತ್ಯವಿರುವ ಉತ್ತರಗಳನ್ನು ಮಾತ್ರ ಕೇಳುತ್ತೇವೆ.',
    all: 'ನಾನು ಅರ್ಜಿ ಸಲ್ಲಿಸಬಹುದಾದ ಎಲ್ಲವನ್ನೂ ಹುಡುಕಿ', scholarship: 'ನನಗೆ ವಿದ್ಯಾರ್ಥಿವೇತನಗಳನ್ನು ಹುಡುಕಿ', scheme: 'ನನಗೆ ಸರ್ಕಾರಿ ಪ್ರಯೋಜನಗಳನ್ನು ಹುಡುಕಿ',
    working: 'ನಿಮ್ಮ ಪ್ರೊಫೈಲ್ ಪರಿಶೀಲಿಸಲಾಗುತ್ತಿದೆ…', error: 'ಪ್ರೊಫೈಲ್ ಪರಿಶೀಲಿಸಲಾಗಲಿಲ್ಲ. ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.', answer: 'ಇನ್ನೊಂದು ಉತ್ತರ ಬೇಕಾಗಿದೆ', whyAsk: 'ಏಕೆ ಕೇಳುತ್ತೇವೆ:', yes: 'ಹೌದು', no: 'ಇಲ್ಲ', skip: 'ಈಗ ಬಿಟ್ಟುಬಿಡಿ',
    meets: 'ಈಗ ಅರ್ಜಿ ಸಲ್ಲಿಸಬಹುದು', may: 'ನೀವು ಅರ್ಹರಾಗಿರಬಹುದು', information: 'ಹೆಚ್ಚಿನ ಮಾಹಿತಿ ಬೇಕಾಗಿದೆ', future: 'ಶೀಘ್ರದಲ್ಲೇ ಬರಲಿದೆ', closedGroup: 'ಪ್ರಸ್ತುತ ಮುಚ್ಚಿದೆ', unknownDates: 'ಅರ್ಜಿಯ ದಿನಾಂಕ ದೃಢಪಟ್ಟಿಲ್ಲ',
    open: 'ಅರ್ಜಿಗಳಿಗೆ ತೆರೆದಿದೆ', closed: 'ಅರ್ಜಿಗಳು ಮುಚ್ಚಿವೆ', verify: 'ಪ್ರಸ್ತುತ ಲಭ್ಯತೆ ಪರಿಶೀಲಿಸಿ', scholarshipType: 'ವಿದ್ಯಾರ್ಥಿವೇತನ', schemeType: 'ಸರ್ಕಾರಿ ಪ್ರಯೋಜನ',
    verified: 'ಅಧಿಕೃತ ಮಾಹಿತಿ ಪರಿಶೀಲಿಸಿದ ದಿನ', deadline: 'ಕೊನೆಯ ದಿನಾಂಕ', why: 'ಈ ಫಲಿತಾಂಶದ ಕಾರಣ', missing: 'ಇನ್ನೂ ಬೇಕಿರುವ ಮಾಹಿತಿ',
    details: 'ಅಧಿಕೃತ ವಿವರ ನೋಡಿ', apply: 'ಅರ್ಜಿ ಸಲ್ಲಿಸಲು ಸಹಾಯ', save: 'ಉಳಿಸಿ', saved: 'ಉಳಿಸಲಾಗಿದೆ', reminder: 'ಜ್ಞಾಪನೆ ಹೊಂದಿಸಿ', listen: 'ಕೇಳಿ', stop: 'ನಿಲ್ಲಿಸಿ',
    applyHelp: 'ಅರ್ಜಿ ಸಲ್ಲಿಸುವ ವಿಧಾನ', applyText: 'ಅಧಿಕೃತ ಪುಟ ನೋಡಿ, ಅಗತ್ಯ ದಾಖಲೆಗಳನ್ನು ಸಿದ್ಧಪಡಿಸಿ ಮತ್ತು ಅಧಿಕೃತ ವಿಧಾನದಲ್ಲೇ ಅರ್ಜಿ ಸಲ್ಲಿಸಿ. ಅಂತಿಮ ನಿರ್ಧಾರವನ್ನು ಒದಗಿಸುವ ಸಂಸ್ಥೆ ಮಾಡುತ್ತದೆ.',
    documents: 'ಸಿದ್ಧಪಡಿಸಬೇಕಾದ ದಾಖಲೆಗಳು', documentsUnknown: 'ಸಂಪೂರ್ಣ ದಾಖಲೆಗಳ ಪಟ್ಟಿಗೆ ಅಧಿಕೃತ ಮೂಲ ನೋಡಿ.', disclaimer: 'ಇದು ಪ್ರಾಥಮಿಕ ಪರಿಶೀಲನೆ ಮಾತ್ರ; ಅನುಮೋದನೆಯ ಖಾತರಿಯಲ್ಲ. ಅಂತಿಮ ನಿರ್ಧಾರವನ್ನು ಅಧಿಕೃತ ಸಂಸ್ಥೆ ಮಾಡುತ್ತದೆ.',
    empty: 'ಈಗ ಲಭ್ಯವಿರುವ ಹೊಂದಾಣಿಕೆಯ ಪರಿಶೀಲಿತ ಅವಕಾಶಗಳು ಸಿಗಲಿಲ್ಲ. ಮುಚ್ಚಿದ ಮತ್ತು ದಿನಾಂಕ ದೃಢಪಡದ ಅವಕಾಶಗಳನ್ನು ಪ್ರತ್ಯೇಕವಾಗಿ ತೋರಿಸುತ್ತೇವೆ.',
    found: 'ನಿಮ್ಮ ಮಾಹಿತಿಗೆ ಹೊಂದುವ ಪರಿಶೀಲಿತ ಅವಕಾಶಗಳು ಸಿಕ್ಕಿವೆ.', chooseNext: 'ಈ ಅವಕಾಶಗಳು ನಿಮ್ಮ ಮಾಹಿತಿಗೆ ಹೊಂದುತ್ತವೆ. ದಾಖಲೆಗಳು ಮತ್ತು ಅರ್ಜಿ ಹಂತಗಳಿಗೆ ಅರ್ಜಿ ಸಹಾಯ ಆಯ್ಕೆಮಾಡಿ.', track: 'ಈ ಅರ್ಜಿಯನ್ನು ಟ್ರ್ಯಾಕ್ ಮಾಡಿ', officialStep: 'ಅಧಿಕೃತ ಅರ್ಜಿ ಪುಟ ತೆರೆಯಿರಿ ಅಥವಾ ಪೂರೈಕೆದಾರ ತಿಳಿಸಿದ ಅಧಿಕೃತ ಕಚೇರಿ ವಿಧಾನ ಬಳಸಿ.', saveStep: 'ಈ ಅವಕಾಶ ಉಳಿಸಿ, ಜ್ಞಾಪನೆ ಇಡಿ ಅಥವಾ ಟ್ರ್ಯಾಕ್ ಮಾಡಲು ಪ್ರಾರಂಭಿಸಿ.'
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

export function bindBenefits(language, autoRun = false) {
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
    const openMatches = records.filter(record => record.availability === 'open' && record.eligibility_status === 'meets');
    const scholarshipCount = openMatches.filter(record => record.kind === 'scholarship').length;
    const schemeCount = openMatches.filter(record => record.kind === 'scheme').length;
    const summary = add(output, 'section', ''); summary.className = 'benefit-summary';
    add(summary, 'h2', t.found); add(summary, 'p', `${scholarshipCount} ${language === 'kn' ? 'ವಿದ್ಯಾರ್ಥಿವೇತನ' : 'scholarship(s)'} · ${schemeCount} ${language === 'kn' ? 'ಸರ್ಕಾರಿ ಯೋಜನೆ' : 'government benefit(s)'}`);
    const groups = [
      [record => record.availability === 'open' && record.eligibility_status === 'meets', t.meets],
      [record => record.availability === 'open' && ['may-qualify', 'information-needed'].includes(record.eligibility_status), t.may],
      [record => record.eligibility_status === 'future' && record.availability !== 'closed', t.future],
      [record => record.availability === 'closed', t.closedGroup],
      [record => record.availability === 'verify' && record.eligibility_status !== 'future', t.unknownDates]
    ];
    const shown = new Set();
    for (const [matches, heading] of groups) {
      const items = records.filter(record => !shown.has(record.slug) && matches(record));
      if (!items.length) continue;
      items.forEach(record => shown.add(record.slug));
      const section = add(output, 'section', '');
      section.className = 'benefit-result-group';
      add(section, 'h2', heading);
      const grid = add(section, 'div', '');
      grid.className = 'sources';
      for (const record of items) paintCard(grid, record);
    }
    add(output, 'p', t.disclaimer).className = 'privacy benefit-disclaimer';
    const firstApply = output.querySelector('article .source-links button');
    if (firstApply) updateProactiveGuidance(language, t.chooseNext, t.apply, '#benefit-results article .source-links button');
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
    add(panel, 'h4', t.applyHelp); const steps = add(panel, 'ol', ''); steps.className = 'application-steps';
    const benefit = add(steps, 'li', ''); add(benefit, 'strong', language === 'kn' ? '1. ಪ್ರಯೋಜನವನ್ನು ಅರ್ಥಮಾಡಿಕೊಳ್ಳಿ' : '1. Understand the benefit'); add(benefit, 'p', language === 'kn' ? record.summary_kn || record.summary : record.summary);
    const requirements = add(steps, 'li', ''); add(requirements, 'strong', language === 'kn' ? '2. ಅರ್ಹತಾ ನಿಯಮಗಳನ್ನು ಪರಿಶೀಲಿಸಿ' : '2. Check the eligibility requirements'); const requirementList = add(requirements, 'ul', ''); record.reasons.forEach(reason => add(requirementList, 'li', reason));
    const documentStep = add(steps, 'li', ''); add(documentStep, 'strong', language === 'kn' ? '3. ಬೇಕಾದ ದಾಖಲೆಗಳನ್ನು ನೋಡಿ' : '3. Review required documents');
    const list = documents[record.slug];
    if (!list) add(documentStep, 'p', t.documentsUnknown);
    else { const ul = add(documentStep, 'ul', ''); list.forEach(item => add(ul, 'li', item[language === 'kn' ? 2 : 1])); }
    const available = add(steps, 'li', ''); add(available, 'strong', language === 'kn' ? '4. ನಿಮ್ಮ ಬಳಿ ಇರುವ ದಾಖಲೆಗಳನ್ನು ಗುರುತಿಸಿ' : '4. Mark the documents you already have');
    if (!list) add(available, 'p', t.documentsUnknown);
    else { const checklist = add(available, 'fieldset', ''); add(checklist, 'legend', t.documents); list.forEach(item => { const label = add(checklist, 'label', ''); const check = add(label, 'input', ''); check.type = 'checkbox'; label.append(item[language === 'kn' ? 2 : 1]); }); }
    const missing = add(steps, 'li', ''); add(missing, 'strong', language === 'kn' ? '5. ಕಾಣೆಯಾದ ದಾಖಲೆಗಳನ್ನು ಪಡೆಯಿರಿ' : '5. Obtain missing documents'); add(missing, 'p', language === 'kn' ? 'ಪರಿಶೀಲಿಸಿದ ನಿರ್ದಿಷ್ಟ ಮಾಹಿತಿ ಇಲ್ಲದಿದ್ದರೆ ಅಧಿಕೃತ ಪೂರೈಕೆದಾರ ಅಥವಾ ಸಂಬಂಧಿತ ಸರ್ಕಾರಿ ಕಚೇರಿಯನ್ನು ಸಂಪರ್ಕಿಸಿ.' : 'Where specific verified instructions are unavailable, contact the official provider or responsible government office.');
    const process = add(steps, 'li', ''); add(process, 'strong', language === 'kn' ? '6. ಅರ್ಜಿ ವಿಧಾನವನ್ನು ಅರ್ಥಮಾಡಿಕೊಳ್ಳಿ' : '6. Understand how to apply'); add(process, 'p', t.applyText);
    const applyStep = add(steps, 'li', ''); add(applyStep, 'strong', language === 'kn' ? '7. ಅಧಿಕೃತ ಅರ್ಜಿ ಸ್ಥಳಕ್ಕೆ ಹೋಗಿ' : '7. Use the official application channel'); add(applyStep, 'p', t.officialStep); const official = add(applyStep, 'a', t.details + ' ↗'); official.href = record.source_url; official.target = '_blank'; official.rel = 'noopener noreferrer';
    const saveStep = add(steps, 'li', ''); add(saveStep, 'strong', language === 'kn' ? '8. ಉಳಿಸಿ ಅಥವಾ ಜ್ಞಾಪನೆ ಇಡಿ' : '8. Save or set a reminder'); add(saveStep, 'p', t.saveStep);
    const finalStep = add(steps, 'li', ''); add(finalStep, 'strong', language === 'kn' ? '9. ಅರ್ಜಿಯನ್ನು ಟ್ರ್ಯಾಕ್ ಮಾಡಿ' : '9. Track your application'); const track = add(finalStep, 'button', t.track); track.className = 'action'; track.onclick = async () => { track.disabled = true; const response = await fetch('/api/account', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'track', slug: record.slug, status: 'preparing' }) }); if (response.ok) location.hash = '#library/applications'; else { track.textContent = t.error; track.disabled = false; } };
    updateProactiveGuidance(language, language === 'kn' ? 'ಮೊದಲು ಬೇಕಾದ ದಾಖಲೆಗಳನ್ನು ಪರಿಶೀಲಿಸಿ. ನಂತರ ಅಧಿಕೃತ ಅರ್ಜಿ ವಿಧಾನವನ್ನು ಅನುಸರಿಸಿ.' : 'First check the documents you need. Then follow the verified application process.', language === 'kn' ? 'ಅರ್ಜಿ ಹಂತಗಳನ್ನು ನೋಡಿ' : 'Review application steps', '#benefit-results .apply-help');
  }
  document.querySelectorAll('[data-benefit-mode]').forEach(button => {
    button.onclick = () => { mode = button.dataset.benefitMode; answers = {}; document.querySelectorAll('[data-benefit-mode]').forEach(item => item.setAttribute('aria-pressed', String(item === button))); run(); };
  });
  const requestedMode = sessionStorage.getItem('cme-benefit-mode');
  if (['all', 'scholarship', 'scheme'].includes(requestedMode)) {
    sessionStorage.removeItem('cme-benefit-mode');
    document.querySelector(`[data-benefit-mode="${requestedMode}"]`)?.click();
  } else if (autoRun) document.querySelector('[data-benefit-mode="all"]')?.click();
}

function speak(text, language, rate = 1) {
  if (!('speechSynthesis' in window)) return;
  speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = language === 'kn' ? 'kn-IN' : 'en-IN'; utterance.rate = rate;
  speechSynthesis.speak(utterance);
}
