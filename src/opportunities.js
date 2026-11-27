import { documents } from './documents.js';

const copy = {
  en: { catalog: 'Opportunity catalog', library: 'My library', search: 'Search by name or provider', all: 'All opportunities',
    scholarship: 'Scholarships', scheme: 'Karnataka schemes', loading: 'Loading opportunities…', none: 'No opportunities to show.',
    error: 'Unable to load opportunities. Try again.', retry: 'Retry', source: 'Official source',
    checked: 'Last verified', deadline: 'Deadline', save: 'Save to library', saved: 'Saved', remove: 'Remove',
    signIn: 'Sign in to save opportunities', eligibility: 'Check eligibility', status: 'Application status',
    statuses: ['Saved', 'Preparing', 'Submitted', 'Closed'], checklist: 'Document checklist',
    calendar: 'Deadline calendar', reminder: 'Reminder date', exportCalendar: 'Download calendar events',
    noDates: 'No deadlines or reminders saved.', recommended: 'Matches a category in your profile' },
  kn: { catalog: 'ಅವಕಾಶಗಳ ಪಟ್ಟಿ', library: 'ನನ್ನ ಸಂಗ್ರಹ', search: 'ಹೆಸರು ಅಥವಾ ಸಂಸ್ಥೆಯಿಂದ ಹುಡುಕಿ', all: 'ಎಲ್ಲ ಅವಕಾಶಗಳು',
    scholarship: 'ವಿದ್ಯಾರ್ಥಿವೇತನಗಳು', scheme: 'ಕರ್ನಾಟಕ ಯೋಜನೆಗಳು', loading: 'ಅವಕಾಶಗಳನ್ನು ಲೋಡ್ ಮಾಡಲಾಗುತ್ತಿದೆ…', none: 'ತೋರಿಸಲು ಅವಕಾಶಗಳಿಲ್ಲ.',
    error: 'ಅವಕಾಶಗಳನ್ನು ಲೋಡ್ ಮಾಡಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ. ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.', retry: 'ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ', source: 'ಅಧಿಕೃತ ಮೂಲ',
    checked: 'ಕೊನೆಯ ಪರಿಶೀಲನೆ', deadline: 'ಕೊನೆಯ ದಿನಾಂಕ', save: 'ಸಂಗ್ರಹಕ್ಕೆ ಸೇರಿಸಿ', saved: 'ಉಳಿಸಲಾಗಿದೆ', remove: 'ತೆಗೆದುಹಾಕಿ',
    signIn: 'ಅವಕಾಶಗಳನ್ನು ಉಳಿಸಲು ಲಾಗಿನ್ ಮಾಡಿ', eligibility: 'ಅರ್ಹತೆ ಪರಿಶೀಲಿಸಿ', status: 'ಅರ್ಜಿಯ ಸ್ಥಿತಿ',
    statuses: ['ಉಳಿಸಲಾಗಿದೆ', 'ಸಿದ್ಧಪಡಿಸಲಾಗುತ್ತಿದೆ', 'ಸಲ್ಲಿಸಲಾಗಿದೆ', 'ಮುಕ್ತಾಯಗೊಂಡಿದೆ'], checklist: 'ದಾಖಲೆಗಳ ಪಟ್ಟಿ',
    calendar: 'ಕೊನೆಯ ದಿನಾಂಕಗಳ ಕ್ಯಾಲೆಂಡರ್', reminder: 'ಜ್ಞಾಪನೆ ದಿನಾಂಕ', exportCalendar: 'ಕ್ಯಾಲೆಂಡರ್ ಘಟನೆಗಳನ್ನು ಡೌನ್‌ಲೋಡ್ ಮಾಡಿ',
    noDates: 'ಉಳಿಸಿದ ಕೊನೆಯ ದಿನಾಂಕಗಳು ಅಥವಾ ಜ್ಞಾಪನೆಗಳಿಲ್ಲ.', recommended: 'ನಿಮ್ಮ ಪ್ರೊಫೈಲ್‌ನ ಒಂದು ವರ್ಗಕ್ಕೆ ಹೊಂದಿಕೆಯಾಗುತ್ತದೆ' }
};
const statuses = ['saved', 'preparing', 'submitted', 'closed'];

export function catalogSection(language, library = false) {
  const t = copy[language];
  return `<section class="discovery" id="catalog" aria-labelledby="catalog-title">
    <h2 id="catalog-title">${library ? t.library : t.catalog}</h2>
    <div class="catalog-filters">
      <input id="catalog-search" type="search" aria-label="${t.search}" placeholder="${t.search}">
      <select id="catalog-kind" aria-label="${t.all}">
        <option value="">${t.all}</option><option value="scholarship">${t.scholarship}</option><option value="scheme">${t.scheme}</option>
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
  let entries = [];
  let records = [];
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
    const visible = records.filter(record => (!kind.value || record.kind === kind.value) &&
      [record.title, record.provider, record.summary].some(value => value.toLowerCase().includes(query)));
    status.textContent = visible.length ? '' : t.none;
    for (const record of visible) {
      const card = add(output, 'article', '');
      add(card, 'p', record.kind === 'scheme' ? t.scheme : t.scholarship).className = 'catalog-category';
      add(card, 'h3', record.title);
      const suggested = record.slug === 'pm-usp-csss' ? 'student' : record.slug === 'yuva-nidhi' ? 'unemployed' : null;
      if (!library && account?.categories.includes(suggested)) add(card, 'p', t.recommended).className = 'clear';
      add(card, 'p', record.provider);
      add(card, 'p', record.summary);
      add(card, 'p', [t.checked + ' ' + record.last_verified_on, record.deadline && t.deadline + ' ' + record.deadline].filter(Boolean).join(' · '));
      const actions = add(card, 'div', '');
      actions.className = 'source-links';
      if (/^https:\/\//i.test(record.source_url)) {
        const source = link(actions, t.source + ' ↗', record.source_url);
        source.target = '_blank';
        source.rel = 'noopener noreferrer';
      }
      if (record.slug === 'pm-usp-csss') link(actions, t.eligibility + ' →', '#eligibility');
      if (record.slug === 'yuva-nidhi') link(actions, t.eligibility + ' →', '#yuva-eligibility');
      const entry = entries.find(item => item.slug === record.slug);
      if (!account) {
        link(actions, t.signIn, '#login');
        continue;
      }
      if (library) {
        const select = add(actions, 'select', '');
        select.setAttribute('aria-label', t.status + ' — ' + record.title);
        statuses.forEach((value, index) => { add(select, 'option', t.statuses[index]).value = value; });
        select.value = entry.status;
        select.onchange = () => mutate(select, { action: 'track', slug: record.slug, status: select.value });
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
      search.disabled = kind.disabled = false;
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
  search.disabled = kind.disabled = true;
  search.oninput = kind.onchange = paint;
  load();
}
