import { profileUrl } from './managed-profiles.js';
import { atlasCategories } from './information-architecture.js';
import { speak, stopVoiceOutput } from './speech.js';
import { documents } from './documents.js';
import { documentPlanUrl } from './document-planning.js';
import { daadDeadlines } from './daad-eligibility.js';
import { applicationStatuses } from './application-status.js';
import { localCalendarDate } from './profile-fields.js';
import { enableLocalNotifications, localNotificationsAvailable, localNotificationsEnabled, sendLocalNotificationTest, syncLocalNotifications } from './local-notifications.js';

const copy = {
  en: { catalog: 'Opportunity catalog', library: 'My library', search: 'Search by name or provider', all: 'All opportunities',
    scholarship: 'Scholarships', scheme: 'Government schemes available in Karnataka', loading: 'Loading opportunities…', none: 'No opportunities to show.',
    error: 'Unable to load opportunities. Try again.', retry: 'Retry', source: 'Official source',
    checked: 'Last verified', deadline: 'Deadline', cycleClosed: 'Applications closed for this cycle', deadlineHistory: 'Deadline changes', dateUnavailable: 'No published date', save: 'Save to library', saved: 'Saved', remove: 'Remove',
    signIn: 'Sign in to save opportunities', eligibility: 'Check eligibility', status: 'Application status',
    checklist: 'Document checklist', notes: 'Private notes', submittedOn: 'Submission date', saveNotes: 'Save application details',
    history: 'Status history',
    compare: 'Compare opportunities', addComparison: 'Add to comparison', removeComparison: 'Remove from comparison', compareLimit: 'Select up to three opportunities.', details: 'Details', provider: 'Provider', unavailable: 'See the official source',
    readReminders: 'Read reminders aloud', stopReading: 'Stop reading', reminderSchedule: 'Upcoming in-app reminders', fiveDays: 'Five days before deadline', twoDays: 'Two days before deadline', personalReminder: 'Personal reminder',
    radar: 'Scholarship Radar', radarDescription: 'Recently verified opportunities and deadline changes.', calendar: 'Deadline calendar', prev: 'Previous month', next: 'Next month', today: 'This month', monthEmpty: 'No events this month.', reminder: 'Reminder date', exportCalendar: 'Download calendar events',
    noDates: 'No deadlines or reminders saved.', recommended: 'Matches a category in your profile',
    international: 'International scholarships', sort: 'Sort results', newest: 'Recently verified', soonest: 'Soonest deadline',
    alphabetical: 'Name A–Z', courses: 'Official courses and deadlines', noDeadline: 'Check the official source for dates',
    savedCount: 'Saved opportunities', submittedCount: 'Submitted applications', upcomingCount: 'Upcoming saved deadlines', view: 'Open library' },
  kn: { catalog: 'ಅವಕಾಶಗಳ ಪಟ್ಟಿ', library: 'ನನ್ನ ಸಂಗ್ರಹ', search: 'ಹೆಸರು ಅಥವಾ ಸಂಸ್ಥೆಯಿಂದ ಹುಡುಕಿ', all: 'ಎಲ್ಲ ಅವಕಾಶಗಳು',
    scholarship: 'ವಿದ್ಯಾರ್ಥಿವೇತನಗಳು', scheme: 'ಕರ್ನಾಟಕದಲ್ಲಿ ಲಭ್ಯವಿರುವ ಸರ್ಕಾರಿ ಯೋಜನೆಗಳು', loading: 'ಅವಕಾಶಗಳನ್ನು ಲೋಡ್ ಮಾಡಲಾಗುತ್ತಿದೆ…', none: 'ತೋರಿಸಲು ಅವಕಾಶಗಳಿಲ್ಲ.',
    error: 'ಅವಕಾಶಗಳನ್ನು ಲೋಡ್ ಮಾಡಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ. ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.', retry: 'ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ', source: 'ಅಧಿಕೃತ ಮೂಲ',
    checked: 'ಕೊನೆಯ ಪರಿಶೀಲನೆ', deadline: 'ಕೊನೆಯ ದಿನಾಂಕ', cycleClosed: 'ಈ ಅವಧಿಗೆ ಅರ್ಜಿಗಳು ಮುಕ್ತಾಯಗೊಂಡಿವೆ', deadlineHistory: 'ಕೊನೆಯ ದಿನಾಂಕದ ಬದಲಾವಣೆಗಳು', dateUnavailable: 'ಪ್ರಕಟಿತ ದಿನಾಂಕ ಇಲ್ಲ', save: 'ಸಂಗ್ರಹಕ್ಕೆ ಸೇರಿಸಿ', saved: 'ಉಳಿಸಲಾಗಿದೆ', remove: 'ತೆಗೆದುಹಾಕಿ',
    signIn: 'ಅವಕಾಶಗಳನ್ನು ಉಳಿಸಲು ಲಾಗಿನ್ ಮಾಡಿ', eligibility: 'ಅರ್ಹತೆ ಪರಿಶೀಲಿಸಿ', status: 'ಅರ್ಜಿಯ ಸ್ಥಿತಿ',
    checklist: 'ದಾಖಲೆಗಳ ಪಟ್ಟಿ', notes: 'ಖಾಸಗಿ ಟಿಪ್ಪಣಿಗಳು', submittedOn: 'ಅರ್ಜಿ ಸಲ್ಲಿಸಿದ ದಿನಾಂಕ', saveNotes: 'ಅರ್ಜಿ ವಿವರಗಳನ್ನು ಉಳಿಸಿ',
    history: 'ಸ್ಥಿತಿ ಇತಿಹಾಸ',
    compare: 'ಅವಕಾಶಗಳನ್ನು ಹೋಲಿಸಿ', addComparison: 'ಹೋಲಿಕೆಗೆ ಸೇರಿಸಿ', removeComparison: 'ಹೋಲಿಕೆಯಿಂದ ತೆಗೆಯಿರಿ', compareLimit: 'ಮೂರು ಅವಕಾಶಗಳವರೆಗೆ ಆಯ್ಕೆ ಮಾಡಿ.', details: 'ವಿವರಗಳು', provider: 'ಒದಗಿಸುವ ಸಂಸ್ಥೆ', unavailable: 'ಅಧಿಕೃತ ಮೂಲವನ್ನು ನೋಡಿ',
    readReminders: 'ಜ್ಞಾಪನೆಗಳನ್ನು ಓದಿ', stopReading: 'ಓದುವುದನ್ನು ನಿಲ್ಲಿಸಿ', reminderSchedule: 'ಮುಂಬರುವ ಆ್ಯಪ್ ಜ್ಞಾಪನೆಗಳು', fiveDays: 'ಕೊನೆಯ ದಿನಾಂಕಕ್ಕೆ ಐದು ದಿನ ಮೊದಲು', twoDays: 'ಕೊನೆಯ ದಿನಾಂಕಕ್ಕೆ ಎರಡು ದಿನ ಮೊದಲು', personalReminder: 'ವೈಯಕ್ತಿಕ ಜ್ಞಾಪನೆ',
    radar: 'ವಿದ್ಯಾರ್ಥಿವೇತನ ರೇಡಾರ್', radarDescription: 'ಇತ್ತೀಚೆಗೆ ಪರಿಶೀಲಿಸಿದ ಅವಕಾಶಗಳು ಮತ್ತು ಕೊನೆಯ ದಿನಾಂಕದ ಬದಲಾವಣೆಗಳು.', calendar: 'ಕೊನೆಯ ದಿನಾಂಕಗಳ ಕ್ಯಾಲೆಂಡರ್', prev: 'ಹಿಂದಿನ ತಿಂಗಳು', next: 'ಮುಂದಿನ ತಿಂಗಳು', today: 'ಈ ತಿಂಗಳು', monthEmpty: 'ಈ ತಿಂಗಳಲ್ಲಿ ಯಾವುದೇ ಘಟನೆಗಳಿಲ್ಲ.', reminder: 'ಜ್ಞಾಪನೆ ದಿನಾಂಕ', exportCalendar: 'ಕ್ಯಾಲೆಂಡರ್ ಘಟನೆಗಳನ್ನು ಡೌನ್‌ಲೋಡ್ ಮಾಡಿ',
    noDates: 'ಉಳಿಸಿದ ಕೊನೆಯ ದಿನಾಂಕಗಳು ಅಥವಾ ಜ್ಞಾಪನೆಗಳಿಲ್ಲ.', recommended: 'ನಿಮ್ಮ ಪ್ರೊಫೈಲ್‌ನ ಒಂದು ವರ್ಗಕ್ಕೆ ಹೊಂದಿಕೆಯಾಗುತ್ತದೆ',
    international: 'ಅಂತರರಾಷ್ಟ್ರೀಯ ವಿದ್ಯಾರ್ಥಿವೇತನಗಳು', sort: 'ಫಲಿತಾಂಶಗಳ ಕ್ರಮ', newest: 'ಇತ್ತೀಚೆಗೆ ಪರಿಶೀಲಿಸಿದವು',
    soonest: 'ಹತ್ತಿರದ ಕೊನೆಯ ದಿನಾಂಕ', alphabetical: 'ಹೆಸರಿನ ಕ್ರಮ', courses: 'ಅಧಿಕೃತ ಕೋರ್ಸ್‌ಗಳು ಮತ್ತು ಕೊನೆಯ ದಿನಾಂಕಗಳು',
    noDeadline: 'ದಿನಾಂಕಗಳಿಗಾಗಿ ಅಧಿಕೃತ ಮೂಲವನ್ನು ನೋಡಿ', savedCount: 'ಉಳಿಸಿದ ಅವಕಾಶಗಳು', submittedCount: 'ಸಲ್ಲಿಸಿದ ಅರ್ಜಿಗಳು',
    upcomingCount: 'ಮುಂಬರುವ ಉಳಿಸಿದ ಕೊನೆಯ ದಿನಾಂಕಗಳು', view: 'ಸಂಗ್ರಹ ತೆರೆಯಿರಿ' }
};
const statuses = Object.keys(applicationStatuses);

export function matchesActivityView(record, library, activityView = 'saved') {
  if (!library || activityView === 'calendar') return true;
  return activityView === 'applications' ? record.status !== 'saved' : record.status === 'saved';
}

export function catalogSection(language, library = false, activityView = 'saved', opportunity = '') {
  const t = copy[language];
  const activityTitles = language === 'kn'
    ? { saved: 'ನಾನು ಉಳಿಸಿದ ಅವಕಾಶಗಳು', applications: 'ನನ್ನ ಅರ್ಜಿಗಳು', calendar: 'ಜ್ಞಾಪನೆಗಳು ಮತ್ತು ಕ್ಯಾಲೆಂಡರ್' }
    : { saved: 'My Saved Opportunities', applications: 'My Applications', calendar: 'Reminders and Deadline Calendar' };
  const calendarOnly = library && activityView === 'calendar';
  return `<section class="discovery${opportunity ? ' catalogue-detail' : ''}" id="catalog" aria-labelledby="catalog-title">
    ${opportunity ? `<a class="editorial-link" href="#explore-search">← ${t.catalog}</a>` : ''}
    <h1 id="catalog-title">${opportunity ? (language === 'kn' ? 'ಅವಕಾಶದ ವಿವರಗಳು' : 'Opportunity details') : library ? activityTitles[activityView] ?? t.library : t.catalog}</h1>
    <div class="catalog-filters"${calendarOnly || opportunity ? ' hidden' : ''}>
      <input id="catalog-search" type="search" aria-label="${t.search}" placeholder="${t.search}">
      <select id="catalog-kind" aria-label="${t.all}">
        <option value="">${t.all}</option><option value="scholarship">${t.scholarship}</option><option value="international">${t.international}</option><option value="scheme">${language === 'kn' ? 'ಸರ್ಕಾರಿ ಯೋಜನೆಗಳು' : 'Government schemes'}</option>
      </select>
      ${library ? '' : `<select id="catalog-category" aria-label="${language === 'kn' ? 'ಅವಕಾಶದ ವಿಷಯ' : 'Opportunity topic'}">
        <option value="">${language === 'kn' ? 'ಎಲ್ಲ ವಿಷಯಗಳು' : 'All topics'}</option>
        ${atlasCategories.map(([key, en, kn]) => `<option value="${key}">${language === 'kn' ? kn : en}</option>`).join('')}
      </select>`}
      <select id="catalog-sort" aria-label="${t.sort}">
        <option value="newest">${t.newest}</option><option value="soonest">${t.soonest}</option><option value="name">${t.alphabetical}</option>
      </select>
    </div>
    <p id="catalog-status" role="status"${calendarOnly ? ' hidden' : ''}></p>
    <div id="catalog-results" class="sources"${calendarOnly ? ' hidden' : ''}></div>
    ${library ? '' : `<section id="catalog-radar"${opportunity ? ' hidden' : ''}></section>`}
    <section id="catalog-comparison" hidden></section>
    <div id="library-calendar"${library && !calendarOnly ? ' hidden' : ''}></div>
    ${library ? '<section id="library-reminders"></section>' : ''}
  </section>`;
}

function calendarFile(events) {
  const escape = text => text.replaceAll('\\', '\\\\').replace(/\r?\n/g, '\\n').replace(/[,;]/g, '\\$&');
  const stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
  const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Check My Eligibility//Calendar//EN'];
  for (const event of events) {
    lines.push('BEGIN:VEVENT', 'UID:' + event.slug + '-' + event.type + '@checkmyeligibility.local',
      'DTSTAMP:' + stamp, 'DTSTART;VALUE=DATE:' + event.date.replaceAll('-', ''),
      'SUMMARY:' + escape(event.title));
    if (event.type === 'reminder') lines.push('BEGIN:VALARM', 'TRIGGER:PT9H', 'ACTION:DISPLAY', 'DESCRIPTION:Application reminder', 'END:VALARM');
    lines.push('END:VEVENT');
  }
  lines.push('END:VCALENDAR', '');
  return new Blob([lines.join('\r\n')], { type: 'text/calendar;charset=utf-8' });
}

async function request(url, body) {
  const response = await fetch(url, body ? {
    method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body)
  } : undefined);
  if (!response.ok) throw new Error('Catalog request failed');
  return response.json();
}

export function bindCatalog(language, account, library = false, initialKind = '', activityView = 'saved', initialQuery = '', initialCategory = '', opportunity = '') {
  const t = copy[language];
  const output = document.querySelector('#catalog-results');
  const status = document.querySelector('#catalog-status');
  const search = document.querySelector('#catalog-search');
  search.value = initialQuery;
  const kind = document.querySelector('#catalog-kind');
  const sort = document.querySelector('#catalog-sort');
  const category = document.querySelector('#catalog-category');
  if (category && atlasCategories.some(([key]) => key === initialCategory)) category.value = initialCategory;
  if (['scholarship', 'scheme', 'international'].includes(initialKind)) kind.value = initialKind;
  const summary = document.querySelector('#dashboard-summary');
  const metrics = document.querySelector('#dashboard-metrics');
  let entries = [];
  let records = [];
  const currentMonth = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Kolkata' }).format(new Date()).slice(0, 7);
  let month = new Date(currentMonth + '-01T00:00:00Z');
  const noteDrafts = new Map();
  const comparison = new Set();
  const statusLabel = value => applicationStatuses[value]?.[language === 'kn' ? 1 : 0] ?? value;
  const accountUrl = profileUrl('/api/account', account?.id);
  function add(parent, tag, label) {
    const el = document.createElement(tag);
    el.textContent = label;
    parent.append(el);
    return el;
  }
  function link(parent, label, href) {
    const anchor = add(parent, 'a', label);
    anchor.href = href;
    return anchor;
  }
  function paint() {
    output.replaceChildren();
    const query = search.value.trim().toLowerCase();
    const visible = records.filter(record => matchesActivityView(record, library, activityView) &&
      (!opportunity || record.slug === opportunity) &&
      (!kind.value || (kind.value === 'international' ? record.international : record.kind === kind.value)) &&
      (!category?.value || record.category_tags?.includes(category.value)) &&
      [record.title, record.provider, record.summary, record.summary_kn].some(value => value?.toLowerCase().includes(query)));
    visible.sort((a, b) => {
      if (sort.value === 'soonest') return (a.deadline ?? '9999-12-31').localeCompare(b.deadline ?? '9999-12-31');
      if (sort.value === 'name') return a.title.localeCompare(b.title, language);
      return b.last_verified_on.localeCompare(a.last_verified_on);
    });
    status.textContent = visible.length ? '' : t.none;
    for (const record of visible) {
      const card = add(output, 'article', '');
      card.className = 'opportunity-entry';
      add(card, 'p', record.international ? t.international : record.kind === 'scheme' ? t.scheme : t.scholarship).className = 'catalog-category';
      const heading = add(card, 'h3', record.title);
      heading.id = 'opportunity-' + record.slug;
      heading.tabIndex = -1;
      const suggested = record.slug === 'pm-usp-csss' ? 'student' : record.slug === 'yuva-nidhi' ? 'unemployed' : null;
      if (!library && account?.categories.some(category => category === suggested || record.category_tags?.includes(category))) add(card, 'p', t.recommended).className = 'clear';
      add(card, 'p', record.provider);
      const description = language === 'kn' ? record.summary_kn ?? record.summary : record.summary;
      if (opportunity) {
        add(card, 'h4', language === 'kn' ? 'ಅವಲೋಕನ' : 'Overview');
        add(card, 'p', description).className = 'opportunity-overview';
      } else {
        const overview = add(card, 'details', '');
        overview.className = 'opportunity-overview';
        add(overview, 'summary', language === 'kn' ? 'ಅವಲೋಕನ' : 'Overview');
        add(overview, 'p', description);
      }
      if (record.application_status === 'closed') add(card, 'p', t.cycleClosed + (record.cycle ? ' · ' + record.cycle : ''));
      add(card, 'p', [t.checked + ' ' + record.last_verified_on, record.deadline ? t.deadline + ' ' + record.deadline : t.noDeadline].join(' · '));
      if (record.deadline_history?.length) {
        const details = add(card, 'details', '');
        add(details, 'summary', t.deadlineHistory);
        const list = add(details, 'ul', '');
        const format = new Intl.DateTimeFormat(language, { dateStyle: 'medium', timeZone: 'Asia/Kolkata' });
        for (const change of record.deadline_history) {
          add(list, 'li', format.format(new Date(change.recorded_at)) + ' · ' +
            (change.previous_deadline ?? t.dateUnavailable) + ' → ' + (change.current_deadline ?? t.dateUnavailable));
        }
      }
      const actions = add(card, 'div', '');
      actions.className = 'source-links';
      if (!library && !opportunity) {
        const detailLink = link(actions, (language === 'kn' ? 'ವಿವರಗಳನ್ನು ನೋಡಿ' : 'View details') + ' →',
          '#explore-search/' + new URLSearchParams({ opportunity: record.slug }));
        detailLink.className = 'editorial-link';
      }
      if (/^https:\/\//i.test(record.source_url)) {
        const source = link(actions, t.source + ' ↗', record.source_url);
        source.target = '_blank';
        source.rel = 'noopener noreferrer';
      }
      if (record.slug === 'pm-usp-csss') link(actions, t.eligibility + ' →', '#eligibility');
      if (opportunity || library) {
        link(actions, language === 'kn' ? 'ಬೇಕಾದ ದಾಖಲೆಗಳನ್ನು ಸಿದ್ಧಪಡಿಸಿ' : 'Prepare your required documents', documentPlanUrl(record.slug)).dataset.guideDocuments = '';
      }
      if (record.slug === 'yuva-nidhi') link(actions, t.eligibility + ' →', '#yuva-eligibility');
      if (record.slug === 'erasmus-mundus') link(actions, t.eligibility + ' →', '#erasmus-eligibility');
      if (record.slug === 'daad-epos') {
        link(actions, t.eligibility + ' →', '#daad-eligibility');
        const schedule = link(actions, t.courses + ' ↗', daadDeadlines);
        schedule.target = '_blank';
        schedule.rel = 'noopener noreferrer';
      }
      const compare = add(actions, 'button', comparison.has(record.slug) ? t.removeComparison : t.addComparison);
      compare.type = 'button';
      compare.className = 'secondary-action';
      compare.setAttribute('aria-pressed', String(comparison.has(record.slug)));
      compare.setAttribute('aria-label', compare.textContent + ' — ' + record.title);
      compare.disabled = comparison.size >= 3 && !comparison.has(record.slug);
      compare.onclick = () => {
        if (!comparison.delete(record.slug)) comparison.add(record.slug);
        paint();
        document.getElementById(compare.id)?.focus();
      };
      compare.id = 'compare-' + record.slug;
      const entry = entries.find(item => item.slug === record.slug);
      if (!account) {
        link(actions, t.signIn, '#login');
        continue;
      }
      if (library) {
        if (entry) card.dataset.guideStatus = entry.status;
        if (activityView === 'applications') {
          const milestone = add(card, 'p', (language === 'kn' ? 'ನೀವು ದಾಖಲಿಸಿದ ಸ್ಥಿತಿ · ' : 'Your recorded status · ') + statusLabel(entry.status));
          milestone.className = 'application-milestone';
        }
        const select = add(actions, 'select', '');
        select.setAttribute('aria-label', t.status + ' — ' + record.title);
        statuses.forEach(value => { add(select, 'option', statusLabel(value)).value = value; });
        select.value = entry.status;
        select.onchange = () => mutate(select, { action: 'track', slug: record.slug, status: select.value });
        const tracking = add(card, 'details', '');
        add(tracking, 'summary', t.status);
        tracking.open = noteDrafts.has(record.slug);
        const form = add(tracking, 'form', '');
        const notes = add(add(form, 'label', t.notes), 'textarea', '');
        notes.maxLength = 750;
        notes.rows = 3;
        const submitted = add(add(form, 'label', t.submittedOn), 'input', '');
        submitted.type = 'date';
        const draft = noteDrafts.get(record.slug);
        notes.value = draft?.notes ?? entry.notes ?? '';
        submitted.value = draft?.submitted ?? entry.submitted_on ?? '';
        function recordDraft() {
          noteDrafts.set(record.slug, { notes: notes.value, submitted: submitted.value });
        }
        notes.oninput = submitted.oninput = recordDraft;
        const save = add(form, 'button', t.saveNotes);
        save.className = 'secondary-action';
        form.onsubmit = event => {
          event.preventDefault();
          const values = { notes: notes.value, submitted: submitted.value || null };
          mutate(save, { action: 'application-notes', slug: record.slug, ...values });
        };
        if (entry.history?.length) {
          add(tracking, 'h4', t.history);
          const history = add(tracking, 'ol', '');
          history.className = 'application-timeline';
          const format = new Intl.DateTimeFormat(language, { dateStyle: 'medium', timeStyle: 'short' });
          for (const event of entry.history) {
            add(history, 'li', statusLabel(event.status) + ' · ' + format.format(new Date(event.at)));
          }
        }
        const details = add(card, 'fieldset', '');
        add(details, 'legend', t.reminder);
        const input = add(details, 'input', '');
        input.type = 'date';
        input.min = localCalendarDate();
        if (record.deadline) input.max = record.deadline;
        input.setAttribute('aria-label', t.reminder + ' — ' + record.title);
        input.value = entry.reminder_on ?? '';
        input.onchange = () => {
          input.min = localCalendarDate();
          if (input.validity.rangeUnderflow || input.validity.rangeOverflow) {
            status.textContent = language === 'kn' ? 'ಇಂದಿನಿಂದ ಅರ್ಜಿಯ ಕೊನೆಯ ದಿನದವರೆಗಿನ ದಿನಾಂಕವನ್ನು ಆಯ್ಕೆಮಾಡಿ.' :
              'Choose a reminder date from today through the application deadline.';
            input.reportValidity();
            return;
          }
          mutate(input, { action: 'reminder', slug: record.slug, reminder: input.value || null });
        };
        if (Object.hasOwn(documents, record.slug)) {
          const checklist = add(card, 'fieldset', '');
          checklist.className = 'category-grid';
          add(checklist, 'legend', t.checklist);
          for (const [key, en, kn] of documents[record.slug]) {
            const label = add(checklist, 'label', '');
            const check = add(label, 'input', '');
            check.type = 'checkbox';
            check.checked = Boolean(entry.documents?.[key]);
            label.append(language === 'kn' ? kn : en);
            check.onchange = () => mutate(check, { action: 'document', slug: record.slug, document: key, ready: check.checked });
          }
        }
      }
      const button = add(actions, 'button', library ? t.remove : entry ? t.saved : t.save);
      button.className = 'secondary-action';
      button.disabled = !library && Boolean(entry);
      button.onclick = () => mutate(button, { action: library ? 'remove' : 'save', slug: record.slug });
    }
    if (!library) paintRadar();
    paintComparison();
    paintCalendar();
  }
  function paintComparison() {
    const panel = document.querySelector('#catalog-comparison');
    const selected = records.filter(record => comparison.has(record.slug));
    panel.replaceChildren();
    panel.hidden = selected.length === 0;
    if (panel.hidden) return;
    add(panel, 'h2', t.compare);
    add(panel, 'p', t.compareLimit);
    const wrapper = add(panel, 'div', '');
    wrapper.className = 'comparison-scroll';
    wrapper.tabIndex = 0;
    const table = add(wrapper, 'table', '');
    const header = add(add(table, 'thead', ''), 'tr', '');
    add(header, 'th', t.details).scope = 'col';
    for (const record of selected) {
      const cell = add(header, 'th', record.title);
      cell.scope = 'col';
      const remove = add(cell, 'button', t.removeComparison);
      remove.type = 'button';
      remove.className = 'secondary-action';
      remove.onclick = () => {
        comparison.delete(record.slug);
        paint();
        (document.getElementById('compare-' + record.slug) ?? search).focus();
      };
    }
    const data = add(table, 'tbody', '');
    for (const [label, value] of [
      [t.provider, record => record.provider],
      [t.deadline, record => record.deadline ?? t.noDeadline],
      [t.checklist, record => documents[record.slug]?.map(item => item[language === 'kn' ? 2 : 1]).join(', ') ?? t.unavailable],
      [t.checked, record => record.last_verified_on]
    ]) {
      const row = add(data, 'tr', '');
      add(row, 'th', label).scope = 'row';
      for (const record of selected) add(row, 'td', value(record));
    }
  }
  function paintCalendar() {
    const calendar = document.querySelector('#library-calendar');
    calendar.replaceChildren();
    add(calendar, 'h2', t.calendar);
    const events = records.flatMap(record => [
      { slug: record.slug, type: 'deadline', date: record.deadline, title: t.deadline + ' — ' + record.title },
      { slug: record.slug, type: 'reminder', date: library ? record.reminder_on : null, title: t.reminder + ' — ' + record.title }
    ]).filter(event => event.date).sort((a, b) => a.date.localeCompare(b.date));
    const nav = add(calendar, 'div', '');
    nav.className = 'calendar-nav';
    for (const [id, label, offset] of [['previous', t.prev, -1], ['today', t.today, 0], ['next', t.next, 1]]) {
      const button = add(nav, 'button', label);
      button.type = 'button';
      button.id = 'calendar-' + id;
      button.className = 'secondary-action';
      button.onclick = () => {
        month = offset ? new Date(Date.UTC(month.getUTCFullYear(), month.getUTCMonth() + offset, 1)) : new Date(currentMonth + '-01T00:00:00Z');
        paintCalendar();
        document.getElementById(button.id).focus();
      };
    }
    const monthName = add(calendar, 'h3', new Intl.DateTimeFormat(language, { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(month));
    monthName.setAttribute('aria-live', 'polite');
    const key = month.toISOString().slice(0, 7);
    const monthlyEvents = events.filter(event => event.date.startsWith(key));
    const grid = add(calendar, 'div', '');
    grid.className = 'calendar-grid';
    const weekday = new Intl.DateTimeFormat(language, { weekday: 'short', timeZone: 'UTC' });
    for (let day = 1; day <= 7; day++) add(grid, 'strong', weekday.format(new Date(Date.UTC(2024, 8, day))));
    for (let index = 0; index < month.getUTCDay(); index++) add(grid, 'span', '').setAttribute('aria-hidden', 'true');
    const days = new Date(Date.UTC(month.getUTCFullYear(), month.getUTCMonth() + 1, 0)).getUTCDate();
    const dayNumber = new Intl.NumberFormat(language);
    for (let day = 1; day <= days; day++) {
      const date = key + '-' + String(day).padStart(2, '0');
      const hasEvents = monthlyEvents.some(event => event.date === date);
      const cell = add(grid, hasEvents ? 'button' : 'span', dayNumber.format(day));
      if (hasEvents) {
        cell.type = 'button';
        cell.setAttribute('aria-label', new Intl.DateTimeFormat(language, { dateStyle: 'full', timeZone: 'UTC' }).format(new Date(date)));
        cell.onclick = () => document.getElementById('calendar-day-' + date).focus();
      }
    }
    if (!monthlyEvents.length) add(calendar, 'p', events.length ? t.monthEmpty : t.noDates);
    const list = add(calendar, 'ul', '');
    for (const event of monthlyEvents) {
      const item = add(list, 'li', '');
      const button = add(item, 'button', event.date + ' · ' + event.title);
      button.type = 'button';
      button.className = 'secondary-action';
      const dayId = 'calendar-day-' + event.date;
      if (!document.getElementById(dayId)) button.id = dayId;
      button.onclick = () => openOpportunity(event.slug);
    }
    if (!events.length) return;
    const download = add(calendar, 'button', t.exportCalendar);
    download.type = 'button';
    download.className = 'secondary-action';
    download.onclick = () => {
      const url = URL.createObjectURL(calendarFile(events));
      const anchor = document.createElement('a');
      anchor.href = url;
      anchor.download = 'eligibility-calendar.ics';
      anchor.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    };
  }
  function openOpportunity(slug) {
    const id = 'opportunity-' + slug;
    if (!document.getElementById(id)) {
      search.value = '';
      kind.value = '';
      paint();
    }
    const heading = document.getElementById(id);
    heading?.focus({ preventScroll: true });
    heading?.scrollIntoView({ block: 'center' });
  }
  function paintRadar() {
    const panel = document.querySelector('#catalog-radar');
    panel.replaceChildren();
    if (!records.length) return;
    add(panel, 'h2', t.radar);
    add(panel, 'p', t.radarDescription);
    const format = new Intl.DateTimeFormat(language, { dateStyle: 'medium', timeZone: 'Asia/Kolkata' });
    const recent = records.map(record => {
      const change = record.deadline_history?.[0];
      const changed = change && new Date(change.recorded_at) >= new Date(record.last_verified_on);
      return { record, changed, date: changed ? change.recorded_at : record.last_verified_on };
    }).sort((a, b) => Date.parse(b.date) - Date.parse(a.date)).slice(0, 5);
    const list = add(panel, 'ul', '');
    for (const { record, changed, date } of recent) {
      const button = add(add(list, 'li', ''), 'button', record.title + ' · ' +
        (changed ? t.deadlineHistory : t.checked) + ' ' + format.format(new Date(date)));
      button.type = 'button';
      button.className = 'secondary-action';
      button.onclick = () => openOpportunity(record.slug);
    }
  }
  async function load() {
    status.textContent = t.loading;
    try {
      const [catalog, saved] = await Promise.all([
        library ? null : request('/api/opportunities'),
        account ? request(profileUrl('/api/account?view=library', account?.id)) : { entries: [] }
      ]);
      entries = saved.entries;
      records = library ? entries : catalog.opportunities;
      for (const slug of comparison) {
        if (!records.some(record => record.slug === slug)) comparison.delete(slug);
      }
      if (summary && account) {
        const today = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Kolkata' }).format(new Date());
        const counts = [
          [t.savedCount, entries.length],
          [t.submittedCount, entries.filter(entry => entry.status === 'submitted').length],
          [t.upcomingCount, entries.filter(entry => entry.deadline && entry.deadline >= today).length]
        ];
        metrics.replaceChildren();
        for (const [title, count] of counts) {
          const card = add(metrics, 'div', '');
          add(card, 'h3', title);
          add(card, 'p', new Intl.NumberFormat(language).format(count)).className = 'dashboard-number';
        }
        const deadlinePanel = document.querySelector('#dashboard-deadlines');
        const upcoming = entries.filter(entry => entry.deadline && entry.deadline >= today && entry.application_status !== 'closed')
          .sort((first, second) => first.deadline.localeCompare(second.deadline)).slice(0, 3);
        deadlinePanel.replaceChildren();
        if (upcoming.length) {
          const dates = add(deadlinePanel, 'ul', '');
          const format = new Intl.DateTimeFormat(language, { dateStyle: 'medium', timeZone: 'Asia/Kolkata' });
          for (const item of upcoming) {
            const row = add(dates, 'li', '');
            add(row, 'span', item.title);
            add(row, 'time', format.format(new Date(item.deadline))).dateTime = item.deadline;
          }
        }
        link(deadlinePanel, t.view + ' →', '#library/calendar');
        summary.hidden = false;
      }
      search.disabled = kind.disabled = sort.disabled = false;
      paint();
      if (library) await loadReminders();
    } catch {
      status.textContent = t.error + ' ';
      const retry = add(status, 'button', t.retry);
      retry.className = 'secondary-action';
      retry.onclick = load;
    }
  }
  async function loadReminders() {
    const panel = document.querySelector('#library-reminders');
    panel.replaceChildren();
    add(panel, 'h2', t.reminderSchedule);
    try {
      const { reminders } = await request(profileUrl('/api/account?view=reminders', account?.id));
      if (localNotificationsAvailable()) {
        const localStatus = add(panel, 'p', '');
        localStatus.setAttribute('role', 'status');
        const enable = add(panel, 'button', language === 'kn' ? 'ಆಂಡ್ರಾಯ್ಡ್ ಜ್ಞಾಪನೆಗಳನ್ನು ಸಕ್ರಿಯಗೊಳಿಸಿ' : 'Enable Android reminders');
        enable.type = 'button';
        enable.className = 'secondary-action';
        const testLocal = add(panel, 'button', language === 'kn' ? 'ಆಂಡ್ರಾಯ್ಡ್ ಅಧಿಸೂಚನೆಯನ್ನು ಪರೀಕ್ಷಿಸಿ' : 'Test Android notification');
        testLocal.type = 'button';
        testLocal.className = 'secondary-action';
        testLocal.hidden = !localNotificationsEnabled();
        testLocal.onclick = async () => {
          testLocal.disabled = true;
          try {
            await sendLocalNotificationTest(language);
            localStatus.textContent = language === 'kn' ? 'ಪರೀಕ್ಷಾ ಅಧಿಸೂಚನೆ ಐದು ಸೆಕೆಂಡುಗಳಲ್ಲಿ ಬರುತ್ತದೆ.' : 'A test notification will appear in five seconds.';
          } catch {
            localStatus.textContent = language === 'kn' ? 'ಪರೀಕ್ಷಾ ಅಧಿಸೂಚನೆಯನ್ನು ನಿಗದಿಪಡಿಸಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ.' : 'Unable to schedule the test notification.';
          } finally {
            testLocal.disabled = false;
          }
        };
        const updateLocalSchedule = async () => {
          const result = await syncLocalNotifications(reminders, language);
          localStatus.textContent = language === 'kn'
            ? `${result.scheduled} ಆಂಡ್ರಾಯ್ಡ್ ಜ್ಞಾಪನೆಗಳನ್ನು ನಿಗದಿಪಡಿಸಲಾಗಿದೆ.`
            : `${result.scheduled} Android reminders scheduled.`;
          enable.hidden = result.enabled;
          testLocal.hidden = !result.enabled;
        };
        enable.onclick = async () => {
          enable.disabled = true;
          try {
            const allowed = await enableLocalNotifications();
            if (!allowed) {
              localStatus.textContent = language === 'kn' ? 'ಅಧಿಸೂಚನೆ ಅನುಮತಿ ನೀಡಲಾಗಿಲ್ಲ.' : 'Notification permission was not granted.';
              enable.disabled = false;
              return;
            }
            await updateLocalSchedule();
          } catch {
            localStatus.textContent = language === 'kn' ? 'ಆಂಡ್ರಾಯ್ಡ್ ಜ್ಞಾಪನೆಗಳನ್ನು ನಿಗದಿಪಡಿಸಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ.' : 'Unable to schedule Android reminders.';
            enable.disabled = false;
          }
        };
        if (localNotificationsEnabled()) await updateLocalSchedule();
      }
      if (!reminders.length) {
        add(panel, 'p', t.noDates);
        return;
      }
      const format = new Intl.DateTimeFormat(language, { dateStyle: 'medium', timeZone: 'Asia/Kolkata' });
      const labels = { 'deadline-five': t.fiveDays, 'deadline-two': t.twoDays, personal: t.personalReminder };
      const list = add(panel, 'ul', '');
      for (const reminder of reminders) {
        add(list, 'li', format.format(new Date(reminder.reminder_on)) + ' · ' + reminder.title + ' · ' + labels[reminder.kind]);
      }
      if ('speechSynthesis' in window && 'SpeechSynthesisUtterance' in window) {
        const read = add(panel, 'button', t.readReminders);
        read.type = 'button';
        read.onclick = () => speak(Array.from(list.children, item => item.textContent).join('. '), language);
        const stop = add(panel, 'button', t.stopReading);
        stop.type = 'button';
        stop.onclick = stopVoiceOutput;
      }
    } catch {
      const message = add(panel, 'p', t.error);
      const retry = add(message, 'button', t.retry);
      retry.type = 'button';
      retry.onclick = loadReminders;
    }
  }
  async function mutate(control, body) {
    control.disabled = true;
    try {
      await request(accountUrl, body);
      if (body.action === 'application-notes' || body.action === 'remove') noteDrafts.delete(body.slug);
      await load();
    } catch {
      status.textContent = t.error;
      control.disabled = false;
      if (body.action === 'document') control.checked = !body.ready;
      if (body.action === 'reminder' || body.action === 'track') {
        const entry = entries.find(item => item.slug === body.slug);
        if (entry) control.value = (body.action === 'track' ? entry.status : entry.reminder_on) ?? '';
      }
    }
  }
  search.disabled = kind.disabled = sort.disabled = true;
  search.oninput = kind.onchange = sort.onchange = paint;
  if (category) category.onchange = paint;
  load();
}
