import assert from 'node:assert/strict';
import { test } from 'node:test';
import { listen, selectSpeechVoice, redactSpokenDetails, speak, stopSpeech, stopVoiceOutput } from '../src/speech.js';

test('speech prefers the right Indian locale and the best available voice in that locale', () => {
  const voices = [
    { name: 'English US Neural', lang: 'en-US' }, { name: 'Kannada standard', lang: 'kn-IN' },
    { name: 'Indian English standard', lang: 'en-IN' }, { name: 'Kannada Natural', lang: 'kn-IN' },
    { name: 'Indian English Premium', lang: 'en-IN' }
  ];
  assert.equal(selectSpeechVoice(voices, 'en').name, 'Indian English Premium');
  assert.equal(selectSpeechVoice(voices, 'kn').name, 'Kannada Natural');
  assert.equal(selectSpeechVoice([voices[0]], 'kn'), undefined);
  assert.equal(selectSpeechVoice([voices[0]], 'en'), voices[0]);
});

test('speech strips email, contact numbers, document identifiers and raw links', () => {
  const text = 'Email private@gmail.com or +91 98765 43210. ID 1234 5678 9012 or ೧೨೩೪ ೫೬೭೮ ೯೦೧೨. ' +
    'Profile 123e4567-e89b-12d3-a456-426614174000. Link https://example.com/private. Go to My Documents.';
  const safe = redactSpokenDetails(text);
  assert.doesNotMatch(safe, /gmail|98765|1234|೧೨೩೪|123e|https/iu);
  assert.match(safe, /Go to My Documents/);
});

test('a new utterance interrupts the old one and guidance stays quiet while the microphone listens', () => {
  const voice = { name: 'Indian English Natural', lang: 'en-IN' };
  const queued = [];
  const events = [];
  const synthesis = {
    getVoices: () => [voice],
    speak: utterance => { queued.push(utterance); events.push(utterance.text); },
    cancel: () => events.push('cancel')
  };
  const settings = {
    window: { speechSynthesis: synthesis, SpeechRecognition: class { start() {} abort() { this.onend(); } } },
    speechSynthesis: synthesis,
    SpeechSynthesisUtterance: class { constructor(text) { this.text = text; } },
    document: { documentElement: { dataset: {} } },
    localStorage: { getItem: () => null }
  };
  const previous = Object.fromEntries(Object.keys(settings).map(key => [key, Object.getOwnPropertyDescriptor(globalThis, key)]));
  for (const [key, value] of Object.entries(settings)) Object.defineProperty(globalThis, key, { configurable: true, value });
  try {
    speak('First instruction.', 'en');
    speak('New instruction.', 'en');
    queued[0].onend();
    assert.deepEqual(events, ['cancel', 'First instruction.', 'cancel', 'New instruction.']);
    const microphone = { disabled: false, isConnected: true };
    listen(microphone, 'en', () => assert.fail('No answer was captured'), () => assert.fail('A cancel is not an error'));
    assert.equal(microphone.disabled, true);
    speak('Do not send this to the speaker.', 'en');
    assert.equal(queued.length, 2);
    stopSpeech();
    assert.equal(microphone.disabled, false);
    speak('Ready again.', 'en');
    stopVoiceOutput();
    assert.equal(queued.length, 3);
  } finally {
    stopSpeech();
    for (const [key, descriptor] of Object.entries(previous)) {
      if (descriptor) Object.defineProperty(globalThis, key, descriptor);
      else delete globalThis[key];
    }
  }
});
