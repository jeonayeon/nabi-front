// Import the functions you need from the SDKs you need
import firebase from "firebase/compat/app";
import "firebase/compat/messaging";


// Firebase 앱 초기화 및 FCM 관련 함수 정의



const firebaseConfig = {
  apiKey: "AIzaSyALQ7lrqeNuZUZbSoOYk9uBFmaqVdRsPng",
  authDomain: "kosta-2026-60e19.firebaseapp.com",
  projectId: "kosta-2026-60e19",
  storageBucket: "kosta-2026-60e19.firebasestorage.app",
  messagingSenderId: "693403024200",
  appId: "1:693403024200:web:1444957f78a155830a517d",
  measurementId: "G-QJGTLVZYXP"
};

// Initialize Firebase
const app = firebase.initializeApp(firebaseConfig);
const messaging = app.messaging()


// 1. resisterServiceWorker : 백그라운드 알림 받을 준비 (서비스워커 등록)
//                            백그라운드 알림 담당 SW를 브라우저에 등록하고, 완료되면 알림 권한 요청 시작하는 함수

export function resisterServiceWorker() {
  navigator.serviceWorker.register("/firebase-messaging-sw.js")
    .then(registration=> {
      console.log("Service Worker 등록 성공 : "+registration)
      // navigator.serviceWorker.ready.then(()=> {
      // firebaseReqPermission(setMessage, setFcmToken)
      // })  // 이걸 지금 App.jsx에서 해주고 있으니까??
    })
    .catch(error=> {
      console.log("Service Worker 등록 실패 : "+error)
    })
}


// 2. firebaseReqPermission (핵심)
export function firebaseReqPermission(setMessage, setFcmToken) {
  
  Notification.requestPermission().then((permission) => {
    if (permission === "granted") {
      return messaging.getToken({
        vapidKey: "BKN9Tu252EGJIbLv-8bykUXzFCBcimr2WWyh3Cp6E4Dq2zbLIxejh3EPo1XQdz45DHxeM_9Xw-qJ7j6SRcTLvE4"
      });
    }
  }).then((token) => {
    if (token) {
      console.log(token);
      setFcmToken(token);
    }
  }).catch((error) => {
    console.log("FCM ERROR : " + error);
  });

  messaging.onMessage(payload => {
    console.log("foreground message");
    console.log(payload);
    setMessage({
      title: payload.notification.title,
      body: payload.notification.body,
      sendname: payload.sendname
    });

    // 포그라운드일 때도 토스트 띄우기
    if (Notification.permission === "granted") {
      new Notification(payload.notification.title, {
        body: payload.notification.body,
      });
    }

  });
}