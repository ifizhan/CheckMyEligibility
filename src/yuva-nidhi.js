const source = 'https://cdnbbsr.s3waas.gov.in/s3ec02640258597cbc50037072712f964c/uploads/2025/07/2025071013.pdf';
const content = {
  en: {
    name: 'Yuva Nidhi pre-check', intro: 'Screen against the published 2022–23 cohort rules. Verify current cohort dates and additional conditions with Karnataka’s official portal.',
    questions: ['Are you a permanent resident of Karnataka?', 'Did you complete a degree or diploma in the 2022–23 academic year?',
      'Were you unemployed for at least 180 days after qualifying?', 'Are you currently pursuing further education?'],
    options: ['Not sure', 'Yes', 'No'], button: 'Check Yuva Nidhi', guide: 'Published eligibility reference', portal: 'Karnataka official portal',
    results: ['One or more screened criteria are unmet.', 'More answers are needed.', 'The screened criteria match. Eligibility still requires official verification.'],
    labels: ['Unmet', 'Answer needed', 'Met']
  },
  kn: {
    name: 'ಯುವ ನಿಧಿ ಪ್ರಾಥಮಿಕ ಪರಿಶೀಲನೆ', intro: '2022–23ರ ಪ್ರಕಟಿತ ನಿಯಮಗಳನ್ನು ಪರಿಶೀಲಿಸಿ. ಪ್ರಸ್ತುತ ಅರ್ಹತಾ ವರ್ಷದ ವಿವರ ಮತ್ತು ಇತರ ಷರತ್ತುಗಳಿಗಾಗಿ ಅಧಿಕೃತ ಪೋರ್ಟಲ್ ನೋಡಿ.',
    questions: ['ನೀವು ಕರ್ನಾಟಕದ ಖಾಯಂ ನಿವಾಸಿಯೇ?', '2022–23ರ ಶೈಕ್ಷಣಿಕ ವರ್ಷದಲ್ಲಿ ಪದವಿ ಅಥವಾ ಡಿಪ್ಲೊಮಾ ಪೂರ್ಣಗೊಳಿಸಿದ್ದೀರಾ?',
      'ಪದವಿ ಅಥವಾ ಡಿಪ್ಲೊಮಾ ನಂತರ ಕನಿಷ್ಠ 180 ದಿನ ನಿರುದ್ಯೋಗಿಯಾಗಿದ್ದೀರಾ?', 'ಪ್ರಸ್ತುತ ನೀವು ಉನ್ನತ ಶಿಕ್ಷಣ ಪಡೆಯುತ್ತಿದ್ದೀರಾ?'],
    options: ['ಖಚಿತವಿಲ್ಲ', 'ಹೌದು', 'ಇಲ್ಲ'], button: 'ಯುವ ನಿಧಿ ಪರಿಶೀಲಿಸಿ', guide: 'ಪ್ರಕಟಿತ ಅರ್ಹತಾ ಮಾಹಿತಿ', portal: 'ಕರ್ನಾಟಕದ ಅಧಿಕೃತ ಪೋರ್ಟಲ್',
    results: ['ಒಂದು ಅಥವಾ ಹೆಚ್ಚು ಮಾನದಂಡಗಳು ಪೂರೈಸಿಲ್ಲ.', 'ಹೆಚ್ಚಿನ ಉತ್ತರಗಳು ಬೇಕಾಗಿವೆ.', 'ಪರಿಶೀಲಿಸಿದ ಮಾನದಂಡಗಳು ಹೊಂದಿವೆ. ಅಧಿಕೃತ ದೃಢೀಕರಣ ಅಗತ್ಯ.'],
    labels: ['ಪೂರೈಸಿಲ್ಲ', 'ಉತ್ತರ ಬೇಕಿದೆ', 'ಪೂರೈಸಿದೆ']
  }
};

export function yuvaSection(language) {
  const t = content[language];
  return `<section class="discovery" id="yuva-eligibility"><h2>${t.name}</h2><article>
    <p>${t.intro}</p><form id="yuva-form"><div class="questions">${t.questions.map((question, i) =>
      `<div><label for="yuva-${i}">${question}</label><select name="answer${i}" id="yuva-${i}">${['', 'yes', 'no'].map((value, j) =>
        `<option value="${value}">${t.options[j]}</option>`).join('')}</select></div>`).join('')}</div>
    <button class="action" type="submit">${t.button}</button></form>
    <div id="yuva-result" aria-live="polite"></div>
    <div class="source-links"><a href="${source}" target="_blank" rel="noopener noreferrer">${t.guide} ↗</a>
    <a href="https://sevasindhu.karnataka.gov.in/" target="_blank" rel="noopener noreferrer">${t.portal} ↗</a></div>
  </article></section>`;
}

export function bindYuva(language) {
  const t = content[language];
  const form = document.querySelector('#yuva-form');
  form.onsubmit = event => {
    event.preventDefault();
    const expected = ['yes', 'yes', 'yes', 'no'];
    const answers = [...new FormData(form).values()];
    const outcomes = expected.map((value, i) => !answers[i] ? 1 : answers[i] === value ? 2 : 0);
    const status = Math.min(...outcomes);
    const heading = document.createElement('p');
    heading.className = ['high', 'caution', 'clear'][status];
    heading.textContent = t.results[status];
    const list = document.createElement('ul');
    for (const [i, status] of outcomes.entries()) {
      const item = document.createElement('li');
      item.textContent = t.labels[status] + ' — ' + t.questions[i];
      list.append(item);
    }
    document.querySelector('#yuva-result').replaceChildren(heading, list);
  };
}
