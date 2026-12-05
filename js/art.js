// Claude가 코드로 그린 임시 일러스트(SVG)입니다.
// 나중에 팀 일러스트가 준비되면 이 파일의 그림 함수를 이미지로 바꾸면 됩니다.

export const PACKAGES = [
  { id: 'bojagi', name: '보자기' },
  { id: 'paper', name: '종이 상자' },
  { id: 'wood', name: '나무 도시락' },
];

export const COLORS = [
  { id: 'tomato', name: '다홍', hex: '#e8633a' },
  { id: 'mustard', name: '노랑', hex: '#f0b93a' },
  { id: 'leaf', name: '연두', hex: '#7fb85e' },
  { id: 'sky', name: '하늘', hex: '#5fa8d3' },
  { id: 'pink', name: '분홍', hex: '#ee8fa8' },
  { id: 'navy', name: '남색', hex: '#3d4f8c' },
];

export const PATTERNS = [
  { id: 'none', name: '무늬 없음' },
  { id: 'dots', name: '물방울' },
  { id: 'stripes', name: '줄무늬' },
  { id: 'flowers', name: '꽃' },
  { id: 'check', name: '체크' },
];

export const STICKERS = [
  { id: 'heart', name: '하트' },
  { id: 'star', name: '별' },
  { id: 'flower', name: '꽃' },
  { id: 'sprout', name: '새싹' },
  { id: 'sun', name: '해' },
  { id: 'riceball', name: '주먹밥' },
];

export const DISHES = [
  { id: 'egg', name: '계란말이' },
  { id: 'kimchi', name: '김치' },
  { id: 'spinach', name: '시금치나물' },
  { id: 'bulgogi', name: '불고기' },
  { id: 'anchovy', name: '멸치볶음' },
  { id: 'tteokgalbi', name: '떡갈비' },
  { id: 'lotus', name: '연근조림' },
  { id: 'beans', name: '콩자반' },
  { id: 'sausage', name: '문어소시지' },
  { id: 'tomato', name: '방울토마토' },
];

export const LETTER_FONT = "'Gaegu', 'Nanum Pen Script', cursive";
export const MAX_STICKERS = 6;

/* ---------- 도우미 ---------- */

const colorHex = (id) => (COLORS.find((c) => c.id === id) || COLORS[0]).hex;

function mix(hex, t, to = '#000000') {
  const p = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const a = p(hex);
  const b = p(to);
  return '#' + a.map((v, i) => Math.round(v + (b[i] - v) * t).toString(16).padStart(2, '0')).join('');
}

function rng(seed) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const esc = (s) =>
  String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

/* ---------- 무늬 ---------- */

function patternDef(id, pattern) {
  const ink = 'rgba(255,255,255,0.55)';
  switch (pattern) {
    case 'dots':
      return `<pattern id="${id}" width="24" height="24" patternUnits="userSpaceOnUse">
        <circle cx="6" cy="6" r="3.4" fill="${ink}"/><circle cx="18" cy="18" r="3.4" fill="${ink}"/></pattern>`;
    case 'stripes':
      return `<pattern id="${id}" width="18" height="18" patternUnits="userSpaceOnUse" patternTransform="rotate(35)">
        <rect width="7" height="18" fill="${ink}"/></pattern>`;
    case 'flowers': {
      const petals = [0, 72, 144, 216, 288]
        .map((a) => {
          const r = (a * Math.PI) / 180;
          return `<circle cx="${15 + Math.cos(r) * 4.5}" cy="${15 + Math.sin(r) * 4.5}" r="3.4" fill="${ink}"/>`;
        })
        .join('');
      return `<pattern id="${id}" width="30" height="30" patternUnits="userSpaceOnUse">${petals}
        <circle cx="15" cy="15" r="2.3" fill="rgba(255,230,120,0.9)"/></pattern>`;
    }
    case 'check':
      return `<pattern id="${id}" width="28" height="28" patternUnits="userSpaceOnUse">
        <rect width="14" height="28" fill="rgba(255,255,255,0.28)"/><rect width="28" height="14" fill="rgba(255,255,255,0.28)"/></pattern>`;
    default:
      return '';
  }
}

/* ---------- 스티커 ---------- */

export function stickerSVG(id) {
  const o = 'stroke="#fff" stroke-width="3" stroke-linejoin="round"';
  let g = '';
  switch (id) {
    case 'heart':
      g = `<path transform="scale(1.25)" d="M0 12 C-22 -2 -16 -20 -6 -18 C-2 -17 0 -13 0 -11 C0 -13 2 -17 6 -18 C16 -20 22 -2 0 12Z" fill="#e8485e" ${o}/>`;
      break;
    case 'star': {
      const pts = [];
      for (let i = 0; i < 10; i++) {
        const r = i % 2 ? 9 : 20;
        const a = (Math.PI / 5) * i - Math.PI / 2;
        pts.push(`${(Math.cos(a) * r).toFixed(1)},${(Math.sin(a) * r).toFixed(1)}`);
      }
      g = `<polygon points="${pts.join(' ')}" fill="#ffcc33" ${o}/>`;
      break;
    }
    case 'flower':
      g =
        [0, 72, 144, 216, 288]
          .map((a) => {
            const r = (a * Math.PI) / 180;
            return `<circle cx="${(Math.cos(r) * 10).toFixed(1)}" cy="${(Math.sin(r) * 10).toFixed(1)}" r="9" fill="#ff9fbf" stroke="#fff" stroke-width="2.5"/>`;
          })
          .join('') + `<circle r="6.5" fill="#ffd84d" stroke="#fff" stroke-width="2"/>`;
      break;
    case 'sprout':
      g = `<path d="M0 18 L0 -2" stroke="#fff" stroke-width="9" stroke-linecap="round"/>
        <path d="M0 18 L0 -2" stroke="#4c9a3c" stroke-width="4" stroke-linecap="round"/>
        <ellipse cx="-9" cy="-8" rx="11" ry="6.5" transform="rotate(-25 -9 -8)" fill="#79c25a" ${o}/>
        <ellipse cx="9" cy="-12" rx="11" ry="6.5" transform="rotate(25 9 -12)" fill="#8fd16b" ${o}/>`;
      break;
    case 'sun':
      g =
        `<circle r="21" fill="#fff"/>` +
        Array.from({ length: 8 }, (_, i) => {
          const a = (Math.PI / 4) * i;
          return `<line x1="${(Math.cos(a) * 14).toFixed(1)}" y1="${(Math.sin(a) * 14).toFixed(1)}" x2="${(Math.cos(a) * 20).toFixed(1)}" y2="${(Math.sin(a) * 20).toFixed(1)}" stroke="#ffb84d" stroke-width="4" stroke-linecap="round"/>`;
        }).join('') +
        `<circle r="11" fill="#ff9d2e"/><circle cx="-4" cy="-2" r="1.6" fill="#7a3d10"/><circle cx="4" cy="-2" r="1.6" fill="#7a3d10"/>
        <path d="M-4 3 Q0 7 4 3" stroke="#7a3d10" stroke-width="1.6" fill="none" stroke-linecap="round"/>`;
      break;
    case 'riceball':
      g = `<path d="M0 -19 C6 -19 22 8 18 14 C15 19 -15 19 -18 14 C-22 8 -6 -19 0 -19Z" fill="#fffdf7" stroke="#fff" stroke-width="3"/>
        <path d="M0 -19 C6 -19 22 8 18 14 C15 19 -15 19 -18 14 C-22 8 -6 -19 0 -19Z" fill="none" stroke="#e2d8c4" stroke-width="1.5"/>
        <rect x="-9" y="3" width="18" height="15" rx="2" fill="#2f3a2c"/>
        <circle cx="-5" cy="-5" r="1.5" fill="#5a4a3a"/><circle cx="5" cy="-5" r="1.5" fill="#5a4a3a"/>`;
      break;
  }
  return `<circle r="24" fill="transparent"/>${g}`;
}

/* ---------- 응원 편지 (포장지에 새기는 글) ---------- */

export const LETTER = { x: 70, y: 120, w: 220, h: 168, pad: 16 };

const measureCtx = document.createElement('canvas').getContext('2d');

function wrap(text, maxW, font) {
  measureCtx.font = font;
  const W = (s) => measureCtx.measureText(s).width;
  const lines = [];
  for (const para of text.split(/\n/)) {
    let line = '';
    for (const word of para.split(' ')) {
      const cand = line ? `${line} ${word}` : word;
      if (W(cand) <= maxW) {
        line = cand;
        continue;
      }
      if (line) lines.push(line);
      let w = word;
      while (W(w) > maxW && w.length > 1) {
        let i = 1;
        while (i < w.length && W(w.slice(0, i + 1)) <= maxW) i++;
        lines.push(w.slice(0, i));
        w = w.slice(i);
      }
      line = w;
    }
    lines.push(line);
  }
  return lines;
}

// 편지에 들어갈 글자들의 위치 목록. 화면(SVG)과 저장 이미지(캔버스)가 같은 목록을 씁니다.
export function letterTexts(message, from) {
  const L = LETTER;
  const text = (message || '').trim();
  const out = [{ text: 'To. 조선학교 친구들에게', x: L.x + L.pad, y: L.y + 30, size: 16, color: '#9a6b4b', weight: 700, anchor: 'start' }];
  const top = L.y + 44;
  const bottom = L.y + L.h - 34;
  const maxW = L.w - L.pad * 2;
  let layout = null;
  for (const size of [20, 18, 16, 14, 12]) {
    const lh = Math.round(size * 1.3);
    const lines = wrap(text, maxW, `${size}px ${LETTER_FONT}`);
    layout = { size, lh, lines };
    if (lines.length * lh <= bottom - top) break;
  }
  const maxLines = Math.floor((bottom - top) / layout.lh);
  layout.lines.slice(0, maxLines).forEach((line, i) => {
    out.push({ text: line, x: L.x + L.pad, y: top + layout.size + i * layout.lh, size: layout.size, color: '#3b2a20', weight: 400, anchor: 'start' });
  });
  out.push({
    text: `From. ${(from || '').trim() || '익명의 친구'}`,
    x: L.x + L.w - L.pad,
    y: L.y + L.h - 14,
    size: 16,
    color: '#9a6b4b',
    weight: 700,
    anchor: 'end',
  });
  return out;
}

function letterSVG(S, o) {
  const L = LETTER;
  const lines = [];
  for (let y = L.y + 62; y < L.y + L.h - 30; y += 24) {
    lines.push(`<line x1="${L.x + 14}" y1="${y + 6}" x2="${L.x + L.w - 14}" y2="${y + 6}" stroke="#efe4cf" stroke-width="1"/>`);
  }
  let text = '';
  if (o.text !== false) {
    if ((S.message || '').trim()) {
      text = letterTexts(S.message, S.from)
        .map(
          (t) =>
            `<text x="${t.x}" y="${t.y}" font-family="${LETTER_FONT.replace(/'/g, '')}" font-size="${t.size}" font-weight="${t.weight}" fill="${t.color}" text-anchor="${t.anchor}">${esc(t.text)}</text>`,
        )
        .join('');
    } else {
      text = `<text x="${L.x + L.w / 2}" y="${L.y + L.h / 2 + 4}" font-family="${LETTER_FONT.replace(/'/g, '')}" font-size="18" fill="#c4b39a" text-anchor="middle">응원 편지가 여기에 새겨져요</text>
        <text x="${L.x + L.w / 2}" y="${L.y + L.h / 2 + 30}" font-size="18" text-anchor="middle">✉️</text>`;
    }
  }
  return `<g class="letter">
    <rect x="${L.x + 3}" y="${L.y + 4}" width="${L.w}" height="${L.h}" rx="6" fill="#000" opacity=".12"/>
    <rect x="${L.x}" y="${L.y}" width="${L.w}" height="${L.h}" rx="6" fill="#fffaf0" stroke="#eadfc8"/>
    ${lines.join('')}
    <rect x="160" y="111" width="40" height="16" rx="2" fill="#f6e3a8" opacity=".9" transform="rotate(-4 180 119)"/>
    ${text}
  </g>`;
}

/* ---------- 도시락 포장 (꾸민 포장지) ---------- */

export function wrapperSVG(S, o = {}) {
  const p = o.idp || 'w';
  const base = colorHex(S.color);
  const dark = mix(base, 0.3);
  const hasPat = S.pattern && S.pattern !== 'none';
  const pat = hasPat ? `url(#${p}-pat)` : 'none';
  const both = (shape) => shape.replace('FILL', base) + (hasPat ? shape.replace('FILL', pat) : '');

  let body = '';
  if (S.pkg === 'paper') {
    body = `
      ${both('<rect x="30" y="80" width="300" height="220" rx="12" fill="FILL"/>')}
      ${both('<rect x="22" y="66" width="316" height="44" rx="10" fill="FILL"/>')}
      <rect x="30" y="110" width="300" height="8" fill="${dark}" opacity=".15"/>
      <rect x="166" y="66" width="28" height="234" fill="#fffaf0" opacity=".95"/>
      <path d="M180 66 C158 40 130 46 138 64 C144 78 166 74 180 66Z" fill="#fffaf0" stroke="#eadcc6" stroke-width="2"/>
      <path d="M180 66 C202 40 230 46 222 64 C216 78 194 74 180 66Z" fill="#fffaf0" stroke="#eadcc6" stroke-width="2"/>
      <circle cx="180" cy="66" r="8" fill="#fffaf0" stroke="#eadcc6" stroke-width="2"/>`;
  } else if (S.pkg === 'wood') {
    const grain = [100, 150, 200, 250, 285]
      .map((y, i) => `<path d="M34 ${y} C100 ${y - 10 + i * 3} 160 ${y + 12} 220 ${y - 2} S310 ${y + 8} 326 ${y - 4}" stroke="#a6743d" stroke-width="2" fill="none" opacity=".45"/>`)
      .join('');
    body = `
      <rect x="30" y="70" width="300" height="230" rx="22" fill="#c8965f"/>
      ${grain}
      <rect x="42" y="82" width="276" height="206" rx="14" fill="none" stroke="#a6743d" stroke-width="3" opacity=".55"/>
      ${both('<rect x="30" y="92" width="300" height="18" fill="FILL"/>')}
      <rect x="168" y="84" width="24" height="34" rx="6" fill="${dark}"/>`;
  } else {
    // 보자기
    const cloth = 'M44 74 L316 74 Q330 76 328 92 L334 284 Q334 300 318 300 L42 300 Q26 300 26 284 L32 92 Q30 76 44 74Z';
    body = `
      ${both(`<path d="${cloth}" fill="FILL"/>`)}
      <path d="M40 298 L152 190 M320 298 L208 190 M34 92 L140 150 M326 92 L220 150" stroke="${dark}" stroke-width="3" stroke-linecap="round" opacity=".22" fill="none"/>
      ${both('<path d="M180 76 C150 72 112 50 124 22 C136 2 168 30 180 64Z" fill="FILL"/>')}
      ${both('<path d="M180 76 C210 72 248 50 236 22 C224 2 192 30 180 64Z" fill="FILL"/>')}
      ${both('<path d="M168 82 Q150 104 132 112 L150 120 Q170 108 180 86Z" fill="FILL"/>')}
      ${both('<path d="M192 82 Q210 104 228 112 L210 120 Q190 108 180 86Z" fill="FILL"/>')}
      <ellipse cx="180" cy="74" rx="22" ry="15" fill="${dark}"/>
      <path d="M164 70 Q180 62 196 70" stroke="${mix(base, 0.25, '#ffffff')}" stroke-width="3" fill="none" opacity=".6"/>`;
  }

  const stickers = (S.stickers || [])
    .map((s, i) => `<g class="sticker" data-i="${i}" transform="translate(${s.x.toFixed(1)} ${s.y.toFixed(1)})">${stickerSVG(s.id)}</g>`)
    .join('');

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 320" class="wrapper-svg" role="img" aria-label="꾸민 도시락 포장">
    <defs>${hasPat ? patternDef(`${p}-pat`, S.pattern) : ''}</defs>
    <ellipse cx="180" cy="306" rx="150" ry="10" fill="#000" opacity=".08"/>
    ${body}
    ${letterSVG(S, o)}
    <g class="stickers">${stickers}</g>
  </svg>`;
}

/* ---------- 반찬 ---------- */

export function dishSVG(id) {
  const r = rng(id.length * 97 + id.charCodeAt(0));
  switch (id) {
    case 'egg':
      return [-21, 0, 21]
        .map(
          (dx) => `<g transform="translate(${dx} 0)"><rect x="-10" y="-22" width="20" height="44" rx="8" fill="#f7d154" stroke="#e0a92e" stroke-width="1.5"/>
          <path d="M-4 -4 q5 -4 7 1 q2 6 -4 7 q-5 0 -4 -5" fill="none" stroke="#e39a2b" stroke-width="1.6"/>
          <circle cx="3" cy="-14" r="1.4" fill="#e66a3a"/><circle cx="-3" cy="14" r="1.4" fill="#5fa04a"/></g>`,
        )
        .join('');
    case 'kimchi':
      return Array.from({ length: 6 }, (_, i) => {
        const a = r() * 360;
        const x = (r() - 0.5) * 34;
        const y = (r() - 0.5) * 30;
        return `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${a.toFixed(0)})">
          <path d="M-15 -6 Q0 -17 15 -6 Q8 9 -15 6Z" fill="${i % 2 ? '#d84a2c' : '#e2603a'}"/>
          <path d="M-10 -1 Q0 -7 10 -2" stroke="#f6b896" stroke-width="3.5" fill="none" stroke-linecap="round"/></g>`;
      }).join('');
    case 'spinach':
      return (
        Array.from({ length: 6 }, (_, i) => {
          const y = -18 + i * 7;
          return `<path d="M-24 ${y} q7 -9 14 -2 t14 -1 t16 1" stroke="${i % 2 ? '#3f8f35' : '#5aa845'}" stroke-width="7" fill="none" stroke-linecap="round"/>`;
        }).join('') +
        Array.from({ length: 10 }, () => `<ellipse cx="${((r() - 0.5) * 44).toFixed(1)}" cy="${((r() - 0.5) * 40).toFixed(1)}" rx="1.6" ry="1" fill="#f3e6c4"/>`).join('')
      );
    case 'bulgogi':
      return (
        Array.from({ length: 5 }, () => {
          const x = (r() - 0.5) * 30;
          const y = (r() - 0.5) * 30;
          const a = r() * 180;
          return `<path transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${a.toFixed(0)})" d="M-16 -5 Q-8 -11 0 -5 T16 -5 L16 4 Q8 -2 0 4 T-16 4Z" fill="#7b3f22" stroke="#5a2b14" stroke-width="1"/>`;
        }).join('') +
        `<path d="M-18 10 Q-6 4 6 12" stroke="#f2e2c0" stroke-width="3" fill="none" stroke-linecap="round"/>
         <path d="M2 -16 Q12 -10 20 -16" stroke="#f2e2c0" stroke-width="3" fill="none" stroke-linecap="round"/>
         <rect x="-6" y="-2" width="6" height="3" fill="#5aa845"/><rect x="10" y="8" width="6" height="3" fill="#5aa845"/>`
      );
    case 'anchovy':
      return Array.from({ length: 16 }, () => {
        const x = (r() - 0.5) * 44;
        const y = (r() - 0.5) * 40;
        const a = r() * 360;
        return `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${a.toFixed(0)})"><path d="M-7 0 Q0 -4 7 0" stroke="#c49a5a" stroke-width="3" fill="none" stroke-linecap="round"/><circle cx="-6" cy="-0.5" r="1" fill="#4a3420"/></g>`;
      }).join('');
    case 'tteokgalbi':
      return [-12, 12]
        .map(
          (dy, i) => `<g transform="translate(${i ? 6 : -6} ${dy})"><ellipse rx="19" ry="11" fill="#6e3720" stroke="#4a2414" stroke-width="1.5"/>
          <path d="M-10 -5 L-4 5 M-2 -6 L4 6 M6 -5 L12 4" stroke="#4a2414" stroke-width="2" stroke-linecap="round"/>
          <ellipse cx="-6" cy="-2" rx="2" ry="1.2" fill="#f7ecd2"/><ellipse cx="7" cy="1" rx="2" ry="1.2" fill="#f7ecd2"/></g>`,
        )
        .join('');
    case 'lotus':
      return [
        [-11, -10],
        [12, 10],
      ]
        .map(
          ([x, y]) => `<g transform="translate(${x} ${y})"><circle r="16" fill="#b8813f" stroke="#8a5a26" stroke-width="2"/>
          ${[0, 60, 120, 180, 240, 300]
            .map((a) => {
              const t = (a * Math.PI) / 180;
              return `<circle cx="${(Math.cos(t) * 9).toFixed(1)}" cy="${(Math.sin(t) * 9).toFixed(1)}" r="3" fill="#6b4220"/>`;
            })
            .join('')}<circle r="3" fill="#6b4220"/></g>`,
        )
        .join('');
    case 'beans':
      return Array.from({ length: 20 }, () => {
        const x = (r() - 0.5) * 44;
        const y = (r() - 0.5) * 40;
        return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="4.6" fill="#2a2020"/><circle cx="${(x - 1.5).toFixed(1)}" cy="${(y - 1.6).toFixed(1)}" r="1.2" fill="#fff" opacity=".6"/>`;
      }).join('');
    case 'sausage':
      return [[-13, -4, -10], [13, 4, 10]]
        .map(
          ([x, y, rot]) => `<g transform="translate(${x} ${y}) rotate(${rot})">
          ${[-9, -3, 3, 9].map((lx) => `<path d="M${lx} 4 q${lx > 0 ? 3 : -3} 10 ${lx > 0 ? 6 : -6} 12" stroke="#e8553f" stroke-width="4.5" fill="none" stroke-linecap="round"/>`).join('')}
          <path d="M-12 6 C-12 -16 12 -16 12 6 Z" fill="#e8553f"/>
          <circle cx="-4" cy="-3" r="1.8" fill="#2a1a12"/><circle cx="4" cy="-3" r="1.8" fill="#2a1a12"/>
          <ellipse cx="-7.5" cy="1.5" rx="2.4" ry="1.4" fill="#ffb3a8"/><ellipse cx="7.5" cy="1.5" rx="2.4" ry="1.4" fill="#ffb3a8"/>
          <path d="M-5 -10 q3 -2 6 0" stroke="#ff9a85" stroke-width="2" fill="none" stroke-linecap="round"/></g>`,
        )
        .join('');
    case 'tomato':
      return [[-13, -9], [12, -6], [0, 13]]
        .map(
          ([x, y]) => `<g transform="translate(${x} ${y})"><circle r="12" fill="#e8382c"/><ellipse cx="-4" cy="-4" rx="3.5" ry="2.5" fill="#fff" opacity=".55"/>
          <path d="M0 -12 l-5 -3 M0 -12 l5 -3 M0 -12 l0 -5 M0 -12 l-6 1 M0 -12 l6 1" stroke="#3f8f35" stroke-width="2.4" stroke-linecap="round"/></g>`,
        )
        .join('');
    default:
      return '';
  }
}

export function dishThumb(id) {
  return `<svg viewBox="-36 -36 72 72" class="thumb-svg" aria-hidden="true"><defs>${OUTLINE_FILTER}</defs><rect x="-34" y="-34" width="68" height="68" rx="14" fill="#fff6e4"/><g filter="url(#ol)">${dishSVG(id)}</g></svg>`;
}

/* ---------- 도시락 (속) ---------- */

export const RICES = [
  { id: 'plain', name: '쌀밥' },
  { id: 'kimbap', name: '김밥' },
  { id: 'riceball', name: '주먹밥' },
  { id: 'animal', name: '동물모양 밥' },
];

export const SOUPS = [
  { id: 'doenjang', name: '된장국' },
  { id: 'kimchi', name: '김치찌개' },
  { id: 'miyeok', name: '미역국' },
  { id: 'egg', name: '계란국' },
];

export const nameOf = (list, id) => (list.find((x) => x.id === id) || list[0]).name;

// 고전 게임 스프라이트처럼 음식마다 진한 테두리를 둘러 주는 필터
const OUTLINE_FILTER = `<filter id="ol" x="-15%" y="-15%" width="130%" height="130%">
  <feMorphology in="SourceAlpha" operator="dilate" radius="1.5" result="d"/>
  <feFlood flood-color="#4a2e1c"/><feComposite in2="d" operator="in" result="o"/>
  <feMerge><feMergeNode in="o"/><feMergeNode in="SourceGraphic"/></feMerge></filter>`;

function grainsIn(r, cx, cy, rx, ry, n, size = 1) {
  let g = '';
  for (let i = 0; i < n; i++) {
    const a = r() * Math.PI * 2;
    const d = Math.sqrt(r()) * 0.92;
    const x = cx + Math.cos(a) * d * rx;
    const y = cy + Math.sin(a) * d * ry;
    g += `<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="${(2.6 * size).toFixed(1)}" ry="${(1.5 * size).toFixed(1)}" transform="rotate(${(r() * 180).toFixed(0)} ${x.toFixed(1)} ${y.toFixed(1)})" fill="#fff" stroke="#e6dcc8" stroke-width=".5"/>`;
  }
  return g;
}

// 상추 바닥 (김밥·주먹밥·동물모양 밥 아래)
function lettuce(x, y, w, h) {
  let s = `<rect x="${x + 6}" y="${y + 6}" width="${w - 12}" height="${h - 12}" rx="10" fill="#7cc254"/>`;
  const step = 16;
  for (let px = x + 10; px <= x + w - 10; px += step) {
    s += `<circle cx="${px}" cy="${y + 10}" r="10" fill="#8fd162"/><circle cx="${px}" cy="${y + h - 10}" r="10" fill="#6fb548"/>`;
  }
  for (let py = y + 22; py <= y + h - 22; py += step) {
    s += `<circle cx="${x + 10}" cy="${py}" r="10" fill="#86ca5b"/><circle cx="${x + w - 10}" cy="${py}" r="10" fill="#79bf51"/>`;
  }
  return s;
}

const riceCache = {};
function riceArt(type) {
  if (riceCache[type]) return riceCache[type];
  const r = rng(7 + type.length);
  const X = 26, Y = 26, W = 186, H = 126, cx = 119, cy = 89;
  let body = '';
  if (type === 'kimbap') {
    body = lettuce(X, Y, W, H);
    const pos = [];
    for (let row = 0; row < 2; row++) for (let i = 0; i < 4; i++) pos.push([54 + i * 43, 64 + row * 48]);
    body += `<g filter="url(#ol)">` + pos.map(([x, y], k) => {
      const fill = [
        `<rect x="${x - 4}" y="${y - 9}" width="8" height="5" rx="1" fill="#ffd34d"/>`,
        `<rect x="${x - 9}" y="${y - 3}" width="7" height="6" rx="1" fill="#f08a3c"/>`,
        `<rect x="${x + 2}" y="${y - 3}" width="7" height="6" rx="1" fill="#4f9a3a"/>`,
        `<rect x="${x - 4}" y="${y + 4}" width="8" height="5" rx="1" fill="#f3a3a3"/>`,
        `<rect x="${x - 2}" y="${y - 2}" width="4" height="4" fill="#a8743c"/>`,
      ].join('');
      return `<g transform="rotate(${(k % 2 ? 6 : -5)} ${x} ${y})"><circle cx="${x}" cy="${y}" r="20" fill="#1f2a1c"/><circle cx="${x}" cy="${y}" r="16.5" fill="#fffdf7"/>${grainsIn(r, x, y, 14, 14, 16, 0.8)}${fill}</g>`;
    }).join('') + `</g>`;
  } else if (type === 'riceball') {
    body = lettuce(X, Y, W, H);
    const balls = [[66, 96, -8], [119, 84, 0], [172, 96, 8]];
    body += `<g filter="url(#ol)">` + balls.map(([x, y, rot], k) => `<g transform="rotate(${rot} ${x} ${y})">
      <path d="M${x} ${y - 34} C${x + 8} ${y - 34} ${x + 34} ${y + 16} ${x + 28} ${y + 26} C${x + 24} ${y + 33} ${x - 24} ${y + 33} ${x - 28} ${y + 26} C${x - 34} ${y + 16} ${x - 8} ${y - 34} ${x} ${y - 34}Z" fill="#fffdf7"/>
      ${grainsIn(r, x, y + 6, 20, 18, 22)}
      <rect x="${x - 14}" y="${y + 8}" width="28" height="24" rx="3" fill="#25331f"/>
      <rect x="${x - 14}" y="${y + 8}" width="28" height="4" fill="#3a4a30"/>
      ${k === 1 ? `<circle cx="${x}" cy="${y - 10}" r="6" fill="#d9473b"/><circle cx="${x - 2}" cy="${y - 12}" r="1.6" fill="#fff" opacity=".7"/>` : `<circle cx="${x - 6}" cy="${y - 6}" r="1.3" fill="#2a2420"/><circle cx="${x + 5}" cy="${y - 2}" r="1.3" fill="#2a2420"/><circle cx="${x + 1}" cy="${y - 14}" r="1.3" fill="#e9c94d"/>`}
    </g>`).join('') + `</g>`;
  } else if (type === 'animal') {
    body = lettuce(X, Y, W, H);
    const bears = [[80, 94, 30], [160, 84, 28]];
    body += `<g filter="url(#ol)">` + bears.map(([x, y, s]) => `
      <circle cx="${x - s * 0.72}" cy="${y - s * 0.74}" r="${s * 0.38}" fill="#fffdf7"/><circle cx="${x + s * 0.72}" cy="${y - s * 0.74}" r="${s * 0.38}" fill="#fffdf7"/>
      <circle cx="${x - s * 0.72}" cy="${y - s * 0.74}" r="${s * 0.18}" fill="#f6c6c0"/><circle cx="${x + s * 0.72}" cy="${y - s * 0.74}" r="${s * 0.18}" fill="#f6c6c0"/>
      <circle cx="${x}" cy="${y}" r="${s}" fill="#fffdf7"/>
      ${grainsIn(r, x, y, s * 0.92, s * 0.92, 34)}
      <circle cx="${x - s * 0.36}" cy="${y - s * 0.08}" r="${s * 0.11}" fill="#2a2018"/><circle cx="${x + s * 0.36}" cy="${y - s * 0.08}" r="${s * 0.11}" fill="#2a2018"/>
      <circle cx="${x - s * 0.33}" cy="${y - s * 0.12}" r="${s * 0.04}" fill="#fff"/><circle cx="${x + s * 0.39}" cy="${y - s * 0.12}" r="${s * 0.04}" fill="#fff"/>
      <ellipse cx="${x}" cy="${y + s * 0.16}" rx="${s * 0.11}" ry="${s * 0.08}" fill="#2a2018"/>
      <path d="M${x - s * 0.16} ${y + s * 0.3} q${s * 0.08} ${s * 0.12} ${s * 0.16} 0 q${s * 0.08} ${s * 0.12} ${s * 0.16} 0" stroke="#2a2018" stroke-width="1.6" fill="none" stroke-linecap="round"/>
      <ellipse cx="${x - s * 0.58}" cy="${y + s * 0.22}" rx="${s * 0.17}" ry="${s * 0.1}" fill="#f7a8a8" opacity=".85"/><ellipse cx="${x + s * 0.58}" cy="${y + s * 0.22}" rx="${s * 0.17}" ry="${s * 0.1}" fill="#f7a8a8" opacity=".85"/>
    `).join('') + `</g>
      <g filter="url(#ol)"><circle cx="122" cy="126" r="7" fill="#f08a3c"/><circle cx="196" cy="124" r="6" fill="#e8382c"/><path d="M196 117 l2 -4" stroke="#3f8f35" stroke-width="2"/></g>`;
  } else {
    // 쌀밥: 수북하게 쌓인 밥
    let lumps = '';
    for (let i = 0; i < 46; i++) {
      const a = (i / 46) * Math.PI * 2;
      lumps += `<circle cx="${(cx + Math.cos(a) * (88 + r() * 6)).toFixed(1)}" cy="${(cy + Math.sin(a) * (58 + r() * 5)).toFixed(1)}" r="${(9 + r() * 5).toFixed(1)}" fill="#f6efe1"/>`;
    }
    const grains = [];
    for (let i = 0; i < 520; i++) {
      const a = r() * Math.PI * 2;
      const d = Math.sqrt(r());
      grains.push({ x: cx + Math.cos(a) * d * 94, y: cy + Math.sin(a) * d * 62, d, rot: r() * 180, s: 0.85 + r() * 0.35 });
    }
    grains.sort((a, b) => a.y - b.y);
    const shade = (d) => (d < 0.45 ? '#ffffff' : d < 0.75 ? '#fdf9f0' : '#f4ecdc');
    body = `<rect x="${X}" y="${Y}" width="${W}" height="${H}" fill="#efe4cf"/>${lumps}
      <ellipse cx="${cx}" cy="${cy}" rx="96" ry="64" fill="url(#riceDome)"/>
      ${grains.map((g) => `<ellipse cx="${g.x.toFixed(1)}" cy="${g.y.toFixed(1)}" rx="${(4.4 * g.s).toFixed(1)}" ry="${(2.5 * g.s).toFixed(1)}" transform="rotate(${g.rot.toFixed(0)} ${g.x.toFixed(1)} ${g.y.toFixed(1)})" fill="${shade(g.d)}" stroke="#e9e0cd" stroke-width=".6"/>`).join('')}
      ${Array.from({ length: 14 }, (_, i) => { const a = r() * 6.28, d = Math.sqrt(r()) * 0.8; return `<ellipse cx="${(cx + Math.cos(a) * d * 90).toFixed(1)}" cy="${(cy + Math.sin(a) * d * 58).toFixed(1)}" rx="1.7" ry="1.05" fill="${i % 3 ? '#2a2420' : '#e9d9a8'}"/>`; }).join('')}
      <ellipse cx="${cx - 18}" cy="${cy - 18}" rx="40" ry="20" fill="#fff" opacity=".35"/>`;
  }
  riceCache[type] = `<g class="food rice"><g clip-path="url(#riceClip)">${body}</g></g>`;
  return riceCache[type];
}

function soupArt(type) {
  const cx = 282, cy = 89;
  const broth = { doenjang: '#c98d4b', kimchi: '#d9532f', miyeok: '#a8834f', egg: '#f2d68a' }[type] || '#c98d4b';
  let top = '';
  const tofu = (x, y, rot) => `<rect x="${x}" y="${y}" width="12" height="12" rx="2" fill="#fbf6ea" transform="rotate(${rot} ${x + 6} ${y + 6})"/>`;
  const onion = (x, y) => `<circle cx="${x}" cy="${y}" r="3.6" fill="none" stroke="#6ab04c" stroke-width="2.2"/>`;
  if (type === 'kimchi') {
    top = `<path d="M258 80 Q270 68 284 78 Q276 90 258 80Z" fill="#b8321c"/><path d="M262 79 Q270 74 280 78" stroke="#f6b08e" stroke-width="2.5" fill="none"/>
      <path d="M288 98 Q300 88 310 98 Q300 108 288 98Z" fill="#b8321c"/>
      ${tofu(276, 92, 14)}${tofu(292, 70, -12)}
      <ellipse cx="266" cy="102" rx="9" ry="5" fill="#f2b8a0" stroke="#d98c74"/><ellipse cx="300" cy="112" rx="8" ry="4.5" fill="#f2b8a0" stroke="#d98c74"/>
      ${onion(282, 66)}${onion(312, 86)}`;
  } else if (type === 'miyeok') {
    top = `<g stroke="#2f4a2a" stroke-width="5" fill="none" stroke-linecap="round">
      <path d="M252 84 q8 -10 16 -2 t16 -2 t14 4"/><path d="M258 100 q8 -8 16 0 t16 -2 t16 2"/><path d="M266 70 q8 -6 14 0 t14 0"/></g>
      <g stroke="#3f6a36" stroke-width="2" fill="none"><path d="M256 84 q8 -8 14 -1"/><path d="M262 100 q8 -6 14 0"/></g>
      <rect x="292" y="86" width="7" height="5" rx="1" fill="#7a4a2a"/><rect x="272" y="110" width="7" height="5" rx="1" fill="#7a4a2a"/>`;
  } else if (type === 'egg') {
    top = `<g fill="none" stroke-linecap="round"><path d="M254 82 q10 -10 20 0 t20 0" stroke="#fff6c8" stroke-width="7"/><path d="M254 82 q10 -10 20 0 t20 0" stroke="#ffd23f" stroke-width="4"/>
      <path d="M262 104 q10 -8 20 0 t22 0" stroke="#fff6c8" stroke-width="7"/><path d="M262 104 q10 -8 20 0 t22 0" stroke="#ffd23f" stroke-width="4"/>
      <path d="M284 70 q8 -6 16 0" stroke="#fff6c8" stroke-width="6"/><path d="M284 70 q8 -6 16 0" stroke="#ffd23f" stroke-width="3.5"/></g>
      ${onion(306, 92)}${onion(270, 94)}${onion(296, 114)}`;
  } else {
    top = `${tofu(262, 72, 12)}${tofu(290, 94, -18)}${tofu(270, 100, 30)}${onion(298, 74)}${onion(260, 96)}${onion(286, 112)}
      <path d="M258 70 q12 -8 20 -2" stroke="#6b8f3a" stroke-width="3" fill="none" stroke-linecap="round"/>`;
  }
  return `<g class="food soup">
    <g filter="url(#ol)"><circle cx="${cx}" cy="${cy}" r="50" fill="#f6efe2"/></g>
    <circle cx="${cx}" cy="${cy}" r="50" fill="none" stroke="#e2d2b4" stroke-width="3"/>
    <circle cx="${cx}" cy="${cy}" r="42" fill="${broth}"/>
    <circle cx="${cx}" cy="${cy}" r="42" fill="url(#soupShine)"/>
    <clipPath id="soupClip-${type}"><circle cx="${cx}" cy="${cy}" r="41"/></clipPath>
    <g clip-path="url(#soupClip-${type})">${top}</g>
    <g class="steam" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round" opacity=".75">
      <path d="M270 60 q-6 -8 0 -16 t0 -16"/><path d="M284 58 q-6 -8 0 -16 t0 -16"/><path d="M298 60 q-6 -8 0 -16 t0 -16"/>
    </g></g>`;
}

const DEFS = `<defs>${OUTLINE_FILTER}
  <radialGradient id="soupShine" cx=".35" cy=".3" r=".7"><stop offset="0" stop-color="#fff" stop-opacity=".35"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
  <radialGradient id="riceDome" cx=".45" cy=".4" r=".65"><stop offset="0" stop-color="#ffffff"/><stop offset=".7" stop-color="#f8f1e3"/><stop offset="1" stop-color="#e8dcc4"/></radialGradient>
  <clipPath id="riceClip"><rect x="26" y="26" width="186" height="126" rx="15"/></clipPath>
</defs>`;

export function riceThumb(id) {
  return `<svg viewBox="22 22 194 134" class="thumb-svg" aria-hidden="true">${DEFS}<rect x="24" y="24" width="190" height="130" rx="16" fill="#fff6e4"/>${riceArt(id)}</svg>`;
}
export function soupThumb(id) {
  return `<svg viewBox="222 29 120 120" class="thumb-svg" aria-hidden="true">${DEFS}<circle cx="282" cy="89" r="58" fill="#fff6e4"/>${soupArt(id)}</svg>`;
}

const SLOT = (i) => ({ x: 24 + i * 80, y: 168, w: 72, h: 76 });

export function traySVG(S, o = {}) {
  const hl = o.highlight;
  const dishes = S.dishes || [];
  const ph = (x, y, t) =>
    `<text x="${x}" y="${y}" text-anchor="middle" font-family="Jua, sans-serif" font-size="18" fill="#d9b48a">${t}</text>`;

  const slots = [0, 1, 2, 3]
    .map((i) => {
      const s = SLOT(i);
      const d = dishes[i];
      const isNew = hl === 'dish1' ? i === 0 : hl === 'dishes' ? i > 0 : false;
      return `<rect x="${s.x}" y="${s.y}" width="${s.w}" height="${s.h}" rx="12" fill="#fff6e4" stroke="#b9764f" stroke-width="2.5"/>
        ${
          d
            ? `<g class="food ${isNew ? 'pop' : ''}" style="transform-origin:${s.x + s.w / 2}px ${s.y + s.h / 2}px"><g filter="url(#ol)" transform="translate(${s.x + s.w / 2} ${s.y + s.h / 2}) scale(.92)">${dishSVG(d)}</g></g>`
            : ph(s.x + s.w / 2, s.y + s.h / 2 + 6, '반찬')
        }`;
    })
    .join('');

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 270" class="tray-svg" role="img" aria-label="도시락 속">
    ${DEFS}
    <rect x="12" y="16" width="344" height="246" rx="28" fill="#5a2a1c" opacity=".18"/>
    <rect x="8" y="8" width="344" height="246" rx="28" fill="#e2553f" stroke="#7a2a1e" stroke-width="3.5"/>
    <rect x="14" y="14" width="332" height="234" rx="23" fill="none" stroke="#f3836a" stroke-width="3"/>
    <rect x="152" y="250" width="56" height="16" rx="5" fill="#e2553f" stroke="#7a2a1e" stroke-width="3"/>
    <rect x="162" y="255" width="36" height="6" rx="3" fill="#b8402e"/>
    <rect x="24" y="24" width="190" height="130" rx="16" fill="#fff6e4" stroke="#b9764f" stroke-width="2.5"/>
    ${S.rice ? `<g class="${hl === 'rice' ? 'pop' : ''}" style="transform-origin:119px 89px">${riceArt(S.riceType || 'plain')}</g>` : ph(119, 95, '밥')}
    <circle cx="282" cy="89" r="58" fill="#fff6e4" stroke="#b9764f" stroke-width="2.5"/>
    ${S.soup ? `<g class="${hl === 'soup' ? 'pop' : ''}" style="transform-origin:282px 89px">${soupArt(S.soupType || 'doenjang')}</g>` : ph(282, 95, '국')}
    ${slots}
  </svg>`;
}
