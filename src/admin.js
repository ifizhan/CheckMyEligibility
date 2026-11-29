const text = {
  en: ['Catalog administration', 'Published', 'Deadline', 'Last verified', 'Save', 'Saved.', 'Unable to save changes.', 'Unable to load the admin catalog.'],
  kn: ['ಅವಕಾಶಗಳ ನಿರ್ವಹಣೆ', 'ಪ್ರಕಟಿಸಲಾಗಿದೆ', 'ಕೊನೆಯ ದಿನಾಂಕ', 'ಕೊನೆಯ ಪರಿಶೀಲನೆ', 'ಉಳಿಸಿ', 'ಉಳಿಸಲಾಗಿದೆ.', 'ಬದಲಾವಣೆಗಳನ್ನು ಉಳಿಸಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ.', 'ನಿರ್ವಹಣಾ ಪಟ್ಟಿಯನ್ನು ಲೋಡ್ ಮಾಡಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ.']
};

const monitorLabels = {
  en: { title: 'Official source checks', empty: 'No automated checks have been recorded.', baseline: 'First check', unchanged: 'No change reported', review: 'Change needs review', failed: 'Check failed', unsupported: 'Source provided no change indicators' },
  kn: { title: 'ಅಧಿಕೃತ ಮೂಲಗಳ ಪರಿಶೀಲನೆ', empty: 'ಸ್ವಯಂಚಾಲಿತ ಪರಿಶೀಲನೆಗಳು ಇನ್ನೂ ದಾಖಲಾಗಿಲ್ಲ.', baseline: 'ಮೊದಲ ಪರಿಶೀಲನೆ', unchanged: 'ಬದಲಾವಣೆ ಕಂಡುಬಂದಿಲ್ಲ', review: 'ಬದಲಾವಣೆ ಪರಿಶೀಲಿಸಬೇಕು', failed: 'ಪರಿಶೀಲನೆ ವಿಫಲವಾಯಿತು', unsupported: 'ಬದಲಾವಣೆ ಸೂಚಕಗಳು ಲಭ್ಯವಿಲ್ಲ' }
};

export function adminSection(language) {
  return `<main class="profile-page"><h1>${text[language][0]}</h1><div id="admin-catalog"></div></main>`;
}

export async function bindAdmin(language) {
  const t = text[language];
  const output = document.querySelector('#admin-catalog');
  try {
    const response = await fetch('/api/account?view=admin');
    if (!response.ok) throw new Error();
    const { opportunities, sourceChecks = [] } = await response.json();
    const monitor = document.createElement('article');
    const labels = monitorLabels[language];
    const heading = document.createElement('h2');
    heading.textContent = labels.title;
    monitor.append(heading);
    if (!sourceChecks.length) {
      const empty = document.createElement('p');
      empty.textContent = labels.empty;
      monitor.append(empty);
    } else {
      const dates = new Intl.DateTimeFormat(language, { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Kolkata' });
      const list = document.createElement('ul');
      for (const check of sourceChecks) {
        const entry = document.createElement('li');
        entry.textContent = [check.source_url, labels[check.status], dates.format(new Date(check.checked_at))].join(' · ');
        list.append(entry);
      }
      monitor.append(list);
    }
    output.append(monitor);
    for (const record of opportunities) {
      const card = document.createElement('article');
      card.innerHTML = `<h2></h2><form><label><input name="published" type="checkbox"> ${t[1]}</label>
        <div class="questions"><label>${t[2]}<input name="deadline" type="date"></label>
        <label>${t[3]}<input name="verified" type="date"></label></div>
        <button class="action">${t[4]}</button><p role="status"></p></form>`;
      card.querySelector('h2').textContent = record.title;
      const form = card.querySelector('form');
      const button = form.querySelector('button');
      const status = form.querySelector('[role=status]');
      form.elements.published.checked = record.published;
      form.elements.deadline.value = record.deadline ?? '';
      form.elements.verified.value = record.last_verified_on ?? '';
      form.onsubmit = async event => {
        event.preventDefault();
        button.disabled = true;
        try {
          const response = await fetch('/api/account', {
            method: 'PUT', headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ action: 'admin-update', slug: record.slug, published: form.elements.published.checked,
              deadline: form.elements.deadline.value || null, verified: form.elements.verified.value || null })
          });
          status.textContent = response.ok ? t[5] : t[6];
        } catch {
          status.textContent = t[6];
        } finally {
          button.disabled = false;
        }
      };
      output.append(card);
    }
  } catch {
    output.textContent = t[7];
  }
}
