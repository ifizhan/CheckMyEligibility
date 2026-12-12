import { profileCompletion } from './profile-fields.js';

const publicScreens = new Set(['#login', '#register', '#forgot-password', '#reset-password', '#verify-email', '#privacy', '#terms',
  '#google-unavailable', '#google-existing-account', '#google-register-first']);

export function resolveScreen(route, account) {
  const page = route.split('/')[0];
  if (publicScreens.has(page)) return ['#login', '#register'].includes(page) && account ? resolveScreen('', account) : route;
  if (!account) return route ? '#login' : '#register';
  if (account.requires_email_verification !== false && !account.email_verified_at) return '#verify-account';
  if (profileCompletion(account) < 100) return ['#profile', '#onboarding', '#logout', '#privacy', '#terms'].includes(page) ? page : '#onboarding';
  if (!account.categories.length) return page === '#profile' ? page : '#onboarding';
  if (page === '#profile-complete') return page;
  if (!page || page === '#verify-account') return '#home';
  if (page === '#onboarding' && profileCompletion(account) >= 100) return '#home';
  if (page === '#admin' && !account.admin) return '#home';
  return route;
}
