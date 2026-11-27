const text = {
  en: ['Catalog administration', 'Published', 'Deadline', 'Last verified', 'Save', 'Saved.', 'Unable to save changes.', 'Unable to load the admin catalog.'],
  kn: ['ಅವಕಾಶಗಳ ನಿರ್ವಹಣೆ', 'ಪ್ರಕಟಿಸಲಾಗಿದೆ', 'ಕೊನೆಯ ದಿನಾಂಕ', 'ಕೊನೆಯ ಪರಿಶೀಲನೆ', 'ಉಳಿಸಿ', 'ಉಳಿಸಲಾಗಿದೆ.', 'ಬದಲಾವಣೆಗಳನ್ನು ಉಳಿಸಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ.', 'ನಿರ್ವಹಣಾ ಪಟ್ಟಿಯನ್ನು ಲೋಡ್ ಮಾಡಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ.']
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
    const { opportunities } = await response.json();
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
