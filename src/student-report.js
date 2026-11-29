import { applicationStatuses } from './application-status.js';

const labels = {
  en: ['Student opportunity report', 'Profile', 'Name', 'Email', 'State', 'District', 'Saved opportunities', 'Provider', 'Application status', 'Deadline', 'Reminder', 'Submitted', 'No saved opportunities yet.', 'Print or save as PDF', 'Choose Save as PDF in the print window.', 'Check the official source for dates', 'Official source', 'Prepared on'],
  kn: ['ವಿದ್ಯಾರ್ಥಿ ಅವಕಾಶಗಳ ವರದಿ', 'ಪ್ರೊಫೈಲ್', 'ಹೆಸರು', 'ಇಮೇಲ್', 'ರಾಜ್ಯ', 'ಜಿಲ್ಲೆ', 'ಉಳಿಸಿದ ಅವಕಾಶಗಳು', 'ಒದಗಿಸುವ ಸಂಸ್ಥೆ', 'ಅರ್ಜಿಯ ಸ್ಥಿತಿ', 'ಕೊನೆಯ ದಿನಾಂಕ', 'ಜ್ಞಾಪನೆ', 'ಸಲ್ಲಿಸಿದ ದಿನಾಂಕ', 'ಇನ್ನೂ ಯಾವುದೇ ಅವಕಾಶಗಳನ್ನು ಉಳಿಸಿಲ್ಲ.', 'ಮುದ್ರಿಸಿ ಅಥವಾ PDF ಆಗಿ ಉಳಿಸಿ', 'ಮುದ್ರಣ ಪರದೆಯಲ್ಲಿ Save as PDF ಆಯ್ಕೆ ಮಾಡಿ.', 'ದಿನಾಂಕಗಳಿಗಾಗಿ ಅಧಿಕೃತ ಮೂಲವನ್ನು ನೋಡಿ', 'ಅಧಿಕೃತ ಮೂಲ', 'ವರದಿ ದಿನಾಂಕ']
};

function escapeHtml(value) {
  const entities = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  return String(value ?? '').replace(/[&<>"']/g, character => entities[character]);
}

export function studentReport({ profile, entries, exportedAt }, language) {
  const [title, profileTitle, name, email, state, district, opportunities, provider, status, deadline, reminder, submitted, empty, print, save, noDeadline, source, prepared] = labels[language];
  const format = new Intl.DateTimeFormat(language, { dateStyle: 'medium', timeZone: 'Asia/Kolkata' });
  const field = (label, value) => value ? `<div><dt>${escapeHtml(label)}</dt><dd>${escapeHtml(value)}</dd></div>` : '';
  const date = value => value ? format.format(new Date(value)) : '';
  const cards = entries.map(entry => `<article>
    <h3>${escapeHtml(entry.title)}</h3>
    <dl>
      ${field(provider, entry.provider)}
      ${field(status, applicationStatuses[entry.status]?.[language === 'kn' ? 1 : 0] ?? entry.status)}
      ${field(deadline, date(entry.deadline) || noDeadline)}
      ${field(reminder, date(entry.reminder_on))}
      ${field(submitted, date(entry.submitted_on))}
    </dl>
    ${/^https:\/\//i.test(entry.source_url) ? `<a href="${escapeHtml(entry.source_url)}">${source}</a>` : ''}
  </article>`).join('');
  return `<!doctype html><html lang="${language}"><head><meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1"><title>${title} | Check My Eligibility</title>
    <style>
      @page { size: A4; margin: 16mm; }
      * { box-sizing: border-box; }
      body { margin: 0 auto; max-width: 800px; padding: 24px; color: #152b3c; font: 15px/1.55 system-ui, "Nirmala UI", sans-serif; overflow-wrap: anywhere; }
      header { border-bottom: 2px solid #137b72; padding-bottom: 12px; margin-bottom: 22px; }
      h1, h2, h3, p, dl { margin: 0 0 8px; }
      h1 { font-size: 28px; }
      h2 { font-size: 19px; margin-top: 18px; }
      h3 { font-size: 16px; }
      dl { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 180px), 1fr)); gap: 8px 16px; }
      dt { font-weight: 650; } dd { margin: 0; }
      article { border: 1px solid #a9bac5; border-radius: 8px; margin-bottom: 12px; padding: 12px; break-inside: avoid; }
      a { color: #075e58; } h2 { break-after: avoid; }
      button { background: #075e58; color: white; padding: 10px 15px; border: 0; border-radius: 6px; font: inherit; cursor: pointer; }
      .print-tools { margin-bottom: 20px; } .print-tools p { margin-top: 8px; }
      @media print { body { padding: 0; } .print-tools { display: none; } }
    </style></head><body>
    <div class="print-tools"><button id="print" type="button">${print}</button><p>${save}</p></div>
    <header><p>Check My Eligibility</p><h1>${title}</h1><p>${prepared} ${date(exportedAt)}</p></header>
    <main><section><h2>${profileTitle}</h2><dl>${field(name, profile.name)}${field(email, profile.email)}${field(state, profile.state)}${field(district, profile.district)}</dl></section>
    <section><h2>${opportunities}</h2>${cards || `<p>${empty}</p>`}</section></main>
    <script nonce="REPORT_NONCE">document.getElementById('print').addEventListener('click', () => window.print());</script>
    </body></html>`;
}
