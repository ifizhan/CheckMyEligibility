import { documents } from './documents.js';
import { daadDeadlines } from './daad-eligibility.js';
import { applicationStatuses } from './application-status.js';

const copy = {
  en: { catalog: 'Opportunity catalog', library: 'My library', search: 'Search by name or provider', all: 'All opportunities',
    scholarship: 'Scholarships', scheme: 'Karnataka schemes', loading: 'Loading opportunities…', none: 'No opportunities to show.',
    error: 'Unable to load opportunities. Try again.', retry: 'Retry', source: 'Official source',
    checked: 'Last verified', deadline: 'Deadline', save: 'Save to library', saved: 'Saved', remove: 'Remove',
    signIn: 'Sign in to save opportunities', eligibility: 'Check eligibility', status: 'Application status',
    checklist: 'Document checklist', notes: 'Private notes', submittedOn: 'Submission date', saveNotes: 'Save application details',
    history: 'Status history',
    calendar: 'Deadline calendar', reminder: 'Reminder date', exportCalendar: 'Download calendar events',
    noDates: 'No deadlines or reminders saved.', recommended: 'Matches a category in your profile',
    international: 'International scholarships', sort: 'Sort results', newest: 'Recently verified', soonest: 'Soonest deadline',
    alphabetical: 'Name A–Z', courses: 'Official courses and deadlines', noDeadline: 'Check the official source for dates',
    savedCount: 'Saved opportunities', submittedCount: 'Submitted applications', upcomingCount: 'Upcoming saved deadlines', view: 'Open library' },
  kn: { catalog: 'ಅವಕಾಶಗಳ ಪಟ್ಟಿ', library: 'ನನ್ನ ಸಂಗ್ರಹ', search: 'ಹೆಸರು ಅಥವಾ ಸಂಸ್ಥೆಯಿಂದ ಹುಡುಕಿ', all: 'ಎಲ್ಲ ಅವಕಾಶಗಳು',
    scholarship: 'ವಿದ್ಯಾರ್ಥಿವೇತನಗಳು', scheme: 'ಕರ್ನಾಟಕ ಯೋಜನೆಗಳು', loading: 'ಅವಕಾಶಗಳನ್ನು ಲೋಡ್ ಮಾಡಲಾಗುತ್ತಿದೆ…', none: 'ತೋರಿಸಲು ಅವಕಾಶಗಳಿಲ್ಲ.',
    error: 'ಅವಕಾಶಗಳನ್ನು ಲೋಡ್ ಮಾಡಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ. ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.', retry: 'ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ', source: 'ಅಧಿಕೃತ ಮೂಲ',
    checked: 'ಕೊನೆಯ ಪರಿಶೀಲನೆ', deadline: 'ಕೊನೆಯ ದಿನಾಂಕ', save: 'ಸಂಗ್ರಹಕ್ಕೆ ಸೇರಿಸಿ', saved: 'ಉಳಿಸಲಾಗಿದೆ', remove: 'ತೆಗೆದುಹಾಕಿ',
    signIn: 'ಅವಕಾಶಗಳನ್ನು ಉಳಿಸಲು ಲಾಗಿನ್ ಮಾಡಿ', eligibility: 'ಅರ್ಹತೆ ಪರಿಶೀಲಿಸಿ', status: 'ಅರ್ಜಿಯ ಸ್ಥಿತಿ',
    checklist: 'ದಾಖಲೆಗಳ ಪಟ್ಟಿ', notes: 'ಖಾಸಗಿ ಟಿಪ್ಪಣಿಗಳು', submittedOn: 'ಅರ್ಜಿ ಸಲ್ಲಿಸಿದ ದಿನಾಂಕ', saveNotes: 'ಅರ್ಜಿ ವಿವರಗಳನ್ನು ಉಳಿಸಿ',
    history: 'ಸ್ಥಿತಿ ಇತಿಹಾಸ',
    calendar: 'ಕೊನೆಯ ದಿನಾಂಕಗಳ ಕ್ಯಾಲೆಂಡರ್', reminder: 'ಜ್ಞಾಪನೆ ದಿನಾಂಕ', exportCalendar: 'ಕ್ಯಾಲೆಂಡರ್ ಘಟನೆಗಳನ್ನು ಡೌನ್‌ಲೋಡ್ ಮಾಡಿ',
    noDates: 'ಉಳಿಸಿದ ಕೊನೆಯ ದಿನಾಂಕಗಳು ಅಥವಾ ಜ್ಞಾಪನೆಗಳಿಲ್ಲ.', recommended: 'ನಿಮ್ಮ ಪ್ರೊಫೈಲ್‌ನ ಒಂದು ವರ್ಗಕ್ಕೆ ಹೊಂದಿಕೆಯಾಗುತ್ತದೆ',
    international: 'ಅಂತರರಾಷ್ಟ್ರೀಯ ವಿದ್ಯಾರ್ಥಿವೇತನಗಳು', sort: 'ಫಲಿತಾಂಶಗಳ ಕ್ರಮ', newest: 'ಇತ್ತೀಚೆಗೆ ಪರಿಶೀಲಿಸಿದವು',
    soonest: 'ಹತ್ತಿರದ ಕೊನೆಯ ದಿನಾಂಕ', alphabetical: 'ಹೆಸರಿನ ಕ್ರಮ', courses: 'ಅಧಿಕೃತ ಕೋರ್ಸ್‌ಗಳು ಮತ್ತು ಕೊನೆಯ ದಿನಾಂಕಗಳು',
    noDeadline: 'ದಿನಾಂಕಗಳಿಗಾಗಿ ಅಧಿಕೃತ ಮೂಲವನ್ನು ನೋಡಿ', savedCount: 'ಉಳಿಸಿದ ಅವಕಾಶಗಳು', submittedCount: 'ಸಲ್ಲಿಸಿದ ಅರ್ಜಿಗಳು',
    upcomingCount: 'ಮುಂಬರುವ ಉಳಿಸಿದ ಕೊನೆಯ ದಿನಾಂಕಗಳು', view: 'ಸಂಗ್ರಹ ತೆರೆಯಿರಿ' }
};
const statuses = Object.keys(applicationStatuses);

export function catalogSection(language, library = false) {
  const t = copy[language];
  return `<section class="discovery" id="catalog" aria-labelledby="catalog-title">
    <h2 id="catalog-title">${library ? t.library : t.catalog}</h2>
    <div class="catalog-filters">
      <input id="catalog-search" type="search" aria-label="${t.search}" placeholder="${t.search}">
      <select id="catalog-kind" aria-label="${t.all}">
        <option value="">${t.all}</option><option value="scholarship">${t.scholarship}</option><option value="international">${t.international}</option><option value="scheme">${t.scheme}</option>
      </select>
      <select id="catalog-sort" aria-label="${t.sort}">
        <option value="newest">${t.newest}</option><option value="soonest">${t.soonest}</option><option value="name">${t.alphabetical}</option>
      </select>
    </div>
    <p id="catalog-status" role="status"></p>
    <div id="catalog-results" class="sources"></div>
    ${library ? '<div id="library-calendar"></div>' : ''}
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

export function bindCatalog(language, account, library = false) {
  const t = copy[language];
  const output = document.querySelector('#catalog-results');
  const status = document.querySelector('#catalog-status');
  const search = document.querySelector('#catalog-search');
  const kind = document.querySelector('#catalog-kind');
  const sort = document.querySelector('#catalog-sort');
  const summary = document.querySelector('#dashboard-summary');
  const metrics = document.querySelector('#dashboard-metrics');
  let entries = [];
  let records = [];
  const noteDrafts = new Map();
  const statusLabel = value => applicationStatuses[value]?.[language === 'kn' ? 1 : 0] ?? value;
  const accountUrl = '/api/account';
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
    const visible = records.filter(record => (!kind.value || (kind.value === 'international' ? record.international : record.kind === kind.value)) &&
      [record.title, record.provider, record.summary].some(value => value.toLowerCase().includes(query)));
    visible.sort((a, b) => {
      if (sort.value === 'soonest') return (a.deadline ?? '9999-12-31').localeCompare(b.deadline ?? '9999-12-31');
      if (sort.value === 'name') return a.title.localeCompare(b.title, language);
      return b.last_verified_on.localeCompare(a.last_verified_on);
    });
    status.textContent = visible.length ? '' : t.none;
    for (const record of visible) {
      const card = add(output, 'article', '');
      add(card, 'p', record.international ? t.international : record.kind === 'scheme' ? t.scheme : t.scholarship).className = 'catalog-category';
      add(card, 'h3', record.title);
      const suggested = record.slug === 'pm-usp-csss' ? 'student' : record.slug === 'yuva-nidhi' ? 'unemployed' : null;
      if (!library && account?.categories.includes(suggested)) add(card, 'p', t.recommended).className = 'clear';
      add(card, 'p', record.provider);
      add(card, 'p', record.summary);
      add(card, 'p', [t.checked + ' ' + record.last_verified_on, record.deadline ? t.deadline + ' ' + record.deadline : t.noDeadline].join(' · '));
      const actions = add(card, 'div', '');
      actions.className = 'source-links';
      if (/^https:\/\//i.test(record.source_url)) {
        const source = link(actions, t.source + ' ↗', record.source_url);
        source.target = '_blank';
        source.rel = 'noopener noreferrer';
      }
      if (record.slug === 'pm-usp-csss') link(actions, t.eligibility + ' →', '#eligibility');
      if (record.slug === 'yuva-nidhi') link(actions, t.eligibility + ' →', '#yuva-eligibility');
      if (record.slug === 'daad-epos') {
        link(actions, t.eligibility + ' →', '#daad-eligibility');
        const schedule = link(actions, t.courses + ' ↗', daadDeadlines);
        schedule.target = '_blank';
        schedule.rel = 'noopener noreferrer';
      }
      const entry = entries.find(item => item.slug === record.slug);
      if (!account) {
        link(actions, t.signIn, '#login');
        continue;
      }
      if (library) {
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
          const history = add(tracking, 'ul', '');
          const format = new Intl.DateTimeFormat(language, { dateStyle: 'medium', timeStyle: 'short' });
          for (const event of entry.history) {
            add(history, 'li', statusLabel(event.status) + ' · ' + format.format(new Date(event.at)));
          }
        }
        const details = add(card, 'fieldset', '');
        add(details, 'legend', t.reminder);
        const input = add(details, 'input', '');
        input.type = 'date';
        input.min = '2000-01-01';
        input.setAttribute('aria-label', t.reminder + ' — ' + record.title);
        input.value = entry.reminder_on ?? '';
        input.onchange = () => mutate(input, { action: 'reminder', slug: record.slug, reminder: input.value || null });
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
    if (library) {
      const calendar = document.querySelector('#library-calendar');
      if (!calendar) return;
      calendar.replaceChildren();
      add(calendar, 'h2', t.calendar);
      const events = entries.flatMap(entry => [
        { slug: entry.slug, type: 'deadline', date: entry.deadline, title: t.deadline + ' — ' + entry.title },
        { slug: entry.slug, type: 'reminder', date: entry.reminder_on, title: t.reminder + ' — ' + entry.title }
      ]).filter(event => event.date).sort((a, b) => a.date.localeCompare(b.date));
      if (!events.length) {
        add(calendar, 'p', t.noDates);
        return;
      }
      const list = add(calendar, 'ul', '');
      for (const event of events) add(list, 'li', event.date + ' · ' + event.title);
      const download = add(calendar, 'button', t.exportCalendar);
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
  }
  async function load() {
    status.textContent = t.loading;
    try {
      const [catalog, saved] = await Promise.all([
        library ? null : request('/api/opportunities'),
        account ? request(accountUrl + '?view=library') : { entries: [] }
      ]);
      entries = saved.entries;
      records = library ? entries : catalog.opportunities;
      if (summary && account) {
        const today = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Kolkata' }).format(new Date());
        const counts = [
          [t.savedCount, entries.length],
          [t.submittedCount, entries.filter(entry => entry.status === 'submitted').length],
          [t.upcomingCount, entries.filter(entry => entry.deadline && entry.deadline >= today).length]
        ];
        metrics.replaceChildren();
        for (const [title, count] of counts) {
          const card = add(metrics, 'article', '');
          add(card, 'h3', title);
          add(card, 'p', new Intl.NumberFormat(language).format(count)).className = 'dashboard-number';
          link(card, t.view + ' →', '#library');
        }
        summary.hidden = false;
      }
      search.disabled = kind.disabled = sort.disabled = false;
      paint();
    } catch {
      status.textContent = t.error + ' ';
      const retry = add(status, 'button', t.retry);
      retry.className = 'secondary-action';
      retry.onclick = load;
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
  load();
}
