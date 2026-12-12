const labels = {
  en: {
    title: 'My documents', intro: 'Keep academic and eligibility documents in your private vault.',
    notice: 'Upload a readable PDF, JPG or PNG up to 3 MB. PDFs can have up to three pages. Do not upload banking records, passbooks, card details, or banking credentials.',
    name: 'Document name', category: 'Category', issued: 'Issue date', expires: 'Expiry date', file: 'Choose a file', camera: 'Take a document photo',
    consent: 'This document is mine to upload and contains no banking information.',
    upload: 'Screen and upload', save: 'Save changes', edit: 'Edit details', search: 'Search documents', all: 'All categories',
    download: 'Download', preview: 'Preview', hide: 'Close preview', remove: 'Delete', confirm: 'Permanently delete this document?',
    loading: 'Loading…', screening: 'Screening the file before storing it…', uploaded: 'Document uploaded.',
    empty: 'No matching documents.', processing: 'Upload incomplete or deletion pending. Retry deletion in a moment.',
    invalid_file: 'Use a valid PDF, JPG or PNG, up to 3 MB.', invalid_request: 'Check the document name, category and dates.',
    prohibited: 'Banking information was detected. The file was rejected.', unreadable: 'We could not confirm the document category from readable text. Try a clearer copy.',
    unsupported_pdf: 'Use a PDF of up to three pages without attachments or scripts.',
    screening_busy: 'Screening is busy. Wait a moment and try again.', storage_unavailable: 'Private storage is temporarily unavailable.',
    vault_limit: 'Your vault has reached its document limit.', failed: 'The request could not be completed.',
    categories: ['Marksheet', 'Income certificate', 'Bonafide certificate', 'Domicile certificate', 'Admission receipt']
  },
  kn: {
    title: 'ನನ್ನ ದಾಖಲೆಗಳು', intro: 'ಶೈಕ್ಷಣಿಕ ಮತ್ತು ಅರ್ಹತಾ ದಾಖಲೆಗಳನ್ನು ನಿಮ್ಮ ಖಾಸಗಿ ಸಂಗ್ರಹದಲ್ಲಿ ಇಡಿ.',
    notice: '3 MB ವರೆಗಿನ ಓದಲು ಸಾಧ್ಯವಿರುವ PDF, JPG ಅಥವಾ PNG ಅಪ್‌ಲೋಡ್ ಮಾಡಿ. PDF ಗರಿಷ್ಠ ಮೂರು ಪುಟಗಳಿರಲಿ. ಬ್ಯಾಂಕ್ ದಾಖಲೆಗಳು, ಪಾಸ್‌ಬುಕ್‌ಗಳು ಅಥವಾ ಬ್ಯಾಂಕಿಂಗ್ ವಿವರಗಳನ್ನು ಅಪ್‌ಲೋಡ್ ಮಾಡಬೇಡಿ.',
    name: 'ದಾಖಲೆಯ ಹೆಸರು', category: 'ವರ್ಗ', issued: 'ನೀಡಿದ ದಿನಾಂಕ', expires: 'ಅವಧಿ ಮುಕ್ತಾಯ', file: 'ಫೈಲ್ ಆಯ್ಕೆ ಮಾಡಿ', camera: 'ದಾಖಲೆಯ ಫೋಟೋ ತೆಗೆಯಿರಿ',
    consent: 'ಈ ದಾಖಲೆಯನ್ನು ಅಪ್‌ಲೋಡ್ ಮಾಡಲು ನನಗೆ ಹಕ್ಕಿದೆ ಮತ್ತು ಇದರಲ್ಲಿ ಬ್ಯಾಂಕಿಂಗ್ ಮಾಹಿತಿ ಇಲ್ಲ.',
    upload: 'ಪರಿಶೀಲಿಸಿ ಅಪ್‌ಲೋಡ್ ಮಾಡಿ', save: 'ಬದಲಾವಣೆಗಳನ್ನು ಉಳಿಸಿ', edit: 'ವಿವರಗಳನ್ನು ಸಂಪಾದಿಸಿ', search: 'ದಾಖಲೆಗಳನ್ನು ಹುಡುಕಿ', all: 'ಎಲ್ಲ ವರ್ಗಗಳು',
    download: 'ಡೌನ್‌ಲೋಡ್', preview: 'ಪೂರ್ವವೀಕ್ಷಣೆ', hide: 'ಪೂರ್ವವೀಕ್ಷಣೆ ಮುಚ್ಚಿ', remove: 'ಅಳಿಸಿ', confirm: 'ಈ ದಾಖಲೆಯನ್ನು ಶಾಶ್ವತವಾಗಿ ಅಳಿಸಬೇಕೇ?',
    loading: 'ಲೋಡ್ ಆಗುತ್ತಿದೆ…', screening: 'ಸಂಗ್ರಹಿಸುವ ಮೊದಲು ಫೈಲ್ ಪರಿಶೀಲಿಸಲಾಗುತ್ತಿದೆ…', uploaded: 'ದಾಖಲೆ ಅಪ್‌ಲೋಡ್ ಆಗಿದೆ.',
    empty: 'ಹೊಂದುವ ದಾಖಲೆಗಳಿಲ್ಲ.', processing: 'ಅಪ್‌ಲೋಡ್ ಅಪೂರ್ಣವಾಗಿದೆ ಅಥವಾ ಅಳಿಸುವಿಕೆ ಬಾಕಿಯಿದೆ. ಸ್ವಲ್ಪ ಸಮಯದ ನಂತರ ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.',
    invalid_file: '3 MB ವರೆಗಿನ ಸರಿಯಾದ PDF, JPG ಅಥವಾ PNG ಬಳಸಿ.', invalid_request: 'ದಾಖಲೆಯ ಹೆಸರು, ವರ್ಗ ಮತ್ತು ದಿನಾಂಕಗಳನ್ನು ಪರಿಶೀಲಿಸಿ.',
    prohibited: 'ಬ್ಯಾಂಕಿಂಗ್ ಮಾಹಿತಿ ಪತ್ತೆಯಾಗಿದೆ. ಫೈಲ್ ತಿರಸ್ಕರಿಸಲಾಗಿದೆ.', unreadable: 'ದಾಖಲೆಯ ವರ್ಗವನ್ನು ದೃಢೀಕರಿಸಲು ಆಗಲಿಲ್ಲ. ಸ್ಪಷ್ಟವಾದ ಪ್ರತಿಯನ್ನು ಬಳಸಿ.',
    unsupported_pdf: 'ಲಗತ್ತುಗಳು ಅಥವಾ ಸ್ಕ್ರಿಪ್ಟ್‌ಗಳಿಲ್ಲದ ಮೂರು ಪುಟಗಳವರೆಗಿನ PDF ಬಳಸಿ.',
    screening_busy: 'ಪರಿಶೀಲನೆ ಕಾರ್ಯನಿರತವಾಗಿದೆ. ಸ್ವಲ್ಪ ಸಮಯದ ನಂತರ ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.', storage_unavailable: 'ಖಾಸಗಿ ಸಂಗ್ರಹ ತಾತ್ಕಾಲಿಕವಾಗಿ ಲಭ್ಯವಿಲ್ಲ.',
    vault_limit: 'ದಾಖಲೆ ಸಂಗ್ರಹ ಮಿತಿಯನ್ನು ತಲುಪಿದೆ.', failed: 'ವಿನಂತಿ ಪೂರ್ಣಗೊಳಿಸಲು ಆಗಲಿಲ್ಲ.',
    categories: ['ಅಂಕಪಟ್ಟಿ', 'ಆದಾಯ ಪ್ರಮಾಣಪತ್ರ', 'ಬೋನಾಫೈಡ್ ಪ್ರಮಾಣಪತ್ರ', 'ನಿವಾಸ ಪ್ರಮಾಣಪತ್ರ', 'ಪ್ರವೇಶ ರಸೀದಿ']
  }
};
labels.en.categories.push('Caste or category certificate');
labels.kn.categories.push('ಜಾತಿ ಅಥವಾ ವರ್ಗ ಪ್ರಮಾಣಪತ್ರ');
const categories = ['marksheet', 'income', 'bonafide', 'domicile', 'admission', 'caste'];
const endpoint = '/api/documents';
let activeProfileId;
const withProfile = path => activeProfileId ? path + (path.includes('?') ? '&' : '?') + 'profile_id=' + encodeURIComponent(activeProfileId) : path;
const options = t => categories.map((id, i) => `<option value="${id}">${t.categories[i]}</option>`).join('');

export const vaultTitle = language => labels[language].title;

export function vaultScreen(language) {
  const t = labels[language];
  return `<main class="profile-page" id="docs">
    <h1>${t.title}</h1><p>${t.intro}</p>
    <article><p>${t.notice}</p>
      <form id="vault-upload">
        <div class="questions">
          <label>${t.name}<input name="name" required maxlength="100"></label>
          <label>${t.category}<select name="category">${options(t)}</select></label>
          <label>${t.issued}<input name="issued" type="date"></label>
          <label>${t.expires}<input name="expires" type="date"></label>
        </div>
        <label>${t.file}<input name="file" type="file" accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png"></label>
        <label>${t.camera}<input name="photo" type="file" accept="image/jpeg,image/png" capture="environment"></label>
        <label class="inline-check"><input type="checkbox" required> ${t.consent}</label>
        <button class="action" type="submit">${t.upload}</button>
      </form>
      <p id="vault-status" role="status"></p>
    </article>
    <div class="catalog-filters"><input id="vault-search" type="search" aria-label="${t.search}" placeholder="${t.search}">
      <select id="vault-category" aria-label="${t.category}"><option value="">${t.all}</option>${options(t)}</select></div>
    <div id="vault-list" class="vault-list" aria-live="polite"></div>
  </main>`;
}

async function request(path = '', init) {
  const response = await fetch(endpoint + withProfile(path), init);
  if (!response.ok) {
    const result = await response.json().catch(() => ({}));
    throw new Error(result.error ?? 'failed');
  }
  return response.status === 204 ? null : response.json();
}

export function bindVault(language, profileId) {
  activeProfileId = profileId;
  const t = labels[language];
  const upload = document.querySelector('#vault-upload');
  const status = document.querySelector('#vault-status');
  const list = document.querySelector('#vault-list');
  const search = document.querySelector('#vault-search');
  const filter = document.querySelector('#vault-category');
  let docs = [];
  function add(parent, type, text) {
    const element = document.createElement(type);
    element.textContent = text;
    parent.append(element);
    return element;
  }
  function paint() {
    list.replaceChildren();
    const query = search.value.trim().toLocaleLowerCase(language);
    const visible = docs.filter(doc => (!filter.value || doc.category === filter.value) && doc.name.toLocaleLowerCase(language).includes(query));
    if (!visible.length) add(list, 'p', t.empty);
    for (const doc of visible) {
      const card = add(list, 'article', '');
      add(card, 'h2', doc.name);
      add(card, 'p', t.categories[categories.indexOf(doc.category)]);
      const url = '?id=' + encodeURIComponent(doc.id);
      const actions = add(card, 'div', '');
      actions.className = 'source-links';
      const localStatus = add(card, 'p', '');
      localStatus.setAttribute('role', 'status');
      const remove = add(actions, 'button', t.remove);
      remove.className = 'secondary-action';
      remove.onclick = async () => {
        if (!window.confirm(t.confirm)) return;
        remove.disabled = true;
        try {
          await request(url, { method: 'DELETE' });
          await load();
        } catch (error) {
          localStatus.textContent = t[error.message] ?? t.failed;
          remove.disabled = false;
        }
      };
      if (doc.state !== 'ready') {
        add(card, 'p', t.processing);
        continue;
      }
      const preview = add(actions, 'button', t.preview);
      preview.className = 'secondary-action';
      const download = add(actions, 'a', t.download);
      download.href = endpoint + withProfile(url);
      const image = add(card, 'img', '');
      image.hidden = true;
      image.alt = doc.name;
      image.onerror = () => { localStatus.textContent = t.failed; };
      preview.onclick = () => {
        image.hidden = !image.hidden;
        if (!image.hidden && !image.hasAttribute('src')) image.src = endpoint + withProfile(url + '&preview=1');
        preview.textContent = image.hidden ? t.preview : t.hide;
      };
      const edit = add(card, 'details', '');
      add(edit, 'summary', t.edit);
      const form = add(edit, 'form', '');
      function input(label, type, value) {
        const field = add(add(form, 'label', label), 'input', '');
        field.type = type;
        field.value = value ?? '';
        return field;
      }
      const title = input(t.name, 'text', doc.name);
      title.required = true;
      title.maxLength = 100;
      const issued = input(t.issued, 'date', doc.issue_date);
      const expires = input(t.expires, 'date', doc.expiry_date);
      const save = add(form, 'button', t.save);
      save.className = 'secondary-action';
      form.onsubmit = async event => {
        event.preventDefault();
        save.disabled = true;
        try {
          await request(url, { method: 'PATCH', headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name: title.value, category: doc.category, issued: issued.value || null, expires: expires.value || null }) });
          await load();
        } catch (error) {
          localStatus.textContent = t[error.message] ?? t.failed;
          save.disabled = false;
        }
      };
    }
  }
  async function load() {
    const result = await request();
    docs = result.documents;
    upload.hidden = !result.configured;
    if (!result.configured) status.textContent = t.storage_unavailable;
    paint();
  }
  search.oninput = filter.onchange = paint;
  const fileInput = upload.elements.namedItem('file');
  const photoInput = upload.elements.namedItem('photo');
  fileInput.onchange = () => { if (fileInput.files.length) photoInput.value = ''; };
  photoInput.onchange = () => { if (photoInput.files.length) fileInput.value = ''; };
  upload.onsubmit = async event => {
    event.preventDefault();
    const fields = new FormData(upload);
    const file = photoInput.files[0] ?? fileInput.files[0];
    if (!file?.size || file.size > 3_000_000) {
      status.textContent = t.invalid_file;
      return;
    }
    const button = upload.querySelector('button[type=submit]');
    button.disabled = true;
    status.textContent = t.screening;
    try {
      await request('', { method: 'POST', body: file, headers: {
        'Content-Type': file.type, 'X-Document-Name': encodeURIComponent(fields.get('name')),
        'X-Document-Category': fields.get('category'), 'X-Document-Issued': fields.get('issued'),
        'X-Document-Expires': fields.get('expires'), 'X-Document-Consent': '1'
      } });
      upload.reset();
      status.textContent = t.uploaded;
      await load();
    } catch (error) {
      status.textContent = t[error.message] ?? t.failed;
    } finally {
      button.disabled = false;
    }
  };
  status.textContent = t.loading;
  load().then(() => { if (status.textContent === t.loading) status.textContent = ''; })
    .catch(() => { status.textContent = t.storage_unavailable; });
}
