import React, { useEffect, useRef } from 'react';
import { MOTH_PROGRAMS } from './mothPrograms';
import styles from './styles.module.css';

// Trang 404 (src/theme/NotFound/Content): con bướm đêm ("the first computer bug") được "viết" bằng code C++.
// Mỗi vòng = 1 chương trình TRỌN VẸN trong mothPrograms.js (lũy thừa nhanh, Fibonacci, Euclid, sàng nguyên tố...),
// gõ lần lượt từ ký tự đầu theo thứ tự đọc (trái -> phải, trên -> dưới), giữ lại, mờ dần, rồi sang chương trình kế.
// -> chụp màn hình lúc nào cũng thấy phần đầu của 1 chương trình, kg bao giờ là đuôi bài này dính đầu bài kia.
//
// Cách xếp chữ vào hình:
//   1. vẽ con bướm ra 1 "mặt nạ" (độ đậm mực từng điểm), chia thành lưới ô bằng đúng 1 ký tự font mono
//   2. mỗi hàng ô có mực chia thành các "đoạn" liền nhau (cánh trái, thân, cánh phải)
//   3. code chảy liền theo thứ tự đọc (hết dòng code = 1 dấu cách); từ nào kg vừa chỗ còn lại của đoạn thì
//      xuống đoạn sau (kg cắt đôi từ); đoạn quá hẹp (râu, chóp đuôi) chỉ có dấu ·
//   4. thử cỡ chữ từ lớn tới nhỏ, lấy cỡ LỚN NHẤT mà cả chương trình vừa hình
//   5. ô thừa (chỗ trống giữa các từ, cuối hình) hiện dấu · mờ như "hiện khoảng trắng" của trình soạn code
//      -> hình con bướm luôn đủ, kg bị thủng
// Độ sáng mỗi ký tự = chỗ đó đậm mực cỡ nào (giống tranh khắc); màu theo cú pháp (từ khoá, số, chú thích).

const VIEW_W = 200; // the moth is drawn in a 200 x 110 box, then scaled to the canvas
const VIEW_H = 110;
const MIN_INK = 0.2; // ô nhạt hơn mức này kg có chữ (ngoài hình)
const MIN_SEGMENT = 4; // đoạn ngắn hơn (râu, chân, chóp đuôi) kg viết chữ, chỉ có dấu ·
const SPLIT_SEGMENT = 12; // chỉ cắt đôi 1 từ dài ở đoạn rộng ít nhất chừng này ô
const FONT_FAMILY = '"Space Mono", ui-monospace, SFMono-Regular, Menlo, monospace';
const FONT_MIN = 6.5; // px: nhỏ hơn thì kg đọc được nữa
const FONT_MAX = 16;
const LINE_HEIGHT = 1.08; // hàng sát nhau để giữ dáng con bướm
const TYPE_CPS = 220; // ký tự / giây khi gõ
const HOLD_MS = 4500;
const FADE_MS = 900;
const EMPTY_MS = 500;
const FPS = 40;
const GLOW_CELLS = 28; // vài ký tự ngay sau "đầu bút" sáng hơn
const KEYWORDS = new Set(
  'using const struct int long unsigned bool void return while for if else continue break auto static_cast true false std vector'.split(' '),
);

// ---------- drawing (left half, mirrored for the right half) ----------

// forewing: almost straight leading edge, pointed tip, long slanted outer edge, short inner edge
const FOREWING =
  'M 94 38 C 76 33, 46 30, 16 31 C 10 31, 6 32, 5 34 C 10 40, 30 51, 54 59 C 68 63, 83 61, 93 55 Z';
// hindwing: a flat fan under the back of the forewing, straight-ish outer edge
const HINDWING = 'M 92 51 C 84 54, 72 58, 63 62 C 59 64, 59 69, 63 71 C 73 74, 86 70, 95 62 Z';

function strokePath(ctx, d, width) {
  ctx.lineWidth = width;
  ctx.stroke(new Path2D(d));
}

function drawHalf(ctx) {
  const fore = new Path2D(FOREWING);
  const hind = new Path2D(HINDWING);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // hindwing (under the forewing): dark, with light stripes
  ctx.globalAlpha = 0.85;
  ctx.fill(hind);
  ctx.save();
  ctx.clip(hind);
  ctx.globalCompositeOperation = 'destination-out';
  ctx.globalAlpha = 0.8;
  for (const d of ['M 62 66 C 72 63, 84 59, 94 55', 'M 63 70 C 73 69, 85 65, 95 60']) strokePath(ctx, d, 1.6);
  ctx.restore();

  // forewing covers the hindwing
  ctx.save();
  ctx.globalCompositeOperation = 'destination-out';
  ctx.globalAlpha = 1;
  ctx.fill(fore);
  ctx.restore();

  // forewing: light base
  ctx.globalAlpha = 0.35;
  ctx.fill(fore);
  ctx.save();
  ctx.clip(fore);
  // darker inked zones: along the leading edge, a patch near the body, the tip
  ctx.globalAlpha = 0.45;
  ctx.fill(new Path2D('M 94 38 C 72 30, 40 26, 10 31 L 10 36 C 40 32, 70 35, 94 44 Z'));
  ctx.fill(new Path2D('M 93 44 C 82 44, 74 52, 76 62 L 93 62 Z'));
  ctx.fill(new Path2D('M 4 30 L 22 30 C 19 37, 18 42, 21 46 L 4 38 Z'));
  // wavy cross bands (engraving look)
  ctx.globalAlpha = 0.75;
  for (const x of [28, 42, 56, 70]) {
    strokePath(ctx, `M ${x} 30 C ${x - 4} 38, ${x + 3} 47, ${x - 4} 62`, 2);
  }
  // veins from the base, cut out
  ctx.globalCompositeOperation = 'destination-out';
  ctx.globalAlpha = 0.9;
  for (const [x, y] of [[8, 36], [14, 42], [28, 50], [44, 57], [62, 62]]) {
    strokePath(ctx, `M 90 46 Q ${(90 + x) / 2} ${(46 + y) / 2 - 4} ${x} ${y}`, 0.9);
  }
  ctx.restore();

  // outlines (ink)
  ctx.globalAlpha = 1;
  ctx.lineWidth = 1.1;
  ctx.stroke(fore);
  ctx.stroke(hind);

  // antenna: short, curved out, thicker towards the tip
  ctx.lineWidth = 1.4;
  ctx.stroke(new Path2D('M 98 27 C 97 24, 95 21, 93 19'));
  ctx.lineWidth = 2.4;
  ctx.stroke(new Path2D('M 94 20 L 92 17.5'));

  // front leg: from the side of the thorax up past the head, next to the antenna
  ctx.lineWidth = 1.2;
  ctx.stroke(new Path2D('M 94 37 L 91 31 L 91 25'));
  ctx.lineWidth = 0.8;
  ctx.stroke(new Path2D('M 91 25 L 92 22'));
}

function drawBody(ctx) {
  ctx.globalAlpha = 1;
  // head + eyes
  ctx.beginPath();
  ctx.ellipse(100, 30, 4.6, 4, 0, 0, Math.PI * 2);
  ctx.fill();
  // thorax: broad, with a lighter middle
  ctx.beginPath();
  ctx.ellipse(100, 42, 8.5, 9.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.save();
  ctx.globalCompositeOperation = 'destination-out';
  ctx.globalAlpha = 0.45;
  ctx.beginPath();
  ctx.ellipse(100, 43, 3.5, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  // abdomen: long, tapering to a point
  const abdomen = new Path2D('M 93 51 C 92 62, 93 78, 96 90 C 97.5 96, 99 100, 100 101 C 101 100, 102.5 96, 104 90 C 107 78, 108 62, 107 51 Z');
  ctx.fill(abdomen);
  // segment bands
  ctx.save();
  ctx.clip(abdomen);
  ctx.globalCompositeOperation = 'destination-out';
  ctx.globalAlpha = 0.6;
  for (let y = 56; y <= 94; y += 5.5) strokePath(ctx, `M 90 ${y} Q 100 ${y + 2.2} 110 ${y}`, 1.4);
  ctx.restore();
}

// ink amount per mask pixel (alpha channel)
function drawMask(width, height) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  ctx.scale(width / VIEW_W, height / VIEW_H);
  ctx.fillStyle = '#fff';
  ctx.strokeStyle = '#fff';

  for (const side of [1, -1]) {
    ctx.save();
    if (side === -1) {
      ctx.translate(VIEW_W, 0);
      ctx.scale(-1, 1);
    }
    drawHalf(ctx);
    ctx.restore();
  }
  drawBody(ctx);
  return ctx.getImageData(0, 0, width, height).data;
}

// ---------- cú pháp: mỗi ký tự 1 loại (kw từ khoá, num số, com chú thích, pre #include, txt còn lại) ----------
function classify(line) {
  const kinds = new Array(line.length).fill('txt');
  const mark = (from, to, kind) => {
    for (let k = from; k < to; k += 1) kinds[k] = kind;
  };
  if (/^\s*#/.test(line)) mark(0, line.length, 'pre');
  for (const m of line.matchAll(/[A-Za-z_][A-Za-z0-9_]*/g)) if (KEYWORDS.has(m[0])) mark(m.index, m.index + m[0].length, 'kw');
  for (const m of line.matchAll(/(?<![A-Za-z_])\d[\dA-Za-z]*/g)) mark(m.index, m.index + m[0].length, 'num');
  for (const m of line.matchAll(/\/\*[\s\S]*?\*\//g)) mark(m.index, m.index + m[0].length, 'com');
  return kinds;
}

// chương trình -> các dòng, mỗi dòng là danh sách từ (mỗi từ: chữ + loại từng ký tự); bỏ thụt lề, gộp nhiều dấu cách
function programLines(code) {
  return String(code)
    .split('\n')
    .map((raw) => raw.trim().replace(/\s+/g, ' '))
    .filter(Boolean)
    .map((line) => {
      const kinds = classify(line);
      const words = [];
      for (const m of line.matchAll(/\S+/g)) words.push({ text: m[0], kinds: kinds.slice(m.index, m.index + m[0].length) });
      return words;
    });
}

// mặt nạ -> bảng cộng dồn (tính nhanh độ đậm trung bình của 1 ô chữ nhật bất kỳ)
function inkTable(width, height) {
  const alpha = drawMask(width, height);
  const sum = new Float64Array((width + 1) * (height + 1));
  for (let y = 0; y < height; y += 1) {
    let row = 0;
    for (let x = 0; x < width; x += 1) {
      row += alpha[(y * width + x) * 4 + 3];
      sum[(y + 1) * (width + 1) + x + 1] = sum[y * (width + 1) + x + 1] + row;
    }
  }
  const at = (x, y) => sum[y * (width + 1) + x];
  return (x0, y0, x1, y1) => {
    const area = (x1 - x0) * (y1 - y0);
    return area > 0 ? (at(x1, y1) - at(x0, y1) - at(x1, y0) + at(x0, y0)) / (area * 255) : 0;
  };
}

// lưới ô theo cỡ chữ -> các đoạn liền nhau trong từng hàng, theo thứ tự đọc
function segmentsFor(ink, width, height, cw, ch) {
  const cols = Math.floor(width / cw);
  const rows = Math.floor(height / ch);
  const offX = (width - cols * cw) / 2;
  const segments = [];
  for (let r = 0; r < rows; r += 1) {
    let current = null;
    for (let c = 0; c < cols; c += 1) {
      const x0 = Math.floor(offX + c * cw);
      const y0 = Math.floor(r * ch);
      const value = ink(x0, y0, Math.floor(offX + (c + 1) * cw), Math.floor((r + 1) * ch));
      if (value > MIN_INK) {
        if (!current) {
          current = { cells: [] };
          segments.push(current);
        }
        current.cells.push({ x: offX + c * cw, y: r * ch, ink: value, ch: '·', kind: 'ws' });
      } else {
        current = null;
      }
    }
  }
  return segments;
}

// xếp chương trình vào các đoạn, liền 1 mạch. Trả về số TỪ xếp được (= tổng số từ nếu vừa hết)
function layout(segments, words) {
  let s = 0; // đoạn đang viết
  let used = 0; // số ô đã dùng trong đoạn đó
  const nextSegment = () => {
    s += 1;
    used = 0;
    while (s < segments.length && segments[s].cells.length < MIN_SEGMENT) s += 1;
  };
  if (segments.length && segments[0].cells.length < MIN_SEGMENT) nextSegment();
  for (let wi = 0; wi < words.length; wi += 1) {
    const word = words[wi];
    for (;;) {
      if (s >= segments.length) return wi; // hết chỗ
      const room = segments[s].cells.length;
      const gap = used > 0 ? 1 : 0;
      if (used + gap + word.text.length <= room) break;
      // từ dài hơn cả đoạn: đoạn đủ rộng thì cắt từ qua đoạn sau, đoạn hẹp (đầu, thân) thì bỏ qua cho khỏi vụn chữ
      if (used === 0 && room >= SPLIT_SEGMENT) break;
      nextSegment();
    }
    if (used > 0) used += 1; // dấu cách giữa 2 từ (giữ dấu ·)
    for (let k = 0; k < word.text.length; k += 1) {
      if (used >= segments[s].cells.length) {
        nextSegment();
        if (s >= segments.length) return wi;
      }
      const cell = segments[s].cells[used];
      cell.ch = word.text[k];
      cell.kind = word.kinds[k];
      used += 1;
    }
  }
  return words.length;
}

// cỡ chữ lớn nhất mà cả chương trình vừa hình (thử dần: chia đôi khoảng cỡ chữ)
function fitProgram(ink, width, height, lines, measure) {
  const tryFont = (size) => {
    const cw = measure(size);
    const ch = size * LINE_HEIGHT;
    const segments = segmentsFor(ink, width, height, cw, ch);
    const placed = layout(segments, lines);
    return { size, cw, ch, segments, fits: placed === lines.length, placed };
  };
  let best = tryFont(FONT_MIN);
  if (!best.fits) return best; // màn hình quá nhỏ: chỉ hiện phần đầu chương trình (trọn từ)
  let lo = FONT_MIN;
  let hi = FONT_MAX;
  for (let step = 0; step < 12; step += 1) {
    const mid = (lo + hi) / 2;
    const attempt = tryFont(mid);
    if (attempt.fits) {
      best = attempt;
      lo = mid;
    } else {
      hi = mid;
    }
  }
  return best;
}

// ---------- component ----------

export default function BinaryMoth() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d');
    const reduce =
      typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let ink = null; // mặt nạ của kích thước hiện tại
    let size = { width: 0, height: 0 };
    let program = 0; // chương trình đang viết
    let scene = null; // { cells (thứ tự đọc), font }
    let raf = 0;
    let start = performance.now();
    let lastDraw = 0;
    let visible = true;
    let cancelled = false;

    const measure = (fontSize) => {
      ctx.font = `${fontSize}px ${FONT_FAMILY}`;
      return ctx.measureText('M').width;
    };

    const buildScene = () => {
      if (!ink) return;
      const words = programLines(MOTH_PROGRAMS[program % MOTH_PROGRAMS.length].code).flat();
      const fit = fitProgram(ink, size.width, size.height, words, measure);
      scene = { cells: fit.segments.flatMap((segment) => segment.cells), font: `${fit.size}px ${FONT_FAMILY}`, ch: fit.ch };
    };

    const setup = () => {
      const { width, height } = canvas.getBoundingClientRect();
      if (!width || !height) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      size = { width: Math.round(width), height: Math.round(height) };
      ink = inkTable(size.width, size.height);
      buildScene();
    };

    const total = () => (scene ? (scene.cells.length / TYPE_CPS) * 1000 : 0) + HOLD_MS + FADE_MS + EMPTY_MS;

    const draw = (now) => {
      ctx.clearRect(0, 0, size.width, size.height);
      if (!scene) return;
      const css = getComputedStyle(canvas);
      const color = (name, fallback) => css.getPropertyValue(name).trim() || fallback;
      const palette = {
        txt: color('--moth-color', '#000'),
        kw: color('--moth-kw', '#6d5bd0'),
        num: color('--moth-num', '#d0764f'),
        com: color('--moth-com', '#8a8496'),
        pre: color('--moth-kw', '#6d5bd0'),
        ws: color('--moth-color', '#000'),
      };
      const fresh = color('--moth-fresh', '#000');

      let shown = scene.cells.length;
      let fade = 1;
      if (!reduce) {
        const elapsed = now - start;
        const typeMs = (scene.cells.length / TYPE_CPS) * 1000;
        if (elapsed >= total()) {
          // xong 1 vòng -> chương trình kế tiếp, gõ lại từ đầu
          program += 1;
          buildScene();
          start = now;
          return;
        }
        shown = Math.min(scene.cells.length, Math.floor((elapsed / 1000) * TYPE_CPS));
        const fadeAt = typeMs + HOLD_MS;
        if (elapsed > fadeAt) fade = Math.max(0, 1 - (elapsed - fadeAt) / FADE_MS);
      }
      if (fade <= 0) return;

      ctx.font = scene.font;
      ctx.textBaseline = 'top';
      const typing = !reduce && shown < scene.cells.length;
      for (let i = 0; i < shown; i += 1) {
        const cell = scene.cells[i];
        const pen = typing && shown - i <= GLOW_CELLS;
        const base = cell.kind === 'ws' ? 0.12 + 0.4 * cell.ink : 0.35 + 0.65 * cell.ink ** 1.2;
        ctx.globalAlpha = (pen ? Math.max(base, 0.95) : base) * fade;
        ctx.fillStyle = pen && cell.kind !== 'ws' ? fresh : palette[cell.kind] || palette.txt;
        ctx.fillText(cell.ch, cell.x, cell.y + scene.ch * 0.04);
      }
      ctx.globalAlpha = 1;
    };

    const loop = (now) => {
      raf = window.requestAnimationFrame(loop);
      if (!visible || now - lastDraw < 1000 / FPS) return;
      lastDraw = now;
      draw(now);
    };

    setup();
    start = performance.now();
    if (reduce) draw(start);
    else raf = window.requestAnimationFrame(loop);

    // font mono tải xong thì đo lại cỡ chữ (font dự phòng rộng / hẹp khác) rồi gõ lại từ đầu
    if (document.fonts && typeof document.fonts.load === 'function') {
      document.fonts
        .load(`12px ${FONT_FAMILY}`)
        .then(() => {
          if (cancelled) return;
          buildScene();
          start = performance.now();
          if (reduce) draw(start);
        })
        .catch(() => {});
    }

    // pause when the hero is off screen or the tab is hidden
    const observer =
      typeof IntersectionObserver === 'function'
        ? new IntersectionObserver(([entry]) => {
            visible = entry.isIntersecting && !document.hidden;
          })
        : null;
    observer?.observe(canvas);
    const onResize = () => {
      setup();
      start = performance.now();
      if (reduce) draw(start);
    };
    window.addEventListener('resize', onResize);

    return () => {
      cancelled = true;
      window.cancelAnimationFrame(raf);
      observer?.disconnect();
      window.removeEventListener('resize', onResize);
    };
  }, []);

  return <canvas ref={canvasRef} className={styles.moth} aria-hidden="true" />;
}
