export const guidelines = 'https://www.education.gov.in/sites/upload_files/mhrd/files/upload_document/PM_USP_CSSS_guidelines_updated.pdf';
export const faq = 'https://www.education.gov.in/sites/upload_files/mhrd/files/upload_document/FAQs_PM_USP2526.pdf';

const checks = [
  ['board', 'yes', 'Listed above the 80th percentile by your Class XII board for your stream', '12ನೇ ತರಗತಿಯ ನಿಮ್ಮ ವಿಭಾಗದಲ್ಲಿ ಮಂಡಳಿಯ 80ನೇ ಪರ್ಸೆಂಟೈಲ್‌ಗಿಂತ ಮೇಲಿನ ಪಟ್ಟಿಯಲ್ಲಿದ್ದೀರಿ'],
  ['recent', 'yes', 'Completed Class XII in the previous academic year without a gap', 'ವಿರಾಮವಿಲ್ಲದೆ ಹಿಂದಿನ ಶೈಕ್ಷಣಿಕ ವರ್ಷದಲ್ಲಿ 12ನೇ ತರಗತಿಯನ್ನು ಪೂರ್ಣಗೊಳಿಸಿದ್ದೀರಿ'],
  ['degree', 'yes', 'Enrolled in the first year of a regular undergraduate degree', 'ನಿಯಮಿತ ಪದವಿ ಕೋರ್ಸ್‌ನ ಮೊದಲ ವರ್ಷಕ್ಕೆ ದಾಖಲಾಗಿದ್ದೀರಿ'],
  ['recognized', 'yes', 'Institution is recognized by the relevant regulator', 'ಸಂಸ್ಥೆಗೆ ಸಂಬಂಧಿತ ನಿಯಂತ್ರಕ ಸಂಸ್ಥೆಯ ಮಾನ್ಯತೆ ಇದೆ'],
  ['income', 'yes', 'Annual gross family income is ₹4,50,000 or less', 'ಕುಟುಂಬದ ವಾರ್ಷಿಕ ಒಟ್ಟು ಆದಾಯ ₹4,50,000 ಅಥವಾ ಅದಕ್ಕಿಂತ ಕಡಿಮೆ'],
  ['other', 'no', 'Currently receiving another scholarship, fee waiver, or fee reimbursement', 'ಪ್ರಸ್ತುತ ಮತ್ತೊಂದು ವಿದ್ಯಾರ್ಥಿವೇತನ, ಶುಲ್ಕ ವಿನಾಯಿತಿ ಅಥವಾ ಶುಲ್ಕ ಮರುಪಾವತಿ ಪಡೆಯುತ್ತಿದ್ದೀರಿ']
];

export function evaluateEligibility(answers) {
  const outcomes = checks.map(([key, expected]) => {
    const answer = answers[key];
    return answer !== 'yes' && answer !== 'no' ? 'missing' : answer === expected ? 'met' : 'unmet';
  });
  return { outcomes, status: outcomes.includes('unmet') ? 'unmet' : outcomes.includes('missing') ? 'missing' : 'met' };
}

export const eligibilityCopy = {
  en: {
    action: 'Check eligibility', title: 'Find scholarships and schemes', intro: 'Check the published requirements for a scholarship and explore official opportunities for students and Karnataka residents.',
    name: 'PM-USP Central Sector Scholarship', fresh: 'Fresh application pre-check', privacy: 'Your answers stay in this tab. Check the current application cycle on the official portal.',
    options: ['Not sure', 'Yes', 'No'], result: { met: 'Potentially eligible based on your answers', unmet: 'One or more requirements are not met', missing: 'Insufficient information' },
    labels: { met: 'Requirement met', unmet: 'Requirement not met', missing: 'Answer needed' },
    documents: 'Have your Class XII marksheet and family income certificate ready. Category or disability certificates apply where relevant.',
    next: 'Confirm your board listing and the latest rules with the official portal. The provider makes the final selection.',
    rules: 'Official guidelines', faq: 'Fresh application FAQ (2025–26)', apply: 'Visit National Scholarship Portal'
  },
  kn: {
    action: 'ಅರ್ಹತೆ ಪರಿಶೀಲಿಸಿ', title: 'ವಿದ್ಯಾರ್ಥಿವೇತನ ಮತ್ತು ಯೋಜನೆಗಳನ್ನು ಹುಡುಕಿ', intro: 'ವಿದ್ಯಾರ್ಥಿವೇತನದ ಪ್ರಕಟಿತ ಅರ್ಹತಾ ಮಾನದಂಡಗಳನ್ನು ಪರಿಶೀಲಿಸಿ. ವಿದ್ಯಾರ್ಥಿಗಳು ಮತ್ತು ಕರ್ನಾಟಕದ ನಿವಾಸಿಗಳಿಗಾಗಿ ಅಧಿಕೃತ ಅವಕಾಶಗಳನ್ನು ನೋಡಿ.',
    name: 'ಪಿಎಂ-ಯುಎಸ್‌ಪಿ ಕೇಂದ್ರ ವಲಯ ವಿದ್ಯಾರ್ಥಿವೇತನ', fresh: 'ಹೊಸ ಅರ್ಜಿಗೆ ಪ್ರಾಥಮಿಕ ಪರಿಶೀಲನೆ', privacy: 'ನಿಮ್ಮ ಉತ್ತರಗಳು ಈ ಟ್ಯಾಬ್‌ನಲ್ಲೇ ಇರುತ್ತವೆ. ಪ್ರಸ್ತುತ ಅರ್ಜಿ ಅವಧಿಗಾಗಿ ಅಧಿಕೃತ ಪೋರ್ಟಲ್ ನೋಡಿ.',
    options: ['ಖಚಿತವಿಲ್ಲ', 'ಹೌದು', 'ಇಲ್ಲ'], result: { met: 'ನಿಮ್ಮ ಉತ್ತರಗಳ ಆಧಾರದಲ್ಲಿ ಅರ್ಹತೆಯ ಸಾಧ್ಯತೆ ಇದೆ', unmet: 'ಒಂದು ಅಥವಾ ಹೆಚ್ಚಿನ ಮಾನದಂಡಗಳು ಪೂರೈಸಿಲ್ಲ', missing: 'ಮಾಹಿತಿ ಸಾಕಾಗಿಲ್ಲ' },
    labels: { met: 'ಮಾನದಂಡ ಪೂರೈಸಿದೆ', unmet: 'ಮಾನದಂಡ ಪೂರೈಸಿಲ್ಲ', missing: 'ಉತ್ತರ ಬೇಕಿದೆ' },
    documents: '12ನೇ ತರಗತಿಯ ಅಂಕಪಟ್ಟಿ ಮತ್ತು ಕುಟುಂಬದ ಆದಾಯ ಪ್ರಮಾಣಪತ್ರ ಸಿದ್ಧವಾಗಿರಲಿ. ಅನ್ವಯಿಸಿದರೆ ವರ್ಗ ಅಥವಾ ಅಂಗವೈಕಲ್ಯ ಪ್ರಮಾಣಪತ್ರವೂ ಬೇಕಾಗುತ್ತದೆ.',
    next: 'ಮಂಡಳಿಯ ಪಟ್ಟಿ ಮತ್ತು ಇತ್ತೀಚಿನ ನಿಯಮಗಳನ್ನು ಅಧಿಕೃತ ಪೋರ್ಟಲ್‌ನಲ್ಲಿ ಪರಿಶೀಲಿಸಿ. ಅಂತಿಮ ಆಯ್ಕೆಯನ್ನು ವಿದ್ಯಾರ್ಥಿವೇತನ ಒದಗಿಸುವ ಸಂಸ್ಥೆ ಮಾಡುತ್ತದೆ.',
    rules: 'ಅಧಿಕೃತ ಮಾರ್ಗಸೂಚಿಗಳು', faq: 'ಹೊಸ ಅರ್ಜಿಗೆ ಸಾಮಾನ್ಯ ಪ್ರಶ್ನೆಗಳು (2025–26)', apply: 'ರಾಷ್ಟ್ರೀಯ ವಿದ್ಯಾರ್ಥಿವೇತನ ಪೋರ್ಟಲ್‌ಗೆ ಭೇಟಿ ನೀಡಿ'
  }
};

export function eligibilitySection(language) {
  const t = eligibilityCopy[language];
  const labelIndex = language === 'kn' ? 3 : 2;
  return `
    <section id="eligibility" class="discovery eligibility">
      <h2>${t.action}</h2>
      <article>
        <h3>${t.name}</h3><p>${t.fresh}</p>
        <form id="eligibility-form">
          <div class="questions">${checks.map(rule => `
            <div><label for="elig-${rule[0]}">${rule[labelIndex]}</label>
            <select id="elig-${rule[0]}" name="${rule[0]}">${['', 'yes', 'no'].map((value, i) => `<option value="${value}">${t.options[i]}</option>`).join('')}</select></div>`).join('')}</div>
          <button class="action" type="submit">${t.action}</button>
        </form>
        <p>${t.privacy}</p>
        <div id="eligibility-result" aria-live="polite"></div>
        <p>${t.documents}</p>
        <div class="source-links">
          <a href="${guidelines}" target="_blank" rel="noopener noreferrer">${t.rules} ↗</a>
          <a href="${faq}" target="_blank" rel="noopener noreferrer">${t.faq} ↗</a>
          <a href="https://scholarships.gov.in/" target="_blank" rel="noopener noreferrer">${t.apply} ↗</a>
        </div>
      </article>
    </section>`;
}

export function showEligibility(language, answers) {
  const t = eligibilityCopy[language];
  const { outcomes, status } = evaluateEligibility(answers);
  const result = document.querySelector('#eligibility-result');
  const title = document.createElement('h3');
  title.className = { met: 'clear', unmet: 'high', missing: 'caution' }[status];
  title.textContent = t.result[status];
  const list = document.createElement('ul');
  outcomes.forEach((outcome, index) => {
    const item = document.createElement('li');
    item.textContent = `${t.labels[outcome]} — ${checks[index][language === 'kn' ? 3 : 2]}`;
    list.append(item);
  });
  const next = document.createElement('p');
  next.textContent = t.next;
  result.replaceChildren(title, list, next);
}
