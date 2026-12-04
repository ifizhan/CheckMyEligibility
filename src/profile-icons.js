const face = '<circle cx="16" cy="16" r="6" fill="#ffcfad"/><path d="M13.5 16h.1m4.8 0h.1m-4.1 2.5q1.6 1.5 3.2 0"/>';
const people = '<path d="M7 27q1-7 9-7t9 7" fill="#d6b7ef"/>' + face;

const illustrations = {
  'preschool-child': '<rect x="6" y="16" width="9" height="9" rx="2" fill="#f4aeb9"/><rect x="17" y="16" width="9" height="9" rx="2" fill="#c3d9ff"/><path d="m9 14 7-8 7 8z" fill="#ffd48d"/>',
  'school-student': '<path d="M12 8V6h8v2" fill="none"/><rect x="8" y="8" width="16" height="18" rx="5" fill="#d6b7ef"/><rect x="11" y="16" width="10" height="7" rx="2" fill="#f4aeb9"/>',
  'college-student': '<path d="M6 9q6-2 10 2 4-4 10-2v15q-6-2-10 2-4-4-10-2z" fill="#c3d9ff"/><path d="M16 11v15m-7-12 4 1m6 0 4-1" fill="none"/>',
  'university-student': '<path d="M9 15v6q7 5 14 0v-6" fill="#d6b7ef"/><path d="m4 13 12-6 12 6-12 6z" fill="#c3d9ff"/><path d="M26 14v8" fill="none"/>',
  'research-student': '<path d="M12 6h8m-7 0v9l-6 9q-1 2 2 2h14q3 0 2-2l-6-9V6" fill="#c3d9ff"/><path d="M10 20h12m-8 3h.1m4-1h.1" fill="none"/>',
  farmer: '<path d="M8 27q1-6 8-6t8 6" fill="#b6dfd1"/>' + face + '<path d="m10 12 2-6h8l2 6" fill="#ffd48d"/><ellipse cx="16" cy="12" rx="11" ry="2.7" fill="#ffd48d"/>',
  'agricultural-worker': '<path d="M16 22V12m0 6q-9 0-9-7 8 0 9 7m0-3q0-8 8-8 0 7-8 8" fill="#b6dfd1"/><path d="M7 25q9-6 18 0" fill="#ffcfad"/>',
  'farming-family': '<path d="m5 16 11-9 11 9M8 15v11h16V15" fill="#ffcfad"/><path d="M16 23v-7m0 4q-5 0-5-4 5 0 5 4m0-1q0-4 5-4 0 4-5 4" fill="#b6dfd1"/>',
  'daily-wage-worker': '<path d="m9 23 11-12m-8-4 4-2 10 9-3 4z" fill="#c3d9ff"/><path d="m7 22 4 4 5-5-4-4z" fill="#ffcfad"/>',
  'construction-worker': '<path d="M7 20v-3a9 9 0 0 1 18 0v3M15 9v7m3-7v7" fill="#ffd48d"/><rect x="5" y="19" width="22" height="4" rx="2" fill="#ffcfad"/>',
  'factory-worker': '<path d="M6 25V15l7-4v5l7-5v5l4-2 1-8h3v19z" fill="#c3d9ff"/><path d="M10 20h2m4 0h2m4 0h2" fill="none"/>',
  'domestic-worker': '<path d="m21 6-8 13" fill="none"/><path d="m10 17 7 4-4 6-8-4z" fill="#ffd48d"/><path d="m21 20 1-3 1 3 3 1-3 1-1 3-1-3-3-1z" fill="#f4aeb9"/>',
  driver: '<path d="m8 14 2-5h12l2 5v8H8z" fill="#c3d9ff"/><rect x="5" y="14" width="22" height="8" rx="3" fill="#d6b7ef"/><path d="M9 18h2m10 0h2M9 22v3m14-3v3" fill="none"/>',
  'street-vendor': '<path d="M6 14h20v11H6z" fill="#ffcfad"/><path d="m4 14 4-7h16l4 7z" fill="#f4aeb9"/><path d="M10 18h12v4H10z" fill="#fff3df"/>',
  fisherperson: '<path d="M5 16q8-9 16-2l6-4v12l-6-4q-8 7-16-2z" fill="#c3d9ff"/><path d="M10 15h.1m4-3q3 4 0 8" fill="none"/>',
  artisan: '<path d="M7 8q9-5 16 0 4 5 1 10-2 1-4-1-3-1-3 2 2 7-5 6-9-2-7-11z" fill="#ffcfad"/><circle cx="11" cy="11" r="1" fill="#d6b7ef"/><circle cx="17" cy="9" r="1" fill="#b6dfd1"/><circle cx="22" cy="12" r="1" fill="#f4aeb9"/>',
  'government-employee': '<path d="m5 12 11-6 11 6zM7 24h18v3H7z" fill="#ffd48d"/><path d="M9 13v11m5-11v11m4-11v11m5-11v11" fill="none"/>',
  'private-employee': '<path d="M12 10V7h8v3" fill="none"/><rect x="5" y="10" width="22" height="15" rx="3" fill="#d6b7ef"/><path d="M5 16h22m-13 0v3h4v-3" fill="none"/>',
  'self-employed': '<path d="M8 7h16v14H8z" fill="#c3d9ff"/><path d="M5 21h22l-2 4H7z" fill="#d6b7ef"/><path d="m13 14 2 2 4-4" fill="none"/>',
  'small-business': '<path d="M7 14h18v12H7z" fill="#d6b7ef"/><path d="m5 14 3-7h16l3 7q-3 4-6 0-2 4-5 0-3 4-5 0-3 4-6 0z" fill="#f4aeb9"/><path d="M14 26v-7h5v7" fill="#fff3df"/>',
  entrepreneur: '<path d="M12 22v-3q-4-2-4-7a8 8 0 1 1 16 0q0 5-4 7v3z" fill="#ffd48d"/><path d="M13 26h6m-3-4v-7m-3-2 3 2 3-2" fill="none"/>',
  homemaker: '<path d="m5 15 11-9 11 9M8 14v12h16V14" fill="#ffcfad"/><path d="M16 22c-9-5-3-9 0-5 3-4 9 0 0 5z" fill="#f4aeb9"/>',
  'job-seeker': '<path d="M7 6h12v18H7z" fill="#c3d9ff"/><path d="M10 10h6m-6 4h4" fill="none"/><circle cx="20" cy="19" r="5" fill="#ffd48d"/><path d="m24 23 4 4" fill="none"/>',
  'not-working': '<path d="M6 16q2-6 10-6t10 6v7H6z" fill="#d6b7ef"/><path d="M4 17q3-2 5 1v2h14v-2q2-3 5-1v7H4z" fill="#c3d9ff"/><path d="M8 24v3m16-3v3" fill="none"/>',
  retired: '<path d="M7 27q1-7 9-7t9 7" fill="#c3d9ff"/>' + face + '<path d="M10 14q0-7 6-7 6 0 6 6-4 0-6-3-2 3-6 4z" fill="#fff3df"/>',
  woman: '<path d="M7 27q1-7 9-7t9 7" fill="#f4aeb9"/><path d="M9 19V13a7 7 0 0 1 14 0v6z" fill="#d6b7ef"/>' + face,
  senior: people + '<circle cx="13.5" cy="16" r="2" fill="none"/><circle cx="18.5" cy="16" r="2" fill="none"/><path d="M15.5 16h1"/>',
  disability: '<path d="M8 24a6 6 0 1 0 9-8m-6-6 2 9h8l4 6" fill="none"/><circle cx="11" cy="7" r="3" fill="#ffd48d"/><path d="M12 13h7" fill="none"/>',
  'low-income': '<path d="m5 15 11-9 11 9M8 14v12h16V14" fill="#c3d9ff"/><path d="M12 20h8m-4-4v8" fill="none"/>',
  citizen: people,
  other: '<circle cx="16" cy="16" r="10" fill="#d6b7ef"/><path d="M11 16h.1m4.9 0h.1m4.9 0h.1" stroke-width="2.5"/>'
};

export function profileIcon(choice) {
  return `<svg class="profile-choice-icon" viewBox="0 0 32 32" fill="none" stroke="#543d68" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${illustrations[choice] ?? illustrations.other}</svg>`;
}
