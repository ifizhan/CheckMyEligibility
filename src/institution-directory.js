const normalize = value => String(value ?? '').normalize('NFKC').toLocaleLowerCase('en-IN').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
const nicknames = new Map([['bangalore', 'bengaluru'], ['belgaum', 'belagavi'], ['mysore', 'mysuru'],
  ['mangalore', 'dakshina kannada'], ['mangaluru', 'dakshina kannada'], ['gulbarga', 'kalaburagi'],
  ['ramanagara', 'bengaluru south'], ['shimoga', 'shivamogga'], ['tumkur', 'tumakuru'],
  ['chamarajanagara', 'chamarajanagar']]);
const districtName = value => nicknames.get(normalize(value)) || normalize(value);

export function institutionCourse({ education, degree, specialization, type }) {
  if (/pre-primary/i.test(education)) return 'preschool';
  if (/primary|^secondary education$|school/i.test(education)) return 'school';
  if (/^pu college$/i.test(type) || /puc|higher secondary/i.test(education)) return 'puc';
  if (/\biti\b/i.test(education + ' ' + type)) return 'iti';
  const labels = normalize([degree, specialization, type].filter(Boolean).join(' '));
  for (const [pattern, key] of [
    [/\b(post basic|pb b sc|pb bsc)\b.*\bnursing\b/, 'nursing-pbsc'],
    [/\b(msc nursing|m sc nursing)\b/, 'nursing-msc'], [/\bgnm\b/, 'nursing-gnm'],
    [/\b(bsc nursing|b sc nursing)\b/, 'nursing-bsc'], [/\bnursing\b/, 'nursing'],
    [/\b(pharmacy|pharm|pharmaceutical)\b/, 'pharmacy'], [/\b(bds|mds|dental)\b/, 'dentistry'],
    [/\b(mbbs|medical)\b/, 'medicine'], [/\b(polytechnic|diploma in engineering)\b/, 'polytechnic'], [/\b(architecture|b arch)\b/, 'architecture'],
    [/\b(engineering|btech|b tech|mtech|m tech|b e|be|m e)\b/, 'engineering'],
    [/\b(llb|llm|ll b|ll m|law)\b/, 'law'], [/\b(agriculture|horticulture|veterinary)\b/, 'agriculture'],
    [/\b(mba|bba|management)\b/, 'management'], [/\b(bcom|b com|mcom|m com|commerce)\b/, 'commerce'],
    [/\b(bsc|b sc|msc|m sc|science)\b/, 'science'], [/\b(ba|b a|ma|m a|arts)\b/, 'arts']
  ]) if (pattern.test(labels)) return key;
  return /^school$/i.test(type) ? 'school' : null;
}

export function searchInstitutions(entries, { query = '', district = '', taluk = '', course, board, state, limit = 24 } = {}) {
  const stateKey = normalize(state);
  if (stateKey && !['karnataka', 'ಕರ್ನಾಟಕ'].includes(stateKey)) return [];
  const term = normalize(query);
  const words = term.split(' ').map(districtName);
  const preferred = districtName(district);
  const nearbyTaluk = normalize(taluk);
  const names = new Set();
  return entries.filter(([, name, region, taluk, courses, , , affiliation, aliases]) => {
    if (course && ![].concat(course).some(key => courses.split(',').includes(key))) return false;
    if (board && affiliation && board !== affiliation) return false;
    if (!term) return true;
    const title = normalize(name);
    const acronym = title.split(' ').filter(word => !['of', 'the', 'and'].includes(word)).map(word => word[0]).join('');
    const haystack = [title, normalize(region), normalize(taluk), acronym, normalize(aliases)].join(' ');
    return words.every(word => haystack.includes(word));
  }).sort((a, b) => {
    const sameDistrict = row => Boolean(preferred && districtName(row[2]) === preferred);
    const relevance = row => (sameDistrict(row) ? 2 : 0) + (sameDistrict(row) && nearbyTaluk && normalize(row[3]) === nearbyTaluk ? 2 : 0)
      + (term && normalize(row[1]).startsWith(term) ? 1 : 0);
    return relevance(b) - relevance(a) || a[1].localeCompare(b[1], 'en-IN');
  }).filter(([, name, region]) => {
    const key = normalize(name) + '|' + normalize(region);
    if (names.has(key)) return false;
    names.add(key);
    return true;
  }).slice(0, limit);
}

export function institutionField(language, escapedName, listing) {
  const kn = language === 'kn';
  return `<div class="profile-field" id="institution-picker">
    <label for="profile-institution">${kn ? 'ಶಿಕ್ಷಣ ಸಂಸ್ಥೆ' : 'Institution'}</label>
    <div class="location-controls"><input id="profile-institution" name="institution" value="${escapedName}" maxlength="160" autocomplete="off"
      aria-describedby="institution-status"><button type="button" class="secondary-action" id="show-institutions"
      aria-controls="institution-options" aria-expanded="false">${kn ? 'ಸಂಸ್ಥೆ ಹುಡುಕಿ' : 'Browse institutions'}</button></div>
    <input type="hidden" name="institutionStatus" value="${listing === 'directory' ? 'directory' : listing === 'not-listed-manual' ? 'not-listed-manual' : ''}">
    <div id="institution-options" hidden>
      <p id="institution-status" role="status"></p>
      <p id="institution-official-source" hidden></p>
      <ul id="institution-choices" class="institution-choices" aria-label="${kn ? 'ಸಂಸ್ಥೆಗಳು' : 'Institution results'}"></ul>
      <div class="source-links"><button type="button" class="secondary-action" id="institution-manual">${kn ? 'ಸಂಸ್ಥೆ ಪಟ್ಟಿಯಲ್ಲಿಲ್ಲ' : 'Institution not listed'}</button>
      <button type="button" class="secondary-action" id="close-institutions">${kn ? 'ಮುಚ್ಚಿ' : 'Close list'}</button></div>
    </div>
    <p id="selected-institution-source"></p>
  </div>`;
}

export function bindInstitutionDirectory(form, language) {
  const field = name => form.elements.namedItem(name);
  const box = form.querySelector('#institution-picker');
  const input = field('institution');
  const institutionState = field('institutionState');
  const institutionDistrict = field('institutionDistrict');
  const institutionStatus = field('institutionStatus');
  const open = box.querySelector('#show-institutions');
  const panel = box.querySelector('#institution-options');
  const status = box.querySelector('#institution-status');
  const results = box.querySelector('#institution-choices');
  const officialSource = box.querySelector('#institution-official-source');
  const provenance = box.querySelector('#selected-institution-source');
  const kn = language === 'kn';
  const pick = (en, local) => kn ? local : en;
  let data;
  let selectedName = input.value;
  let request;
  const visible = show => {
    panel.hidden = !show;
    open.setAttribute('aria-expanded', String(show));
  };
  function sourceLabel(row) {
    provenance.replaceChildren();
    const [label, href] = data.sources[row[6]];
    const link = document.createElement('a');
    Object.assign(link, { textContent: label, href, target: '_blank', rel: 'noopener noreferrer' });
    provenance.append(link);
  }
  async function paint() {
    visible(true);
    if (!data) {
      status.textContent = pick('Loading institutions…', 'ಸಂಸ್ಥೆಗಳ ಪಟ್ಟಿ ಲೋಡ್ ಆಗುತ್ತಿದೆ…');
      try {
        request ??= Promise.all([import('../datasets/karnataka-institutions.json'), import('../datasets/karnataka-schools.json'),
          import('../datasets/karnataka-schools-saras.json')]);
        const directories = (await request).map(module => module.default);
        data = { sources: Object.assign({}, ...directories.map(directory => directory.sources)),
          entries: directories.flatMap(directory => directory.entries) };
      } catch {
        request = undefined;
        status.textContent = pick('Directory unavailable. Enter the institution name manually.', 'ಪಟ್ಟಿ ಲಭ್ಯವಿಲ್ಲ. ಸಂಸ್ಥೆಯ ಹೆಸರನ್ನು ನಮೂದಿಸಿ.');
        return;
      }
    }
    if (!panel.isConnected || panel.hidden) return;
    const options = {
      query: input.value === selectedName ? '' : input.value,
      state: field('institutionState').value || field('state').value,
      district: field('institutionDistrict').value || field('district').value,
      taluk: field('taluk').value,
      course: institutionCourse({ education: field('educationLevel').value, degree: field('degree').value,
        specialization: field('specialization').value, type: field('institutionType').disabled ? '' : field('institutionType').value })
    };
    const schoolBoard = field('schoolBoard');
    // A school search can correct a board that was selected earlier.
    const school = !field('schoolClass').disabled;
    if (school) {
      if (options.course === 'puc') options.course = ['school', 'puc'];
      if (institutionStatus.value !== 'directory') options.state = '';
    }
    const matches = searchInstitutions(data.entries, options);
    status.textContent = matches.length ? pick('Choose an institution. Search by name, district, taluk or abbreviation.', 'ಸಂಸ್ಥೆಯನ್ನು ಆಯ್ಕೆಮಾಡಿ. ಹೆಸರು, ಜಿಲ್ಲೆ, ತಾಲೂಕು ಅಥವಾ ಸಂಕ್ಷಿಪ್ತ ಹೆಸರಿನಿಂದ ಹುಡುಕಿ.')
      : pick('No matching entry in this directory. You can enter the name manually.', 'ಸರಿಹೊಂದುವ ಸಂಸ್ಥೆ ಪಟ್ಟಿಯಲ್ಲಿಲ್ಲ. ಹೆಸರನ್ನು ಕೈಯಾರೆ ನಮೂದಿಸಬಹುದು.');
    officialSource.hidden = matches.length > 0;
    officialSource.replaceChildren();
    if (!matches.length) {
      const source = document.createElement('a');
      const schoolSource = schoolBoard.value === 'karnataka' ? 'https://sts.karnataka.gov.in/KMS/front/loadindexhome.htm' : 'https://kys.udiseplus.gov.in/';
      const href = school ? schoolSource : options.course === 'iti' ? 'https://www.ncvtmis.gov.in/Pages/ITI/Search.aspx'
        : 'https://dashboard.aishe.gov.in/hedirectory/';
      Object.assign(source, { href, textContent: pick('Search the official directory', 'ಅಧಿಕೃತ ಪಟ್ಟಿಯನ್ನು ಹುಡುಕಿ'), target: '_blank', rel: 'noopener noreferrer' });
      officialSource.append(source);
    }
    results.replaceChildren();
    for (const row of matches) {
      const [, name, district, taluk, , type, , affiliation] = row;
      const item = document.createElement('li');
      const option = document.createElement('button');
      Object.assign(option, { type: 'button', className: 'secondary-action',
        textContent: [name, ...new Set([taluk, district, 'Karnataka'].filter(Boolean))].join(' · ') });
      option.onclick = () => {
        input.value = selectedName = name;
        institutionStatus.value = 'directory';
        institutionState.value = 'Karnataka';
        institutionDistrict.value = district;
        field('institutionType').value = type;
        if (affiliation && !schoolBoard.disabled) {
          schoolBoard.value = affiliation;
          schoolBoard.dispatchEvent(new Event('change', { bubbles: true }));
        }
        input.dispatchEvent(new Event('change', { bubbles: true }));
        sourceLabel(row);
        input.focus();
        visible(false);
      };
      item.append(option);
      results.append(item);
    }
  }
  open.onclick = () => panel.hidden ? paint() : visible(false);
  box.querySelector('#close-institutions').onclick = () => { visible(false); open.focus(); };
  box.querySelector('#institution-manual').onclick = () => {
    institutionStatus.value = 'not-listed-manual';
    institutionState.value ||= field('state').value;
    provenance.textContent = pick('Enter the institution name as it appears on your documents.', 'ದಾಖಲೆಯಲ್ಲಿರುವಂತೆ ಸಂಸ್ಥೆಯ ಹೆಸರನ್ನು ನಮೂದಿಸಿ.');
    input.focus();
    visible(false);
  };
  input.oninput = () => {
    if (institutionStatus.value === 'directory' && input.value !== selectedName) {
      institutionState.value = '';
      institutionDistrict.value = '';
    }
    selectedName = '';
    institutionStatus.value = 'not-listed-manual';
    institutionState.value ||= field('state').value;
    provenance.replaceChildren();
    paint();
  };
  box.onkeydown = event => {
    if (event.key === 'Escape' && !panel.hidden) { event.preventDefault(); visible(false); open.focus(); }
    if (event.key === 'ArrowDown' && event.target === input) {
      event.preventDefault();
      if (panel.hidden) paint().then(() => results.querySelector('button')?.focus());
      else results.querySelector('button')?.focus();
    }
  };
  box.onfocusout = event => { if (event.relatedTarget && !box.contains(event.relatedTarget)) visible(false); };
}
