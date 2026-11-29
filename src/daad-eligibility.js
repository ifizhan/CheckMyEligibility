import { evaluateRules } from './eligibility-rules.js';
import { eligibilityCopy } from './eligibility.js';

export const daadSource = 'https://www2.daad.de/deutschland/stipendium/datenbank/en/21148-scholarship-database/?detail=50076777';
export const daadDeadlines = 'https://static.daad.de/media/daad_de/pdfs_nicht_barrierefrei/in-deutschland-studieren-forschen-lehren/daad_epos_deadlines.pdf';
export const daadRules = {
  version: 'daad-epos-2027-28-v1',
  verified: '2026-11-28',
  conditions: [
    ['country', 'yes', 'Your country appears in DAAD’s eligible-country list.', 'ನಿಮ್ಮ ದೇಶ DAAD ಅರ್ಹ ದೇಶಗಳ ಪಟ್ಟಿಯಲ್ಲಿದೆ.'],
    ['degree', 'yes', 'You hold a bachelor’s degree in a subject related to your selected programme.', 'ಆಯ್ದ ಕಾರ್ಯಕ್ರಮಕ್ಕೆ ಸಂಬಂಧಿಸಿದ ವಿಷಯದಲ್ಲಿ ಪದವಿ ಪಡೆದಿದ್ದೀರಿ.'],
    ['experience', 'yes', 'You have at least two years of related work experience after your first degree by the application deadline.', 'ಅರ್ಜಿ ಕೊನೆಯ ದಿನಾಂಕಕ್ಕೆ ಮೊದಲ ಪದವಿಯ ನಂತರ ಕನಿಷ್ಠ ಎರಡು ವರ್ಷ ಸಂಬಂಧಿತ ಕೆಲಸದ ಅನುಭವ ಹೊಂದಿದ್ದೀರಿ.'],
    ['results', 'yes', 'Your first degree results place you in the top third.', 'ಮೊದಲ ಪದವಿಯ ಫಲಿತಾಂಶದಲ್ಲಿ ನೀವು ಉನ್ನತ ಮೂರನೇ ಭಾಗದಲ್ಲಿದ್ದೀರಿ.']
  ]
};

export const erasmusSource = 'https://erasmus-plus.ec.europa.eu/opportunities/individuals/students/erasmus-mundus-joint-masters';
export const erasmusRules = {
  version: 'erasmus-mundus-v1',
  verified: '2026-11-29',
  conditions: [
    ['degree', 'yes', 'You hold a bachelor’s degree, are in your final year, or have an officially recognised equivalent qualification.', 'ನೀವು ಸ್ನಾತಕ ಪದವಿ ಪಡೆದಿದ್ದೀರಿ, ಅಂತಿಮ ವರ್ಷದಲ್ಲಿದ್ದೀರಿ ಅಥವಾ ಅಧಿಕೃತವಾಗಿ ಮಾನ್ಯತೆ ಪಡೆದ ಸಮಾನ ಅರ್ಹತೆಯನ್ನು ಹೊಂದಿದ್ದೀರಿ.'],
    ['completion', 'yes', 'You will meet the degree or recognised equivalent requirement before your chosen master’s programme starts.', 'ಆಯ್ದ ಸ್ನಾತಕೋತ್ತರ ಕಾರ್ಯಕ್ರಮ ಆರಂಭವಾಗುವ ಮೊದಲು ಪದವಿ ಅಥವಾ ಮಾನ್ಯತೆ ಪಡೆದ ಸಮಾನ ಅರ್ಹತೆಯನ್ನು ಪೂರೈಸುತ್ತೀರಿ.']
  ]
};

export function erasmusSection(language) {
  return postgraduateSection(language, 'erasmus', 'Erasmus Mundus Joint Masters', erasmusRules, erasmusSource, [
    'Check your chosen programme for its application deadline, documents and scholarship availability.',
    'ಅರ್ಜಿ ಕೊನೆಯ ದಿನಾಂಕ, ದಾಖಲೆಗಳು ಮತ್ತು ವಿದ್ಯಾರ್ಥಿವೇತನ ಲಭ್ಯತೆಗಾಗಿ ಆಯ್ದ ಕಾರ್ಯಕ್ರಮದ ಮಾಹಿತಿಯನ್ನು ಪರಿಶೀಲಿಸಿ.'
  ]);
}

export function daadSection(language) {
  return postgraduateSection(language, 'daad', 'DAAD EPOS', daadRules, daadSource, [
    'Check the selected course’s language requirements and deadline in the DAAD listing.',
    'ಆಯ್ದ ಕೋರ್ಸ್‌ನ ಭಾಷಾ ನಿಯಮಗಳು ಮತ್ತು ಅರ್ಜಿ ದಿನಾಂಕಗಳನ್ನು DAAD ಪಟ್ಟಿಯಲ್ಲಿ ಪರಿಶೀಲಿಸಿ.'
  ], daadDeadlines);
}

function postgraduateSection(language, id, title, rules, source, description, deadlines) {
  const t = eligibilityCopy[language];
  const kn = language === 'kn';
  return `<section id="${id}-eligibility" class="discovery eligibility"><h2>${title}</h2><article>
    <p>${description[kn ? 1 : 0]}</p>
    <form id="${id}-form"><div class="questions">${rules.conditions.map(([key, , en, kannada]) =>
      `<div><label for="${id}-${key}">${kn ? kannada : en}</label><select id="${id}-${key}" name="${key}">${['', 'yes', 'no'].map((value, i) =>
      `<option value="${value}">${t.options[i]}</option>`).join('')}</select></div>`).join('')}</div>
    <button class="action" type="submit">${t.action}</button></form>
    <div id="${id}-result" aria-live="polite"></div>
    <div class="source-links"><a href="${source}" target="_blank" rel="noopener noreferrer">${t.rules} ↗</a>
    ${deadlines ? `<a href="${deadlines}" target="_blank" rel="noopener noreferrer">${kn ? 'ಕೋರ್ಸ್‌ಗಳು ಮತ್ತು ಕೊನೆಯ ದಿನಾಂಕಗಳು' : 'Courses and deadlines'} ↗</a>` : ''}</div>
  </article></section>`;
}

export function bindPostgraduateChecks(language) {
  bindPostgraduate(language, 'daad', daadRules);
  bindPostgraduate(language, 'erasmus', erasmusRules);
}

function bindPostgraduate(language, id, rules) {
  const t = eligibilityCopy[language];
  const form = document.querySelector(`#${id}-form`);
  form.onsubmit = event => {
    event.preventDefault();
    const result = evaluateRules(rules.conditions, Object.fromEntries(new FormData(form)));
    const title = document.createElement('h3');
    title.className = { met: 'clear', unmet: 'high', missing: 'caution' }[result.status];
    title.textContent = result.status === 'met' ? (language === 'kn' ? 'ಕೋರ್ಸ್‌ನ ಅಧಿಕೃತ ಪರಿಶೀಲನೆ ಅಗತ್ಯ' : 'Course verification required') : t.result[result.status];
    const list = document.createElement('ul');
    result.outcomes.forEach((outcome, index) => {
      const item = document.createElement('li');
      item.textContent = t.labels[outcome] + ' — ' + rules.conditions[index][language === 'kn' ? 3 : 2];
      list.append(item);
    });
    document.querySelector(`#${id}-result`).replaceChildren(title, list);
  };
}
