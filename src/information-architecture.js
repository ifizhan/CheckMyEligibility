import { icon, routeGraphic } from './icons.js';
import { editorialPhoto, editorialPhotoCredit } from './editorial-art.js';
import { profileUrl } from './managed-profiles.js';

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
  const title = kn ? 'ನಿಮಗಾಗಿ ಹೊಸ ಅವಕಾಶಗಳು' : 'A future shaped<br><em>around you.</em>';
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
      <div class="home-feature-copy">
        <p id="greeting" class="editorial-label"></p>
        <h1 id="hero-title">${title}</h1>
        <p class="home-hero-description">${description}</p>
        <div class="home-hero-actions">
          <a class="action primary-benefit-action" href="${needsProfile ? '#onboarding' : '#find-benefits'}">${kn ? 'ನನ್ನ ಅರ್ಹತೆ ಪರಿಶೀಲಿಸಿ' : 'Check My Eligibility'}</a>
          <a class="action home-hero-secondary" href="#explore">${kn ? 'ಪ್ರಯೋಜನಗಳನ್ನು ನೋಡಿ' : 'Explore Benefits'} <span aria-hidden="true">→</span></a>
        </div>
      </div>
      <figure class="editorial-media">${editorialPhoto(language, 'home')}<figcaption>${editorialPhotoCredit(language)}</figcaption></figure>
    </div>
    <div class="home-content">
      <section class="home-featured" aria-labelledby="home-featured-title">
        <h2 id="home-featured-title">${kn ? 'ನಿಮಗಾಗಿ ಅವಕಾಶಗಳು' : 'Opportunities for you'}</h2>
        <div id="featured-opportunity" aria-live="polite"></div>
        <a class="editorial-link" href="#find-benefits">${kn ? 'ಅರ್ಹತಾ ಫಲಿತಾಂಶಗಳನ್ನು ನೋಡಿ' : 'See your eligibility results'} →</a>
      </section>
      <aside class="home-workspace" aria-labelledby="home-workspace-title">
        <h2 id="home-workspace-title">${t.activity}</h2>
        <a href="#library/saved">${icon('saved')}${t.saved}<span aria-hidden="true">→</span></a>
        <a href="#library/applications">${icon('activity')}${t.applications}<span aria-hidden="true">→</span></a>
        <a href="#library/calendar" data-guide-deadlines>${icon('calendar')}${t.reminders}<span aria-hidden="true">→</span></a>
        <a href="#docs">${icon('documents')}${t.documents}<span aria-hidden="true">→</span></a>
        <a href="#profile">${icon('profile')}${kn ? 'ನನ್ನ ಪ್ರೊಫೈಲ್' : 'My Profile'}<span id="profile-progress"></span></a>
      </aside>
    </div>
    <section id="dashboard-summary" class="home-activity" hidden aria-live="polite">
      <h2>${kn ? 'ನಿಮ್ಮ ಅರ್ಜಿ ಪ್ರಗತಿ' : 'Your application progress'}</h2>
      <div id="dashboard-metrics"></div>
      <div id="dashboard-deadlines"></div>
    </section>
    <section class="home-discovery" aria-labelledby="home-discovery-title">
      <div class="home-section-heading"><h2 id="home-discovery-title">${kn ? 'ಅವಕಾಶಗಳನ್ನು ನೋಡಿ' : 'Opportunity Atlas'}</h2><a href="#explore">${kn ? 'ಎಲ್ಲವನ್ನೂ ನೋಡಿ' : 'Explore the Atlas'} →</a></div>
      <div class="explore-options">
        <a class="explore-option" href="#explore-scholarships"><h3 class="icon-label">${icon('scholarship')}${t.scholarships}</h3><p>${t.scholarshipsHelp}</p><span class="explore-arrow" aria-hidden="true">→</span></a>
        <a class="explore-option" href="#explore-schemes"><h3 class="icon-label">${icon('scheme')}${t.schemes}</h3><p>${t.schemesHelp}</p><span class="explore-arrow" aria-hidden="true">→</span></a>
      </div>
    </section>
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
    <details class="home-process">
      <summary>${kn ? 'ಇದು ಹೇಗೆ ಕೆಲಸ ಮಾಡುತ್ತದೆ?' : 'How it works'}</summary>
      <ol>${steps.map(([heading, body], index) => `<li><span aria-hidden="true">${index + 1}</span><div><h3>${heading}</h3><p>${body}</p></div></li>`).join('')}</ol>
    </details>
  </section>`;
}

export async function bindFeaturedOpportunity(language, profileId) {
  const panel = document.querySelector('#featured-opportunity');
  if (!panel || !profileId) return;
  const kn = language === 'kn';
  panel.textContent = kn ? 'ಅವಕಾಶಗಳನ್ನು ಪರಿಶೀಲಿಸಲಾಗುತ್ತಿದೆ…' : 'Checking the catalogue for matches…';
  function add(tag, content) {
    const element = document.createElement(tag);
    element.textContent = content;
    panel.append(element);
    return element;
  }
  try {
    const response = await fetch(profileUrl('/api/eligibility', profileId), {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ mode: 'all' })
    });
    if (!panel.isConnected) return;
    if (!response.ok) throw new Error('Eligibility unavailable');
    const { results } = await response.json();
    const match = results.find(item => item.availability === 'open' && item.eligibility_status === 'meets')
      ?? results.find(item => item.availability === 'open' && item.eligibility_status === 'may-qualify')
      ?? results.find(item => item.availability !== 'closed' && item.eligibility_status !== 'future');
    panel.replaceChildren();
    if (!match) {
      add('p', kn ? 'ಪ್ರಸ್ತುತ ಹೊಂದುವ ಅವಕಾಶ ಸಿಗಲಿಲ್ಲ.' : 'There’s no current match to feature for this profile.');
      return;
    }
    const label = match.eligibility_status === 'meets'
      ? (kn ? 'ಪೂರ್ವ ಪರಿಶೀಲನೆಗೆ ಹೊಂದುತ್ತದೆ' : 'Meets the pre-check')
      : (kn ? 'ಹೆಚ್ಚಿನ ಮಾಹಿತಿ ಬೇಕು' : 'More information needed');
    add('p', label).className = 'editorial-label';
    add('h3', match.title);
    add('p', match.provider);
    const date = match.deadline && new Intl.DateTimeFormat(language, { dateStyle: 'medium', timeZone: 'Asia/Kolkata' }).format(new Date(match.deadline));
    if (date) add('p', (kn ? 'ಕೊನೆಯ ದಿನಾಂಕ · ' : 'Deadline · ') + date).className = 'opportunity-date';
    else if (match.availability === 'verify') add('p', kn ? 'ಅರ್ಜಿ ದಿನಾಂಕವನ್ನು ಅಧಿಕೃತ ಮೂಲದಲ್ಲಿ ಪರಿಶೀಲಿಸಿ.' : 'Check application dates with the official source.');
    const details = add('a', kn ? 'ಅವಕಾಶದ ವಿವರಗಳು →' : 'View opportunity details →');
    details.href = '#explore-search/' + new URLSearchParams({ opportunity: match.slug });
    details.className = 'editorial-link';
    if (/^https:\/\//i.test(match.source_url)) {
      const source = add('a', kn ? 'ಅಧಿಕೃತ ಮೂಲ ↗' : 'Official source ↗');
      source.href = match.source_url;
      source.target = '_blank';
      source.rel = 'noopener noreferrer';
      source.className = 'editorial-link';
    }
  } catch {
    if (panel.isConnected) panel.textContent = kn ? 'ಅವಕಾಶಗಳನ್ನು ಈಗ ಪಡೆಯಲಾಗಲಿಲ್ಲ.' : 'Matches are temporarily unavailable.';
  }
}

export const atlasCategories = [
  ['student', 'Education', 'ಶಿಕ್ಷಣ', 'scholarship'],
  ['low-income', 'Financial assistance', 'ಆರ್ಥಿಕ ನೆರವು', 'saved'],
  ['farmer', 'Agriculture', 'ಕೃಷಿ', 'scheme'],
  ['worker', 'Worker welfare', 'ಕಾರ್ಮಿಕ ಕಲ್ಯಾಣ', 'activity'],
  ['women', 'Support for women', 'ಮಹಿಳೆಯರಿಗೆ ನೆರವು', 'profile'],
  ['disability', 'Disability support', 'ಅಂಗವೈಕಲ್ಯ ನೆರವು', 'help']
];

export function exploreHub(language) {
  const t = text[language];
  const kn = language === 'kn';
  return `<section id="explore-hub" class="discovery section-intro" aria-labelledby="explore-title">
    <div class="explore-heading route-hero"><div><h1 id="explore-title">${kn ? 'ಅವಕಾಶಗಳ ನಕ್ಷೆ' : 'Opportunity Atlas'}</h1><p>${t.exploreIntro}</p></div></div>
    <div class="opportunity-atlas">
      <div class="atlas-art" aria-hidden="true">
        <svg viewBox="0 0 300 280" fill="none">
          <circle cx="150" cy="140" r="108"/><circle cx="150" cy="140" r="80" stroke-dasharray="3 7"/>
          <circle cx="150" cy="140" r="48"/><path d="M42 140h216M150 32v216M74 64l152 152M226 64 74 216"/>
          <path class="atlas-path" d="M42 140c77 0 64-84 108-108M150 248c0-72 68-63 108-108"/>
          <path class="atlas-needle" d="m184 106-21 48-47 20 21-47z"/><circle cx="150" cy="140" r="4" fill="currentColor"/>
        </svg>
      </div>
      <nav class="atlas-categories" aria-label="${kn ? 'ಅವಕಾಶದ ವರ್ಗಗಳು' : 'Opportunity categories'}">
        ${atlasCategories.map(([key, en, kannada, symbol]) => `<a href="#explore-search/category=${key}">${icon(symbol)}<span>${kn ? kannada : en}</span><span aria-hidden="true">→</span></a>`).join('')}
        <a href="#explore-search/kind=international">${icon('explore')}<span>${kn ? 'ಅಂತರರಾಷ್ಟ್ರೀಯ ಅವಕಾಶಗಳು' : 'International opportunities'}</span><span aria-hidden="true">→</span></a>
      </nav>
    </div>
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
    <a class="editorial-link" href="#explore-search">${kn ? 'ಪೂರ್ಣ ಪಟ್ಟಿಯಲ್ಲಿ ಹುಡುಕಿ' : 'Search the full catalogue'} →</a>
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
