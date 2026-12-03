const text = {
  en: {
    explore: 'Explore opportunities', exploreIntro: 'Browse scholarships and government schemes.',
    scholarships: 'Scholarships', scholarshipsHelp: 'Education support from Karnataka, central government, private and international providers.',
    schemes: 'Government schemes', schemesHelp: 'Support for farming, work, health, housing, women, senior citizens, disability and other needs.',
    activity: 'My activity', activityIntro: 'Everything you saved or started is organized here.',
    saved: 'My Saved Opportunities', savedHelp: 'Review scholarships and schemes you want to follow.', applications: 'My Applications', applicationsHelp: 'Update progress, notes and document checklists.',
    documents: 'My Documents', documentsHelp: 'Keep allowed supporting documents private.', reminders: 'Reminders and Calendar', remindersHelp: 'See upcoming dates and manage reminders.',
    future: 'Future Opportunities', futureHelp: 'Find suitable opportunities even when applications are closed.', open: 'Open'
  },
  kn: {
    explore: 'ಅವಕಾಶಗಳನ್ನು ಹುಡುಕಿ', exploreIntro: 'ವಿದ್ಯಾರ್ಥಿವೇತನಗಳು ಮತ್ತು ಸರ್ಕಾರಿ ಯೋಜನೆಗಳನ್ನು ನೋಡಿ.',
    scholarships: 'ವಿದ್ಯಾರ್ಥಿವೇತನಗಳು', scholarshipsHelp: 'ಕರ್ನಾಟಕ, ಕೇಂದ್ರ ಸರ್ಕಾರ, ಖಾಸಗಿ ಮತ್ತು ಅಂತರರಾಷ್ಟ್ರೀಯ ಶಿಕ್ಷಣ ನೆರವು.',
    schemes: 'ಸರ್ಕಾರಿ ಯೋಜನೆಗಳು', schemesHelp: 'ಕೃಷಿ, ಕೆಲಸ, ಆರೋಗ್ಯ, ವಸತಿ, ಮಹಿಳೆಯರು, ಹಿರಿಯ ನಾಗರಿಕರು, ಅಂಗವೈಕಲ್ಯ ಮತ್ತು ಇತರೆ ನೆರವು.',
    activity: 'ನನ್ನ ಚಟುವಟಿಕೆ', activityIntro: 'ನೀವು ಉಳಿಸಿದ ಅಥವಾ ಪ್ರಾರಂಭಿಸಿದ ಎಲ್ಲವನ್ನೂ ಇಲ್ಲಿ ನೋಡಬಹುದು.',
    saved: 'ನಾನು ಉಳಿಸಿದ ಅವಕಾಶಗಳು', savedHelp: 'ನೀವು ಅನುಸರಿಸಲು ಬಯಸುವ ವಿದ್ಯಾರ್ಥಿವೇತನ ಮತ್ತು ಯೋಜನೆಗಳನ್ನು ನೋಡಿ.', applications: 'ನನ್ನ ಅರ್ಜಿಗಳು', applicationsHelp: 'ಪ್ರಗತಿ, ಟಿಪ್ಪಣಿಗಳು ಮತ್ತು ದಾಖಲೆ ಪಟ್ಟಿಯನ್ನು ನವೀಕರಿಸಿ.',
    documents: 'ನನ್ನ ದಾಖಲೆಗಳು', documentsHelp: 'ಅನುಮತಿಸಿದ ಸಹಾಯಕ ದಾಖಲೆಗಳನ್ನು ಖಾಸಗಿಯಾಗಿ ಇರಿಸಿ.', reminders: 'ಜ್ಞಾಪನೆಗಳು ಮತ್ತು ಕ್ಯಾಲೆಂಡರ್', remindersHelp: 'ಮುಂದಿನ ದಿನಾಂಕಗಳನ್ನು ನೋಡಿ ಮತ್ತು ಜ್ಞಾಪನೆಗಳನ್ನು ನಿರ್ವಹಿಸಿ.',
    future: 'ಭವಿಷ್ಯದ ಅವಕಾಶಗಳು', futureHelp: 'ಅರ್ಜಿಗಳು ಮುಚ್ಚಿದ್ದರೂ ಸೂಕ್ತ ಅವಕಾಶಗಳನ್ನು ಹುಡುಕಿ.', open: 'ತೆರೆಯಿರಿ'
  }
};

const card = (title, description, href, label) => `<article><h2>${title}</h2><p>${description}</p><a class="action" href="${href}">${label} →</a></article>`;

export function homeDashboard(language, needsProfile) {
  const t = text[language];
  const kn = language === 'kn';
  const title = needsProfile ? (kn ? 'ನಿಮ್ಮ ಪ್ರೊಫೈಲ್ ಪೂರ್ಣಗೊಳಿಸಿ' : 'Complete your profile') : (kn ? 'ನಿಮಗೆ ಸಿಗುವ ಪ್ರಯೋಜನಗಳನ್ನು ಹುಡುಕಿ' : 'Find benefits you qualify for');
  const description = needsProfile
    ? (kn ? 'ನಿಮಗೆ ಹೊಂದುವ ಪ್ರಯೋಜನಗಳನ್ನು ಹುಡುಕಲು ನಿಮ್ಮ ಬಗ್ಗೆ ಸ್ವಲ್ಪ ತಿಳಿಸಿ.' : 'Add the missing details so we can find benefits for you.')
    : (kn ? 'ನಿಮ್ಮ ಪ್ರೊಫೈಲ್ ಬಳಸಿ ಹೊಂದುವ ವಿದ್ಯಾರ್ಥಿವೇತನಗಳು ಮತ್ತು ಸರ್ಕಾರಿ ಯೋಜನೆಗಳನ್ನು ನೋಡಿ.' : 'Use your profile to find matching scholarships and government schemes.');
  const action = needsProfile ? (kn ? 'ನನ್ನ ಪ್ರೊಫೈಲ್ ಮುಂದುವರಿಸಿ' : 'Continue My Profile') : (kn ? 'ನನಗೆ ಸಿಗುವ ಪ್ರಯೋಜನಗಳನ್ನು ಹುಡುಕಿ' : 'Find Benefits for Me');
  return `<section class="home-dashboard" aria-labelledby="hero-title">
    <div class="home-feature">
      <p id="greeting"></p>
      <h1 id="hero-title">${title}</h1>
      <p>${description}</p>
      <a class="action primary-benefit-action" href="${needsProfile ? '#onboarding' : '#find-benefits'}">${action} →</a>
    </div>
    <aside class="home-workspace" aria-labelledby="home-workspace-title">
      <h2 id="home-workspace-title">${t.activity}</h2>
      <a href="#library/saved">${t.saved}<span aria-hidden="true">→</span></a>
      <a href="#library/applications">${t.applications}<span aria-hidden="true">→</span></a>
      <a href="#docs">${t.documents}<span aria-hidden="true">→</span></a>
      <a href="#profile">${kn ? 'ನನ್ನ ಪ್ರೊಫೈಲ್' : 'My Profile'}<span id="profile-progress"></span></a>
    </aside>
    <section class="home-discovery" aria-labelledby="home-discovery-title">
      <div class="home-section-heading"><h2 id="home-discovery-title">${kn ? 'ಅವಕಾಶಗಳನ್ನು ನೋಡಿ' : 'Browse opportunities'}</h2><a href="#explore">${kn ? 'ಎಲ್ಲವನ್ನೂ ನೋಡಿ' : 'View all'} →</a></div>
      <div class="explore-options">
        <a class="explore-option" href="#explore-scholarships"><h3>${t.scholarships}</h3><p>${t.scholarshipsHelp}</p><span class="explore-arrow" aria-hidden="true">→</span></a>
        <a class="explore-option" href="#explore-schemes"><h3>${t.schemes}</h3><p>${t.schemesHelp}</p><span class="explore-arrow" aria-hidden="true">→</span></a>
      </div>
      <div class="home-utility"><a href="#scam">${kn ? 'ಲಿಂಕ್ ಪರಿಶೀಲಿಸಿ' : 'Check a suspicious link'}</a><a href="#guide">${kn ? 'ಸಹಾಯ ಪಡೆಯಿರಿ' : 'Get help'}</a></div>
    </section>
  </section>`;
}

export function exploreHub(language) {
  const t = text[language];
  return `<section id="explore-hub" class="discovery section-intro" aria-labelledby="explore-title">
    <div class="explore-heading"><h1 id="explore-title">${t.explore}</h1><p>${t.exploreIntro}</p></div>
    <div class="explore-options">
      <a class="explore-option" href="#explore-scholarships" aria-labelledby="explore-scholarships-title" aria-describedby="explore-scholarships-description">
        <h2 id="explore-scholarships-title">${t.scholarships}</h2>
        <p id="explore-scholarships-description">${t.scholarshipsHelp}</p>
        <span class="explore-arrow" aria-hidden="true">→</span>
      </a>
      <a class="explore-option" href="#explore-schemes" aria-labelledby="explore-schemes-title" aria-describedby="explore-schemes-description">
        <h2 id="explore-schemes-title">${t.schemes}</h2>
        <p id="explore-schemes-description">${t.schemesHelp}</p>
        <span class="explore-arrow" aria-hidden="true">→</span>
      </a>
    </div>
  </section>`;
}

export function activityHub(language) {
  const t = text[language];
  return `<section id="activity-hub" class="discovery section-intro"><span class="eyebrow">${language === 'kn' ? 'ವೈಯಕ್ತಿಕ' : 'Personal'}</span><h1>${t.activity}</h1><p>${t.activityIntro}</p>
    <div class="sources hub-grid activity-grid">
      ${card(t.saved, t.savedHelp, '#library/saved', t.open)}${card(t.applications, t.applicationsHelp, '#library/applications', t.open)}
      ${card(t.documents, t.documentsHelp, '#docs', t.open)}${card(t.reminders, t.remindersHelp, '#library/calendar', t.open)}
      ${card(t.future, t.futureHelp, '#find-benefits', t.open)}
    </div></section>`;
}
