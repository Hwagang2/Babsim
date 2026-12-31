// 공동 목표(152인분) 집계
// - Firebase 설정이 있으면 Firestore의 progress/lunchbox 문서의 count를 함께 씁니다.
//   외부 스크립트(SDK) 없이 Firestore 주소로 직접 요청해서, 인앱 브라우저에서도 실패할 여지를 줄였습니다.
// - 도시락을 완성할 때마다 1인분씩 더합니다(기기·사람 수 제한 없음).
// - 서버에 보내지 못하면 기기에 적어 두고 자동으로 다시 보냅니다.
// - Firebase 설정이 비어 있으면 "미리보기 모드": 이 기기 안에서만 숫자가 올라갑니다.
//   (미리보기 모드에서 주소 뒤에 ?count=151 을 붙이면 시작 숫자를 바꿔 볼 수 있습니다.)
import { FIREBASE_CONFIG } from './config.js?v=20261231a';

const LOCAL_KEY = 'babsim-local-count';
const OLD_COUNTED_KEY = 'babsim-counted'; // 예전 버전의 "기기당 1번" 표시 (지금은 쓰지 않음)
const PENDING_KEY = 'babsim-pending'; // 완성했지만 아직 서버에 더하지 못한 도시락 수
const POLL_MS = 15000;
const TIMEOUT_MS = 10000;

const HOST = 'https://firestore.googleapis.com/v1/';
const DB = `projects/${FIREBASE_CONFIG.projectId}/databases/(default)/documents`;
const DOC = `${DB}/progress/lunchbox`;
const KEY_PARAM = `?key=${FIREBASE_CONFIG.apiKey}`;

let mode = 'loading'; // loading → firebase | offline | local
let current = 0;
let sending = false;
const listeners = new Set();

function set(n, nextMode = mode) {
  if (n === current && nextMode === mode) return;
  current = n;
  mode = nextMode;
  listeners.forEach((fn) => fn(current));
}

export function onChange(fn) {
  listeners.add(fn);
  fn(current);
}
export const getMode = () => mode;
export const getCount = () => current;
const pending = () => Number(localStorage.getItem(PENDING_KEY)) || 0;
const setPending = (n) => (n > 0 ? localStorage.setItem(PENDING_KEY, String(n)) : localStorage.removeItem(PENDING_KEY));

// 예전 버전의 "기기당 1번" 기록 정리 (게임이 저장된 상태를 읽기 전에 실행됩니다.)
// - 서버에 연결하지 못했는데도 "참여함"으로 적힌 기기는 빠진 1인분을 다시 보냅니다.
// - 이미 더해진 완성 화면을 다시 열었을 때 또 더해지지 않게 표시해 둡니다.
if (FIREBASE_CONFIG.apiKey) {
  if (localStorage.getItem(OLD_COUNTED_KEY) === '1') {
    if (Number(localStorage.getItem(LOCAL_KEY)) > 0) setPending(pending() + 1);
    try {
      const s = JSON.parse(localStorage.getItem('babsim-state-v1'));
      if (s && s.step === 5) localStorage.setItem('babsim-state-v1', JSON.stringify({ ...s, counted: true }));
    } catch {}
    localStorage.removeItem(OLD_COUNTED_KEY);
  }
  localStorage.removeItem(LOCAL_KEY);
}

async function request(url, options = {}) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), TIMEOUT_MS);
  try {
    const res = await fetch(url, { cache: 'no-store', ...options, signal: ctrl.signal });
    if (!res.ok && res.status !== 404) throw new Error(`Firestore ${res.status}`);
    return res;
  } finally {
    clearTimeout(timer);
  }
}

async function readCount() {
  const res = await request(HOST + DOC + KEY_PARAM);
  if (res.status === 404) return 0; // 아직 아무도 참여하지 않음
  const data = await res.json();
  return Number(data.fields?.count?.integerValue) || 0;
}

async function addOne() {
  const res = await request(`${HOST}${DB}:commit${KEY_PARAM}`, {
    method: 'POST',
    keepalive: true, // 완성 직후 화면을 닫아도 요청은 끝까지 보냅니다.
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      writes: [
        {
          update: { name: DOC, fields: {} },
          updateMask: { fieldPaths: [] },
          updateTransforms: [{ fieldPath: 'count', increment: { integerValue: '1' } }],
        },
      ],
    }),
  });
  if (!res.ok) throw new Error(`Firestore ${res.status}`);
}

async function refresh() {
  try {
    set(await readCount(), 'firebase');
  } catch (err) {
    console.warn('참여 숫자를 불러오지 못했습니다. 잠시 뒤 다시 시도합니다.', err);
    set(current, 'offline');
  }
}

// 아직 못 보낸 도시락을 하나씩 보냅니다.
async function flush() {
  if (sending) return;
  sending = true;
  try {
    while (pending() > 0) {
      await addOne();
      setPending(pending() - 1);
    }
  } catch (err) {
    console.warn('집계에 실패했습니다. 잠시 뒤 다시 시도합니다.', err);
  } finally {
    sending = false;
  }
}

async function sync() {
  await flush();
  await refresh();
}

function useLocal() {
  const fromUrl = new URLSearchParams(location.search).get('count');
  if (fromUrl !== null && !Number.isNaN(Number(fromUrl))) {
    localStorage.setItem(LOCAL_KEY, String(Number(fromUrl)));
  }
  set(Number(localStorage.getItem(LOCAL_KEY)) || 0, 'local');
}

export const ready = (async () => {
  if (!FIREBASE_CONFIG.apiKey) return useLocal();
  await sync();
  setInterval(() => document.visibilityState === 'visible' && sync(), POLL_MS);
  document.addEventListener('visibilitychange', () => document.visibilityState === 'visible' && sync());
  window.addEventListener('online', sync);
})();

// 도시락 완성 시 1인분 더하기 (완성할 때마다 부릅니다. 같은 기기에서 여러 번이어도 모두 더합니다.)
export async function addMine() {
  if (!FIREBASE_CONFIG.apiKey) {
    await ready;
    localStorage.setItem(LOCAL_KEY, String(current + 1));
    set(current + 1);
    return;
  }
  setPending(pending() + 1);
  await sync();
}
