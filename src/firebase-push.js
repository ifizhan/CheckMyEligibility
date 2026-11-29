import { firebaseConfig, vapidKey } from './firebase-config.js';

const sdkVersion = '11.10.0';
let sdkPromise;
let unsubscribe;

function loadScript(source) {
  return new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = source;
    script.onload = resolve;
    script.onerror = reject;
    document.head.append(script);
  });
}

async function firebaseSdk() {
  sdkPromise ??= (async () => {
    await loadScript(`https://www.gstatic.com/firebasejs/${sdkVersion}/firebase-app-compat.js`);
    await loadScript(`https://www.gstatic.com/firebasejs/${sdkVersion}/firebase-messaging-compat.js`);
    if (!window.firebase?.messaging) throw new Error('sdk_unavailable');
    return window.firebase;
  })();
  return sdkPromise;
}

async function activeWorker(registration) {
  if (registration.active) return registration;
  const worker = registration.installing || registration.waiting;
  if (!worker) throw new Error('Push worker unavailable');
  await new Promise((resolve, reject) => {
    const timeout = setTimeout(() => reject(new Error('Push worker timed out')), 10000);
    worker.addEventListener('statechange', () => {
      if (!['activated', 'redundant'].includes(worker.state)) return;
      clearTimeout(timeout);
      worker.state === 'activated' ? resolve() : reject(new Error('Push worker unavailable'));
    });
  });
  return registration;
}

export async function registerPush(onNotification) {
  const firebase = await firebaseSdk();
  if (!await firebase.messaging.isSupported()) throw new Error('unsupported_browser');
  if (await Notification.requestPermission() !== 'granted') throw new Error('permission_required');
  const registration = await activeWorker(await navigator.serviceWorker.register('/firebase-messaging-sw.js'));
  const app = firebase.apps.find(item => item.name === 'reminder-push') ?? firebase.initializeApp(firebaseConfig, 'reminder-push');
  const messaging = app.messaging();
  const token = await messaging.getToken({ vapidKey, serviceWorkerRegistration: registration });
  if (!token) throw new Error('token_unavailable');
  unsubscribe?.();
  unsubscribe = messaging.onMessage(payload => onNotification(payload.notification?.body ?? ''));
  return token;
}
