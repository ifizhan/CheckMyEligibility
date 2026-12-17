import { showAppDialog } from './navigation.js';

export function profileUrl(path, profileId) {
  if (!profileId) return path;
  const url = new URL(path, location.origin);
  url.searchParams.set('profile_id', profileId);
  return url.pathname + url.search;
}

export function profileSwitcher(language, account) {
  const kn = language === 'kn';
  return `<div class="profile-switcher">
    ${account.has_profile_photo && !account.shared_device ? `<img class="active-person-photo" src="${profileUrl('/api/profile-photo', account.id)}" alt="" width="36" height="36">` : ''}
    <label for="active-person">${kn ? 'ಯಾರ ಪ್ರೊಫೈಲ್?' : 'Using profile'}</label>
    <select id="active-person" disabled></select>
    <button class="secondary-action" id="add-person" type="button">${kn ? 'ಪ್ರೊಫೈಲ್ ಸೇರಿಸಿ' : 'Add a profile'}</button>
    <p id="profile-switch-status" role="status"></p>
  </div>
  <dialog id="add-person-dialog" class="managed-profile-dialog" aria-labelledby="add-person-title">
    <form id="add-person-form">
      <h2 id="add-person-title">${kn ? 'ಪ್ರೊಫೈಲ್ ಸೇರಿಸಿ' : 'Add a profile'}</h2>
      <p>${kn ? 'ಈ ಪ್ರೊಫೈಲ್‌ಗೆ ಪ್ರತ್ಯೇಕ ಮಾಹಿತಿ ಮತ್ತು ಉಳಿಸಿದ ಅವಕಾಶಗಳು ಇರುತ್ತವೆ. ಅದೇ ಇಮೇಲ್‌ನಿಂದ ಲಾಗಿನ್ ಮಾಡಿ.' : 'This person gets their own details and library. You’ll still sign in with your email.'}</p>
      <label for="person-name">${kn ? 'ವ್ಯಕ್ತಿಯ ಹೆಸರು' : 'Name'}</label>
      <input id="person-name" name="name" required maxlength="100" autocomplete="off">
      <label class="inline-check"><input type="checkbox" name="consent" required> ${kn ? 'ಈ ವ್ಯಕ್ತಿಯ ಮಾಹಿತಿಯನ್ನು ಬಳಸಲು ನನಗೆ ಅನುಮತಿ ಇದೆ.' : 'I have permission to manage this person’s information.'}</label>
      <p id="add-person-status" role="status"></p>
      <div class="source-links"><button class="action" type="submit">${kn ? 'ಸೇರಿಸಿ' : 'Create profile'}</button>
      <button class="secondary-action" id="cancel-person" type="button">${kn ? 'ರದ್ದುಮಾಡಿ' : 'Cancel'}</button></div>
    </form>
  </dialog>`;
}

export function bindProfileSwitcher(account, language, onChange) {
  const select = document.querySelector('#active-person');
  if (!select) return;
  const dialog = document.querySelector('#add-person-dialog');
  const form = document.querySelector('#add-person-form');
  const status = document.querySelector('#profile-switch-status');
  const add = document.querySelector('#add-person');
  const error = language === 'kn' ? 'ಪ್ರೊಫೈಲ್ ತೆರೆಯಲಾಗಲಿಲ್ಲ. ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.' : 'Could not open the profile. Please try again.';
  async function request(url, body) {
    const response = await fetch(url, body ? {
      method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body)
    } : undefined);
    if (!response.ok) throw new Error();
    return response.json();
  }
  select.append(new Option(account.name, account.id, true, true));
  request('/api/account?view=profiles').then(({ profiles }) => {
    select.replaceChildren(...profiles.map(profile => new Option(
      profile.primary ? profile.name + (language === 'kn' ? ' (ನಾನು)' : ' (Me)') : profile.name,
      profile.id, false, profile.id === account.id
    )));
    select.disabled = false;
  }).catch(() => { status.textContent = error; });
  select.onchange = async () => {
    select.disabled = add.disabled = true;
    try {
      const next = await request(profileUrl('/api/account', select.value));
      if (!next.account) throw new Error();
      if (select.isConnected) onChange(next.account);
    } catch {
      select.value = account.id;
      status.textContent = error;
    } finally {
      select.disabled = add.disabled = false;
    }
  };
  add.onclick = () => showAppDialog(dialog);
  document.querySelector('#cancel-person').onclick = () => dialog.close();
  form.onsubmit = async event => {
    event.preventDefault();
    const button = form.querySelector('[type=submit]');
    if (button.disabled) return;
    button.disabled = true;
    const feedback = document.querySelector('#add-person-status');
    feedback.textContent = '';
    try {
      const { account: next } = await request('/api/account', {
        action: 'create-profile', name: form.elements.name.value, consent: form.elements.consent.checked
      });
      if (form.isConnected) { dialog.close(); onChange(next); }
    } catch {
      feedback.textContent = language === 'kn' ? 'ಪ್ರೊಫೈಲ್ ಸೇರಿಸಲಾಗಲಿಲ್ಲ. ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.' : 'Could not create the profile. Please try again.';
    } finally { button.disabled = false; }
  };
}
