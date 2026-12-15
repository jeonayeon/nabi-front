importScripts("https://www.gstatic.com/firebasejs/8.10.1/firebase-app.js");
importScripts("https://www.gstatic.com/firebasejs/8.10.1/firebase-messaging.js");

firebase.initializeApp({
  apiKey: "AIzaSyALQ7lrqeNuZUZbSoOYk9uBFmaqVdRsPng",
  authDomain: "kosta-2026-60e19.firebaseapp.com",
  projectId: "kosta-2026-60e19",
  storageBucket: "kosta-2026-60e19.firebasestorage.app",
  messagingSenderId: "693403024200",
  appId: "1:693403024200:web:1444957f78a155830a517d"
});

const messaging = firebase.messaging();


// 백그라운드(탭이 비활성 상태)일 때 알림을 받는 역할