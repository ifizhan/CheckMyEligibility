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

export function daadSection(language) {
  const t = eligibilityCopy[language];
  const kn = language === 'kn';
  return `<section id="daad-eligibility" class="discovery eligibility"><h2>DAAD EPOS</h2><article>
    <p>${kn ? 'ಆಯ್ದ ಕೋರ್ಸ್‌ನ ಭಾಷಾ ನಿಯಮಗಳು ಮತ್ತು ಅರ್ಜಿ ದಿನಾಂಕಗಳನ್ನು DAAD ಪಟ್ಟಿಯಲ್ಲಿ ಪರಿಶೀಲಿಸಿ.' : 'Check the selected course’s language requirements and deadline in the DAAD listing.'}</p>
    <form id="daad-form"><div class="questions">${daadRules.conditions.map(([key, , en, kannada]) =>
      `<div><label for="daad-${key}">${kn ? kannada : en}</label><select id="daad-${key}" name="${key}">${['', 'yes', 'no'].map((value, i) =>
      `<option value="${value}">${t.options[i]}</option>`).join('')}</select></div>`).join('')}</div>
    <button class="action" type="submit">${t.action}</button></form>
    <div id="daad-result" aria-live="polite"></div>
    <div class="source-links"><a href="${daadSource}" target="_blank" rel="noopener noreferrer">${t.rules} ↗</a>
    <a href="${daadDeadlines}" target="_blank" rel="noopener noreferrer">${kn ? 'ಕೋರ್ಸ್‌ಗಳು ಮತ್ತು ಕೊನೆಯ ದಿನಾಂಕಗಳು' : 'Courses and deadlines'} ↗</a></div>
  </article></section>`;
}

export function bindDaad(language) {
  const t = eligibilityCopy[language];
  const form = document.querySelector('#daad-form');
  form.onsubmit = event => {
    event.preventDefault();
    const result = evaluateRules(daadRules.conditions, Object.fromEntries(new FormData(form)));
    const title = document.createElement('h3');
    title.className = { met: 'clear', unmet: 'high', missing: 'caution' }[result.status];
    title.textContent = result.status === 'met' ? (language === 'kn' ? 'ಕೋರ್ಸ್‌ನ ಅಧಿಕೃತ ಪರಿಶೀಲನೆ ಅಗತ್ಯ' : 'Course verification required') : t.result[result.status];
    const list = document.createElement('ul');
    result.outcomes.forEach((outcome, index) => {
      const item = document.createElement('li');
      item.textContent = t.labels[outcome] + ' — ' + daadRules.conditions[index][language === 'kn' ? 3 : 2];
      list.append(item);
    });
    document.querySelector('#daad-result').replaceChildren(title, list);
  };
}
