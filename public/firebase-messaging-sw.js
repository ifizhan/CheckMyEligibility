importScripts('https://www.gstatic.com/firebasejs/11.10.0/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/11.10.0/firebase-messaging-compat.js');

firebase.initializeApp({
  apiKey: 'AIzaSyC04mwc-18rOn6fW6697qDFQdknwkX9QsY',
  authDomain: 'checkmyeligibility-web.firebaseapp.com',
  projectId: 'checkmyeligibility-web',
  messagingSenderId: '380243342557',
  appId: '1:380243342557:web:29ed43d292eb2fb8115734'
});

firebase.messaging();
