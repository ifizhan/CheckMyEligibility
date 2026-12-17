import { listen, speak } from './speech.js';

const localNames = {
  'lgd:district:534': ['ದಕ್ಷಿಣ ಕನ್ನಡ'],
  'lgd:subdistrict:5561': ['ಮಂಗಳೂರು', 'Mangalore'],
  'lgd:subdistrict:5562': ['ಬಂಟ್ವಾಳ', 'Bantwal'],
  'lgd:subdistrict:5563': ['ಬೆಳ್ತಂಗಡಿ', 'Belthangady', 'Belthangadi'],
  'lgd:subdistrict:5564': ['ಪುತ್ತೂರು'],
  'lgd:subdistrict:5565': ['ಸುಳ್ಯ', 'Sullia'],
  'lgd:subdistrict:7102': ['ಮೂಡಬಿದ್ರೆ', 'Moodabidri', 'Moodbidri'],
  'lgd:subdistrict:7104': ['ಕಡಬ'],
  'lgd:subdistrict:7197': ['ಉಲ್ಲಾಳ', 'Ullal'],
  'lgd:subdistrict:7198': ['ಮುಲ್ಕಿ', 'ಮೂಲ್ಕಿ']
};
const normalize = value => value.normalize('NFKC').trim().toLocaleLowerCase('en-IN')
  .replace(/[.!?,।]+$/u, '').replace(/\s+/gu, ' ');
const names = row => [row.name, row.kannada, ...(localNames[row.id] ?? [])].filter(Boolean);
const requestCache = new Map();

function loadLocations(parent) {
  const key = parent ?? '';
  if (!requestCache.has(key)) {
    const query = parent ? '?' + new URLSearchParams({ parent }) : '';
    requestCache.set(key, fetch('/api/locations' + query).then(async response => {
      if (!response.ok) throw new Error('Directory unavailable');
      return (await response.json()).locations;
    }).catch(error => {
      requestCache.delete(key);
      throw error;
    }));
  }
  return requestCache.get(key);
}

export function locationField(name, label, escapedValue, language, required = false) {
  const kn = language === 'kn';
  const lookup = name !== 'locality';
  return `<div class="profile-field location-picker" data-location-field="${name}">
    <label for="address-${name}"><span>${label}</span></label>
    <div class="location-controls">
      <input id="address-${name}" name="${name}" value="${escapedValue}" maxlength="${lookup ? 80 : 120}" autocomplete="off"
        aria-describedby="location-help-${name}" ${lookup ? `role="combobox" aria-autocomplete="list" aria-expanded="false" aria-controls="location-list-${name}"` : ''} ${required ? 'required' : ''}>
      ${lookup ? `<button type="button" class="secondary-action location-open" aria-label="${kn ? 'ಆಯ್ಕೆಗಳನ್ನು ತೋರಿಸಿ' : 'Show choices'}: ${label}" aria-controls="location-list-${name}">▾</button>
      ${name === 'state' ? `<button type="button" class="secondary-action location-read" aria-label="${kn ? 'ಸ್ಥಳದ ಸೂಚನೆಗಳನ್ನು ಕೇಳಿ' : 'Read location instructions'}">🔊</button>` : ''}` : ''}
      <button type="button" class="secondary-action location-voice" aria-label="${kn ? 'ಹೆಸರನ್ನು ಹೇಳಿ' : 'Speak'}: ${label}" hidden>🎙</button>
    </div>
    ${lookup ? `<div id="location-list-${name}" class="location-options" role="listbox" aria-label="${label}" hidden></div>` : ''}
    <small id="location-help-${name}" role="status"></small>
  </div>`;
}

export function bindLocationPickers(form, language) {
  const kn = language === 'kn';
  const messages = kn ? {
    choose: 'ಪಟ್ಟಿಯಿಂದ ಆಯ್ಕೆಮಾಡಿ ಅಥವಾ ಹೆಸರು ನಮೂದಿಸಿ.',
    manual: 'ನಿಮ್ಮ ನಗರ, ಪಟ್ಟಣ ಅಥವಾ ಹಳ್ಳಿಯ ಹೆಸರನ್ನು ನಮೂದಿಸಿ.',
    empty: 'ಪಟ್ಟಿಯಲ್ಲಿ ಹೆಸರು ಸಿಗಲಿಲ್ಲ. ಕೈಯಾರೆ ನಮೂದಿಸಬಹುದು.',
    parent: 'ಮೊದಲು ಮೇಲಿನ ಸ್ಥಳವನ್ನು ಆಯ್ಕೆಮಾಡಿ.',
    loading: 'ಅಧಿಕೃತ ಆಯ್ಕೆಗಳು ಲೋಡ್ ಆಗುತ್ತಿವೆ…',
    unavailable: 'ಪಟ್ಟಿ ಲಭ್ಯವಿಲ್ಲ. ಕೈಯಾರೆ ನಮೂದಿಸಿ ಅಥವಾ ಮತ್ತೆ ತೆರೆಯಿರಿ.',
    voice: 'ಸ್ಥಳದ ಹೆಸರನ್ನು ಹೇಳಿ.',
    heard: 'ಕೇಳಿದ್ದು: ',
    failed: 'ಧ್ವನಿ ಲಭ್ಯವಿಲ್ಲ. ಪಟ್ಟಿಯಿಂದ ಆಯ್ಕೆಮಾಡಿ ಅಥವಾ ನಮೂದಿಸಿ.'
  } : {
    choose: 'Choose from the list or enter a name.',
    manual: 'Enter your city, town or village.',
    empty: 'No matching directory entry. You can enter the name manually.',
    parent: 'Choose the location above first, or enter the name manually.',
    loading: 'Loading official choices…',
    unavailable: 'Directory unavailable. Enter the name manually or reopen the list to retry.',
    voice: 'Say the location name.',
    heard: 'Heard: ',
    failed: 'Voice input is unavailable. Choose a location or type the name.'
  };
  const fields = [...form.querySelectorAll('[data-location-field]')].map(box => ({
    box, input: box.querySelector('input'), list: box.querySelector('[role=listbox]'),
    help: box.querySelector('small'), options: [], matches: [], highlight: -1, revision: 0
  }));
  const find = (field, value) => field.options.find(row => names(row).some(name => normalize(name) === normalize(value)));
  const availableVoice = window.SpeechRecognition || window.webkitSpeechRecognition;
  const label = row => {
    const kannada = row.kannada || localNames[row.id]?.[0];
    return kn && kannada ? kannada + ' · ' + row.name : row.name;
  };
  function close(field) {
    if (!field.list) return;
    field.list.hidden = true;
    field.input.setAttribute('aria-expanded', 'false');
    field.input.removeAttribute('aria-activedescendant');
    field.highlight = -1;
  }
  function highlight(field, index) {
    field.highlight = index;
    const active = field.list.children[index];
    for (const option of field.list.children) option.setAttribute('aria-selected', String(option === active));
    if (active) {
      field.input.setAttribute('aria-activedescendant', active.id);
      active.scrollIntoView({ block: 'nearest' });
    } else field.input.removeAttribute('aria-activedescendant');
  }
  function renderList(field, query = '') {
    if (!field.list) return;
    field.matches = field.options.filter(row => names(row).some(name => normalize(name).includes(normalize(query))));
    field.list.replaceChildren(...field.matches.map((row, index) => {
      const option = document.createElement('div');
      option.setAttribute('role', 'option');
      option.setAttribute('aria-selected', 'false');
      option.id = field.list.id + '-' + index;
      option.textContent = label(row);
      option.onmousedown = event => event.preventDefault();
      option.onclick = () => choose(field, row);
      return option;
    }));
    field.list.hidden = !field.matches.length;
    field.input.setAttribute('aria-expanded', String(Boolean(field.matches.length)));
    field.input.removeAttribute('aria-activedescendant');
    field.highlight = -1;
    field.help.textContent = field.matches.length ? messages.choose : field.loadMessage || messages.empty;
  }
  async function load(index, open = false) {
    const field = fields[index];
    if (!field?.list) return;
    const hasParent = ['district', 'taluk'].includes(field.input.name);
    const parent = hasParent ? find(fields[index - 1], fields[index - 1].committed) : null;
    const revision = ++field.revision;
    if (hasParent && !parent) {
      field.options = [];
      field.help.textContent = field.loadMessage = messages.parent;
      return;
    }
    field.help.textContent = field.loadMessage = messages.loading;
    try {
      const options = await loadLocations(parent?.id);
      if (field.revision !== revision) return;
      field.options = options;
      field.help.textContent = field.loadMessage = options.length ? messages.choose : messages.empty;
      if (open && field.box.contains(document.activeElement)) renderList(field);
      if (['state', 'district'].includes(field.input.name)) await load(index + 1);
    } catch {
      if (field.revision === revision) field.help.textContent = field.loadMessage = messages.unavailable;
    }
  }
  function commit(field) {
    if (field.input.value === field.committed) return;
    const next = find(field, field.input.value);
    const previous = find(field, field.committed);
    const changed = (next?.id ?? normalize(field.input.value)) !== (previous?.id ?? normalize(field.committed));
    field.committed = field.input.value = next?.name ?? field.input.value.trim();
    if (!changed || !field.list || field.input.name === 'domicileState') return;
    const index = fields.indexOf(field);
    for (const child of fields.slice(index + 1).filter(item => item.input.name !== 'domicileState')) {
      ++child.revision;
      child.committed = child.input.value = '';
      child.options = [];
      close(child);
      child.help.textContent = child.loadMessage = child.list ? messages.parent : messages.manual;
    }
    void load(index + 1);
  }
  function choose(field, row) {
    field.input.value = row.name;
    commit(field);
    field.input.dispatchEvent(new Event('change', { bubbles: true }));
    field.help.textContent = label(row);
    close(field);
    field.input.focus();
  }
  fields.forEach((field, index) => {
    field.committed = field.input.value;
    field.input.addEventListener('change', () => commit(field));
    field.help.textContent = field.list ? messages.loading : messages.manual;
    if (field.list) {
      field.box.querySelector('.location-open').onclick = async () => {
        field.input.focus();
        if (!field.list.hidden) { close(field); return; }
        await ready;
        if (!field.box.contains(document.activeElement)) return;
        if (field.options.length) renderList(field);
        else void load(index, true);
      };
      field.input.addEventListener('input', () => renderList(field, field.input.value));
      field.input.addEventListener('keydown', event => {
        if (event.key === 'Escape') { close(field); return; }
        if (event.key === 'Enter' && field.highlight >= 0) {
          event.preventDefault();
          choose(field, field.matches[field.highlight]);
          return;
        }
        if (!['ArrowDown', 'ArrowUp'].includes(event.key)) return;
        event.preventDefault();
        if (field.list.hidden) renderList(field);
        if (!field.matches.length) return;
        const delta = event.key === 'ArrowDown' ? 1 : -1;
        highlight(field, field.highlight < 0 ? (delta > 0 ? 0 : field.matches.length - 1) :
          (field.highlight + delta + field.matches.length) % field.matches.length);
      });
      field.box.addEventListener('focusout', event => {
        if (!field.box.contains(event.relatedTarget)) close(field);
      });
    }
    const voice = field.box.querySelector('.location-voice');
    voice.hidden = !availableVoice;
    voice.onclick = () => {
      const revision = field.revision;
      field.help.textContent = messages.voice;
      listen(voice, language, heard => {
        if (revision !== field.revision) return;
        const row = find(field, heard);
        if (row) {
          choose(field, row);
          speak(label(row), language);
        } else {
          field.input.value = heard;
          field.input.focus();
          renderList(field, heard);
          const instruction = field.list ? (field.matches.length ? messages.choose : messages.empty) : messages.manual;
          field.help.textContent = messages.heard + heard + '. ' + instruction;
        }
      }, () => { field.help.textContent = messages.failed; });
    };
  });
  const read = form.querySelector('.location-read');
  read.hidden = !window.speechSynthesis;
  read.onclick = () => speak(kn ? 'ರಾಜ್ಯ, ಜಿಲ್ಲೆ ಮತ್ತು ತಾಲೂಕು ಆಯ್ಕೆಮಾಡಿ. ನಗರದ ಅಥವಾ ಹಳ್ಳಿಯ ಹೆಸರು ನಮೂದಿಸಿ.' :
    'Choose your state, district and subdistrict in order. Then enter your town or village.', language);
  // Hydrate saved addresses without changing their spelling or clearing any fields.
  const ready = load(0);
  void load(fields.findIndex(field => field.input.name === 'domicileState'));
  const commitAddress = () => fields.forEach(commit);
  form.addEventListener('submit', commitAddress, { capture: true });
  form.querySelector('#save-profile-draft').addEventListener('click', commitAddress, { capture: true });
  return (input, value) => {
    const field = fields.find(item => item.input === input);
    return field ? find(field, value)?.name ?? value : value;
  };
}
