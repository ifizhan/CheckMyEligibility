const text = {
  en: {
    explore: 'Explore opportunities', exploreIntro: 'Choose what you want to look for. You can search and use more filters on the next screen.',
    scholarships: 'Scholarships', scholarshipsHelp: 'Education support from Karnataka, central government, private and international providers.',
    schemes: 'Government schemes', schemesHelp: 'Support for farming, work, health, housing, women, senior citizens, disability and other needs.',
    activity: 'My activity', activityIntro: 'Everything you saved or started is organized here.',
    saved: 'My Saved Opportunities', savedHelp: 'Review scholarships and schemes you want to follow.', applications: 'My Applications', applicationsHelp: 'Update progress, notes and document checklists.',
    documents: 'My Documents', documentsHelp: 'Keep allowed supporting documents private.', reminders: 'Reminders and Calendar', remindersHelp: 'See upcoming dates and manage reminders.',
    future: 'Future Opportunities', futureHelp: 'Find suitable opportunities even when applications are closed.', open: 'Open'
  },
  kn: {
    explore: 'ಅವಕಾಶಗಳನ್ನು ಹುಡುಕಿ', exploreIntro: 'ನೀವು ಏನನ್ನು ಹುಡುಕಬೇಕೆಂದು ಆಯ್ಕೆಮಾಡಿ. ಮುಂದಿನ ಪುಟದಲ್ಲಿ ಹುಡುಕಾಟ ಮತ್ತು ಹೆಚ್ಚಿನ ಫಿಲ್ಟರ್‌ಗಳಿವೆ.',
    scholarships: 'ವಿದ್ಯಾರ್ಥಿವೇತನಗಳು', scholarshipsHelp: 'ಕರ್ನಾಟಕ, ಕೇಂದ್ರ ಸರ್ಕಾರ, ಖಾಸಗಿ ಮತ್ತು ಅಂತರರಾಷ್ಟ್ರೀಯ ಶಿಕ್ಷಣ ನೆರವು.',
    schemes: 'ಸರ್ಕಾರಿ ಯೋಜನೆಗಳು', schemesHelp: 'ಕೃಷಿ, ಕೆಲಸ, ಆರೋಗ್ಯ, ವಸತಿ, ಮಹಿಳೆಯರು, ಹಿರಿಯ ನಾಗರಿಕರು, ಅಂಗವೈಕಲ್ಯ ಮತ್ತು ಇತರೆ ನೆರವು.',
    activity: 'ನನ್ನ ಚಟುವಟಿಕೆ', activityIntro: 'ನೀವು ಉಳಿಸಿದ ಅಥವಾ ಪ್ರಾರಂಭಿಸಿದ ಎಲ್ಲವನ್ನೂ ಇಲ್ಲಿ ನೋಡಬಹುದು.',
    saved: 'ನಾನು ಉಳಿಸಿದ ಅವಕಾಶಗಳು', savedHelp: 'ನೀವು ಅನುಸರಿಸಲು ಬಯಸುವ ವಿದ್ಯಾರ್ಥಿವೇತನ ಮತ್ತು ಯೋಜನೆಗಳನ್ನು ನೋಡಿ.', applications: 'ನನ್ನ ಅರ್ಜಿಗಳು', applicationsHelp: 'ಪ್ರಗತಿ, ಟಿಪ್ಪಣಿಗಳು ಮತ್ತು ದಾಖಲೆ ಪಟ್ಟಿಯನ್ನು ನವೀಕರಿಸಿ.',
    documents: 'ನನ್ನ ದಾಖಲೆಗಳು', documentsHelp: 'ಅನುಮತಿಸಿದ ಸಹಾಯಕ ದಾಖಲೆಗಳನ್ನು ಖಾಸಗಿಯಾಗಿ ಇರಿಸಿ.', reminders: 'ಜ್ಞಾಪನೆಗಳು ಮತ್ತು ಕ್ಯಾಲೆಂಡರ್', remindersHelp: 'ಮುಂದಿನ ದಿನಾಂಕಗಳನ್ನು ನೋಡಿ ಮತ್ತು ಜ್ಞಾಪನೆಗಳನ್ನು ನಿರ್ವಹಿಸಿ.',
    future: 'ಭವಿಷ್ಯದ ಅವಕಾಶಗಳು', futureHelp: 'ಅರ್ಜಿಗಳು ಮುಚ್ಚಿದ್ದರೂ ಸೂಕ್ತ ಅವಕಾಶಗಳನ್ನು ಹುಡುಕಿ.', open: 'ತೆರೆಯಿರಿ'
  }
};

const card = (title, description, href, label) => `<article><h2>${title}</h2><p>${description}</p><a class="action" href="${href}">${label} →</a></article>`;

export function exploreHub(language) {
  const t = text[language];
  return `<section id="explore-hub" class="discovery section-intro"><span class="eyebrow">${language === 'kn' ? 'ಹುಡುಕಿ' : 'Explore'}</span><h1>${t.explore}</h1><p>${t.exploreIntro}</p>
    <div class="sources hub-grid">${card(t.scholarships, t.scholarshipsHelp, '#explore-scholarships', t.open)}${card(t.schemes, t.schemesHelp, '#explore-schemes', t.open)}</div></section>`;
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
