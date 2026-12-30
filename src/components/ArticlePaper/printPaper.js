// chuẩn bị bản in rồi mở hộp thoại in của trình duyệt
// mọi thứ chạy trên máy người đọc, không gửi nội dung bài đi đâu
const WAIT_MS = 10000;
const FACES = ['400', '700', 'italic 400', 'italic 700'];

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const nextFrame = () => new Promise((resolve) => requestAnimationFrame(() => resolve()));

function imageReady(img) {
  if (img.complete) return Promise.resolve();
  return new Promise((resolve) => {
    img.addEventListener('load', resolve, { once: true });
    img.addEventListener('error', resolve, { once: true });
  });
}

async function fontsReady() {
  if (!document.fonts) return;
  await Promise.allSettled([
    ...FACES.map((face) => document.fonts.load(`${face} 11pt "MathAlgo Paper"`, 'aắđ')),
    document.fonts.load('400 9pt "MathAlgo Paper Mono"', 'aắđ'),
  ]);
  await document.fonts.ready;
}

// giấy không cuộn ngang được, công thức dài hơn cột chữ thì thu nhỏ vừa đủ
function fitFormulas(root) {
  const formulas = [...root.querySelectorAll('.katex')];
  for (const el of formulas) el.style.fontSize = '';
  const scales = formulas.map((el) => {
    const inner = el.querySelector('.katex-html');
    const box = el.closest('p, li, figure, div');
    if (!inner || !box) return 1;
    const display = Boolean(el.closest('.katex-display'));
    const parts = [...inner.children].filter((part) => part.classList.contains('base')).map((part) => part.offsetWidth);
    // số (1) nằm đè ở lề phải, công thức canh giữa nên phải chừa chỗ cả hai bên
    const tag = inner.querySelector('.tag');
    const room = box.clientWidth - (tag ? 2 * tag.offsetWidth + 16 : 0);
    const width = display ? parts.reduce((sum, w) => sum + w, 0) : Math.max(0, ...parts);
    return width > room + 1 ? Math.max(0.35, (room / width) * 0.985) : 1;
  });
  formulas.forEach((el, i) => {
    if (scales[i] === 1) return;
    const own = parseFloat(getComputedStyle(el).fontSize);
    el.style.fontSize = `${(own * scales[i]).toFixed(2)}px`;
  });
}

// true nếu hộp thoại in đã mở
export async function printPaper({ root, fileName, signal }) {
  if (!root || typeof window.print !== 'function') return false;
  await nextFrame();
  await Promise.race([Promise.all([fontsReady(), ...[...root.querySelectorAll('img')].map(imageReady)]), sleep(WAIT_MS)]);
  if (signal.aborted) return false;
  // ảnh hỏng thì bỏ trống, không in icon vỡ
  for (const img of root.querySelectorAll('img')) img.hidden = img.naturalWidth === 0;
  fitFormulas(root);
  await nextFrame();
  if (signal.aborted) return false;

  // tên file PDF lấy theo tiêu đề trang, đổi tạm rồi trả lại
  const oldTitle = document.title;
  let opened = false;
  const onBefore = () => {
    opened = true;
  };
  const restore = () => {
    if (document.title === fileName) document.title = oldTitle;
  };
  window.addEventListener('beforeprint', onBefore, { once: true });
  window.addEventListener('afterprint', restore, { once: true });
  document.title = fileName;
  try {
    window.print();
  } catch {
    // trình duyệt chặn in, xử lý chung với trường hợp không mở được ở dưới
  }
  // trình duyệt nằm trong app chat hay bỏ qua lệnh in mà không báo gì
  for (let i = 0; i < 20 && !opened; i += 1) await sleep(100);
  window.removeEventListener('beforeprint', onBefore);
  if (!opened) {
    window.removeEventListener('afterprint', restore);
    restore();
  }
  return opened;
}
