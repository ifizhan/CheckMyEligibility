const paths = {
  home: '<path d="m3 10 9-7 9 7M5 9v11h14V9M10 20v-5h4v5"/>',
  explore: '<circle cx="12" cy="12" r="9"/><path d="m15.5 8.5-2 5-5 2 2-5z"/>',
  activity: '<rect x="5" y="5" width="14" height="16" rx="2"/><path d="M9 3h6v4H9zM9 12h6m-6 4h6"/>',
  profile: '<circle cx="12" cy="8" r="3"/><path d="M5 20v-1a7 7 0 0 1 14 0v1"/>',
  search: '<circle cx="10.5" cy="10.5" r="5.5"/><path d="m15 15 4 4"/>',
  saved: '<path d="M6 4h12v16l-6-4-6 4z"/>',
  documents: '<path d="M6 3h8l4 4v14H6zM14 3v5h4M9 12h6m-6 4h6"/>',
  upload: '<path d="M12 16V4m-5 5 5-5 5 5M4 16v4h16v-4"/>',
  scholarship: '<path d="m2 9 10-5 10 5-10 5zM6 11v5c3 3 9 3 12 0v-5m3-1v5"/>',
  scheme: '<path d="m3 8 9-5 9 5zM3 20h18M6 10v7m4-7v7m4-7v7m4-7v7"/>',
  calendar: '<rect x="4" y="6" width="16" height="15" rx="2"/><path d="M8 3v5m8-5v5M4 11h16"/>',
  shield: '<path d="M12 3 4 6v5c0 5 3.4 8.2 8 10 4.6-1.8 8-5 8-10V6z"/><path d="m9 12 2 2 4-4"/>',
  help: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.5 2.5 0 1 1 3.5 2.3c-1 .4-1 1.2-1 1.7m0 3h.01"/>'
};

export function icon(name) {
  return `<svg class="ui-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${paths[name]}</svg>`;
}

export function routeGraphic(...symbols) {
  return `<div class="route-graphic" aria-hidden="true">${symbols.map(symbol =>
    `<span class="graphic-tile">${icon(symbol)}</span>`).join('')}</div>`;
}
