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
  { id: 'potato', name: '감자조림' },
  { id: 'fishcake', name: '어묵볶음' },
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
    case 'potato':
      return (
        [[-14, -12, 8], [8, -14, -12], [-4, 4, 20], [16, 6, -4], [-18, 12, -18], [4, 20, 10]]
          .map(
            ([x, y, rot]) => `<g transform="translate(${x} ${y}) rotate(${rot})"><rect x="-9" y="-8" width="18" height="16" rx="5" fill="#c98a36" stroke="#8f5a1c" stroke-width="1.2"/>
          <rect x="-7" y="-6.5" width="14" height="9" rx="3.5" fill="#e3ac52"/><ellipse cx="-3" cy="-3.5" rx="3.2" ry="1.6" fill="#fff" opacity=".55"/></g>`,
          )
          .join('') +
        [[-8, -4], [10, -2], [2, 12], [-14, 2], [14, 14]].map(([x, y], i) => `<ellipse cx="${x}" cy="${y}" rx="1.5" ry=".9" transform="rotate(${i * 40} ${x} ${y})" fill="#fffaf0"/>`).join('')
      );
    case 'fishcake':
      return (
        [[-6, -14, -8], [6, -2, 6], [-4, 12, -4]]
          .map(
            ([x, y, rot]) => `<g transform="translate(${x} ${y}) rotate(${rot})"><path d="M-22 -5 Q-11 -11 0 -5 T22 -5 L22 5 Q11 -1 0 5 T-22 5Z" fill="#e9b56a" stroke="#a8702e" stroke-width="1.2"/>
          <path d="M-18 -3 Q-9 -8 0 -3 T18 -3" stroke="#f8d9a0" stroke-width="2" fill="none" stroke-linecap="round"/></g>`,
          )
          .join('') +
        `<rect x="-14" y="-6" width="5" height="3" rx="1" fill="#5aa845"/><rect x="10" y="6" width="5" height="3" rx="1" fill="#5aa845"/><rect x="-2" y="18" width="5" height="3" rx="1" fill="#5aa845"/>
         <rect x="12" y="-12" width="4" height="3" rx="1" fill="#e2483c"/><rect x="-18" y="8" width="4" height="3" rx="1" fill="#e2483c"/>`
      );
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
// 도트 테두리 필터는 그림의 기준점(0,0)을 중심으로 격자를 깔기 때문에, 그림 가운데를 기준점으로 옮겨서 적용합니다.
const stepped = (cx, cy, id, inner) =>
  `<g transform="translate(${cx} ${cy})"><g filter="url(#${id})"><g transform="translate(${-cx} ${-cy})">${inner}</g></g></g>`;

// 반찬·밥·국 테두리를 계단처럼 각진 도트 모양으로 그려, 그림은 선명하게 두고 레트로 느낌만 더합니다.
const OUTLINE_FILTER = `<filter id="ol" x="-20%" y="-20%" width="140%" height="140%">
  <feMorphology in="SourceAlpha" operator="dilate" radius="1.6" result="d"/>
  <feFlood x="0" y="0" width="1.2" height="1.2" flood-color="#000"/>
  <feComposite width="2.8" height="2.8"/>
  <feTile result="grid"/>
  <feComposite in="d" in2="grid" operator="in"/>
  <feMorphology operator="dilate" radius="1.4"/>
  <feComponentTransfer><feFuncA type="discrete" tableValues="0 1"/></feComponentTransfer>
  <feComposite in2="d" operator="over" result="px"/>
  <feFlood flood-color="#4a2e1c"/><feComposite in2="px" operator="in" result="o"/>
  <feMerge><feMergeNode in="o"/><feMergeNode in="SourceGraphic"/></feMerge></filter>`;

// 밥 그림: 반찬과 같은 굵은 갈색 테두리(필터 #ol)로 살짝 레트로한 느낌을 맞춥니다.
const INK = '#5a3a26';
const BG = '#f7ecd6'; // 밥칸 바닥

// 밥알을 빈틈없이 촘촘하게 깔기 (격자 + 약간의 흔들림)
function grainField(r, x0, y0, w, h, o = {}) {
  const sx = o.sx || 6.2;
  const sy = o.sy || 4.4;
  const rx = o.rx || 3.5;
  const ry = o.ry || 2;
  const fill = o.fill || '#ffffff';
  const stroke = o.stroke || '#e2d5bb';
  const keep = o.keep || (() => true);
  let g = '';
  let row = 0;
  for (let y = y0; y <= y0 + h; y += sy, row++) {
    for (let x = x0 + (row % 2 ? sx / 2 : 0); x <= x0 + w; x += sx) {
      const px = x + (r() - 0.5) * sx * 0.7;
      const py = y + (r() - 0.5) * sy * 0.7;
      if (!keep(px, py)) continue;
      const k = 0.85 + r() * 0.3;
      g += `<ellipse cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" rx="${(rx * k).toFixed(1)}" ry="${(ry * k).toFixed(1)}" transform="rotate(${(r() * 180).toFixed(0)} ${px.toFixed(1)} ${py.toFixed(1)})"/>`;
    }
  }
  return `<g fill="${fill}" stroke="${stroke}" stroke-width=".7">${g}</g>`;
}

// 테두리가 밥알처럼 오돌토돌한 동그라미
function bumpy(cx, cy, rx, ry, n, b = 3.4) {
  let s = `<ellipse cx="${cx}" cy="${cy}" rx="${rx - 1}" ry="${ry - 1}"/>`;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    s += `<circle cx="${(cx + Math.cos(a) * (rx - b * 0.55)).toFixed(1)}" cy="${(cy + Math.sin(a) * (ry - b * 0.55)).toFixed(1)}" r="${b}"/>`;
  }
  return s;
}

const SHADOW = (cx, cy, rx, ry) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="#8a6a44" opacity=".22"/>`;

// 김밥 한 조각 (크게, 위에서 비스듬히 본 모습)
function kimbapSlice(x, y, r, rot) {
  const R = 25;
  const ry = R * 0.9;
  const inner = R - 4.5;
  const clip = `kbc${Math.round(x)}${Math.round(y)}`;
  return `<g transform="translate(${x} ${y}) rotate(${rot})">
    ${SHADOW(1, 12, R + 2, 8)}
    <g filter="url(#ol)">
      <ellipse cx="0" cy="6" rx="${R}" ry="${ry}" fill="#141c15"/>
      <ellipse cx="0" cy="0" rx="${R}" ry="${ry}" fill="#26342a"/>
    </g>
    <path d="M${-R + 4} ${-ry * 0.3} A${R} ${ry} 0 0 1 ${-R * 0.25} ${-ry * 0.88}" stroke="#4d6552" stroke-width="2.2" fill="none" stroke-linecap="round"/>
    <clipPath id="${clip}"><ellipse cx="0" cy="0" rx="${inner}" ry="${inner * 0.9}"/></clipPath>
    <ellipse cx="0" cy="0" rx="${inner}" ry="${inner * 0.9}" fill="#fbf5e8"/>
    <g clip-path="url(#${clip})">${grainField(r, -inner, -inner, inner * 2, inner * 2, { sx: 5.2, sy: 3.8, rx: 2.9, ry: 1.7 })}</g>
    <g stroke="${INK}" stroke-width=".9" stroke-linejoin="round">
      <rect x="-4.5" y="-13" width="9" height="7.5" rx="1.5" fill="#ffd34d"/>
      <rect x="-13" y="-4" width="7.5" height="8" rx="1.5" fill="#f2873a"/>
      <rect x="5.5" y="-4" width="7.5" height="8" rx="1.5" fill="#55a43c"/>
      <rect x="-4.5" y="5.5" width="9" height="7" rx="1.5" fill="#f4a0a8"/>
      <rect x="-3.4" y="-3.4" width="6.8" height="6.8" rx="1.2" fill="#a86b35"/>
    </g>
  </g>`;
}

// 삼각 주먹밥
function onigiri(r, x, y, s, rot, top) {
  const p = (a, b) => `${(x + a * s).toFixed(1)} ${(y + b * s).toFixed(1)}`;
  const body = `M${p(0, -1)} C${p(0.22, -1)} ${p(1.02, 0.36)} ${p(0.96, 0.62)} C${p(0.92, 0.86)} ${p(-0.92, 0.86)} ${p(-0.96, 0.62)} C${p(-1.02, 0.36)} ${p(-0.22, -1)} ${p(0, -1)}Z`;
  const clip = `ong${Math.round(x)}`;
  const toppings = {
    plum: `<circle cx="${x}" cy="${(y - 0.3 * s).toFixed(1)}" r="${(0.17 * s).toFixed(1)}" fill="#e2483c" stroke="${INK}" stroke-width="1"/><circle cx="${(x - 0.05 * s).toFixed(1)}" cy="${(y - 0.35 * s).toFixed(1)}" r="${(0.05 * s).toFixed(1)}" fill="#fff" opacity=".8"/>`,
    sesame: [[-0.25, -0.2], [0.18, -0.32], [0.05, -0.05], [-0.1, -0.45], [0.3, -0.05], [-0.32, 0.02]]
      .map(([a, b], i) => `<ellipse cx="${(x + a * s).toFixed(1)}" cy="${(y + b * s).toFixed(1)}" rx="1.8" ry="1.1" transform="rotate(${i * 37} ${(x + a * s).toFixed(1)} ${(y + b * s).toFixed(1)})" fill="#2a2420"/>`)
      .join(''),
    salmon: `<path d="M${p(-0.2, -0.44)} Q${p(0, -0.62)} ${p(0.2, -0.44)} Q${p(0.22, -0.18)} ${p(0, -0.14)} Q${p(-0.22, -0.18)} ${p(-0.2, -0.44)}Z" fill="#f59a6b" stroke="${INK}" stroke-width="1"/><path d="M${p(-0.1, -0.36)} q${(0.1 * s).toFixed(1)} ${(-0.06 * s).toFixed(1)} ${(0.2 * s).toFixed(1)} 0" stroke="#ffd2bc" stroke-width="1.3" fill="none"/>`,
  }[top];
  return `<g transform="rotate(${rot} ${x} ${y})">
    ${SHADOW(x + 2, (y + 0.82 * s).toFixed(1), (0.95 * s).toFixed(1), (0.18 * s).toFixed(1))}
    ${stepped(x, y, 'olb', `<path d="${body}" fill="#fbf5e8"/>`)}
    <clipPath id="${clip}"><path d="${body}"/></clipPath>
    <g clip-path="url(#${clip})">${grainField(r, x - s, y - s, s * 2, s * 1.9, { sx: 5.6, sy: 4, rx: 3.1, ry: 1.8 })}</g>
    <path d="M${p(-0.4, 0.22)} L${p(0.4, 0.22)} L${p(0.4, 0.84)} Q${p(0, 0.88)} ${p(-0.4, 0.84)}Z" fill="#202b22" stroke="${INK}" stroke-width="1.3" stroke-linejoin="round"/>
    <path d="M${p(-0.3, 0.32)} L${p(-0.3, 0.74)}" stroke="#4d6552" stroke-width="1.8" stroke-linecap="round"/>
    ${toppings}
  </g>`;
}

// 곰돌이 주먹밥: 밥알이 보이는 동그란 밥 + 김으로 오린 눈·코·입 + 햄 볼터치
function bearRice(r, x, y, s) {
  const ears = [-1, 1].map((d) => bumpy(x + d * s * 0.72, y - s * 0.72, s * 0.34, s * 0.34, 16, 2)).join('');
  const face = bumpy(x, y, s, s * 0.9, 48, 2.3);
  return `<g>
    ${SHADOW(x + 2, y + s * 0.9, s * 0.95, s * 0.18)}
    ${stepped(x, y, 'olb', `<g fill="#fbf5e8">${ears}${face}</g>`)}
    <clipPath id="bearClip${x}">${ears}${face}</clipPath>
    <g clip-path="url(#bearClip${x})">${grainField(r, x - s * 1.2, y - s * 1.2, s * 2.4, s * 2.2, { stroke: '#ebe1cc' })}</g>
    <g fill="#f3a0a6" stroke="${INK}" stroke-width=".9">
      <circle cx="${x - s * 0.7}" cy="${y - s * 0.7}" r="${s * 0.15}"/><circle cx="${x + s * 0.7}" cy="${y - s * 0.7}" r="${s * 0.15}"/>
      <circle cx="${x - s * 0.6}" cy="${y + s * 0.26}" r="${s * 0.14}"/><circle cx="${x + s * 0.6}" cy="${y + s * 0.26}" r="${s * 0.14}"/>
    </g>
    <g fill="#1d241e">
      <ellipse cx="${x - s * 0.34}" cy="${y - s * 0.06}" rx="${s * 0.1}" ry="${s * 0.12}"/>
      <ellipse cx="${x + s * 0.34}" cy="${y - s * 0.06}" rx="${s * 0.1}" ry="${s * 0.12}"/>
      <ellipse cx="${x}" cy="${y + s * 0.16}" rx="${s * 0.13}" ry="${s * 0.09}"/>
    </g>
    <path d="M${x} ${y + s * 0.22} v${s * 0.1} M${x - s * 0.14} ${y + s * 0.34} q${s * 0.07} ${s * 0.08} ${s * 0.14} 0 q${s * 0.07} ${s * 0.08} ${s * 0.14} 0" stroke="#1d241e" stroke-width="2.2" fill="none" stroke-linecap="round"/>
  </g>`;
}

// 병아리 주먹밥: 달걀옷을 입힌 노란 밥 + 당근 부리
function chickRice(r, x, y, s) {
  const body = bumpy(x, y, s, s * 0.9, 48, 2.3);
  return `<g>
    ${SHADOW(x + 2, y + s * 0.9, s * 0.95, s * 0.18)}
    ${stepped(x, y, 'olb', `<path d="M${x - s * 0.12} ${y - s * 0.84} q${s * 0.06} ${-s * 0.32} ${s * 0.24} ${-s * 0.24} q${-s * 0.06} ${s * 0.12} ${-s * 0.04} ${s * 0.24}Z" fill="#55a43c"/><g fill="#ffd95a">${body}</g>`)}
    <clipPath id="chickClip${x}">${body}</clipPath>
    <g clip-path="url(#chickClip${x})">${grainField(r, x - s * 1.1, y - s, s * 2.2, s * 2, { fill: '#ffe680', stroke: '#e8b532' })}</g>
    <g fill="#1d241e">
      <ellipse cx="${x - s * 0.33}" cy="${y - s * 0.1}" rx="${s * 0.1}" ry="${s * 0.12}"/>
      <ellipse cx="${x + s * 0.33}" cy="${y - s * 0.1}" rx="${s * 0.1}" ry="${s * 0.12}"/>
    </g>
    <path d="M${x - s * 0.18} ${y + s * 0.08} L${x + s * 0.18} ${y + s * 0.08} L${x} ${y + s * 0.32}Z" fill="#f2873a" stroke="${INK}" stroke-width="1.1" stroke-linejoin="round"/>
    <g fill="#f3a0a6" stroke="${INK}" stroke-width=".9">
      <circle cx="${x - s * 0.6}" cy="${y + s * 0.2}" r="${s * 0.13}"/><circle cx="${x + s * 0.6}" cy="${y + s * 0.2}" r="${s * 0.13}"/>
    </g>
  </g>`;
}

// 동물모양 밥 주변 곁들임: 브로콜리, 당근 꽃, 방울토마토, 메추리알, 완두콩
function garnish() {
  const broccoli = (x, y, k = 1) => `<g transform="translate(${x} ${y}) scale(${k})">
    <path d="M-3 4 L-4 16 Q0 18 4 16 L3 4Z" fill="#a8d67a"/>
    <circle cx="-7" cy="0" r="7" fill="#4e9a34"/><circle cx="7" cy="0" r="7" fill="#4e9a34"/><circle cx="0" cy="-6" r="8" fill="#5aab3c"/>
    <circle cx="-3" cy="-8" r="2" fill="#7cc458"/><circle cx="5" cy="-3" r="1.8" fill="#7cc458"/><circle cx="-8" cy="-2" r="1.6" fill="#7cc458"/></g>`;
  const carrot = (x, y, rot = 0) => {
    const petals = [0, 72, 144, 216, 288].map((a) => `<circle cx="${(Math.cos((a * Math.PI) / 180) * 5.5).toFixed(1)}" cy="${(Math.sin((a * Math.PI) / 180) * 5.5).toFixed(1)}" r="5"/>`).join('');
    return `<g transform="translate(${x} ${y}) rotate(${rot})"><g fill="#f2873a">${petals}<circle r="6"/></g><circle r="3.6" fill="#f8a95e"/></g>`;
  };
  const tomato = (x, y) => `<g transform="translate(${x} ${y})"><circle r="8" fill="#e8382c"/><path d="M0 -8 l-3.5 -2 M0 -8 l3.5 -2 M0 -8 v-3.5" stroke="#3f8f35" stroke-width="2" stroke-linecap="round"/></g>`;
  const quail = (x, y) => `<g transform="translate(${x} ${y})"><ellipse rx="9" ry="7.5" fill="#fffdf6"/><circle cx="0" cy="0.5" r="4.2" fill="#ffc93a"/></g>`;
  const peas = (x, y) => `<g transform="translate(${x} ${y})" fill="#6cbb45"><circle cx="-5" cy="0" r="3.6"/><circle cx="2" cy="-2" r="3.6"/><circle cx="4" cy="5" r="3.6"/></g>`;
  const shine = (x, y) => `<circle cx="${x}" cy="${y}" r="1.8" fill="#fff" opacity=".75"/>`;
  return `${stepped(119, 89, 'ol', `
      ${broccoli(119, 46, 1)}${broccoli(40, 134, 0.85)}${broccoli(199, 134, 0.85)}
      ${carrot(41, 43, 10)}${carrot(119, 112, -15)}${carrot(198, 45, 30)}
      ${tomato(120, 141)}${tomato(64, 143)}
      ${quail(174, 142)}
      ${peas(119, 82)}
    `)}
    ${shine(117, 138)}${shine(61, 140)}`;
}

const riceCache = {};
function riceArt(type) {
  if (riceCache[type]) return riceCache[type];
  const r = rng(7 + type.length);
  const cx = 119;
  const cy = 89;
  let body = `<rect x="26" y="26" width="186" height="126" fill="${BG}"/>`;
  if (type === 'kimbap') {
    const row = (y, off, rot) => [0, 1, 2].map((i) => kimbapSlice(58 + off + i * 59, y, r, rot + (i % 2 ? 4 : -4))).join('');
    body += row(58, 2, -2) + row(116, 6, 2);
  } else if (type === 'riceball') {
    body += onigiri(r, 64, 96, 37, -10, 'sesame') + onigiri(r, 174, 96, 37, 10, 'salmon') + onigiri(r, 119, 88, 41, 0, 'plum');
  } else if (type === 'animal') {
    body += garnish() + bearRice(r, 74, 94, 32) + chickRice(r, 166, 94, 30);
  } else {
    // 쌀밥: 밥알이 보이는 소복한 흰쌀밥 한 덩이 (곰돌이 밥과 같은 결) + 가운데 검은깨
    const mound = bumpy(119, 90, 82, 52, 64, 3.4);
    const sesame = [[-9, -3, 20], [-3, -7, 70], [4, -4, 140], [10, -1, 30], [-6, 4, 110], [1, 2, 60], [7, 6, 160], [-1, 9, 10], [-12, 6, 80], [12, 9, 120]]
      .map(([dx, dy, t]) => `<ellipse cx="${119 + dx}" cy="${88 + dy}" rx="2.7" ry="1.55" transform="rotate(${t} ${119 + dx} ${88 + dy})"/>`)
      .join('');
    body = `<rect x="26" y="26" width="186" height="126" fill="#f3e6cc"/>
      <ellipse cx="122" cy="132" rx="82" ry="12" fill="#c9b08a" opacity=".4"/>
      ${stepped(119, 90, 'olb', `<g fill="#fbf5e8">${mound}</g>`)}
      <clipPath id="plainMound">${mound}</clipPath>
      <g clip-path="url(#plainMound)">
        ${grainField(r, 32, 34, 176, 112, { stroke: '#ebe1cc' })}
        <ellipse cx="119" cy="90" rx="86" ry="56" fill="url(#moundShade)"/>
      </g>
      <g fill="#231c18">${sesame}</g>`;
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
    ${stepped(cx, cy, 'ol', `<circle cx="${cx}" cy="${cy}" r="50" fill="#f6efe2"/>`)}
    <circle cx="${cx}" cy="${cy}" r="50" fill="none" stroke="#e2d2b4" stroke-width="3"/>
    <circle cx="${cx}" cy="${cy}" r="42" fill="${broth}"/>
    <circle cx="${cx}" cy="${cy}" r="42" fill="url(#soupShine)"/>
    <clipPath id="soupClip-${type}"><circle cx="${cx}" cy="${cy}" r="41"/></clipPath>
    <g clip-path="url(#soupClip-${type})">${top}</g>
    <g class="steam" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round" opacity=".75">
      <path d="M270 60 q-6 -8 0 -16 t0 -16"/><path d="M284 58 q-6 -8 0 -16 t0 -16"/><path d="M298 60 q-6 -8 0 -16 t0 -16"/>
    </g></g>`;
}

// 밥(주먹밥·동물모양 밥·쌀밥)용: 김밥처럼 두껍고 울퉁불퉁하게 각진 도트 테두리
const OUTLINE_BOLD = `<filter id="olb" x="-20%" y="-20%" width="140%" height="140%">
  <feMorphology in="SourceAlpha" operator="dilate" radius="2.8" result="d"/>
  <feFlood x="0" y="0" width="1.4" height="1.4" flood-color="#000"/>
  <feComposite width="3.6" height="3.6"/>
  <feTile result="grid"/>
  <feComposite in="d" in2="grid" operator="in"/>
  <feMorphology operator="dilate" radius="1.8"/>
  <feComponentTransfer><feFuncA type="discrete" tableValues="0 1"/></feComponentTransfer>
  <feComposite in2="d" operator="over" result="px"/>
  <feFlood flood-color="#4a2e1c"/><feComposite in2="px" operator="in" result="o"/>
  <feMerge><feMergeNode in="o"/><feMergeNode in="SourceGraphic"/></feMerge></filter>`;

const DEFS = `<defs>${OUTLINE_FILTER}${OUTLINE_BOLD}
  <radialGradient id="soupShine" cx=".35" cy=".3" r=".7"><stop offset="0" stop-color="#fff" stop-opacity=".35"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
  <radialGradient id="riceDome" cx=".45" cy=".4" r=".65"><stop offset="0" stop-color="#ffffff"/><stop offset=".7" stop-color="#f8f1e3"/><stop offset="1" stop-color="#e8dcc4"/></radialGradient>
  <radialGradient id="riceRim" cx=".5" cy=".5" r=".55"><stop offset=".7" stop-color="#c9b48a" stop-opacity="0"/><stop offset="1" stop-color="#c9b48a" stop-opacity=".4"/></radialGradient>
  <radialGradient id="riceLump" cx=".38" cy=".3" r=".75"><stop offset="0" stop-color="#ffffff"/><stop offset=".55" stop-color="#fdf9f0"/><stop offset="1" stop-color="#ede1c8"/></radialGradient>
  <radialGradient id="riceDome2" cx=".42" cy=".3" r=".78"><stop offset="0" stop-color="#ffffff"/><stop offset=".55" stop-color="#fcf7ec"/><stop offset="1" stop-color="#eadbbd"/></radialGradient>
  <linearGradient id="domeShade" x1="0" y1="0" x2="1" y2="1"><stop offset=".35" stop-color="#ffffff" stop-opacity=".25"/><stop offset=".6" stop-color="#ffffff" stop-opacity="0"/><stop offset="1" stop-color="#d9c6a2" stop-opacity=".55"/></linearGradient>
  <radialGradient id="moundShade" cx=".38" cy=".3" r=".75"><stop offset="0" stop-color="#ffffff" stop-opacity=".55"/><stop offset=".55" stop-color="#ffffff" stop-opacity="0"/><stop offset="1" stop-color="#cdb68e" stop-opacity=".45"/></radialGradient>
  <radialGradient id="riceSoft" cx=".42" cy=".38" r=".7"><stop offset="0" stop-color="#ffffff"/><stop offset=".75" stop-color="#fbf6ea"/><stop offset="1" stop-color="#eee3cc"/></radialGradient>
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
      const isNew = typeof hl === 'string' && hl.startsWith('dish-') ? i === Number(hl.slice(5)) : hl === 'dishes' ? i > 0 : false;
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
