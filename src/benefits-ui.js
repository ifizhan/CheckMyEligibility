import { profileUrl } from './managed-profiles.js';
import { listen, speak } from './speech.js';
import { documents } from './documents.js';
import { documentPlanUrl } from './document-planning.js';
import { updateProactiveGuidance } from './proactive-guidance.js';
import { icon, routeGraphic } from './icons.js';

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
    <div class="route-hero"><div><h1 id="benefit-title">${t.title}</h1><p>${t.intro}</p></div>
      ${routeGraphic('profile', 'documents', 'search')}</div>
    <div class="benefit-options" role="group" aria-label="${t.title}">
      <button class="benefit-option" data-benefit-mode="all"><strong class="icon-label">${icon('explore')}${t.all}</strong><span>${language === 'kn' ? 'ವಿದ್ಯಾರ್ಥಿವೇತನ ಮತ್ತು ಯೋಜನೆಗಳು' : 'Check scholarships and government benefits with your current profile'}</span></button>
      <button class="benefit-option" data-benefit-mode="scholarship"><strong class="icon-label">${icon('scholarship')}${t.scholarship}</strong><span>${language === 'kn' ? 'ಶಿಕ್ಷಣ ಮತ್ತು ಆರ್ಥಿಕ ನೆರವು' : 'Education and financial support'}</span></button>
      <button class="benefit-option" data-benefit-mode="scheme"><strong class="icon-label">${icon('scheme')}${t.scheme}</strong><span>${language === 'kn' ? 'ಕೃಷಿ, ಉದ್ಯೋಗ, ಆರೋಗ್ಯ ಮತ್ತು ಇತರೆ' : 'Farming, work, health and more'}</span></button>
    </div>
    <div id="benefit-question" class="checker" hidden></div>
    <p id="benefit-status" role="status"></p><div id="benefit-results"></div>
  </section>`;
}

const add = (parent, tag, text) => { const node = document.createElement(tag); node.textContent = text; parent.append(node); return node; };

export function bindBenefits(language, autoRun = false, spoken = false, profileId) {
  const t = words[language];
  const status = document.querySelector('#benefit-status');
  const output = document.querySelector('#benefit-results');
  const questionBox = document.querySelector('#benefit-question');
  if (!status || !output || !questionBox) return;
  let mode = 'all';
  let answers = {};
  let lastData;
  let request;
  let openTrigger;
  async function run(moveFocus = false) {
    request?.abort();
    const controller = new AbortController();
    request = controller;
    status.textContent = t.working;
    output.setAttribute('aria-busy', 'true');
    output.replaceChildren();
    questionBox.hidden = true;
    try {
      const response = await fetch(profileUrl('/api/eligibility', profileId), { method: 'POST', signal: controller.signal, headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mode, answers: Object.fromEntries(Object.entries(answers).filter(([, value]) => value === 'yes' || value === 'no')) }) });
      if (response.status === 401) {
        status.textContent = language === 'kn' ? 'ಮತ್ತೆ ಸೈನ್ ಇನ್ ಮಾಡಿ.' : 'Your session expired. Sign in again to check your eligibility.';
        return;
      }
      if (!response.ok) throw new Error();
      const data = await response.json();
      if (request !== controller || !output.isConnected) return;
      lastData = data;
      status.textContent = '';
      paint(lastData.results);
      askNext(lastData.questions.find(question => answers[question.key] === undefined));
      if (moveFocus) {
        const next = questionBox.hidden ? output : questionBox.querySelector('h2');
        next.tabIndex = -1;
        next.focus();
      }
    } catch {
      if (!controller.signal.aborted && output.isConnected) {
        status.textContent = t.error;
        const retry = add(output, 'button', language === 'kn' ? 'ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ' : 'Try again');
        retry.className = 'secondary-action';
        retry.onclick = () => run(true);
      }
    } finally {
      if (request === controller) output.removeAttribute('aria-busy');
    }
  }
  function askNext(question) {
    questionBox.replaceChildren();
    if (!question) { questionBox.hidden = true; guideResults(); return; }
    questionBox.hidden = false;
    const heading = add(questionBox, 'h2', t.answer);
    heading.id = 'benefit-question-title';
    const questionText = language === 'kn' ? question.kn : question.en;
    add(questionBox, 'p', questionText);
    updateProactiveGuidance(language, questionText, t.answer, '#benefit-question-title', { activate: false, announce: spoken });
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
    const showResults = add(actions, 'button', language === 'kn' ? 'ಈಗಿನ ಫಲಿತಾಂಶಗಳನ್ನು ನೋಡಿ' : 'See results so far');
    showResults.className = 'secondary-action';
    showResults.onclick = () => {
      questionBox.hidden = true;
      output.tabIndex = -1;
      output.focus();
      guideResults();
    };
    const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (Recognition) {
      const voice = add(actions, 'button', language === 'kn' ? '🎙 ಮಾತನಾಡಿ ಉತ್ತರಿಸಿ' : '🎙 Answer by speaking');
      voice.className = 'secondary-action';
      voice.id = 'voice-benefit-answer';
      const feedback = add(questionBox, 'p', '');
      feedback.setAttribute('role', 'status');
      let pending;
      voice.onclick = () => listen(voice, language, heard => {
        const command = heard.toLowerCase().replace(/[.!?।]+$/u, '');
        if (pending && /^(confirm|ದೃಢೀಕರಿಸಿ)$/iu.test(command)) {
          answers[question.key] = pending;
          run();
          return;
        }
        if (/^(cancel|ರದ್ದುಮಾಡಿ)$/iu.test(command)) {
          pending = undefined;
          feedback.textContent = '';
          return;
        }
        pending = /^(yes|ಹೌದು)$/iu.test(command) ? 'yes' : /^(no|ಇಲ್ಲ)$/iu.test(command) ? 'no' : undefined;
        feedback.textContent = pending
          ? (language === 'kn' ? 'ಕೇಳಿದ್ದು: ' : 'I heard: ') + t[pending] + '. ' + (language === 'kn' ? 'ದೃಢೀಕರಿಸಿ ಎಂದು ಹೇಳಿ ಅಥವಾ ಉತ್ತರದ ಗುಂಡಿ ಒತ್ತಿ.' : 'Press the microphone again and say confirm, or press the matching answer.')
          : (language === 'kn' ? 'ಹೌದು ಅಥವಾ ಇಲ್ಲ ಎಂದು ಹೇಳಿ.' : 'Please say Yes or No.');
        speak(feedback.textContent, language);
      }, () => { feedback.textContent = language === 'kn' ? 'ಧ್ವನಿ ಉತ್ತರ ಲಭ್ಯವಿಲ್ಲ. ಗುಂಡಿ ಬಳಸಿ.' : 'Voice answering is unavailable. Use a button instead.'; });
    }
  }
  function paint(records) {
    output.replaceChildren();
    const openMatches = records.filter(record => record.availability === 'open' && record.eligibility_status === 'meets');
    const scholarshipCount = openMatches.filter(record => record.kind === 'scholarship').length;
    const schemeCount = openMatches.filter(record => record.kind === 'scheme').length;
    const summary = add(output, 'section', ''); summary.className = 'benefit-summary';
    add(summary, 'h2', openMatches.length ? t.found : t.empty); add(summary, 'p', `${scholarshipCount} ${language === 'kn' ? 'ವಿದ್ಯಾರ್ಥಿವೇತನ' : 'scholarship(s)'} · ${schemeCount} ${language === 'kn' ? 'ಸರ್ಕಾರಿ ಯೋಜನೆ' : 'government benefit(s)'}`);
    if (!records.length) {
      add(output, 'p', language === 'kn' ? 'ಈ ಪ್ರೊಫೈಲ್‌ಗೆ ಹೊಂದುವ ಅವಕಾಶಗಳು ಸಿಗಲಿಲ್ಲ. ನಿಮ್ಮ ವಿವರಗಳನ್ನು ಪರಿಶೀಲಿಸಿ ಅಥವಾ ಎಲ್ಲ ಅವಕಾಶಗಳನ್ನು ನೋಡಿ.' :
        'We found no matches for this profile in the current catalogue. Check your profile details or browse all opportunities.');
      const actions = add(output, 'div', '');
      actions.className = 'hero-actions';
      add(actions, 'a', language === 'kn' ? 'ನನ್ನ ವಿವರಗಳನ್ನು ಪರಿಶೀಲಿಸಿ' : 'Check my profile').href = '#profile';
      add(actions, 'a', language === 'kn' ? 'ಎಲ್ಲ ಅವಕಾಶಗಳನ್ನು ನೋಡಿ' : 'Browse all opportunities').href = '#explore';
    }
    const groups = [
      [record => record.availability === 'open' && record.eligibility_status === 'meets', t.meets],
      [record => record.availability === 'open' && ['may-qualify', 'information-needed'].includes(record.eligibility_status), t.may],
      [record => record.eligibility_status === 'future' && record.availability !== 'closed', t.future],
      [record => record.availability === 'closed', t.closedGroup],
      [record => record.availability === 'verify' && record.eligibility_status !== 'future', t.unknownDates]
    ];
    const kindGroups = [
      ['scholarship', scholarshipCount, language === 'kn' ? 'ನೀವು ಅರ್ಹರಾಗಿರುವ ವಿದ್ಯಾರ್ಥಿವೇತನಗಳು' : 'Scholarships you qualify for'],
      ['scheme', schemeCount, language === 'kn' ? 'ನೀವು ಅರ್ಹರಾಗಿರುವ ಸರ್ಕಾರಿ ಯೋಜನೆಗಳು' : 'Government schemes you qualify for']
    ];
    for (const [kind, count, heading] of kindGroups) {
      if (mode !== 'all' && mode !== kind) continue;
      const category = add(output, 'section', '');
      category.className = 'benefit-kind';
      add(category, 'h2', heading + ' · ' + count);
      const seen = new Set();
      for (const [matches, group] of groups) {
        const items = records.filter(record => record.kind === kind && !seen.has(record.slug) && matches(record));
        if (group === t.meets) items.sort((a, b) => (a.deadline || '9999').localeCompare(b.deadline || '9999'));
        if (!items.length) continue;
        items.forEach(record => seen.add(record.slug));
        const section = add(category, 'section', '');
        section.className = 'benefit-result-group';
        add(section, 'h3', group);
        const grid = add(section, 'div', '');
        grid.className = 'sources';
        for (const record of items) paintCard(grid, record);
      }
    }
    add(output, 'p', t.disclaimer).className = 'privacy benefit-disclaimer';
  }
  function guideResults() {
    const action = '[data-voice-action="apply"]';
    if (output.querySelector(action)) updateProactiveGuidance(language, t.chooseNext, t.apply, '#benefit-results ' + action, { announce: spoken });
    else updateProactiveGuidance(language, t.empty, language === 'kn' ? 'ಇತರ ಅವಕಾಶಗಳನ್ನು ನೋಡಿ' : 'Explore opportunities', 'nav a[href="#explore"]', { announce: spoken });
  }
  function paintCard(parent, record) {
    const card = add(parent, 'article', '');
    card.id = 'match-' + record.slug;
    const category = add(card, 'p', (record.kind === 'scheme' ? t.schemeType : t.scholarshipType) + ' · ' + t[record.availability]);
    category.className = 'catalog-category icon-label';
    category.insertAdjacentHTML('afterbegin', icon(record.kind === 'scheme' ? 'scheme' : 'scholarship'));
    add(card, 'h3', record.title);
    add(card, 'p', record.provider);
    add(card, 'p', language === 'kn' ? record.summary_kn || record.summary : record.summary);
    add(card, 'p', t.verified + ': ' + record.last_verified_on + (record.deadline ? ' · ' + t.deadline + ': ' + record.deadline : ''));
    const explanation = add(card, 'details', '');
    explanation.className = 'eligibility-explanation';
    explanation.open = true;
    add(explanation, 'summary', t.why);
    const conditions = add(explanation, 'ul', '');
    const kn = language === 'kn';
    function condition(reason, outcome, label) {
      const item = add(conditions, 'li', '');
      item.dataset.outcome = outcome;
      add(item, 'strong', label);
      add(item, 'span', reason);
    }
    for (const reason of record.reasons) {
      if (!record.rule_based) condition(reason, 'unknown', kn ? 'ನಿರ್ಧರಿಸಲಾಗಿಲ್ಲ' : 'Unable to determine');
      else if (reason.startsWith('Not currently met: ')) condition(reason.slice('Not currently met: '.length), 'unmet', kn ? 'ಷರತ್ತು ಪೂರೈಸಿಲ್ಲ' : 'Requirement not satisfied');
      else condition(reason, 'met', kn ? 'ಷರತ್ತು ಪೂರೈಸಿದೆ' : 'Requirement satisfied');
    }
    for (const item of record.missing) condition(item, 'missing', kn ? 'ಹೆಚ್ಚಿನ ಮಾಹಿತಿ ಬೇಕು' : 'More information required');
    const actions = add(card, 'div', '');
    actions.className = 'source-links';
    const official = add(actions, 'a', t.details + ' ↗');
    official.href = record.source_url; official.target = '_blank'; official.rel = 'noopener noreferrer';
    const apply = add(actions, 'button', t.apply);
    apply.className = 'secondary-action';
    apply.dataset.voiceAction = 'apply';
    apply.setAttribute('aria-expanded', 'false');
    apply.onclick = () => showApply(card, record, apply);
    const prepare = add(actions, 'a', kn ? 'ಬೇಕಾದ ದಾಖಲೆಗಳನ್ನು ಸಿದ್ಧಪಡಿಸಿ' : 'Prepare your required documents');
    prepare.href = documentPlanUrl(record.slug);
    const save = add(actions, 'button', t.save);
    save.className = 'secondary-action';
    save.dataset.voiceAction = 'save';
    save.onclick = async () => {
      save.disabled = true;
      try {
        await updateLibrary({ action: 'save', slug: record.slug });
        save.textContent = t.saved;
        updateProactiveGuidance(language, t.saveStep, t.reminder, '#' + CSS.escape(card.id) + ' [data-voice-action=reminder]', { announce: spoken });
      } catch {
        status.textContent = t.error;
        save.disabled = false;
      }
    };
    const reminder = add(actions, 'button', t.reminder);
    reminder.className = 'secondary-action';
    reminder.dataset.voiceAction = 'reminder';
    reminder.setAttribute('aria-expanded', 'false');
    reminder.onclick = () => {
      const form = card.querySelector('.benefit-reminder') || reminderForm(card, record, reminder);
      form.hidden = false;
      reminder.setAttribute('aria-expanded', 'true');
      form.querySelector('input').focus();
    };
    if (window.speechSynthesis) {
      const read = add(actions, 'button', t.listen);
      read.className = 'secondary-action';
      read.onclick = () => speak([record.title, ...record.reasons, language === 'kn' ? record.summary_kn || record.summary : record.summary].join('. '), language);
    }
  }
  async function updateLibrary(payload) {
    const response = await fetch(profileUrl('/api/account', profileId), {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    if (!response.ok) throw new Error();
  }
  function reminderForm(card, record, trigger) {
    const form = add(card, 'form', '');
    form.className = 'benefit-reminder';
    const label = add(form, 'label', language === 'kn' ? 'ಜ್ಞಾಪನೆಯ ದಿನಾಂಕ' : 'Reminder date');
    const date = add(label, 'input', '');
    date.type = 'date';
    date.required = true;
    date.min = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Kolkata' }).format(new Date());
    const actions = add(form, 'div', '');
    actions.className = 'source-links';
    const save = add(actions, 'button', t.reminder);
    save.type = 'submit';
    save.className = 'action';
    const cancel = add(actions, 'button', language === 'kn' ? 'ರದ್ದುಮಾಡಿ' : 'Cancel');
    cancel.type = 'button';
    cancel.className = 'secondary-action';
    const close = () => {
      form.hidden = true;
      trigger.setAttribute('aria-expanded', 'false');
      trigger.focus();
    };
    cancel.onclick = close;
    form.onsubmit = async event => {
      event.preventDefault();
      if (save.disabled) return;
      const reminder = date.value;
      save.disabled = true;
      try {
        await updateLibrary({ action: 'save', slug: record.slug });
        await updateLibrary({ action: 'reminder', slug: record.slug, reminder });
        if (!form.isConnected) return;
        close();
        status.textContent = language === 'kn' ? 'ಜ್ಞಾಪನೆ ಉಳಿಸಲಾಗಿದೆ.' : 'Reminder saved.';
        if (spoken) speak(status.textContent, language);
      } catch {
        status.textContent = t.error;
      } finally {
        save.disabled = false;
      }
    };
    return form;
  }
  function showApply(card, record, trigger) {
    const open = output.querySelector('.apply-help');
    if (open) {
      open.closest('article').querySelector('[data-voice-action="apply"]').setAttribute('aria-expanded', 'false');
      open.remove();
      if (trigger === openTrigger) { guideResults(); trigger.focus(); return; }
    }
    openTrigger = trigger;
    trigger.setAttribute('aria-expanded', 'true');
    const panel = add(card, 'section', '');
    panel.className = 'apply-help';
    add(panel, 'h4', t.applyHelp); const steps = add(panel, 'ol', ''); steps.className = 'application-steps';
    const benefit = add(steps, 'li', ''); add(benefit, 'strong', language === 'kn' ? '1. ಪ್ರಯೋಜನವನ್ನು ಅರ್ಥಮಾಡಿಕೊಳ್ಳಿ' : '1. Understand the benefit'); add(benefit, 'p', language === 'kn' ? record.summary_kn || record.summary : record.summary);
    const requirements = add(steps, 'li', ''); add(requirements, 'strong', language === 'kn' ? '2. ಅರ್ಹತಾ ನಿಯಮಗಳನ್ನು ಪರಿಶೀಲಿಸಿ' : '2. Check the eligibility requirements'); const requirementList = add(requirements, 'ul', ''); record.reasons.forEach(reason => add(requirementList, 'li', reason));
    const documentStep = add(steps, 'li', ''); add(documentStep, 'strong', language === 'kn' ? '3. ಬೇಕಾದ ದಾಖಲೆಗಳನ್ನು ನೋಡಿ' : '3. Review required documents');
    const documentLink = add(documentStep, 'a', language === 'kn' ? 'ಬೇಕಾದ ದಾಖಲೆಗಳನ್ನು ಸಿದ್ಧಪಡಿಸಿ' : 'Prepare your required documents');
    documentLink.href = documentPlanUrl(record.slug);
    const list = documents[record.slug];
    if (!list) add(documentStep, 'p', t.documentsUnknown);
    else { const ul = add(documentStep, 'ul', ''); list.forEach(item => add(ul, 'li', item[language === 'kn' ? 2 : 1])); }
    const available = add(steps, 'li', ''); add(available, 'strong', language === 'kn' ? '4. ನಿಮ್ಮ ಬಳಿ ಇರುವ ದಾಖಲೆಗಳನ್ನು ಗುರುತಿಸಿ' : '4. Mark the documents you already have');
    const checklistChanges = Object.create(null);
    if (!list) add(available, 'p', t.documentsUnknown);
    else {
      const checklist = add(available, 'fieldset', '');
      add(checklist, 'legend', t.documents);
      const checks = new Map();
      for (const [key, en, kn] of list) {
        const label = add(checklist, 'label', '');
        const check = add(label, 'input', '');
        check.type = 'checkbox';
        label.append(language === 'kn' ? kn : en);
        checks.set(key, check);
        check.onchange = () => { checklistChanges[key] = check.checked; };
      }
      fetch(profileUrl('/api/account?view=library', profileId)).then(async response => {
        if (!response.ok) return;
        const { entries } = await response.json();
        const saved = entries.find(entry => entry.slug === record.slug)?.documents;
        for (const [key, check] of checks) {
          if (!Object.hasOwn(checklistChanges, key)) check.checked = Boolean(saved?.[key]);
        }
      }).catch(() => {});
    }
    const missing = add(steps, 'li', ''); add(missing, 'strong', language === 'kn' ? '5. ಕಾಣೆಯಾದ ದಾಖಲೆಗಳನ್ನು ಪಡೆಯಿರಿ' : '5. Obtain missing documents'); add(missing, 'p', language === 'kn' ? 'ಪರಿಶೀಲಿಸಿದ ನಿರ್ದಿಷ್ಟ ಮಾಹಿತಿ ಇಲ್ಲದಿದ್ದರೆ ಅಧಿಕೃತ ಪೂರೈಕೆದಾರ ಅಥವಾ ಸಂಬಂಧಿತ ಸರ್ಕಾರಿ ಕಚೇರಿಯನ್ನು ಸಂಪರ್ಕಿಸಿ.' : 'Where specific verified instructions are unavailable, contact the official provider or responsible government office.');
    const process = add(steps, 'li', ''); add(process, 'strong', language === 'kn' ? '6. ಅರ್ಜಿ ವಿಧಾನವನ್ನು ಅರ್ಥಮಾಡಿಕೊಳ್ಳಿ' : '6. Understand how to apply'); add(process, 'p', t.applyText);
    const applyStep = add(steps, 'li', ''); add(applyStep, 'strong', language === 'kn' ? '7. ಅಧಿಕೃತ ಅರ್ಜಿ ಸ್ಥಳಕ್ಕೆ ಹೋಗಿ' : '7. Use the official application channel'); add(applyStep, 'p', t.officialStep); const official = add(applyStep, 'a', t.details + ' ↗'); official.href = record.source_url; official.target = '_blank'; official.rel = 'noopener noreferrer';
    const saveStep = add(steps, 'li', ''); add(saveStep, 'strong', language === 'kn' ? '8. ಉಳಿಸಿ ಅಥವಾ ಜ್ಞಾಪನೆ ಇಡಿ' : '8. Save or set a reminder'); add(saveStep, 'p', t.saveStep);
    const finalStep = add(steps, 'li', '');
    add(finalStep, 'strong', language === 'kn' ? '9. ಅರ್ಜಿಯನ್ನು ಟ್ರ್ಯಾಕ್ ಮಾಡಿ' : '9. Track your application');
    add(finalStep, 'p', language === 'kn' ? 'ನೀವು ಗುರುತಿಸಿದ ದಾಖಲೆಗಳನ್ನು ಉಳಿಸಿ ಮತ್ತು ನನ್ನ ಅರ್ಜಿಗಳನ್ನು ತೆರೆಯಿರಿ.' : 'Save your document checklist and open My Applications.');
    const track = add(finalStep, 'button', t.track);
    track.className = 'action';
    track.dataset.trackApplication = '';
    track.onclick = async () => {
      track.disabled = true;
      try {
        await updateLibrary({ action: 'start-tracking', slug: record.slug, checklist: checklistChanges });
        if (track.isConnected) location.hash = '#library/applications';
      } catch {
        track.disabled = false;
        status.textContent = t.error;
      }
    };
    const cardSave = card.querySelector('[data-voice-action="save"]');
    const cardReminder = card.querySelector('[data-voice-action="reminder"]');
    for (const [label, action] of [[t.save, cardSave], [t.reminder, cardReminder]]) {
      const button = add(saveStep, 'button', label);
      button.className = 'secondary-action';
      button.onclick = () => action.click();
    }
    const progress = document.createElement('p');
    progress.setAttribute('role', 'status');
    steps.before(progress);
    const controls = add(panel, 'div', '');
    controls.className = 'source-links';
    const previous = add(controls, 'button', language === 'kn' ? 'ಹಿಂದೆ' : 'Back');
    previous.className = 'secondary-action apply-previous';
    const next = add(controls, 'button', language === 'kn' ? 'ಮುಂದೆ' : 'Next step');
    next.className = 'action apply-next';
    const read = add(controls, 'button', t.listen);
    read.className = 'secondary-action';
    read.hidden = !window.speechSynthesis;
    const items = [...steps.children];
    let index = 0;
    function showStep() {
      const current = items[index];
      items.forEach((item, position) => { item.hidden = position !== index; });
      steps.start = index + 1;
      progress.textContent = language === 'kn' ? 'ಹಂತ ' + (index + 1) + ' / ' + items.length : 'Step ' + (index + 1) + ' of ' + items.length;
      previous.disabled = index === 0;
      next.hidden = index === items.length - 1;
      current.tabIndex = -1;
      current.focus();
      const message = current.querySelector('strong').textContent;
      updateProactiveGuidance(language, message, next.hidden ? t.track : next.textContent, next.hidden ? '.apply-help li:not([hidden]) button' : '.apply-next');
      if (spoken) speak(current.innerText, language);
    }
    previous.onclick = () => { index -= 1; showStep(); };
    next.onclick = () => { index += 1; showStep(); };
    read.onclick = () => speak(items[index].innerText, language);
    showStep();

  }
  document.querySelectorAll('[data-benefit-mode]').forEach(button => {
    button.onclick = event => { mode = button.dataset.benefitMode; answers = {}; document.querySelectorAll('[data-benefit-mode]').forEach(item => item.setAttribute('aria-pressed', String(item === button))); run(event.isTrusted); };
  });
  const requestedMode = sessionStorage.getItem('cme-benefit-mode');
  if (['all', 'scholarship', 'scheme'].includes(requestedMode)) {
    sessionStorage.removeItem('cme-benefit-mode');
    document.querySelector(`[data-benefit-mode="${requestedMode}"]`)?.click();
  } else if (autoRun) document.querySelector('[data-benefit-mode="all"]')?.click();
}
