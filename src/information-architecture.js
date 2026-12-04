import { icon, routeGraphic } from './icons.js';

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

const card = (title, description, href, label, symbol) => `<article><h2 class="icon-label">${icon(symbol)}${title}</h2><p>${description}</p><a class="action" href="${href}">${label} →</a></article>`;

export function homeDashboard(language, needsProfile) {
  const t = text[language];
  const kn = language === 'kn';
  const title = kn ? 'ನಿಮಗೆ ಹೊಂದುವ ವಿದ್ಯಾರ್ಥಿವೇತನ ಮತ್ತು ಸರ್ಕಾರಿ ಯೋಜನೆಗಳನ್ನು ಹುಡುಕಿ' : 'Find scholarships and benefits that match you';
  const description = needsProfile
    ? (kn ? 'ನಿಮಗೆ ಹೊಂದುವ ಅವಕಾಶಗಳನ್ನು ಹುಡುಕಲು ನಿಮ್ಮ ಪ್ರೊಫೈಲ್ ಪೂರ್ಣಗೊಳಿಸಿ.' : 'Complete your profile to find opportunities that fit your situation.')
    : (kn ? 'ನಿಮ್ಮ ಪ್ರೊಫೈಲ್ ಬಳಸಿ ಅರ್ಹತೆ ಪರಿಶೀಲಿಸಿ ಮತ್ತು ಅರ್ಜಿ ಸಲ್ಲಿಸುವ ವಿಧಾನ ತಿಳಿಯಿರಿ.' : 'Check which scholarships and government schemes fit your profile, then get help applying.');
  const steps = kn ? [
    ['ಪ್ರೊಫೈಲ್ ಪೂರ್ಣಗೊಳಿಸಿ', 'ನಿಮ್ಮ ಓದು, ಕೆಲಸ ಮತ್ತು ವಾಸಸ್ಥಳದ ಬಗ್ಗೆ ತಿಳಿಸಿ.'],
    ['ಅರ್ಹತೆ ಪರಿಶೀಲಿಸಿ', 'ನಿಮ್ಮ ಮಾಹಿತಿಗೆ ಹೊಂದುವ ಅವಕಾಶಗಳನ್ನು ನೋಡಿ.'],
    ['ಅರ್ಜಿಗೆ ಸಿದ್ಧರಾಗಿ', 'ಅಗತ್ಯ ದಾಖಲೆಗಳನ್ನು ನೋಡಿ ಮತ್ತು ಕೊನೆಯ ದಿನಾಂಕಕ್ಕೆ ಜ್ಞಾಪನೆ ಇಡಿ.']
  ] : [
    ['Complete your profile', 'Tell us about your studies, work and where you live.'],
    ['Check your matches', 'See which scholarships and schemes may fit.'],
    ['Get ready to apply', 'Review documents, follow the application steps and set reminders.']
  ];
  return `<section class="home-dashboard" aria-labelledby="hero-title">
    <div class="home-feature">
      <div class="home-stage" aria-hidden="true"></div>
      <p class="home-product-name">Check My Eligibility</p>
      <h1 id="hero-title">${title}</h1>
      <p>${description}</p>
      <div class="home-hero-actions">
        <a class="action primary-benefit-action" href="${needsProfile ? '#onboarding' : '#find-benefits'}">${kn ? 'ನನ್ನ ಅರ್ಹತೆ ಪರಿಶೀಲಿಸಿ' : 'Check My Eligibility'}</a>
        <a class="action home-hero-secondary" href="#explore">${kn ? 'ಪ್ರಯೋಜನಗಳನ್ನು ನೋಡಿ' : 'Explore Benefits'} <span aria-hidden="true">→</span></a>
      </div>
    </div>
    <section class="home-discovery" aria-labelledby="home-discovery-title">
      <div class="home-section-heading"><h2 id="home-discovery-title">${kn ? 'ಅವಕಾಶಗಳನ್ನು ನೋಡಿ' : 'Browse opportunities'}</h2><a href="#explore">${kn ? 'ಎಲ್ಲವನ್ನೂ ನೋಡಿ' : 'View all'} →</a></div>
      <p class="home-section-intro">${kn ? 'ವಿದ್ಯಾರ್ಥಿಗಳು, ರೈತರು, ಕುಟುಂಬಗಳು ಮತ್ತು ಹಿರಿಯ ನಾಗರಿಕರಿಗೆ ನೆರವು.' : 'Find support for students, farmers, families and older adults.'}</p>
      <div class="explore-options">
        <a class="explore-option" href="#explore-scholarships"><h3 class="icon-label">${icon('scholarship')}${t.scholarships}</h3><p>${t.scholarshipsHelp}</p><span class="explore-arrow" aria-hidden="true">→</span></a>
        <a class="explore-option" href="#explore-schemes"><h3 class="icon-label">${icon('scheme')}${t.schemes}</h3><p>${t.schemesHelp}</p><span class="explore-arrow" aria-hidden="true">→</span></a>
      </div>
    </section>
    <div class="home-content">
      <section class="home-process" aria-labelledby="home-process-title">
        <h2 id="home-process-title">${kn ? 'ಇದು ಹೇಗೆ ಕೆಲಸ ಮಾಡುತ್ತದೆ?' : 'How it works'}</h2>
        <ol>${steps.map(([heading, body], index) => `<li><span aria-hidden="true">${index + 1}</span><div><h3>${heading}</h3><p>${body}</p></div></li>`).join('')}</ol>
      </section>
      <aside class="home-workspace" aria-labelledby="home-workspace-title">
        <h2 id="home-workspace-title">${t.activity}</h2>
        <p id="greeting"></p>
        <a href="#library/saved">${icon('saved')}${t.saved}<span aria-hidden="true">→</span></a>
        <a href="#library/applications">${icon('activity')}${t.applications}<span aria-hidden="true">→</span></a>
        <a href="#library/calendar">${icon('calendar')}${t.reminders}<span aria-hidden="true">→</span></a>
        <a href="#docs">${icon('documents')}${t.documents}<span aria-hidden="true">→</span></a>
        <a href="#profile">${icon('profile')}${kn ? 'ನನ್ನ ಪ್ರೊಫೈಲ್' : 'My Profile'}<span id="profile-progress"></span></a>
      </aside>
    </div>
    <section class="home-support" aria-labelledby="home-support-title">
      <h2 id="home-support-title">${kn ? 'ಸುರಕ್ಷತೆ ಮತ್ತು ಸಹಾಯ' : 'Safety and support'}</h2>
      <div class="home-support-grid">
      <a class="home-scam-check" href="#scam">
        <span class="home-scam-symbol">${icon('shield')}</span>
        <span><strong>${kn ? 'ಲಿಂಕ್ ಅಥವಾ ಸಂದೇಶ ಪರಿಶೀಲಿಸಿ' : 'Check a link or message'}</strong>
        <span>${kn ? 'ಕ್ಲಿಕ್ ಮಾಡುವ ಮೊದಲು ವಂಚನೆಯ ಗುರುತುಗಳನ್ನು ನೋಡಿ.' : 'Look for signs of a scam before you click or share information.'}</span></span>
        <span class="home-scam-arrow" aria-hidden="true">→</span>
      </a>
      <a class="home-scam-check" href="#guide">
        <span class="home-scam-symbol">${icon('help')}</span>
        <span><strong>${kn ? 'ಕನ್ನಡ ಮತ್ತು ಇಂಗ್ಲಿಷ್‌ನಲ್ಲಿ ಸಹಾಯ' : 'Help in English and Kannada'}</strong>
        <span>${kn ? 'ಸೂಚನೆಗಳನ್ನು ಓದಿ. ಸಾಧನ ಬೆಂಬಲಿಸಿದರೆ ಧ್ವನಿ ಸಹಾಯ ಬಳಸಿ.' : 'Read application guidance or use the voice assistant on supported devices.'}</span></span>
        <span class="home-scam-arrow" aria-hidden="true">→</span>
      </a>
      </div>
    </section>
  </section>`;
}

export function exploreHub(language) {
  const t = text[language];
  return `<section id="explore-hub" class="discovery section-intro" aria-labelledby="explore-title">
    <div class="explore-heading route-hero"><div><h1 id="explore-title">${t.explore}</h1><p>${t.exploreIntro}</p></div>
      ${routeGraphic('scholarship', 'scheme', 'explore')}</div>
    <div class="explore-options">
      <a class="explore-option" href="#explore-scholarships" aria-labelledby="explore-scholarships-title" aria-describedby="explore-scholarships-description">
        <h2 class="icon-label" id="explore-scholarships-title">${icon('scholarship')}${t.scholarships}</h2>
        <p id="explore-scholarships-description">${t.scholarshipsHelp}</p>
        <span class="explore-arrow" aria-hidden="true">→</span>
      </a>
      <a class="explore-option" href="#explore-schemes" aria-labelledby="explore-schemes-title" aria-describedby="explore-schemes-description">
        <h2 class="icon-label" id="explore-schemes-title">${icon('scheme')}${t.schemes}</h2>
        <p id="explore-schemes-description">${t.schemesHelp}</p>
        <span class="explore-arrow" aria-hidden="true">→</span>
      </a>
    </div>
  </section>`;
}

export function activityHub(language) {
  const t = text[language];
  return `<section id="activity-hub" class="discovery section-intro"><div class="route-hero"><div><h1>${t.activity}</h1><p>${t.activityIntro}</p></div>
    ${routeGraphic('saved', 'calendar', 'activity')}</div>
    <div class="sources hub-grid activity-grid">
      ${card(t.saved, t.savedHelp, '#library/saved', t.open, 'saved')}${card(t.applications, t.applicationsHelp, '#library/applications', t.open, 'activity')}
      ${card(t.documents, t.documentsHelp, '#docs', t.open, 'documents')}${card(t.reminders, t.remindersHelp, '#library/calendar', t.open, 'calendar')}
      ${card(t.future, t.futureHelp, '#find-benefits', t.open, 'explore')}
    </div></section>`;
}
