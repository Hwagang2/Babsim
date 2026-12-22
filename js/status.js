// 참여 현황 페이지: 함께 채우는 152인분 도시락이 얼마나 찼는지 보여 줍니다.
import { GOAL, SHARE_TITLE } from './config.js?v=20261222a';
import * as art from './art.js?v=20261222a';
import * as counter from './counter.js?v=20261222a';

const $ = (sel) => document.querySelector(sel);
const screen = $('#screen');

// 진행률에 따라 큰 도시락이 채워지는 순서
const MILESTONES = [
  { pct: 25, label: '밥 채우기', icon: '🍚' },
  { pct: 50, label: '국 준비하기', icon: '🍲' },
  { pct: 75, label: '반찬 담기', icon: '🥚' },
  { pct: 100, label: '도시락 완성', icon: '🍱' },
];

function trayState(pct) {
  const dishesAll = ['egg', 'sausage', 'tomato', 'spinach'];
  const n = pct >= 100 ? 4 : pct >= 87.5 ? 3 : pct >= 75 ? 2 : pct >= 62.5 ? 1 : 0;
  return { rice: pct >= 25, soup: pct >= 50, riceType: 'animal', soupType: 'kimchi', dishes: dishesAll.slice(0, n) };
}

// 152칸 미니 도시락판 (12칸 × 13줄)
const COLS = 12;
const CELL = 30;
const PALETTE = art.COLORS.map((c) => c.hex);

function gridSVG(n, animate) {
  const rows = Math.ceil(GOAL / COLS);
  let cells = '';
  for (let i = 0; i < GOAL; i++) {
    const x = (i % COLS) * CELL;
    const y = Math.floor(i / COLS) * CELL;
    if (i < n) {
      const delay = Math.min(i * 12, 1400);
      cells += `<g class="cell on" style="animation-delay:${delay}ms;transform-origin:${x + CELL / 2}px ${y + CELL / 2}px">
        <use href="#mini" x="${x}" y="${y}" fill="${PALETTE[(i * 7) % PALETTE.length]}"/></g>`;
    } else {
      // 빈칸에는 몇 번째 도시락 자리인지 숫자를 적습니다.
      cells += `<rect x="${x + 3}" y="${y + 4}" width="${CELL - 6}" height="${CELL - 8}" rx="5" fill="#fffdf8" stroke="#e2cba6" stroke-width="1.5" stroke-dasharray="3 3"/>
        <text x="${x + CELL / 2}" y="${y + CELL / 2 + 3.6}" text-anchor="middle" font-family="Jua, sans-serif" font-size="${i + 1 >= 100 ? 9.5 : 10.5}" fill="${i === n ? '#e8633a' : '#c4a77d'}">${i + 1}</text>`;
    }
  }
  return `<svg viewBox="0 0 ${COLS * CELL} ${rows * CELL}" class="grid-svg ${animate ? 'animate' : ''}" role="img" aria-label="152칸 중 ${Math.min(n, GOAL)}칸 채워짐">
    <defs>
      <symbol id="mini" viewBox="0 0 30 30" width="30" height="30">
        <rect x="3" y="4" width="24" height="22" rx="5"/>
        <rect x="6" y="8" width="11" height="9" rx="2.5" fill="#fffdf6"/>
        <circle cx="22" cy="12.5" r="3.4" fill="#e7b46a"/>
        <rect x="6" y="19" width="5" height="4" rx="1.2" fill="#f7d154"/>
        <rect x="12.5" y="19" width="5" height="4" rx="1.2" fill="#6fb04f"/>
        <rect x="19" y="19" width="5" height="4" rx="1.2" fill="#d9573a"/>
      </symbol>
    </defs>
    ${cells}
  </svg>`;
}

function headline(n) {
  if (n >= GOAL) return `${GOAL}인분 도시락 완성!`;
  if (n === 0) return '첫 번째 도시락을<br>기다리고 있어요';
  return `지금까지 <em>${n}명</em>이<br>함께했어요`;
}

function subline(n) {
  if (n >= GOAL) return '함께해 주셔서 고마워요. 이제 실제 도시락 준비를 시작해요!';
  return `${GOAL}인분까지 <b>${GOAL - n}인분</b> 남았어요`;
}

let shown = -1;
let numberTimer;

function animateNumber(el, to) {
  clearInterval(numberTimer);
  const from = Number(el.dataset.v || 0);
  if (from === to) {
    el.textContent = to;
    return;
  }
  const steps = 24;
  let k = 0;
  numberTimer = setInterval(() => {
    k += 1;
    const v = Math.round(from + ((to - from) * k) / steps);
    el.textContent = v;
    el.dataset.v = v;
    if (k >= steps) clearInterval(numberTimer);
  }, 30);
}

function render(n) {
  const pct = Math.min(100, Math.floor((n / GOAL) * 100));
  const firstTime = shown < 0;
  shown = n;
  if (firstTime) {
    screen.innerHTML = `<section class="card status">
      <p class="kicker">함께 채우는 ${GOAL}인분 도시락</p>
      <h1 class="status-title" id="headline"></h1>
      <div class="big-tray">
        <div class="stage tray" id="tray"></div>
        <div class="pct-badge"><div class="pct-in"><b id="pct">0</b><span>%</span></div></div>
      </div>
      <div class="meter">
        <div class="meter-head"><b>참여한 도시락</b><span><strong id="num" data-v="0">0</strong> / ${GOAL}인분</span></div>
        <div class="bar"><i id="bar" style="width:0%"></i></div>
        <p class="status-sub" id="sub"></p>
        <small class="note" id="note" hidden>미리보기 모드: 이 기기에서만 집계돼요</small>
      </div>
      <ol class="milestones" id="milestones"></ol>
      <h2 class="grid-title">152인분 도시락판</h2>
      <p class="desc">도시락 하나가 완성될 때마다 한 칸씩 채워져요.</p>
      <div class="grid-wrap" id="grid"></div>
      <button class="btn ghost" id="share">참여 현황 공유하기</button>
    </section>
    <div class="cta-spacer"></div>
    <div class="cta-bar"><a class="btn primary big" href="./">나도 도시락 만들기 🍱</a></div>`;
    $('#share').onclick = shareStatus;
  }
  $('#headline').innerHTML = headline(n);
  $('#sub').innerHTML = subline(n);
  const mode = counter.getMode();
  $('#note').hidden = mode === 'firebase';
  $('#note').textContent = mode === 'local' ? '미리보기 모드: 이 기기에서만 집계돼요' : '인터넷 연결이 불안정해요. 연결되면 자동으로 반영할게요.';
  $('#tray').innerHTML = art.traySVG(trayState(pct));
  $('#grid').innerHTML = gridSVG(n, firstTime);
  $('#milestones').innerHTML = MILESTONES.map(
    (m) => `<li class="${pct >= m.pct ? 'done' : ''}"><span class="mi">${pct >= m.pct ? '✓' : m.icon}</span><b>${m.pct}%</b>${m.label}</li>`,
  ).join('');
  animateNumber($('#num'), n);
  const pctEl = $('#pct');
  const from = Number(pctEl.textContent) || 0;
  let k = 0;
  const t = setInterval(() => {
    k += 1;
    pctEl.textContent = Math.round(from + ((pct - from) * k) / 24);
    if (k >= 24) clearInterval(t);
  }, 30);
  requestAnimationFrame(() => ($('#bar').style.width = `${(Math.min(n, GOAL) / GOAL) * 100}%`));
}

let toastTimer;
function toast(msg) {
  const el = $('#toast');
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 2400);
}

async function shareStatus() {
  const n = counter.getCount();
  const text = `152인분 도시락이 지금 ${Math.min(100, Math.floor((n / GOAL) * 100))}% 채워졌어요! 조선학교 학생들을 위한 도시락을 함께 완성해 주세요 🍱`;
  const url = location.origin + location.pathname.replace(/status\.html$/, '');
  if (navigator.share) {
    try {
      await navigator.share({ title: SHARE_TITLE, text, url });
      return;
    } catch (err) {
      if (err && err.name === 'AbortError') return;
    }
  }
  try {
    await navigator.clipboard.writeText(`${text}\n${url}`);
    toast('링크를 복사했어요! 친구에게 붙여 넣어 보내 주세요.');
  } catch {
    toast('복사하지 못했어요. 주소창의 링크를 직접 보내 주세요.');
  }
}

screen.innerHTML = '<section class="card status loading"><p>도시락판을 불러오는 중이에요…</p></section>';
counter.ready.then(() => counter.onChange(render));
