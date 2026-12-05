// 공동 목표(152인분) 집계
// - Firebase 설정이 있으면 Firestore의 progress/lunchbox 문서의 count를 함께 씁니다.
// - 설정이 없거나 연결에 실패하면 "미리보기 모드": 이 기기 안에서만 숫자가 올라갑니다.
//   (미리보기 모드에서 주소 뒤에 ?count=151 을 붙이면 시작 숫자를 바꿔 볼 수 있습니다.)
import { FIREBASE_CONFIG, APP_CHECK_SITE_KEY, APP_CHECK_PROVIDER } from './config.js?v=20261205g';

const SDK = '10.12.2';
const LOCAL_KEY = 'babsim-local-count';
const COUNTED_KEY = 'babsim-counted'; // 한 기기에서 여러 번 완성해도 1인분만 더해집니다.

let mode = 'loading';
let current = 0;
let inc = null;
const listeners = new Set();

function set(n) {
  current = n;
  listeners.forEach((fn) => fn(current));
}

export function onChange(fn) {
  listeners.add(fn);
  fn(current);
}
export const getMode = () => mode;
export const getCount = () => current;
export const alreadyCounted = () => localStorage.getItem(COUNTED_KEY) === '1';

// App Check: 진짜 게임 페이지에서 온 요청인지 reCAPTCHA로 확인합니다.
async function startAppCheck(app, base) {
  // 내 컴퓨터(localhost)에서 테스트할 때는 디버그 토큰을 씁니다.
  // 브라우저 개발자 도구 콘솔에 찍히는 토큰을 Firebase 콘솔에 한 번 등록하면 됩니다.
  if (['localhost', '127.0.0.1'].includes(location.hostname)) {
    self.FIREBASE_APPCHECK_DEBUG_TOKEN = true;
  }
  const ac = await import(`${base}/firebase-app-check.js`);
  const Provider = APP_CHECK_PROVIDER === 'enterprise' ? ac.ReCaptchaEnterpriseProvider : ac.ReCaptchaV3Provider;
  ac.initializeAppCheck(app, { provider: new Provider(APP_CHECK_SITE_KEY), isTokenAutoRefreshEnabled: true });
  document.body.classList.add('recaptcha-on');
}

async function connectFirebase() {
  const base = `https://www.gstatic.com/firebasejs/${SDK}`;
  const { initializeApp } = await import(`${base}/firebase-app.js`);
  const fs = await import(`${base}/firebase-firestore.js`);
  const app = initializeApp(FIREBASE_CONFIG);
  if (APP_CHECK_SITE_KEY) await startAppCheck(app, base);
  const db = fs.getFirestore(app);
  const ref = fs.doc(db, 'progress', 'lunchbox');
  await new Promise((resolve, reject) => {
    fs.onSnapshot(
      ref,
      (snap) => {
        set(snap.exists() ? Number(snap.data().count) || 0 : 0);
        resolve();
      },
      reject,
    );
  });
  inc = () => fs.setDoc(ref, { count: fs.increment(1) }, { merge: true });
  mode = 'firebase';
}

function useLocal() {
  mode = 'local';
  const fromUrl = new URLSearchParams(location.search).get('count');
  if (fromUrl !== null && !Number.isNaN(Number(fromUrl))) {
    localStorage.setItem(LOCAL_KEY, String(Number(fromUrl)));
  }
  inc = async () => {
    localStorage.setItem(LOCAL_KEY, String(current + 1));
    set(current + 1);
  };
  set(Number(localStorage.getItem(LOCAL_KEY)) || 0);
}

export const ready = (async () => {
  if (FIREBASE_CONFIG.apiKey) {
    try {
      await connectFirebase();
      return;
    } catch (err) {
      console.warn('Firebase에 연결하지 못해 미리보기 모드로 동작합니다.', err);
    }
  }
  useLocal();
})();

// 도시락 완성 시 1인분 더하기 (이 기기에서 처음 완성할 때만)
export async function addMine() {
  await ready;
  if (alreadyCounted()) return current;
  try {
    await inc();
    localStorage.setItem(COUNTED_KEY, '1');
    // Firebase 모드에서는 실시간 구독(onSnapshot)이 새 숫자를 바로 알려 줍니다.
  } catch (err) {
    console.warn('집계에 실패했습니다.', err);
  }
  return current;
}
