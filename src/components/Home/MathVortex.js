import React, { useEffect, useRef } from 'react';
import styles from './styles.module.css';

// ký hiệu toán bị cuốn vào một cơn lốc, rồi bay ra xếp thành dấu vô cực, lặp lại
// mỗi ký hiệu có 2 vị trí tính sẵn theo thời gian, một trong lốc và một trên đường vô cực, vị trí vẽ là trộn giữa 2 cái
// màn hình rộng thì nằm cột phải của hero, màn hình nhỏ thì chìm phía sau chữ

const GLYPHS = ['∑', '∫', 'π', '√', '∂', 'λ', '∀', '∃', '∈', '≡', 'φ', '∇', 'θ', '⊂', 'ε', 'Ω', '≤', '∏', '+', '='];
const FONT = '"Literata", Georgia, serif';
const COLORS = ['--vortex-a', '--vortex-b', '--vortex-c'];
const SPRITE = 40; // cỡ chữ gốc trong ảnh vẽ sẵn, vẽ lên canvas thì thu lại
const FPS = 40;

// 1 vòng (giây): xoáy, bay ra, giữ dấu vô cực, bị hút lại
const SWIRL = 5;
const FORM = 3;
const HOLD = 7;
const PULL = 2.5;
const LOOP = SWIRL + FORM + HOLD + PULL;

const smooth = (x) => {
  const t = Math.min(1, Math.max(0, x));
  return t * t * (3 - 2 * t);
};

// ngẫu nhiên cố định, lần nào mở trang hình cũng giống nhau
function randomizer(seed) {
  let a = seed;
  return () => {
    a = (a * 1664525 + 1013904223) % 4294967296;
    return a / 4294967296;
  };
}

function makeParticles(count) {
  const rand = randomizer(20260101);
  return Array.from({ length: count }, (_, i) => ({
    glyph: i % GLYPHS.length,
    color: Math.floor(rand() * COLORS.length),
    u: i / count, // chỗ trên đường vô cực, chia đều để nét không bị thủng
    h: rand(), // độ cao trong lốc
    phase: rand() * Math.PI * 2,
    lane: (rand() + rand() + rand()) / 1.5 - 1, // lệch khỏi đường, dồn về giữa
    size: 0.75 + rand() * 0.6,
    lag: rand() * 0.45, // mỗi cái bay ra trễ một chút
    spin: rand() * 0.8 - 0.4,
  }));
}

export default function MathVortex() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d');
    const reduce =
      typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let width = 0;
    let height = 0;
    let dpr = 1;
    let particles = [];
    let sprites = [];
    let raf = 0;
    let last = 0;
    let time = 0;
    let visible = true;
    let cancelled = false;

    // vẽ sẵn từng ký hiệu theo từng màu, mỗi khung hình chỉ việc dán ảnh
    const buildSprites = () => {
      const css = getComputedStyle(canvas);
      const box = SPRITE * 1.6;
      sprites = COLORS.map((name) => {
        const color = css.getPropertyValue(name).trim() || '#c9b8ff';
        return GLYPHS.map((glyph) => {
          const image = document.createElement('canvas');
          image.width = box * dpr;
          image.height = box * dpr;
          const pen = image.getContext('2d');
          pen.scale(dpr, dpr);
          pen.font = `${SPRITE}px ${FONT}`;
          pen.textAlign = 'center';
          pen.textBaseline = 'middle';
          pen.fillStyle = color;
          pen.fillText(glyph, box / 2, box / 2);
          return image;
        });
      });
    };

    const setup = () => {
      const rect = canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      width = rect.width;
      height = rect.height;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      particles = makeParticles(width < 500 ? 90 : 170);
      buildSprites();
    };

    const draw = () => {
      if (!width) return;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);
      const cx = width / 2;
      const cy = height / 2;
      const loop = time % LOOP;
      const base = Math.min(width / 22, 28);

      const items = particles.map((p) => {
        // mix 0 là đang trong lốc, 1 là đang trên dấu vô cực
        let mix;
        if (reduce) mix = 1;
        else if (loop < SWIRL + FORM) mix = smooth((loop - SWIRL - p.lag) / (FORM - 0.5));
        else mix = 1 - smooth((loop - SWIRL - FORM - HOLD - p.lag) / (PULL - 0.5));

        // lốc xoáy, dưới hẹp trên rộng, ký hiệu vừa quay vừa bị cuốn lên
        const h = (p.h + time * 0.07) % 1;
        const angle = p.phase + time * (3.4 - 1.6 * h);
        const radius = width * (0.035 + 0.36 * h ** 1.5);
        const sway = Math.sin(time * 0.8 + h * 4) * width * 0.03 * (1 - h);
        const vx = cx + sway + Math.cos(angle) * radius;
        const vy = height * (0.94 - 0.84 * h) + Math.sin(angle) * radius * 0.22;
        const vz = Math.sin(angle);
        // tới đỉnh thì mờ dần rồi hiện lại ở đáy, không bị giật
        const edge = Math.min(1, h / 0.08, (1 - h) / 0.12);

        // dấu vô cực (lemniscate), lane làm nét dày lên
        const s = (p.u + time * 0.045) * Math.PI * 2;
        const d = 1 + Math.sin(s) ** 2;
        const reach = width * 0.42;
        const thick = 1 + p.lane * 0.13;
        const ix = cx + (reach * thick * Math.cos(s)) / d;
        const iy = cy + (reach * thick * 1.15 * Math.sin(s) * Math.cos(s)) / d;
        const iz = Math.sin(s);

        const z = vz * (1 - mix) + iz * mix;
        return {
          p,
          x: vx * (1 - mix) + ix * mix,
          y: vy * (1 - mix) + iy * mix,
          z,
          alpha: (0.42 + 0.29 * (z + 1)) * (edge * (1 - mix) + mix),
        };
      });

      items.sort((a, b) => a.z - b.z);
      for (const item of items) {
        const size = base * item.p.size * (0.8 + 0.3 * item.z) * 1.6;
        const image = sprites[item.p.color][item.p.glyph];
        const turn = item.p.spin + (reduce ? 0 : Math.sin(time * 0.9 + item.p.phase) * 0.35);
        const cos = Math.cos(turn) * dpr;
        const sin = Math.sin(turn) * dpr;
        ctx.globalAlpha = item.alpha;
        ctx.setTransform(cos, sin, -sin, cos, item.x * dpr, item.y * dpr);
        ctx.drawImage(image, -size / 2, -size / 2, size, size);
      }
      ctx.globalAlpha = 1;
    };

    const tick = (now) => {
      raf = window.requestAnimationFrame(tick);
      if (now - last < 1000 / FPS) return;
      const step = Math.min(0.1, (now - last) / 1000);
      last = now;
      if (!visible) return;
      time += step;
      draw();
    };

    setup();
    if (reduce) draw();
    else raf = window.requestAnimationFrame(tick);

    const refresh = () => {
      if (cancelled || !width) return;
      buildSprites();
      if (reduce) draw();
    };
    document.fonts?.load(`${SPRITE}px ${FONT}`).then(refresh).catch(() => {});

    // đổi sáng tối thì đổi màu ký hiệu
    const theme = new MutationObserver(refresh);
    theme.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

    // cuộn khỏi hero thì ngừng vẽ cho đỡ tốn pin
    const inView = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
    });
    inView.observe(canvas);

    const resize = new ResizeObserver(() => {
      const rect = canvas.getBoundingClientRect();
      if (rect.width === width && rect.height === height) return;
      setup();
      if (reduce) draw();
    });
    resize.observe(canvas);

    return () => {
      cancelled = true;
      window.cancelAnimationFrame(raf);
      theme.disconnect();
      inView.disconnect();
      resize.disconnect();
    };
  }, []);

  return <canvas ref={canvasRef} className={styles.vortex} aria-hidden="true" />;
}
