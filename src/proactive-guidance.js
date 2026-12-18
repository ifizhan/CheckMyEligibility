import { speak, stopVoiceOutput } from './speech.js';
import { guidanceSteps, availableTarget, isGuidanceTarget } from './guidance-context.js';

const ui = {
  en: { title: 'Your next step', repeat: 'Repeat instruction', stop: 'Stop guidance audio', pause: 'Pause guidance', resume: 'Resume guidance', skip: 'Skip step',
    exit: 'Exit guidance', dismiss: 'Not now', unavailable: 'This action isn’t available yet. Try again or use the highlighted controls.',
    voice: 'A spoken voice for this language is unavailable on this device. Follow the instruction on screen.' },
  kn: { title: 'ನಿಮ್ಮ ಮುಂದಿನ ಹೆಜ್ಜೆ', repeat: 'ಮತ್ತೆ ಕೇಳಿ', stop: 'ಮಾರ್ಗದರ್ಶನದ ಧ್ವನಿ ನಿಲ್ಲಿಸಿ', pause: 'ಮಾರ್ಗದರ್ಶನಕ್ಕೆ ವಿರಾಮ', resume: 'ಮಾರ್ಗದರ್ಶನ ಮುಂದುವರಿಸಿ', skip: 'ಈ ಹಂತ ಬಿಡಿ',
    exit: 'ಮಾರ್ಗದರ್ಶನ ಮುಗಿಸಿ', dismiss: 'ಈಗ ಬೇಡ', unavailable: 'ಈ ಆಯ್ಕೆ ಈಗ ಲಭ್ಯವಿಲ್ಲ. ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ ಅಥವಾ ಗುರುತಿಸಿದ ಆಯ್ಕೆ ಬಳಸಿ.',
    voice: 'ಈ ಭಾಷೆಗೆ ಧ್ವನಿ ಈ ಸಾಧನದಲ್ಲಿ ಲಭ್ಯವಿಲ್ಲ. ಪರದೆಯ ಮೇಲಿನ ಸೂಚನೆಯನ್ನು ಅನುಸರಿಸಿ.' }
};
let current;
let lastSpoken;

export function proactiveGuidance(language, route, account) {
  if (!account) return '';
  const t = ui[language];
  return `<aside class="next-step-guide" id="next-step-guide" aria-label="${t.title}" hidden>
    <div><span class="eyebrow">${t.title}</span><p id="next-step-title" role="status"></p><small id="guidance-voice-status" role="status"></small></div>
    <button class="action" id="next-step-action" type="button"></button>
    <div class="next-step-tools">
      <button class="secondary-action" id="repeat-next-step" type="button">${t.repeat}</button>
      <button class="secondary-action" id="stop-next-voice" type="button" hidden>${t.stop}</button>
      <button class="secondary-action" id="pause-next-step" type="button" hidden>${t.pause}</button>
      <button class="secondary-action" id="skip-next-step" type="button" hidden>${t.skip}</button>
      <button class="secondary-action" id="dismiss-next-step" type="button">${t.dismiss}</button>
    </div></aside>`;
}

export function bindProactiveGuidance(language, account, route) {
  current?.destroy();
  current = undefined;
  const panel = document.querySelector('#next-step-guide');
  if (!panel) return;
  const t = ui[language];
  const select = id => panel.querySelector('#' + id);
  const message = select('next-step-title');
  const voiceStatus = select('guidance-voice-status');
  const action = select('next-step-action');
  const pause = select('pause-next-step');
  const skip = select('skip-next-step');
  const dismiss = select('dismiss-next-step');
  const main = document.querySelector('main');
  const listeners = new AbortController();
  const stateKey = 'cme-guidance';
  let mode;
  let dismissed = false;
  let highlighted;
  let chosen;
  let custom;
  let skipped = new Set();
  let refreshFrame;
  let firstPaint = true;
  try {
    const stored = JSON.parse(sessionStorage.getItem(stateKey));
    if (stored?.profile === account.id) mode = stored.mode;
  } catch { /* Ignore invalid preference data. */ }

  function saveMode(next) {
    mode = next;
    if (mode) sessionStorage.setItem(stateKey, JSON.stringify({ profile: account.id, mode }));
    else sessionStorage.removeItem(stateKey);
  }

  const itemKey = item => item.target || item.key;
  function recommendations() {
    const steps = guidanceSteps(language, route, account);
    const target = availableTarget(custom?.selector);
    if (target) {
      const item = { ...custom, target };
      return [item, ...steps.filter(step => step.target !== target)];
    }
    return steps.filter(step => step.target || step.href || !step.label);
  }

  function clearHighlight() {
    highlighted?.classList.remove('guided-target');
    highlighted = undefined;
  }

  function highlight(target, scroll) {
    if (highlighted !== target) {
      clearHighlight();
      highlighted = target;
      highlighted?.classList.add('guided-target');
    }
    if (target && scroll) {
      if (!target.matches('a, button, input, select, textarea, summary, [tabindex]')) target.tabIndex = -1;
      target.focus({ preventScroll: true });
      target.scrollIntoView({ block: 'center', behavior: 'instant' });
    }
  }

  function say(item, force = false) {
    if (!item) return;
    const key = JSON.stringify([account.id, route, language, item.message]);
    if (!force && lastSpoken === key) return;
    lastSpoken = key;
    voiceStatus.textContent = '';
    speak(item.message, language, undefined, () => { if (panel.isConnected) voiceStatus.textContent = t.voice; });
  }

  function refresh({ scroll = false, repeat = false } = {}) {
    const steps = recommendations();
    const selected = steps.find(item => !skipped.has(itemKey(item)));
    const item = selected || steps[0];
    if (!selected) skipped = new Set();
    chosen = item;
    const editor = main?.querySelector('#profile-form:not([hidden])');
    const automatic = (editor?.elements.namedItem('spokenInstructions')?.value || account.details?.spokenInstructions) === 'yes';
    const onboarding = ['#onboarding', '#profile-complete'].includes(route);
    panel.hidden = dismissed || !item || (!onboarding && !mode && !automatic);
    if (panel.hidden) { clearHighlight(); return; }
    if (message.textContent !== item.message) message.textContent = item.message;
    action.hidden = !(item.target || item.href);
    if (item.label && action.textContent !== item.label) action.textContent = item.label;
    pause.hidden = !mode;
    select('stop-next-voice').hidden = !window.speechSynthesis || (!mode && !automatic);
    pause.textContent = mode === 'paused' ? t.resume : t.pause;
    dismiss.textContent = mode ? t.exit : t.dismiss;
    skip.hidden = mode !== 'active' || steps.length < 2;
    const target = item.target;
    if (mode === 'active') highlight(target, scroll);
    else clearHighlight();
    const transient = ['waiting', 'libraryWait'].includes(item.key);
    if (repeat || (!transient && (mode === 'active' || (!mode && automatic)))) say(item, repeat);
  }

  function schedule() {
    cancelAnimationFrame(refreshFrame);
    refreshFrame = requestAnimationFrame(() => {
      refresh({ scroll: firstPaint && mode === 'active' });
      if (chosen?.target || mode !== 'active') firstPaint = false;
    });
  }

  function start() {
    dismissed = false;
    skipped = new Set();
    saveMode('active');
    refresh({ scroll: true, repeat: true });
    return chosen?.message;
  }

  function proceed() {
    refresh();
    const item = chosen;
    const target = item?.target;
    if (!isGuidanceTarget(target)) {
      if (item?.href && item.href !== location.hash) location.hash = item.href;
      else voiceStatus.textContent = t.unavailable;
      return;
    }
    if (item.activate !== false && target.matches('a, button, summary')) target.click();
    else highlight(target, true);
  }

  action.onclick = proceed;
  select('repeat-next-step').onclick = () => refresh({ repeat: true });
  select('stop-next-voice').onclick = stopVoiceOutput;
  pause.onclick = () => {
    if (mode === 'paused') { start(); return; }
    saveMode('paused');
    stopVoiceOutput();
    refresh();
  };
  skip.onclick = () => {
    if (chosen) skipped.add(itemKey(chosen));
    refresh({ scroll: true, repeat: true });
  };
  dismiss.onclick = () => {
    saveMode(undefined);
    dismissed = true;
    stopVoiceOutput();
    refresh();
    document.querySelector('#assist-guide')?.focus();
  };

  main?.addEventListener('input', event => {
    if (!event.target.closest('#profile-form')) schedule();
  }, { signal: listeners.signal });
  main?.addEventListener('change', schedule, { signal: listeners.signal });
  const observer = new MutationObserver(schedule);
  if (main) observer.observe(main, { childList: true, subtree: true, attributes: true,
    attributeFilter: ['hidden', 'open', 'disabled', 'aria-expanded', 'aria-busy', 'data-guide-status', 'data-guide-review', 'data-guide-official', 'type'] });

  current = {
    start, proceed,
    update(item) { custom = item; schedule(); },
    destroy() {
      observer.disconnect();
      listeners.abort();
      cancelAnimationFrame(refreshFrame);
      clearHighlight();
    }
  };
  schedule();
  return current;
}

export const startContextualGuidance = () => current?.start();
export const proceedWithGuidance = () => current?.proceed();

export function updateProactiveGuidance(language, message, label, selector, { activate = true } = {}) {
  current?.update({ key: 'context', message, label, selector, activate });
}
