// ★ 운영하면서 바꾸는 값은 모두 이 파일에 모았습니다.

// 공동 목표: 모든 참여자의 도시락이 모여 채워지는 인분 수
export const GOAL = 152;

// ★ 후원 계좌 안내 (후원하기 버튼을 누르면 나오는 안내창)
export const DONATE = {
  bank: '카카오뱅크',
  bankEn: 'KAKAOBANK',
  account: '3333-265-389095',
  holder: '이고은',
  // 송금용 QR 이미지가 있으면 파일을 저장소에 올리고 경로를 적어 주세요. 예: 'img/donate-qr.png'
  qrImage: 'img/donate-qr.png',
  instagram: 'https://www.instagram.com/babsimjeonshim/',
};

// 공유할 게임 주소. 비워 두면 지금 열려 있는 페이지 주소를 공유합니다.
export const SHARE_URL = '';
export const SHARE_TITLE = '오늘의 곽밥을 부탁해!';
export const SHARE_TEXT = '조선학교 학생들을 위한 도시락을 함께 완성해 주세요! 🍱';

// ★ Firebase 설정값 (README의 "공동 목표 집계 켜기" 참고)
//    비워 두면 "미리보기 모드"로 동작하고, 이 기기 안에서만 숫자가 올라갑니다.
export const FIREBASE_CONFIG = {
  apiKey: 'AIzaSyAGeU9sKe9GwphUGlPJ1BQj2QsAqJYxjqc',
  authDomain: 'babsimjeonsim.firebaseapp.com',
  projectId: 'babsimjeonsim',
  storageBucket: 'babsimjeonsim.firebasestorage.app',
  messagingSenderId: '370236654646',
  appId: '1:370236654646:web:d791d70b4672a0a48c0497',
};

// ★ App Check (README의 "App Check 켜기" 참고)
//    reCAPTCHA 사이트 키를 넣으면 진짜 게임 화면에서 온 요청만 숫자를 올릴 수 있습니다.
//    비워 두면 App Check 없이 동작합니다.
export const APP_CHECK_SITE_KEY = '';
// 'v3' = reCAPTCHA v3, 'enterprise' = reCAPTCHA Enterprise
export const APP_CHECK_PROVIDER = 'v3';
