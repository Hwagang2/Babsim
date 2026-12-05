// 픽셀 아트 변환기
// 코드로 그린 SVG 그림을 작은 해상도로 그렸다가 크게 늘려서, 고전 게임처럼 네모난 점이 보이게 합니다.
// - 그림은 <canvas>로 바꿔 보여 주고, 원래 SVG는 그 위에 투명하게 겹쳐 둡니다.
//   (편지 글씨·숫자는 또렷하게 보이고, 스티커는 그대로 끌어서 옮길 수 있습니다.)

const cache = new Map();

const stripText = (markup) => markup.replace(/<text\b[\s\S]*?<\/text>/g, '');

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

// SVG 문자열을 w×h 픽셀로 그린 캔버스를 돌려줍니다. (같은 그림은 다시 그리지 않고 기억해 둠)
export function rasterize(markup, w, h, outline = '') {
  const key = `${w}x${h}:${outline}:${markup}`;
  if (cache.has(key)) return cache.get(key);
  const job = (async () => {
    const img = await loadImage('data:image/svg+xml;charset=utf-8,' + encodeURIComponent(markup));
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    const ctx = c.getContext('2d');
    ctx.drawImage(img, 0, 0, w, h);
    // 반투명한 가장자리를 없애고 색 수를 줄여서 도트 그림처럼 또렷하게
    const d = ctx.getImageData(0, 0, w, h);
    const a = d.data;
    for (let i = 0; i < a.length; i += 4) {
      if (a[i + 3] < 120) {
        a[i + 3] = 0;
        continue;
      }
      a[i + 3] = 255;
      a[i] = Math.round(a[i] / 17) * 17;
      a[i + 1] = Math.round(a[i + 1] / 17) * 17;
      a[i + 2] = Math.round(a[i + 2] / 17) * 17;
    }
    // 게임 캐릭터처럼 그림 바깥에 한 점 두께의 진한 테두리를 둘러 줍니다.
    if (outline) {
      const [r, g, b] = [1, 3, 5].map((k) => parseInt(outline.slice(k, k + 2), 16));
      const src = new Uint8ClampedArray(a);
      const solid = (x, y) => x >= 0 && y >= 0 && x < w && y < h && src[(y * w + x) * 4 + 3] === 255;
      for (let y = 0; y < h; y++) {
        for (let x = 0; x < w; x++) {
          const i = (y * w + x) * 4;
          if (src[i + 3] === 255) continue;
          if (solid(x - 1, y) || solid(x + 1, y) || solid(x, y - 1) || solid(x, y + 1)) {
            a[i] = r; a[i + 1] = g; a[i + 2] = b; a[i + 3] = 255;
          }
        }
      }
    }
    ctx.putImageData(d, 0, 0);
    return c;
  })();
  cache.set(key, job);
  if (cache.size > 400) cache.delete(cache.keys().next().value);
  job.catch(() => cache.delete(key));
  return job;
}

// 그림 종류별 점 크기(화면에서 점 하나가 차지하는 크기, CSS 픽셀)
// 점이 너무 굵으면 그림이 흐려 보이므로, 고전 게임 느낌만 살짝 나는 정도로 곱게 둡니다.
function blockFor(svg) {
  if (svg.classList.contains('grid-svg')) return 1;
  if (svg.classList.contains('thumb-svg') || svg.closest('.sticker-btn')) return 1.25;
  return 1.5;
}
const OUTLINE = '#4a2c1a';
const outlineFor = (svg) => (svg.classList.contains('grid-svg') ? '' : OUTLINE);

export async function pixelize(svg, block = blockFor(svg)) {
  const host = svg.parentNode;
  if (!host) return;
  const rect = svg.getBoundingClientRect();
  const vb = svg.viewBox && svg.viewBox.baseVal;
  if (!rect.width || !vb || !vb.width) return;
  const w = Math.max(12, Math.round(rect.width / block));
  const h = Math.max(8, Math.round((w * vb.height) / vb.width));
  const token = (svg.__pxToken || 0) + 1;
  svg.__pxToken = token;
  const markup = stripText(new XMLSerializer().serializeToString(svg));
  let src;
  try {
    src = await rasterize(markup, w, h, outlineFor(svg));
  } catch {
    return; // 변환에 실패하면 원래 그림을 그대로 둡니다.
  }
  if (svg.__pxToken !== token || !svg.isConnected) return;
  let cv = svg.__pxCanvas;
  if (!cv) {
    cv = document.createElement('canvas');
    cv.className = 'px-canvas';
    cv.setAttribute('aria-hidden', 'true');
    host.insertBefore(cv, svg);
    svg.__pxCanvas = cv;
    host.classList.add('px-host');
    svg.classList.add('px-overlay');
  }
  cv.width = w;
  cv.height = h;
  const ctx = cv.getContext('2d');
  ctx.clearRect(0, 0, w, h);
  ctx.drawImage(src, 0, 0);
  // 글씨·스티커가 없는 그림(음식 고르기 칸 등)은 원래 SVG를 숨기고,
  // 나머지는 캔버스와 같은 자리·크기로 투명하게 겹칩니다.
  if (!svg.querySelector('text') && !svg.querySelector('.sticker')) {
    svg.classList.add('px-hide');
  } else {
    Object.assign(svg.style, {
      left: cv.offsetLeft + 'px',
      top: cv.offsetTop + 'px',
      width: cv.offsetWidth + 'px',
      height: cv.offsetHeight + 'px',
    });
  }
}

const TARGETS = 'svg.tray-svg, svg.wrapper-svg, svg.thumb-svg, svg.grid-svg, .sticker-btn svg';

export function pixelizeAll(root = document) {
  root.querySelectorAll(TARGETS).forEach((svg) => pixelize(svg));
}

// 끌기처럼 자주 바뀔 때는 한 화면에 한 번만 다시 그립니다.
export function pixelizeSoon(svg) {
  if (svg.__pxQueued) return;
  svg.__pxQueued = true;
  requestAnimationFrame(() => {
    svg.__pxQueued = false;
    pixelize(svg);
  });
}

// 화면에 새 그림이 들어오면 알아서 픽셀 아트로 바꿉니다.
export function watch(root) {
  let queued = false;
  new MutationObserver((list) => {
    if (queued || !list.some((m) => [...m.addedNodes].some((n) => n.nodeType === 1 && n.tagName !== 'CANVAS'))) return;
    queued = true;
    requestAnimationFrame(() => {
      queued = false;
      pixelizeAll(root);
    });
  }).observe(root, { childList: true, subtree: true });
  pixelizeAll(root);
}

let resizeTimer;
window.addEventListener('resize', () => {
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(() => pixelizeAll(document), 200);
});
