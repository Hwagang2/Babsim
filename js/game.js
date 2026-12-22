import { GOAL, SHARE_URL, SHARE_TEXT, SHARE_TITLE, DONATE } from './config.js?v=20261222a';
import * as art from './art.js?v=20261222a';
import { QUIZ } from './quiz.js?v=20261222a';
import * as counter from './counter.js?v=20261222a';

/* ---------- 상태 (새로고침해도 이어서 할 수 있게 기기에 저장) ---------- */

const KEY = 'babsim-state-v1';
const fresh = () => ({
  step: 0, // 0 시작, 1 밥, 2 국, 3 퀴즈 반찬, 4 마지막 반찬, 5 완성
  pkg: 'bojagi',
  color: 'tomato',
  pattern: 'dots',
  stickers: [],
  message: '',
  from: '',
  riceType: 'plain',
  soupType: 'doenjang',
  rice: false,
  soup: false,
  quiz: 0,
  dishes: [],
  shared: false,
  reward: null,
  counted: false, // 이 도시락을 공동 목표에 더했는지 (새로고침으로 또 더해지지 않게)
});

let S = load();
function load() {
  try {
    return { ...fresh(), ...JSON.parse(localStorage.getItem(KEY) || '{}') };
  } catch {
    return fresh();
  }
}
const save = () => localStorage.setItem(KEY, JSON.stringify(S));

/* ---------- 도우미 ---------- */

const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
const screen = $('#screen');
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
// 받침에 따라 조사 고르기: josa('된장국', '이', '가') → '된장국이'
const josa = (word, withB, withoutB) => {
  const c = word.charCodeAt(word.length - 1) - 0xac00;
  return word + (c >= 0 && c <= 11171 && c % 28 ? withB : withoutB);
};
const foodPicks = (list, key, thumb) =>
  `<div class="food-picks">${list
    .map((f) => `<button class="food-pick" data-pick="${key}" data-val="${f.id}" aria-pressed="${S[key] === f.id}">${thumb(f.id)}<span>${f.name}</span></button>`)
    .join('')}</div>`;
function bindFoodPicks() {
  $$('[data-pick]').forEach(
    (b) =>
      (b.onclick = () => {
        S[b.dataset.pick] = b.dataset.val;
        save();
        $$(`[data-pick="${b.dataset.pick}"]`).forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      }),
  );
}
const esc = (s) =>
  String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

let toastTimer;
function toast(msg) {
  const el = $('#toast');
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 2400);
}

const shareUrl = () => SHARE_URL || location.origin + location.pathname;

async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    let ok = false;
    try {
      ok = document.execCommand('copy');
    } catch {}
    ta.remove();
    return ok;
  }
}

// 공유창을 열고, 실제로 공유(또는 복사)했으면 true
async function shareLink() {
  const url = shareUrl();
  if (navigator.share) {
    try {
      await navigator.share({ title: SHARE_TITLE, text: SHARE_TEXT, url });
      return true;
    } catch (err) {
      if (err && err.name === 'AbortError') return false; // 공유창을 닫음
    }
  }
  const ok = await copyText(`${SHARE_TEXT}\n${url}`);
  if (ok) toast('링크를 복사했어요! 친구에게 붙여 넣어 보내 주세요.');
  else toast('복사하지 못했어요. 주소창의 링크를 직접 보내 주세요.');
  return ok;
}

/* ---------- 공동 목표 ---------- */

function progressHTML(n) {
  const pct = Math.min(100, (n / GOAL) * 100);
  const mode = counter.getMode();
  const local = mode === 'local';
  return `<div class="meter">
    <div class="meter-head"><b>함께 채우는 ${GOAL}인분 도시락</b><span><strong>${n}</strong> / ${GOAL}인분</span></div>
    <div class="bar" role="progressbar" aria-valuemin="0" aria-valuemax="${GOAL}" aria-valuenow="${Math.min(n, GOAL)}"><i style="width:${pct}%"></i></div>
    ${local ? '<small class="note">미리보기 모드: 이 기기에서만 집계돼요</small>' : ''}
    ${mode === 'offline' ? '<small class="note">인터넷 연결이 불안정해요. 연결되면 자동으로 반영할게요.</small>' : ''}
  </div>`;
}

counter.onChange((n) => {
  $$('[data-progress]').forEach((el) => (el.innerHTML = progressHTML(n)));
  const title = $('#doneTitle');
  if (title) title.innerHTML = doneTitle(n);
});

/* ---------- 화면 ---------- */

const STEP_LABELS = ['밥', '국', '퀴즈 반찬', '마지막 반찬', '완성'];

function renderSteps() {
  const el = $('#steps');
  el.hidden = S.step === 0;
  $('#restart').hidden = S.step === 0;
  el.innerHTML = STEP_LABELS.map((label, i) => {
    const n = i + 1;
    const done = S.step > n || (S.step === 5 && n === 5) || (S.reward && S.step === n);
    const cls = done ? 'done' : S.step === n ? 'now' : '';
    return `<li class="${cls}"><span>${done ? '✓' : n}</span>${label}</li>`;
  }).join('');
}

function go(step) {
  S.step = step;
  S.reward = null;
  save();
  render();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function reward(item, title, desc, nextLabel, nextStep) {
  S.reward = { item, title, desc, nextLabel, nextStep };
  save();
  render();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function render() {
  renderSteps();
  if (S.reward) return renderReward();
  [renderIntro, renderRice, renderSoup, renderQuiz, renderShare, renderDone][S.step]();
}

/* 시작 */
function renderIntro() {
  const sample = { rice: true, soup: true, riceType: 'animal', soupType: 'kimchi', dishes: ['egg', 'sausage', 'tomato', 'spinach'] };
  screen.innerHTML = `<section class="intro hero">
    <p class="eyebrow">참여형 곽밥 완성 프로젝트</p>
    <h1 class="logo" aria-label="오늘의 곽밥을 부탁해!">
      <span class="l1">오늘의 곽밥을</span>
      <span class="l2">부탁해!</span>
    </h1>
    <div class="sign">
      <b>같이 도시락 쌀래요?</b>
      <p>조선학교 학생들을 위한 도시락을<br>함께 완성해 주세요.<br>여러분의 도시락이 모여 <em>${GOAL}인분</em>이 됩니다.</p>
    </div>
    <div class="stage tray float">${art.traySVG(sample)}</div>
    <a class="meter-link" href="status.html" aria-label="참여 현황 보기"><div data-progress></div></a>
    <div class="howto-box">
      <h3>▶ 참여 방법</h3>
      <ol class="howto">
        <li><b>밥</b><span>나만의 도시락 포장 꾸미기</span></li>
        <li><b>국</b><span>학생들에게 응원 메시지 남기기</span></li>
        <li><b>퀴즈 반찬</b><span>퀴즈 한 문제마다 반찬 하나</span></li>
        <li><b>마지막 반찬</b><span>친구에게 링크 공유하기</span></li>
      </ol>
    </div>
  </section>
  <div class="cta-spacer"></div>
  <div class="cta-bar"><button class="btn primary big" id="start"><i class="blink">▶</i> 도시락 만들기 시작</button></div>`;
  $('[data-progress]').innerHTML = progressHTML(counter.getCount());
  $('#start').onclick = () => go(1);
}

/* 보상(채워지는 장면) */
function renderReward() {
  const r = S.reward;
  screen.innerHTML = `<section class="card reward">
    <div class="stage tray">${art.traySVG(S, { highlight: r.item })}</div>
    <h2>${r.title}</h2>
    <p class="desc">${r.desc}</p>
    <button class="btn primary big" id="next">${r.nextLabel}</button>
  </section>`;
  $('#next').onclick = () => go(r.nextStep);
}

/* 1단계: 밥 = 포장 꾸미기 */
function optionChips(list, key) {
  return list
    .map((o) => `<button class="chip" data-key="${key}" data-val="${o.id}" aria-pressed="${S[key] === o.id}">${o.name}</button>`)
    .join('');
}

function renderRice() {
  const full = S.stickers.length >= art.MAX_STICKERS;
  screen.innerHTML = `<section class="card">
    <p class="kicker">1단계 · 밥 채우기</p>
    <h2>나만의 도시락 포장을<br>골라 꾸며 보세요</h2>
    <div class="stage wrap editor" id="stage">${art.wrapperSVG(S, { idp: 'ed' })}</div>
    <p class="hint">스티커는 끌어서 옮기고, 두 번 톡톡 누르면 지워져요.</p>
    <div class="field"><h3>포장</h3><div class="chips">${optionChips(art.PACKAGES, 'pkg')}</div></div>
    <div class="field"><h3>색</h3><div class="swatches">${art.COLORS.map(
      (c) => `<button class="swatch" data-key="color" data-val="${c.id}" aria-pressed="${S.color === c.id}" aria-label="${c.name}" style="--c:${c.hex}"></button>`,
    ).join('')}</div></div>
    <div class="field"><h3>무늬</h3><div class="chips">${optionChips(art.PATTERNS, 'pattern')}</div></div>
    <div class="field"><h3>스티커 <small>${S.stickers.length} / ${art.MAX_STICKERS}</small></h3>
      <div class="stickers">${art.STICKERS.map(
        (s) => `<button class="sticker-btn" data-sticker="${s.id}" ${full ? 'disabled' : ''} aria-label="${s.name} 붙이기"><svg viewBox="-26 -26 52 52" width="44" height="44">${art.stickerSVG(s.id)}</svg></button>`,
      ).join('')}</div>
      ${S.stickers.length ? '<button class="link" id="clearStickers">스티커 모두 떼기</button>' : ''}
    </div>
    <div class="field"><h3>어떤 밥을 담을까요?</h3>${foodPicks(art.RICES, 'riceType', art.riceThumb)}</div>
    <button class="btn primary big" id="done">이 포장으로 밥 채우기 🍚</button>
  </section>`;

  $$('[data-key]').forEach(
    (b) =>
      (b.onclick = () => {
        S[b.dataset.key] = b.dataset.val;
        save();
        renderRice();
      }),
  );
  $$('[data-sticker]').forEach(
    (b) =>
      (b.onclick = () => {
        if (S.stickers.length >= art.MAX_STICKERS) return;
        const n = S.stickers.length;
        const spot = STICKER_SPOTS[n % STICKER_SPOTS.length];
        S.stickers.push({ id: b.dataset.sticker, x: spot[0], y: spot[1] });
        save();
        renderRice();
      }),
  );
  const clear = $('#clearStickers');
  if (clear) clear.onclick = () => ((S.stickers = []), save(), renderRice());
  bindStickerDrag($('#stage'));
  bindFoodPicks();
  $('#done').onclick = () => {
    S.rice = true;
    const name = art.nameOf(art.RICES, S.riceType);
    reward('rice', `${josa(name, '을', '를')} 가득 채웠어요!`, '맛있는 밥이 도시락에 담겼어요. 이제 학생들을 위한 국을 준비해 볼까요?', '다음: 국 준비하기', 2);
  };
}

// 편지를 가리지 않는 자리부터 차례로 붙입니다.
const STICKER_SPOTS = [[52, 140], [308, 140], [52, 262], [308, 262], [100, 92], [260, 92]];

function toSvg(svg, e) {
  const p = svg.createSVGPoint();
  p.x = e.clientX;
  p.y = e.clientY;
  return p.matrixTransform(svg.getScreenCTM().inverse());
}

function bindStickerDrag(stage) {
  const svg = stage.querySelector('svg');
  let drag = null;
  const lastTap = {};
  svg.addEventListener('pointerdown', (e) => {
    const g = e.target.closest('.sticker');
    if (!g) return;
    const i = Number(g.dataset.i);
    const pt = toSvg(svg, e);
    drag = { i, g, dx: pt.x - S.stickers[i].x, dy: pt.y - S.stickers[i].y, sx: e.clientX, sy: e.clientY, moved: false };
    svg.setPointerCapture(e.pointerId);
    g.classList.add('dragging');
    e.preventDefault();
  });
  svg.addEventListener('pointermove', (e) => {
    if (!drag) return;
    const pt = toSvg(svg, e);
    const s = S.stickers[drag.i];
    s.x = clamp(pt.x - drag.dx, 22, 338);
    s.y = clamp(pt.y - drag.dy, 22, 296);
    drag.g.setAttribute('transform', `translate(${s.x.toFixed(1)} ${s.y.toFixed(1)})`);
    if (Math.hypot(e.clientX - drag.sx, e.clientY - drag.sy) > 6) drag.moved = true;
  });
  const end = () => {
    if (!drag) return;
    const { i, g, moved } = drag;
    g.classList.remove('dragging');
    drag = null;
    save();
    if (moved) return;
    const now = Date.now();
    if (lastTap[i] && now - lastTap[i] < 450) {
      S.stickers.splice(i, 1);
      save();
      renderRice();
      return;
    }
    lastTap[i] = now;
  };
  svg.addEventListener('pointerup', end);
  svg.addEventListener('pointercancel', end);
}

/* 2단계: 국 = 응원 메시지 */
const SUGGEST = ['오늘도 맛있게 먹고 힘내!', '너희를 늘 응원하고 있어!', '우리말로 꿈을 키워 가는 너희가 자랑스러워.'];

function renderSoup() {
  screen.innerHTML = `<section class="card">
    <p class="kicker">2단계 · 국 준비하기</p>
    <h2>학생들에게<br>응원 메시지를 남겨 주세요</h2>
    <p class="desc">남긴 메시지는 내 도시락 포장지에 편지처럼 새겨져요.<br>다른 사람에게는 보이지 않아요.</p>
    <div class="stage wrap" id="stage">${art.wrapperSVG(S, { idp: 'sp' })}</div>
    <label class="input">
      <span>응원 메시지</span>
      <textarea id="msg" maxlength="60" rows="3" placeholder="예) 오늘도 맛있게 먹고 힘내!">${esc(S.message)}</textarea>
      <small id="msgCount">${S.message.length} / 60</small>
    </label>
    <div class="chips suggest">${SUGGEST.map((t) => `<button class="chip" data-suggest="${esc(t)}">${esc(t)}</button>`).join('')}</div>
    <label class="input">
      <span>보내는 사람 <small>(선택)</small></span>
      <input id="from" maxlength="12" placeholder="익명의 친구" value="${esc(S.from)}">
    </label>
    <div class="field"><h3>어떤 국을 준비할까요?</h3>${foodPicks(art.SOUPS, 'soupType', art.soupThumb)}</div>
    <button class="btn primary big" id="done">편지 새기고 국 준비하기 🍲</button>
  </section>`;

  const msg = $('#msg');
  const from = $('#from');
  const btn = $('#done');
  const update = () => {
    S.message = msg.value;
    S.from = from.value;
    save();
    $('#stage').innerHTML = art.wrapperSVG(S, { idp: 'sp' });
    $('#msgCount').textContent = `${msg.value.length} / 60`;
    btn.disabled = msg.value.trim().length < 2;
  };
  msg.oninput = update;
  from.oninput = update;
  $$('[data-suggest]').forEach((b) => (b.onclick = () => ((msg.value = b.dataset.suggest), update())));
  btn.disabled = S.message.trim().length < 2;
  bindFoodPicks();
  btn.onclick = () => {
    S.soup = true;
    const name = art.nameOf(art.SOUPS, S.soupType);
    reward('soup', `따뜻한 ${josa(name, '이', '가')} 준비됐어요!`, '응원 편지가 포장지에 새겨졌어요. 이제 조선학교 퀴즈를 풀고, 한 문제마다 반찬을 하나씩 담아 볼까요?', '다음: 퀴즈 풀기', 3);
  };
}

/* 3단계: 퀴즈 반찬 = 한 문제 맞힐 때마다 반찬 하나 */
function renderQuiz() {
  // 문제를 하나 풀 때마다 반찬을 하나씩 고릅니다.
  if (S.dishes.length < Math.min(S.quiz, QUIZ.length)) return renderQuizDish();
  if (S.quiz >= QUIZ.length) return go(4);
  const Q = QUIZ[S.quiz];
  screen.innerHTML = `<section class="card">
    <p class="kicker">3단계 · 퀴즈 반찬</p>
    <h2>조선학교 퀴즈를 풀어 보세요</h2>
    <p class="desc">한 문제를 맞힐 때마다 반찬을 하나씩 담을 수 있어요.</p>
    <div class="quiz-progress">${QUIZ.map((_, i) => `<i class="${i < S.quiz ? 'done' : i === S.quiz ? 'now' : ''}"></i>`).join('')}<span>${S.quiz + 1} / ${QUIZ.length}</span></div>
    <div class="qcard">
      <p class="q">Q. ${esc(Q.q)}</p>
      <div class="options">${Q.options.map((o, i) => `<button class="opt" data-i="${i}">${esc(o)}</button>`).join('')}</div>
      <div class="feedback" id="fb" aria-live="polite"></div>
    </div>
  </section>`;
  $$('.opt').forEach(
    (b) =>
      (b.onclick = () => {
        const i = Number(b.dataset.i);
        const fb = $('#fb');
        if (i === Q.answer) {
          b.classList.add('correct');
          $$('.opt').forEach((x) => (x.disabled = true));
          fb.className = 'feedback ok';
          fb.innerHTML = `<b>정답이에요! 🎉</b><p>${esc(Q.explain)}</p><button class="btn primary" id="nextQ">${S.quiz + 1}번째 반찬 고르기</button>`;
          $('#nextQ').onclick = () => {
            S.quiz += 1;
            save();
            renderQuiz();
            window.scrollTo({ top: 0, behavior: 'smooth' });
          };
        } else {
          b.classList.add('wrong');
          b.disabled = true;
          fb.className = 'feedback no';
          fb.innerHTML = `<b>앗, 다시 골라 볼까요?</b>${Q.hint ? `<p>힌트: ${esc(Q.hint)}</p>` : ''}`;
        }
      }),
  );
}

// 반찬 12가지를 한 줄에 4개씩 3줄로 보여 줍니다. (already: 이미 담은 반찬)
function dishGrid(list, selected, already = []) {
  return `<div class="dishes">${list
    .map((d) =>
      already.includes(d.id)
        ? `<div class="dish in" aria-label="${d.name} (이미 담았어요)">${art.dishThumb(d.id)}<span>${d.name}</span><em>담았어요</em></div>`
        : `<button class="dish" data-dish="${d.id}" aria-pressed="${selected.includes(d.id)}">${art.dishThumb(d.id)}<span>${d.name}</span></button>`,
    )
    .join('')}</div>`;
}

function renderQuizDish() {
  const n = S.dishes.length; // 이번에 고를 반찬 순서 (0부터)
  let pick = null;
  const draw = () => {
    screen.innerHTML = `<section class="card">
      <p class="kicker">3단계 · 퀴즈 반찬 ${n + 1} / ${QUIZ.length}</p>
      <h2>${n + 1}번 문제를 맞혔어요!<br>반찬 하나를 골라 주세요</h2>
      ${dishGrid(art.DISHES, pick ? [pick] : [], S.dishes)}
      <button class="btn primary big" id="done" ${pick ? '' : 'disabled'}>이 반찬 담기</button>
    </section>`;
    $$('[data-dish]').forEach((b) => (b.onclick = () => ((pick = b.dataset.dish), draw())));
    $('#done').onclick = () => {
      S.dishes = [...S.dishes, pick];
      const name = art.DISHES.find((d) => d.id === pick).name;
      const last = S.dishes.length >= QUIZ.length;
      reward(
        `dish-${n}`,
        `${josa(name, '을', '를')} 담았어요!`,
        last ? '퀴즈를 모두 풀었어요! 이제 친구에게 링크를 보내고 마지막 반찬을 채워 볼까요?' : '다음 문제를 풀고 반찬을 하나 더 담아 볼까요?',
        last ? '다음: 마지막 반찬 채우기' : '다음 문제 풀기',
        last ? 4 : 3,
      );
    };
  };
  draw();
}

/* 4단계: 마지막 반찬 = 링크 공유 */
function renderShare() {
  if (S.shared) return renderMoreDishes();
  screen.innerHTML = `<section class="card">
    <p class="kicker">4단계 · 마지막 반찬</p>
    <h2>친구와 함께<br>도시락을 완성해요</h2>
    <div class="stage tray">${art.traySVG(S)}</div>
    <p class="desc">친구에게 함께 도시락을 완성하자는 메시지를 보내 주세요.<br>공유하면 <b>마지막 반찬</b>을 고를 수 있어요.</p>
    <div class="share-preview">
      <p>${esc(SHARE_TEXT)}</p>
      <small>${esc(shareUrl())}</small>
    </div>
    <button class="btn primary big" id="share">링크 공유하기 💌</button>
    <button class="btn ghost" id="copy">링크만 복사하기</button>
  </section>`;
  const unlock = () => {
    S.shared = true;
    save();
    toast('고마워요! 마지막 반찬이 도착했어요 🍱');
    renderShare();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  $('#share').onclick = async () => {
    if (await shareLink()) unlock();
  };
  $('#copy').onclick = async () => {
    if (await copyText(`${SHARE_TEXT}\n${shareUrl()}`)) {
      toast('링크를 복사했어요! 친구에게 붙여 넣어 보내 주세요.');
      setTimeout(unlock, 900);
    } else toast('복사하지 못했어요. 공유하기 버튼을 눌러 주세요.');
  };
}

function renderMoreDishes() {
  const need = Math.max(1, 4 - S.dishes.length); // 도시락 반찬 칸은 4개
  let picks = [];
  const draw = () => {
    screen.innerHTML = `<section class="card">
      <p class="kicker">4단계 · 마지막 반찬</p>
      <h2>마지막 반찬${need > 1 ? ` ${need}가지를` : '을'}<br>골라 주세요</h2>
      <p class="pick-count"><b>${picks.length}</b> / ${need}</p>
      ${dishGrid(art.DISHES, picks, S.dishes)}
      <button class="btn primary big" id="done" ${picks.length === need ? '' : 'disabled'}>도시락 완성하기 🍱</button>
    </section>`;
    $$('[data-dish]').forEach(
      (b) =>
        (b.onclick = () => {
          const id = b.dataset.dish;
          if (picks.includes(id)) picks = picks.filter((p) => p !== id);
          else if (need === 1) picks = [id];
          else if (picks.length < need) picks.push(id);
          else toast(`반찬은 ${need}가지까지 고를 수 있어요.`);
          draw();
        }),
    );
    $('#done').onclick = () => {
      S.dishes = [...S.dishes, ...picks].slice(0, 4);
      go(5);
    };
  };
  draw();
}

/* 5단계: 완성 */
function doneTitle(n) {
  return n >= GOAL ? `${GOAL}인분 도시락 완성!` : `내 도시락이<br>${GOAL}인분 도시락에 담겼어요!`;
}

function renderDone() {
  screen.innerHTML = `<section class="card done">
    <div class="stage closing">
      <div class="layer tray-layer">${art.traySVG(S)}</div>
      <div class="layer lid-layer">${art.wrapperSVG(S, { idp: 'dn' })}</div>
    </div>
    <div class="done-copy" id="doneCopy">
      <h2 id="doneTitle">${doneTitle(counter.getCount())}</h2>
      <div data-progress></div>
      <p class="thanks">함께해줘서 고마워요.<br>이 도시락이 실제로 전달될 수 있도록<br>함께하시겠어요?</p>
      <button class="btn primary big" id="donate">후원하기</button>
      <div class="row">
        <button class="btn ghost" id="saveImg">도시락 이미지 저장</button>
        <button class="btn ghost" id="reshare">친구에게 공유</button>
      </div>
      <a class="btn ghost" href="status.html">참여 현황 보기 📊</a>
      <button class="link" id="again">새 도시락 다시 만들기</button>
    </div>
  </section>`;
  $('[data-progress]').innerHTML = progressHTML(counter.getCount());
  if (!S.counted) {
    S.counted = true;
    save();
    counter.addMine();
  }
  $('#donate').onclick = openDonate;
  $('#saveImg').onclick = saveImage;
  $('#reshare').onclick = shareLink;
  $('#again').onclick = () => {
    if (!confirm('새 도시락을 처음부터 만들까요?\n(완성하면 공동 목표에 1인분이 또 더해져요)')) return;
    S = fresh();
    go(1);
  };
}

/* 후원 계좌 안내 (화면 위에 열리는 안내창) */
function openDonate() {
  const D = DONATE;
  const box = document.createElement('div');
  box.className = 'sheet-backdrop';
  box.innerHTML = `<div class="sheet" role="dialog" aria-modal="true" aria-labelledby="dTitle">
    <button class="sheet-close" aria-label="닫기">✕</button>
    <h2 id="dTitle">후원 계좌 안내</h2>
    <div class="account-card">
      <p class="bank">${esc(D.bankEn)} · ${esc(D.bank)}</p>
      <p class="acct">${esc(D.account)}</p>
      <p class="holder">예금주: ${esc(D.holder)}</p>
      <button class="btn green" id="copyAcct">📋 계좌번호 복사하기</button>
      ${D.qrImage ? `<figure class="qr"><img src="${esc(D.qrImage)}" alt="후원 계좌 QR코드"><figcaption>QR코드로 계좌 확인하기</figcaption></figure>` : ''}
    </div>
    <div class="usage">
      <h3>후원금은 어떻게 사용되나요?</h3>
      <p>보내주신 후원금은 조선학교 학생들을 위한 도시락 준비 및 전달 활동에 사용됩니다.</p>
      <p class="hl">후원금 사용 내역과 활동 결과는 밥심전심 인스타그램에서 확인하실 수 있습니다.</p>
      <a class="insta" href="${esc(D.instagram)}" target="_blank" rel="noopener">📷 밥심전심 인스타그램 바로가기</a>
    </div>
    <p class="voluntary">후원은 자율적으로 참여하실 수 있습니다.</p>
  </div>`;
  document.body.appendChild(box);
  document.body.classList.add('sheet-open');
  const close = () => {
    box.parentNode && box.parentNode.removeChild(box);
    document.body.classList.remove('sheet-open');
    document.removeEventListener('keydown', onKey);
  };
  const onKey = (e) => e.key === 'Escape' && close();
  document.addEventListener('keydown', onKey);
  box.addEventListener('click', (e) => e.target === box && close());
  $('.sheet-close', box).onclick = close;
  $('#copyAcct', box).onclick = async () => {
    // 은행 앱이 자동으로 알아보도록 "은행명 + 숫자만" 복사합니다.
    const ok = await copyText(`${D.bank} ${D.account.replace(/[^0-9]/g, '')}`);
    toast(ok ? '계좌번호를 복사했어요!' : '복사하지 못했어요. 계좌번호를 직접 적어 주세요.');
  };
  $('.sheet-close', box).focus();
}

/* 완성 도시락 이미지 저장 (인스타 스토리 인증용) */
function loadImg(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

async function saveImage() {
  try {
    await document.fonts.ready;
    const W = 360;
    const H = 450;
    const scale = 3;
    const c = document.createElement('canvas');
    c.width = W * scale;
    c.height = H * scale;
    const ctx = c.getContext('2d');
    ctx.scale(scale, scale);
    ctx.fillStyle = '#fff4e2';
    ctx.fillRect(0, 0, W, H);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#e8633a';
    ctx.font = 'bold 15px Galmuri11, Jua, sans-serif';
    ctx.fillText('조선학교 학생들을 위한', W / 2, 36);
    ctx.fillStyle = '#3b2a20';
    ctx.font = 'bold 26px Galmuri11, Jua, sans-serif';
    ctx.fillText('오늘의 곽밥을 부탁해!', W / 2, 66);

    const top = 84;
    const svg = art.wrapperSVG(S, { idp: 'ex', text: false });
    const img = await loadImg('data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg));
    ctx.drawImage(img, 0, top, 360, 320);
    // 편지 글씨는 화면과 같은 손글씨 글꼴로 따로 그립니다.
    ctx.save();
    ctx.translate(0, top);
    for (const t of art.letterTexts(S.message, S.from)) {
      ctx.font = `${t.weight} ${t.size}px ${art.LETTER_FONT}`;
      ctx.fillStyle = t.color;
      ctx.textAlign = t.anchor === 'end' ? 'right' : 'left';
      ctx.fillText(t.text, t.x, t.y);
    }
    ctx.restore();
    // 편지 글씨 위에 스티커가 오도록 스티커만 한 번 더 그립니다.
    if (S.stickers.length) {
      const sv = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 320">${S.stickers
        .map((s) => `<g transform="translate(${s.x} ${s.y})">${art.stickerSVG(s.id)}</g>`)
        .join('')}</svg>`;
      const si = await loadImg('data:image/svg+xml;charset=utf-8,' + encodeURIComponent(sv));
      ctx.drawImage(si, 0, top, 360, 320);
    }
    ctx.textAlign = 'center';
    ctx.fillStyle = '#9a6b4b';
    ctx.font = 'bold 13px Galmuri11, "Gowun Dodum", sans-serif';
    ctx.fillText('밥심전심 @babsimjeonsim', W / 2, H - 22);

    const blob = await new Promise((r) => c.toBlob(r, 'image/png'));
    const file = new File([blob], 'my-gwakbap.png', { type: 'image/png' });
    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      try {
        await navigator.share({ files: [file], title: SHARE_TITLE });
        return;
      } catch (err) {
        if (err && err.name === 'AbortError') return;
      }
    }
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'my-gwakbap.png';
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    toast('도시락 이미지를 저장했어요!');
  } catch (err) {
    console.error(err);
    toast('이미지를 만들지 못했어요. 화면을 캡처해 주세요.');
  }
}

/* ---------- 시작 ---------- */

$('#restart').onclick = () => {
  if (!confirm('처음 화면으로 돌아갈까요? 지금까지 꾸민 도시락은 지워져요.')) return;
  S = fresh();
  go(0);
};

render();
// 손글씨 글꼴이 늦게 도착하면 편지 줄바꿈을 다시 계산합니다.
document.fonts && document.fonts.ready.then(() => S.step > 0 && S.step !== 5 && !S.reward && render());
