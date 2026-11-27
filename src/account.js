const words = {
  en: {
    signIn: 'Sign in', register: 'Create an account', profile: 'My profile', guest: 'Continue as guest',
    name: 'Full name', email: 'Email address', password: 'Password', confirm: 'Confirm password',
    show: 'Show password', hide: 'Hide password', tagline: 'Find support for your next step.',
    description: 'Explore scholarships and Karnataka government schemes, check requirements, and keep your profile in one place.',
    formDescription: 'Use your email address to access your profile.',
    createDescription: 'Use a password with at least 12 characters.',
    preferences: 'Categories', state: 'State', district: 'District', save: 'Save profile', saved: 'Profile saved.',
    logout: 'Sign out', remove: 'Delete account', removeHelp: 'Enter your password to permanently delete your account and saved profile.',
    forgot: 'Forgot password?', reset: 'Reset password', verify: 'Verify email', verified: 'Email verified',
    sendVerification: 'Send verification link', verificationSent: 'Verification link requested. Check your inbox.',
    recoverySent: 'If this email belongs to a verified account, a reset link may arrive shortly.',
    email_unavailable: 'Email delivery is not configured yet.', bad_email_link: 'This link is invalid or has expired.',
    resetDone: 'Password updated. You can now sign in.',
    busy: 'Please wait…', unavailable: 'The account service is unavailable. Try again.',
    api_missing: 'This preview is missing the account API. Open the address printed by npm run dev.',
    invalid_request: 'Check the form fields and try again.', invalid_registration: 'Enter your name and matching passwords of at least 12 characters.',
    invalid_credentials: 'Check your sign-in details or password and try again.',
    registration_failed: 'Unable to create the account with those details. Try signing in.',
    try_later: 'Too many requests. Try again later.', sign_in_required: 'Sign in to continue.',
    categories: ['Student', 'Farmer', 'Woman', 'Senior citizen', 'Person with disability', 'Entrepreneur', 'Unemployed', 'General citizen']
  },
  kn: {
    signIn: 'ಲಾಗಿನ್ ಮಾಡಿ', register: 'ಖಾತೆ ತೆರೆಯಿರಿ', profile: 'ನನ್ನ ಪ್ರೊಫೈಲ್', guest: 'ಅತಿಥಿಯಾಗಿ ಮುಂದುವರಿಯಿರಿ',
    name: 'ಪೂರ್ಣ ಹೆಸರು', email: 'ಇಮೇಲ್ ವಿಳಾಸ', password: 'ಗುಪ್ತಪದ', confirm: 'ಗುಪ್ತಪದವನ್ನು ದೃಢೀಕರಿಸಿ',
    show: 'ಗುಪ್ತಪದ ತೋರಿಸಿ', hide: 'ಗುಪ್ತಪದ ಮರೆಮಾಡಿ', tagline: 'ನಿಮ್ಮ ಮುಂದಿನ ಹೆಜ್ಜೆಗೆ ನೆರವು ಹುಡುಕಿ.',
    description: 'ವಿದ್ಯಾರ್ಥಿವೇತನಗಳು ಮತ್ತು ಕರ್ನಾಟಕದ ಸರ್ಕಾರಿ ಯೋಜನೆಗಳನ್ನು ಹುಡುಕಿ, ಅರ್ಹತೆಯನ್ನು ಪರಿಶೀಲಿಸಿ ಮತ್ತು ನಿಮ್ಮ ಪ್ರೊಫೈಲ್ ನಿರ್ವಹಿಸಿ.',
    formDescription: 'ನಿಮ್ಮ ಪ್ರೊಫೈಲ್ ತೆರೆಯಲು ಇಮೇಲ್ ವಿಳಾಸ ಬಳಸಿ.',
    createDescription: 'ಕನಿಷ್ಠ 12 ಅಕ್ಷರಗಳ ಗುಪ್ತಪದ ಬಳಸಿ.',
    preferences: 'ವರ್ಗಗಳು', state: 'ರಾಜ್ಯ', district: 'ಜಿಲ್ಲೆ', save: 'ಪ್ರೊಫೈಲ್ ಉಳಿಸಿ', saved: 'ಪ್ರೊಫೈಲ್ ಉಳಿಸಲಾಗಿದೆ.',
    logout: 'ಲಾಗ್ ಔಟ್ ಮಾಡಿ', remove: 'ಖಾತೆ ಅಳಿಸಿ', removeHelp: 'ನಿಮ್ಮ ಖಾತೆ ಮತ್ತು ಪ್ರೊಫೈಲ್ ಅಳಿಸಲು ಗುಪ್ತಪದ ನಮೂದಿಸಿ.',
    forgot: 'ಗುಪ್ತಪದ ಮರೆತಿರಾ?', reset: 'ಗುಪ್ತಪದ ಮರುಹೊಂದಿಸಿ', verify: 'ಇಮೇಲ್ ಪರಿಶೀಲಿಸಿ', verified: 'ಇಮೇಲ್ ಪರಿಶೀಲಿಸಲಾಗಿದೆ',
    sendVerification: 'ಪರಿಶೀಲನಾ ಲಿಂಕ್ ಕಳುಹಿಸಿ', verificationSent: 'ಪರಿಶೀಲನಾ ಲಿಂಕ್ ವಿನಂತಿಸಲಾಗಿದೆ. ನಿಮ್ಮ ಇನ್‌ಬಾಕ್ಸ್ ನೋಡಿ.',
    recoverySent: 'ಈ ಇಮೇಲ್ ಪರಿಶೀಲಿಸಿದ ಖಾತೆಗೆ ಸೇರಿದ್ದರೆ ಮರುಹೊಂದಿಸುವ ಲಿಂಕ್ ಬರಬಹುದು.',
    email_unavailable: 'ಇಮೇಲ್ ಸೇವೆಯನ್ನು ಇನ್ನೂ ಹೊಂದಿಸಲಾಗಿಲ್ಲ.', bad_email_link: 'ಈ ಲಿಂಕ್ ಅಮಾನ್ಯವಾಗಿದೆ ಅಥವಾ ಅವಧಿ ಮುಗಿದಿದೆ.',
    resetDone: 'ಗುಪ್ತಪದ ಬದಲಾಗಿದೆ. ಈಗ ಲಾಗಿನ್ ಮಾಡಬಹುದು.',
    busy: 'ದಯವಿಟ್ಟು ಕಾಯಿರಿ…', unavailable: 'ಖಾತೆ ಸೇವೆ ಲಭ್ಯವಿಲ್ಲ. ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.',
    api_missing: 'ಈ ಪೂರ್ವವೀಕ್ಷಣೆಯಲ್ಲಿ ಖಾತೆ ಸೇವೆ ಇಲ್ಲ. npm run dev ತೋರಿಸುವ ವಿಳಾಸವನ್ನು ತೆರೆಯಿರಿ.',
    invalid_request: 'ಫಾರ್ಮ್ ಪರಿಶೀಲಿಸಿ ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.', invalid_registration: 'ಹೆಸರು ಮತ್ತು ಹೊಂದಾಣಿಕೆಯಾಗುವ ಕನಿಷ್ಠ 12 ಅಕ್ಷರಗಳ ಗುಪ್ತಪದಗಳನ್ನು ನಮೂದಿಸಿ.',
    invalid_credentials: 'ಇಮೇಲ್ ಅಥವಾ ಗುಪ್ತಪದ ಪರಿಶೀಲಿಸಿ ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.',
    registration_failed: 'ಖಾತೆ ತೆರೆಯಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ. ಲಾಗಿನ್ ಮಾಡಲು ಪ್ರಯತ್ನಿಸಿ.',
    try_later: 'ಹಲವು ವಿನಂತಿಗಳು ಬಂದಿವೆ. ಸ್ವಲ್ಪ ಸಮಯದ ನಂತರ ಪ್ರಯತ್ನಿಸಿ.', sign_in_required: 'ಮುಂದುವರಿಯಲು ಲಾಗಿನ್ ಮಾಡಿ.',
    categories: ['ವಿದ್ಯಾರ್ಥಿ', 'ರೈತ', 'ಮಹಿಳೆ', 'ಹಿರಿಯ ನಾಗರಿಕ', 'ಅಂಗವೈಕಲ್ಯ ಹೊಂದಿರುವವರು', 'ಉದ್ಯಮಿ', 'ನಿರುದ್ಯೋಗಿ', 'ಸಾಮಾನ್ಯ ನಾಗರಿಕ']
  }
};
const categories = ['student', 'farmer', 'woman', 'senior', 'disability', 'entrepreneur', 'unemployed', 'citizen'];

export const accountWords = language => words[language];

async function accountResponse(method = 'GET', body) {
  const response = await fetch('/api/account', {
    method,
    headers: body ? { 'Content-Type': 'application/json' } : undefined,
    body: body ? JSON.stringify(body) : undefined
  });
  if (response.status === 404 || !response.headers.get('content-type')?.includes('application/json')) {
    throw new Error(import.meta.env.DEV ? 'api_missing' : 'unavailable');
  }
  const data = await response.json();
  if (!response.ok) throw new Error(data.error);
  return data;
}

export async function accountRequest(method, body) {
  return (await accountResponse(method, body)).account;
}

export function accountScreen(language, route) {
  const t = words[language];
  const action = route.split('/')[0];
  if (['#forgot-password', '#reset-password', '#verify-email'].includes(action)) {
    const reset = action === '#reset-password';
    const verify = action === '#verify-email';
    const title = verify ? t.verify : t.reset;
    return `<main class="profile-page"><article><h1>${title}</h1><form id="email-form">
      ${verify ? '' : reset ? `<div class="account-field"><label for="new-password">${t.password}</label><input id="new-password" name="password" type="password" autocomplete="new-password" required minlength="12" maxlength="128"></div>
      <div class="account-field"><label for="confirm-password">${t.confirm}</label><input id="confirm-password" name="confirmPassword" type="password" autocomplete="new-password" required minlength="12" maxlength="128"></div>`
        : `<div class="account-field"><label for="recovery-email">${t.email}</label><input id="recovery-email" name="email" type="email" autocomplete="email" maxlength="254" required></div>`}
      <button class="action" type="submit">${title}</button></form><p id="account-status" role="status"></p><a href="#login">${t.signIn}</a></article></main>`;
  }
  if (route === '#profile') {
    return `<main class="profile-page"><article>
      <h1>${t.profile}</h1><p id="account-email"></p>
      <form id="email-verification-form"><button class="secondary-action" type="submit">${t.sendVerification}</button></form>
      <form id="profile-form">
        <div class="account-field"><label for="name">${t.name}</label><input id="name" name="name" autocomplete="name" maxlength="100" required></div>
        <fieldset><legend>${t.preferences}</legend><div class="category-grid">${categories.map((key, index) =>
          `<label><input type="checkbox" name="categories" value="${key}"> ${t.categories[index]}</label>`).join('')}</div></fieldset>
        <div class="questions">
          <div><label for="state">${t.state}</label><input id="state" name="state" maxlength="80"></div>
          <div><label for="district">${t.district}</label><input id="district" name="district" maxlength="80"></div>
        </div>
        <button class="action" type="submit">${t.save}</button>
      </form>
      <p id="account-status" role="status"></p>
      <button class="secondary-action" id="logout" type="button">${t.logout}</button>
      <details class="account-delete"><summary>${t.remove}</summary><p>${t.removeHelp}</p>
        <form id="delete-form"><label for="remove-password">${t.password}</label><input id="remove-password" name="password" type="password" autocomplete="current-password" required maxlength="128">
        <button type="submit" class="secondary-action">${t.remove}</button></form>
      </details>
    </article></main>`;
  }
  const register = route === '#register';
  return `<main class="auth-page"><section class="auth-intro">
    <h1>${t.tagline}</h1><p>${t.description}</p><a href="#home">${t.guest} →</a>
  </section><article class="auth-card"><h2>${register ? t.register : t.signIn}</h2>
    <p>${register ? t.createDescription : t.formDescription}</p>
    <form id="auth-form">
      ${register ? `<div class="account-field"><label for="name">${t.name}</label><input id="name" name="name" autocomplete="name" maxlength="100" required></div>` : ''}
      <div class="account-field"><label for="email">${t.email}</label><input id="email" name="email" type="email" autocomplete="email" maxlength="254" required></div>
      <div class="account-field"><label for="password">${t.password}</label><input id="password" name="password" type="password" autocomplete="${register ? 'new-password' : 'current-password'}" ${register ? 'minlength="12"' : ''} maxlength="128" required></div>
      ${register ? `<div class="account-field"><label for="confirm">${t.confirm}</label><input id="confirm" name="confirmPassword" type="password" autocomplete="new-password" minlength="12" maxlength="128" required></div>` : ''}
      <button class="secondary-action" type="button" id="toggle-password" aria-pressed="false">${t.show}</button>
      <button class="action account-submit" type="submit">${register ? t.register : t.signIn}</button>
      <p id="account-status" role="status"></p>
    </form>
    <div class="source-links"><a href="${register ? '#login' : '#register'}">${register ? t.signIn : t.register}</a>
    ${register ? '' : `<a href="#forgot-password">${t.forgot}</a>`}</div>
  </article></main>`;
}

export function bindAccountScreen(language, route, account, update) {
  const t = words[language];
  const status = document.querySelector('#account-status');
  function bind(form, perform) {
    form.onsubmit = async event => {
      event.preventDefault();
      const button = form.querySelector('[type=submit]');
      if (button.disabled) return;
      button.disabled = true;
      status.textContent = t.busy;
      try {
        await perform(new FormData(form));
      } catch (error) {
        status.textContent = Object.hasOwn(t, error.message) ? t[error.message] : t.unavailable;
      } finally {
        button.disabled = false;
      }
    };
  }
  const emailForm = document.querySelector('#email-form');
  if (emailForm) {
    const [action, token] = route.slice(1).split('/');
    bind(emailForm, async data => {
      await accountResponse('POST', { action, token, ...Object.fromEntries(data) });
      if (action === 'verify-email') update(await accountRequest());
      if (action === 'reset-password') update(null);
      status.textContent = action === 'verify-email' ? t.verified : action === 'reset-password' ? t.resetDone : t.recoverySent;
      emailForm.hidden = true;
    });
  } else if (route === '#profile') {
    document.querySelector('#account-email').textContent = account.email;
    const verification = document.querySelector('#email-verification-form');
    if (account.email_verified_at) {
      verification.hidden = true;
      document.querySelector('#account-email').append(' · ' + t.verified);
    } else {
      bind(verification, async () => {
        await accountResponse('POST', { action: 'send-verification' });
        status.textContent = t.verificationSent;
      });
    }
    const form = document.querySelector('#profile-form');
    for (const key of ['name', 'state', 'district']) form.elements.namedItem(key).value = account[key];
    for (const option of form.querySelectorAll('[type=checkbox]')) option.checked = account.categories.includes(option.value);
    bind(form, async data => {
      const profile = { ...Object.fromEntries(data), categories: data.getAll('categories') };
      update(await accountRequest('PUT', profile));
      status.textContent = t.saved;
    });
    bind(document.querySelector('#delete-form'), async data => {
      update(await accountRequest('POST', { action: 'delete', password: data.get('password') }), '#login');
    });
    document.querySelector('#logout').onclick = async () => {
      try {
        update(await accountRequest('POST', { action: 'logout' }), '#login');
      } catch {
        status.textContent = t.unavailable;
      }
    };
  } else {
    const form = document.querySelector('#auth-form');
    const toggle = document.querySelector('#toggle-password');
    toggle.onclick = () => {
      const visible = toggle.getAttribute('aria-pressed') === 'true';
      for (const field of form.querySelectorAll('input[autocomplete$=password]')) field.type = visible ? 'password' : 'text';
      toggle.setAttribute('aria-pressed', String(!visible));
      toggle.textContent = visible ? t.show : t.hide;
    };
    bind(form, async data => {
      const register = route === '#register';
      const next = await accountRequest('POST', { ...Object.fromEntries(data), action: register ? 'register' : 'login' });
      update(next, register ? '#profile' : '#home');
    });
  }
}
