// Phân tích ngữ cảnh LaTeX + gợi ý / auto-correct cho trình soạn thảo dạng chữ

// Bảng sửa lỗi gõ nhầm lệnh LaTeX phổ biến
const COMMAND_TYPOS = {
  farc: { insert: '\\frac{}{}', label: '\\frac{a}{b}', hint: 'Phân số', tex: '\\frac{a}{b}', caretBack: 3 },
  frca: { insert: '\\frac{}{}', label: '\\frac{a}{b}', hint: 'Phân số', tex: '\\frac{a}{b}', caretBack: 3 },
  sqtr: { insert: '\\sqrt{}', label: '\\sqrt{x}', hint: 'Căn bậc hai', tex: '\\sqrt{x}', caretBack: 1 },
  srqt: { insert: '\\sqrt{}', label: '\\sqrt{x}', hint: 'Căn bậc hai', tex: '\\sqrt{x}', caretBack: 1 },
  alhpa: { insert: '\\alpha', label: '\\alpha', hint: 'Chữ Hy Lạp alpha', tex: '\\alpha' },
  aplh: { insert: '\\alpha', label: '\\alpha', hint: 'Chữ Hy Lạp alpha', tex: '\\alpha' },
  beata: { insert: '\\beta', label: '\\beta', hint: 'Chữ Hy Lạp beta', tex: '\\beta' },
  gama: { insert: '\\gamma', label: '\\gamma', hint: 'Chữ Hy Lạp gamma', tex: '\\gamma' },
  delat: { insert: '\\delta', label: '\\delta', hint: 'Chữ Hy Lạp delta', tex: '\\delta' },
  epslion: { insert: '\\epsilon', label: '\\epsilon', hint: 'Epsilon', tex: '\\epsilon' },
  varepslion: { insert: '\\varepsilon', label: '\\varepsilon', hint: 'Varepsilon', tex: '\\varepsilon' },
  theat: { insert: '\\theta', label: '\\theta', hint: 'Theta', tex: '\\theta' },
  lamdba: { insert: '\\lambda', label: '\\lambda', hint: 'Lambda', tex: '\\lambda' },
  labmda: { insert: '\\lambda', label: '\\lambda', hint: 'Lambda', tex: '\\lambda' },
  sgima: { insert: '\\sigma', label: '\\sigma', hint: 'Sigma', tex: '\\sigma' },
  omgea: { insert: '\\omega', label: '\\omega', hint: 'Omega', tex: '\\omega' },
  phii: { insert: '\\phi', label: '\\phi', hint: 'Phi', tex: '\\phi' },
  varhpi: { insert: '\\varphi', label: '\\varphi', hint: 'Varphi', tex: '\\varphi' },
  infitiny: { insert: '\\infty', label: '\\infty', hint: 'Vô cực', tex: '\\infty' },
  infinty: { insert: '\\infty', label: '\\infty', hint: 'Vô cực', tex: '\\infty' },
  inft: { insert: '\\infty', label: '\\infty', hint: 'Vô cực', tex: '\\infty' },
  tiems: { insert: '\\times', label: '\\times', hint: 'Phép nhân', tex: '\\times' },
  cdto: { insert: '\\cdot', label: '\\cdot', hint: 'Dấu nhân chấm', tex: 'a \\cdot b' },
  foral: { insert: '\\forall', label: '\\forall', hint: 'Với mọi', tex: '\\forall' },
  exits: { insert: '\\exists', label: '\\exists', hint: 'Tồn tại', tex: '\\exists' },
  subest: { insert: '\\subset', label: '\\subset', hint: 'Tập con', tex: '\\subset' },
  substeq: { insert: '\\subseteq', label: '\\subseteq', hint: 'Tập con hoặc bằng', tex: '\\subseteq' },
  rigtharrow: { insert: '\\rightarrow', label: '\\rightarrow', hint: 'Mũi tên phải', tex: '\\rightarrow' },
  righarrow: { insert: '\\rightarrow', label: '\\rightarrow', hint: 'Mũi tên phải', tex: '\\rightarrow' },
  leftarrw: { insert: '\\leftarrow', label: '\\leftarrow', hint: 'Mũi tên trái', tex: '\\leftarrow' },
  eqiv: { insert: '\\equiv', label: '\\equiv', hint: 'Đồng dư / tương đương', tex: '\\equiv' },
  appox: { insert: '\\approx', label: '\\approx', hint: 'Xấp xỉ', tex: '\\approx' },
  txet: { insert: '\\text{}', label: '\\text{...}', hint: 'Chữ trong công thức', tex: '\\text{abc}', caretBack: 1 },
  smu: { insert: '\\sum_{i=1}^{n}', label: '\\sum_{i=1}^{n}', hint: 'Tổng sigma', tex: '\\sum_{i=1}^{n}', caretBack: 0 },
  itn: { insert: '\\int_{a}^{b}', label: '\\int_{a}^{b}', hint: 'Tích phân', tex: '\\int_{a}^{b}', caretBack: 0 },
  begn: { insert: '\\begin{}', label: '\\begin{...}', hint: 'Mở môi trường', tex: '', caretBack: 1 },
};

// Danh sách lệnh LaTeX gợi ý khi gõ \...
const LATEX_COMMANDS = [
  { cmd: 'frac', insert: '\\frac{}{}', label: '\\frac{a}{b}', hint: 'Phân số', tex: '\\frac{a}{b}', caretBack: 3 },
  { cmd: 'dfrac', insert: '\\dfrac{}{}', label: '\\dfrac{a}{b}', hint: 'Phân số lớn', tex: '\\dfrac{a}{b}', caretBack: 3 },
  { cmd: 'sqrt', insert: '\\sqrt{}', label: '\\sqrt{x}', hint: 'Căn bậc hai', tex: '\\sqrt{x}', caretBack: 1 },
  { cmd: 'sum', insert: '\\sum_{i=1}^{n}', label: '\\sum_{i=1}^{n}', hint: 'Tổng sigma', tex: '\\sum_{i=1}^{n}' },
  { cmd: 'prod', insert: '\\prod_{i=1}^{n}', label: '\\prod_{i=1}^{n}', hint: 'Tích pi', tex: '\\prod_{i=1}^{n}' },
  { cmd: 'int', insert: '\\int_{a}^{b}', label: '\\int_{a}^{b}', hint: 'Tích phân', tex: '\\int_{a}^{b}' },
  { cmd: 'lim', insert: '\\lim_{n \\to \\infty}', label: '\\lim_{n \\to \\infty}', hint: 'Giới hạn', tex: '\\lim_{n \\to \\infty}' },
  { cmd: 'binom', insert: '\\binom{}{}', label: '\\binom{n}{k}', hint: 'Tổ hợp chập', tex: '\\binom{n}{k}', caretBack: 3 },
  { cmd: 'text', insert: '\\text{}', label: '\\text{...}', hint: 'Chữ thường', tex: '\\text{abc}', caretBack: 1 },
  { cmd: 'mathbb', insert: '\\mathbb{R}', label: '\\mathbb{R}', hint: 'Tập số thực R', tex: '\\mathbb{R}' },
  { cmd: 'mathcal', insert: '\\mathcal{}', label: '\\mathcal{O}', hint: 'Chữ hoa mỹ thuật', tex: '\\mathcal{O}', caretBack: 1 },
  { cmd: 'left', insert: '\\left(  \\right)', label: '\\left( ... \\right)', hint: 'Ngoặc co giãn', tex: '\\left( x \\right)', caretBack: 8 },
  { cmd: 'cases', insert: '\\begin{cases}\n  \n\\end{cases}', label: '\\begin{cases}', hint: 'Hệ điều kiện', tex: '\\begin{cases} x \\\\ y \\end{cases}', caretBack: 12 },
  { cmd: 'pmatrix', insert: '\\begin{pmatrix}\n  \n\\end{pmatrix}', label: '\\begin{pmatrix}', hint: 'Ma trận ngoặc tròn', tex: '\\begin{pmatrix} a & b \\\\ c & d \\end{pmatrix}', caretBack: 14 },
  { cmd: 'bmatrix', insert: '\\begin{bmatrix}\n  \n\\end{bmatrix}', label: '\\begin{bmatrix}', hint: 'Ma trận ngoặc vuông', tex: '\\begin{bmatrix} a & b \\\\ c & d \\end{bmatrix}', caretBack: 14 },
  { cmd: 'aligned', insert: '\\begin{aligned}\n  \n\\end{aligned}', label: '\\begin{aligned}', hint: 'Căn thẳng dấu =', tex: '\\begin{aligned} a &= b \\\\ c &= d \\end{aligned}', caretBack: 14 },
  { cmd: 'alpha', insert: '\\alpha', label: '\\alpha', hint: 'Alpha', tex: '\\alpha' },
  { cmd: 'beta', insert: '\\beta', label: '\\beta', hint: 'Beta', tex: '\\beta' },
  { cmd: 'gamma', insert: '\\gamma', label: '\\gamma', hint: 'Gamma', tex: '\\gamma' },
  { cmd: 'delta', insert: '\\delta', label: '\\delta', hint: 'Delta nhỏ', tex: '\\delta' },
  { cmd: 'Delta', insert: '\\Delta', label: '\\Delta', hint: 'Delta lớn', tex: '\\Delta' },
  { cmd: 'epsilon', insert: '\\epsilon', label: '\\epsilon', hint: 'Epsilon', tex: '\\epsilon' },
  { cmd: 'varepsilon', insert: '\\varepsilon', label: '\\varepsilon', hint: 'Varepsilon', tex: '\\varepsilon' },
  { cmd: 'theta', insert: '\\theta', label: '\\theta', hint: 'Theta', tex: '\\theta' },
  { cmd: 'lambda', insert: '\\lambda', label: '\\lambda', hint: 'Lambda', tex: '\\lambda' },
  { cmd: 'mu', insert: '\\mu', label: '\\mu', hint: 'Mu', tex: '\\mu' },
  { cmd: 'pi', insert: '\\pi', label: '\\pi', hint: 'Số pi', tex: '\\pi' },
  { cmd: 'sigma', insert: '\\sigma', label: '\\sigma', hint: 'Sigma nhỏ', tex: '\\sigma' },
  { cmd: 'Sigma', insert: '\\Sigma', label: '\\Sigma', hint: 'Sigma lớn', tex: '\\Sigma' },
  { cmd: 'phi', insert: '\\phi', label: '\\phi', hint: 'Phi', tex: '\\phi' },
  { cmd: 'varphi', insert: '\\varphi', label: '\\varphi', hint: 'Varphi', tex: '\\varphi' },
  { cmd: 'omega', insert: '\\omega', label: '\\omega', hint: 'Omega nhỏ', tex: '\\omega' },
  { cmd: 'Omega', insert: '\\Omega', label: '\\Omega', hint: 'Omega lớn', tex: '\\Omega' },
  { cmd: 'infty', insert: '\\infty', label: '\\infty', hint: 'Vô cực', tex: '\\infty' },
  { cmd: 'cdot', insert: '\\cdot', label: '\\cdot', hint: 'Nhân chấm', tex: 'a \\cdot b' },
  { cmd: 'cdots', insert: '\\cdots', label: '\\cdots', hint: 'Ba chấm giữa dòng', tex: 'a_1 + \\cdots + a_n' },
  { cmd: 'dots', insert: '\\dots', label: '\\dots', hint: 'Ba chấm dưới dòng', tex: '1, 2, \\dots, n' },
  { cmd: 'times', insert: '\\times', label: '\\times', hint: 'Dấu nhân', tex: '\\times' },
  { cmd: 'pm', insert: '\\pm', label: '\\pm', hint: 'Cộng trừ', tex: '\\pm' },
  { cmd: 'le', insert: '\\le', label: '\\le', hint: 'Nhỏ hơn hoặc bằng', tex: '\\le' },
  { cmd: 'ge', insert: '\\ge', label: '\\ge', hint: 'Lớn hơn hoặc bằng', tex: '\\ge' },
  { cmd: 'neq', insert: '\\neq', label: '\\neq', hint: 'Khác', tex: '\\neq' },
  { cmd: 'approx', insert: '\\approx', label: '\\approx', hint: 'Xấp xỉ', tex: '\\approx' },
  { cmd: 'equiv', insert: '\\equiv', label: '\\equiv', hint: 'Đồng dư / tương đương', tex: '\\equiv' },
  { cmd: 'pmod', insert: '\\pmod{}', label: '\\pmod{m}', hint: 'Modulo', tex: '\\pmod{m}', caretBack: 1 },
  { cmd: 'to', insert: '\\to', label: '\\to', hint: 'Tiến tới', tex: 'n \\to \\infty' },
  { cmd: 'rightarrow', insert: '\\rightarrow', label: '\\rightarrow', hint: 'Mũi tên phải', tex: '\\rightarrow' },
  { cmd: 'Rightarrow', insert: '\\Rightarrow', label: '\\Rightarrow', hint: 'Suy ra', tex: '\\Rightarrow' },
  { cmd: 'Leftrightarrow', insert: '\\Leftrightarrow', label: '\\Leftrightarrow', hint: 'Tương đương', tex: '\\Leftrightarrow' },
  { cmd: 'forall', insert: '\\forall', label: '\\forall', hint: 'Với mọi', tex: '\\forall' },
  { cmd: 'exists', insert: '\\exists', label: '\\exists', hint: 'Tồn tại', tex: '\\exists' },
  { cmd: 'in', insert: '\\in', label: '\\in', hint: 'Thuộc', tex: 'x \\in A' },
  { cmd: 'notin', insert: '\\notin', label: '\\notin', hint: 'Không thuộc', tex: 'x \\notin A' },
  { cmd: 'subset', insert: '\\subset', label: '\\subset', hint: 'Tập con', tex: 'A \\subset B' },
  { cmd: 'subseteq', insert: '\\subseteq', label: '\\subseteq', hint: 'Tập con hoặc bằng', tex: 'A \\subseteq B' },
  { cmd: 'cup', insert: '\\cup', label: '\\cup', hint: 'Hợp', tex: 'A \\cup B' },
  { cmd: 'cap', insert: '\\cap', label: '\\cap', hint: 'Giao', tex: 'A \\cap B' },
  { cmd: 'emptyset', insert: '\\emptyset', label: '\\emptyset', hint: 'Tập rỗng', tex: '\\emptyset' },
  { cmd: 'sin', insert: '\\sin', label: '\\sin', hint: 'Hàm sin', tex: '\\sin x' },
  { cmd: 'cos', insert: '\\cos', label: '\\cos', hint: 'Hàm cos', tex: '\\cos x' },
  { cmd: 'tan', insert: '\\tan', label: '\\tan', hint: 'Hàm tan', tex: '\\tan x' },
  { cmd: 'log', insert: '\\log', label: '\\log', hint: 'Logarit', tex: '\\log n' },
  { cmd: 'ln', insert: '\\ln', label: '\\ln', hint: 'Logarit tự nhiên', tex: '\\ln x' },
  { cmd: 'exp', insert: '\\exp', label: '\\exp', hint: 'Hàm mũ', tex: '\\exp(x)' },
  { cmd: 'max', insert: '\\max', label: '\\max', hint: 'Giá trị lớn nhất', tex: '\\max(a, b)' },
  { cmd: 'min', insert: '\\min', label: '\\min', hint: 'Giá trị nhỏ nhất', tex: '\\min(a, b)' },
  { cmd: 'gcd', insert: '\\gcd', label: '\\gcd', hint: 'Ước chung lớn nhất', tex: '\\gcd(a, b)' },
  { cmd: 'overline', insert: '\\overline{}', label: '\\overline{x}', hint: 'Gạch ngang trên', tex: '\\overline{z}', caretBack: 1 },
  { cmd: 'hat', insert: '\\hat{}', label: '\\hat{x}', hint: 'Dấu mũ', tex: '\\hat{x}', caretBack: 1 },
  { cmd: 'vec', insert: '\\vec{}', label: '\\vec{v}', hint: 'Vector', tex: '\\vec{v}', caretBack: 1 },
  { cmd: 'partial', insert: '\\partial', label: '\\partial', hint: 'Đạo hàm riêng', tex: '\\frac{\\partial f}{\\partial x}' },
  { cmd: 'nabla', insert: '\\nabla', label: '\\nabla', hint: 'Gradient / Nabla', tex: '\\nabla f' },
];

// Hàm toán học hay quên dấu "\" khi gõ trong $...$
const BARE_FUNCTIONS = [
  'arcsin',
  'arccos',
  'arctan',
  'sinh',
  'cosh',
  'tanh',
  'sin',
  'cos',
  'tan',
  'cot',
  'sec',
  'csc',
  'log',
  'ln',
  'exp',
  'lim',
  'sup',
  'inf',
  'max',
  'min',
  'gcd',
  'det',
  'dim',
  'ker',
  'deg',
];

const ASCII_OPERATORS = [
  { re: /<=>$/, label: 'Tương đương', insert: '\\Leftrightarrow', tex: '\\Leftrightarrow' },
  { re: /=>$/, label: 'Suy ra', insert: '\\Rightarrow', tex: '\\Rightarrow' },
  { re: /<=$/, label: 'Nhỏ hơn hoặc bằng', insert: '\\le', tex: '\\le' },
  { re: />=$/, label: 'Lớn hơn hoặc bằng', insert: '\\ge', tex: '\\ge' },
  { re: /!=$/, label: 'Khác', insert: '\\neq', tex: '\\neq' },
  { re: /~=$/, label: 'Xấp xỉ', insert: '\\approx', tex: '\\approx' },
  { re: /->$/, label: 'Mũi tên tiến tới', insert: '\\to', tex: '\\to' },
  { re: /<-$/, label: 'Mũi tên trái', insert: '\\leftarrow', tex: '\\leftarrow' },
  { re: /\+-$/, label: 'Cộng trừ', insert: '\\pm', tex: '\\pm' },
  { re: /-\+$/, label: 'Trừ cộng', insert: '\\mp', tex: '\\mp' },
];

const BLOCK_ENV_SNIPPETS = [
  { key: 'theorem', label: 'Định lý', insert: '::: theorem \n\n:::', caretBack: 4 },
  { key: 'definition', label: 'Định nghĩa', insert: '::: definition \n\n:::', caretBack: 4 },
  { key: 'lemma', label: 'Bổ đề', insert: '::: lemma \n\n:::', caretBack: 4 },
  { key: 'proof', label: 'Chứng minh', insert: '::: proof\n\n:::', caretBack: 4 },
  { key: 'example', label: 'Ví dụ', insert: '::: example \n\n:::', caretBack: 4 },
];

// Khoảng cách Levenshtein nhỏ gọn cho fuzzy sửa lỗi lệnh \...
function editDistance(a, b) {
  if (Math.abs(a.length - b.length) > 2) return 3;
  const dp = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i += 1) {
    let prev = dp[0];
    dp[0] = i;
    for (let j = 1; j <= b.length; j += 1) {
      const temp = dp[j];
      dp[j] = a[i - 1] === b[j - 1] ? prev : 1 + Math.min(prev, dp[j], dp[j - 1]);
      prev = temp;
    }
  }
  return dp[b.length];
}

// Quét văn bản tới vị trí con trỏ để biết đang ở code block, $$display$$, $inline$, hay text thường
export function getLatexContext(text, caret) {
  const s = String(text ?? '');
  const pos = Math.max(0, Math.min(caret ?? s.length, s.length));
  let inFence = false;
  let mathMode = null; // null | 'inline' | 'display'
  let mathStart = -1;
  let lineStart = true;

  for (let i = 0; i < pos; ) {
    // Đầu dòng: kiểm tra ```
    if (lineStart && !mathMode) {
      const rest = s.slice(i);
      const fenceMatch = /^[ \t]*```/.exec(rest);
      if (fenceMatch) {
        inFence = !inFence;
        const nl = s.indexOf('\n', i);
        if (nl === -1 || nl >= pos) {
          return { mode: 'code', mathStart: -1 };
        }
        i = nl + 1;
        lineStart = true;
        continue;
      }
    }

    if (inFence) {
      const nl = s.indexOf('\n', i);
      if (nl === -1 || nl >= pos) {
        return { mode: 'code', mathStart: -1 };
      }
      i = nl + 1;
      lineStart = true;
      continue;
    }

    const ch = s[i];
    if (ch === '\\') {
      i += 2;
      lineStart = false;
      continue;
    }

    // code trong dòng `...` / ``...``: bên trong là chữ thường, $ kg phải công thức (giống lúc hiển thị, MathText.js)
    if (ch === '`') {
      let run = 1;
      while (s[i + run] === '`') run += 1;
      const fence = '`'.repeat(run);
      const lineEnd = s.indexOf('\n', i) === -1 ? s.length : s.indexOf('\n', i);
      let close = -1;
      for (let j = s.indexOf(fence, i + run); j !== -1 && j < lineEnd; j = s.indexOf(fence, j + 1)) {
        if (s[j - 1] !== '`' && s[j + run] !== '`') {
          close = j;
          break;
        }
      }
      i = close === -1 ? i + run : close + run;
      lineStart = false;
      continue;
    }

    // Dòng trống đóng inline math bị quên đóng (tránh lan cả bài)
    if (ch === '\n') {
      if (mathMode === 'inline' && s[i + 1] === '\n') {
        mathMode = null;
        mathStart = -1;
      }
      i += 1;
      lineStart = true;
      continue;
    }

    if (ch === '$') {
      const isDouble = s[i + 1] === '$';
      if (isDouble) {
        if (mathMode === 'display') {
          mathMode = null;
          mathStart = -1;
          i += 2;
          lineStart = false;
          continue;
        }
        if (!mathMode) {
          mathMode = 'display';
          mathStart = i + 2;
          i += 2;
          lineStart = false;
          continue;
        }
      } else {
        if (mathMode === 'inline') {
          // chỉ đóng inline nếu trước $ không phải khoảng trắng (hoặc công thức rỗng)
          if (i > mathStart && !/\s/.test(s[i - 1])) {
            mathMode = null;
            mathStart = -1;
          }
          i += 1;
          lineStart = false;
          continue;
        }
        if (!mathMode) {
          // '$ 5' không phải math
          if (i + 1 < s.length && !/\s/.test(s[i + 1])) {
            mathMode = 'inline';
            mathStart = i + 1;
          }
          i += 1;
          lineStart = false;
          continue;
        }
      }
    }

    i += 1;
    lineStart = false;
  }

  if (inFence) return { mode: 'code', mathStart: -1 };
  if (mathMode === 'display') return { mode: 'display', mathStart };
  if (mathMode === 'inline') return { mode: 'inline', mathStart };
  return { mode: 'text', mathStart: -1 };
}

// Tìm tất cả công thức $...$ và $$...$$ đã đóng kín trong văn bản (bỏ qua khối ```code``` và \$)
export function findMathRanges(text) {
  const s = String(text ?? '');
  const ranges = [];
  let inFence = false;
  let lineStart = true;

  for (let i = 0; i < s.length; ) {
    if (lineStart) {
      const fenceMatch = /^[ \t]*```/.exec(s.slice(i));
      if (fenceMatch) {
        inFence = !inFence;
        const nl = s.indexOf('\n', i);
        if (nl === -1) break;
        i = nl + 1;
        lineStart = true;
        continue;
      }
    }

    if (inFence) {
      const nl = s.indexOf('\n', i);
      if (nl === -1) break;
      i = nl + 1;
      lineStart = true;
      continue;
    }

    const ch = s[i];
    if (ch === '\\') {
      i += 2;
      lineStart = false;
      continue;
    }

    if (ch === '$') {
      const isDouble = s[i + 1] === '$';
      if (isDouble) {
        let close = -1;
        for (let j = i + 2; j < s.length - 1; j += 1) {
          if (s[j] === '\\') {
            j += 1;
          } else if (s[j] === '$' && s[j + 1] === '$') {
            close = j;
            break;
          }
        }
        if (close !== -1) {
          const inner = s.slice(i + 2, close);
          if (inner.trim()) {
            ranges.push({
              start: i,
              end: close + 2,
              innerStart: i + 2,
              innerEnd: close,
              tex: inner.trim(),
              display: true,
            });
          }
          i = close + 2;
          lineStart = false;
          continue;
        }
      } else if (i + 1 < s.length && !/\s/.test(s[i + 1])) {
        let close = -1;
        for (let j = i + 1; j < s.length; j += 1) {
          if (s[j] === '\\') {
            j += 1;
          } else if (s[j] === '\n' && s[j + 1] === '\n') {
            break;
          } else if (s[j] === '$') {
            if (j > i + 1 && !/\s/.test(s[j - 1])) close = j;
            break;
          }
        }
        if (close !== -1) {
          const inner = s.slice(i + 1, close);
          if (inner.trim()) {
            ranges.push({
              start: i,
              end: close + 1,
              innerStart: i + 1,
              innerEnd: close,
              tex: inner.trim(),
              display: false,
            });
          }
          i = close + 1;
          lineStart = false;
          continue;
        }
      }
    }

    lineStart = ch === '\n';
    i += 1;
  }

  return ranges;
}

function makeItem(item) {
  const replacement = item.replacement ?? '';
  const caretOffset = item.caretOffset ?? replacement.length - (item.caretBack || 0);
  return {
    id: item.id,
    kind: item.kind || 'suggest', // 'fix' | 'suggest'
    label: item.label,
    hint: item.hint || '',
    previewText: item.previewText ?? replacement,
    previewTex: item.previewTex ?? '',
    rangeStart: item.rangeStart,
    rangeEnd: item.rangeEnd,
    replacement,
    collapseOnApply: Boolean(item.collapseOnApply),
    caretPos: item.rangeStart + Math.max(0, Math.min(caretOffset, replacement.length)),
  };
}

// Kiểm tra trong ngữ cảnh văn bản thường xem đoạn ngay trước con trỏ có phải công thức bị quên bọc $ không
function analyzeTextMode(text, pos, allowBlockEnv = true, singleLine = false) {
  const lineStartIdx = text.lastIndexOf('\n', pos - 1) + 1;
  const lineBefore = text.slice(lineStartIdx, pos);

  // 1) Gõ ::: ở đầu dòng -> gợi ý block học thuật
  const envMatch = allowBlockEnv && !singleLine ? /^:::\s*([a-z]*)$/i.exec(lineBefore) : null;
  if (envMatch) {
    const q = envMatch[1].toLowerCase();
    const matches = BLOCK_ENV_SNIPPETS.filter((b) => !q || b.key.startsWith(q));
    if (matches.length) {
      return {
        targetLabel: lineBefore,
        anchorPos: lineStartIdx,
        items: matches.map((m) =>
          makeItem({
            id: `env-${m.key}`,
            kind: 'suggest',
            label: `Khối ${m.label}`,
            previewText: m.insert.replace(/\n/g, ' '),
            rangeStart: lineStartIdx,
            rangeEnd: pos,
            replacement: m.insert,
            caretBack: m.caretBack,
          }),
        ),
      };
    }
  }

  // Không đụng tới URL, markdown link [..](..), ảnh [hình ..], hoặc chú thích [^1]
  if (/https?:\/\/\S*$/.test(lineBefore) || /\[[^\]]*\]\([^)]*$/.test(lineBefore) || /\[\^[^\]]*$/.test(lineBefore)) {
    return null;
  }

  // 2) Tìm biểu thức toán trần ở cuối đoạn (vd: x^3 + x^2, a_1 + a_2, \frac{1}{2}, f(x) = x^2)
  // Chỉ lấy các token toán ASCII + dấu phép toán; chặn chữ cái có dấu tiếng Việt để không ăn vào câu văn
  const term = '(?:\\\\[A-Za-z]+(?:\\{[^{}\\n]*\\})*|[A-Za-z]{1,4}\\([^()\\n]+\\)|[A-Za-z0-9]+(?:\\^[A-Za-z0-9{}()+-]+|_[A-Za-z0-9{}()+-]+)?|\\([^()\\n]+\\)(?:\\^[A-Za-z0-9{}()+-]+)?)';
  const exprRe = new RegExp(`(?:^|[\\s(,;:])(${term}(?:\\s*(?:[+\\-*/=<>^_]|\\\\[A-Za-z]+)\\s*${term})*)$`);
  const exprMatch = exprRe.exec(lineBefore);
  if (!exprMatch) return null;

  const expr = exprMatch[1].trim();
  if (!expr) return null;

  // Phải có dấu hiệu toán rõ ràng (số mũ ^, chỉ số dưới biến ngắn _, hoặc lệnh \),
  // tránh bọc nhầm ngày tháng 25/11 hay snake_case_dai
  const hasCaret = /[A-Za-z0-9)\]]\^[A-Za-z0-9{(\\-]/.test(expr);
  const hasShortSub = /(?:^|[^A-Za-z0-9_])[A-Za-z]_[A-Za-z0-9{]/.test(expr);
  const hasSlashCmd = /\\[A-Za-z]{2,}/.test(expr);
  if (!hasCaret && !hasShortSub && !hasSlashCmd) return null;

  // Tách phần kết thúc ở cuối (vd dấu chấm câu không có? regex trên đã chặn)
  const exprStartInLine = lineBefore.lastIndexOf(expr);
  if (exprStartInLine < 0) return null;
  const rangeStart = lineStartIdx + exprStartInLine;

  // Nếu trước đó đã là $ thì không gợi ý bọc thêm $
  if (rangeStart > 0 && text[rangeStart - 1] === '$') return null;

  // Tìm vị trí neo popup ngay tại cụm cuối (vd đoạn "x^2" trong "x^3 + x^2")
  const lastTermMatch = /([A-Za-z0-9\\{}()_^]+)$/.exec(expr);
  const anchorPos = lastTermMatch ? pos - lastTermMatch[1].length : rangeStart;

  const items = [
    makeItem({
      id: 'wrap-inline-math',
      kind: 'fix',
      label: 'Bọc công thức $...$',
      hint: 'Chuyển thành LaTeX trong dòng',
      previewText: `$${expr}$`,
      previewTex: expr,
      rangeStart,
      rangeEnd: pos,
      replacement: `$${expr}$`,
      collapseOnApply: true,
    }),
  ];
  if (!singleLine) {
    items.push(
      makeItem({
        id: 'wrap-display-math',
        kind: 'suggest',
        label: 'Đưa ra khối $$...$$',
        hint: 'Công thức riêng một dòng',
        previewText: `$$ ${expr} $$`,
        previewTex: expr,
        rangeStart,
        rangeEnd: pos,
        replacement: `$$\n${expr}\n$$`,
        collapseOnApply: true,
      }),
    );
  }

  return {
    targetLabel: expr,
    anchorPos,
    items,
  };
}

// Phân tích khi đang gõ bên trong $...$ hoặc $$...$$
function analyzeMathMode(text, pos, mathStart) {
  const mathBefore = text.slice(Math.max(0, mathStart), pos);
  const lineStartIdx = text.lastIndexOf('\n', pos - 1) + 1;
  const lineBefore = text.slice(Math.max(lineStartIdx, mathStart), pos);
  const items = [];
  let targetLabel = '';
  let anchorPos = pos;

  const pushUnique = (item) => {
    if (!items.some((x) => x.replacement === item.replacement && x.rangeStart === item.rangeStart)) {
      items.push(item);
    }
  };

  // 1) Lỗi thiếu ngoặc nhọn cho số mũ / chỉ số >= 2 ký tự (vd: x^10 -> x^{10}, x^-1 -> x^{-1}, a_ij -> a_{ij})
  const braceMatch = /([A-Za-z0-9)\]])(\^|_)(-[A-Za-z0-9]+|[A-Za-z0-9]{2,})$/.exec(lineBefore);
  if (braceMatch) {
    const [, base, op, arg] = braceMatch;
    const tokenStart = pos - braceMatch[0].length;
    targetLabel = braceMatch[0];
    anchorPos = tokenStart;
    pushUnique(
      makeItem({
        id: 'fix-braces',
        kind: 'fix',
        label: 'Thêm ngoặc nhọn {...}',
        hint: op === '^' ? 'Số mũ nhiều ký tự cần {...}' : 'Chỉ số nhiều ký tự cần {...}',
        previewText: `${base}${op}{${arg}}`,
        previewTex: `${base}${op}{${arg}}`,
        rangeStart: tokenStart,
        rangeEnd: pos,
        replacement: `${base}${op}{${arg}}`,
      }),
    );
  }

  // 2) Toán tử ASCII -> lệnh LaTeX (<=, >=, !=, ->, =>, <=>, ...)
  for (const op of ASCII_OPERATORS) {
    const m = op.re.exec(lineBefore);
    if (m) {
      const start = pos - m[0].length;
      targetLabel = targetLabel || m[0];
      anchorPos = Math.min(anchorPos, start);
      pushUnique(
        makeItem({
          id: `op-${op.insert}`,
          kind: 'fix',
          label: op.label,
          hint: 'Auto-correct ký hiệu',
          previewText: op.insert,
          previewTex: op.tex,
          rangeStart: start,
          rangeEnd: pos,
          replacement: op.insert,
        }),
      );
      break;
    }
  }

  // ... -> \cdots hoặc \dots
  if (/\.\.\.$/.test(lineBefore)) {
    const start = pos - 3;
    const prevNonSpace = lineBefore.slice(0, -3).trimEnd().slice(-1);
    const isCentered = ['+', '-', '=', '*', '\\'].includes(prevNonSpace);
    targetLabel = targetLabel || '...';
    anchorPos = Math.min(anchorPos, start);
    pushUnique(
      makeItem({
        id: 'fix-dots',
        kind: 'fix',
        label: isCentered ? 'Ba chấm giữa dòng' : 'Ba chấm dưới dòng',
        previewText: isCentered ? '\\cdots' : '\\dots',
        previewTex: isCentered ? '\\cdots' : '\\dots',
        rangeStart: start,
        rangeEnd: pos,
        replacement: isCentered ? '\\cdots' : '\\dots',
      }),
    );
  }

  // 3) Tên hàm toán học quên dấu "\" (sin, cos, log, lim, ...)
  const fnMatch = /(?:^|[^A-Za-z\\])([a-z]{2,6})$/.exec(lineBefore);
  if (fnMatch && BARE_FUNCTIONS.includes(fnMatch[1])) {
    const fn = fnMatch[1];
    const start = pos - fn.length;
    targetLabel = targetLabel || fn;
    anchorPos = Math.min(anchorPos, start);
    if (fn === 'lim') {
      pushUnique(
        makeItem({
          id: 'fn-lim',
          kind: 'fix',
          label: 'Giới hạn \\lim',
          previewText: '\\lim_{n \\to \\infty}',
          previewTex: '\\lim_{n \\to \\infty}',
          rangeStart: start,
          rangeEnd: pos,
          replacement: '\\lim_{n \\to \\infty}',
        }),
      );
    }
    pushUnique(
      makeItem({
        id: `fn-${fn}`,
        kind: 'fix',
        label: `Thêm dấu \\ cho ${fn}`,
        previewText: `\\${fn}`,
        previewTex: `\\${fn}`,
        rangeStart: start,
        rangeEnd: pos,
        replacement: `\\${fn}`,
      }),
    );
  }

  // 4) sqrt(...) -> \sqrt{...}
  const sqrtMatch = /(?:^|[^\\A-Za-z])sqrt\(([^()\n]+)\)$/.exec(lineBefore);
  if (sqrtMatch) {
    const start = pos - sqrtMatch[0].length + (sqrtMatch[0].startsWith('sqrt') ? 0 : 1);
    const inner = sqrtMatch[1].trim();
    targetLabel = targetLabel || `sqrt(${inner})`;
    anchorPos = Math.min(anchorPos, start);
    pushUnique(
      makeItem({
        id: 'fix-sqrt-call',
        kind: 'fix',
        label: 'Đổi sang \\sqrt{...}',
        previewText: `\\sqrt{${inner}}`,
        previewTex: `\\sqrt{${inner}}`,
        rangeStart: start,
        rangeEnd: pos,
        replacement: `\\sqrt{${inner}}`,
      }),
    );
  }

  // 5) Phân số dạng a/b hoặc (a+b)/(c+d) -> \frac{a}{b}
  const fracMatch = /(\([^()\n]+\)|[A-Za-z0-9]+)\/(\([^()\n]+\)|[A-Za-z0-9]+)$/.exec(lineBefore);
  if (fracMatch) {
    const start = pos - fracMatch[0].length;
    const stripParens = (v) => (v.startsWith('(') && v.endsWith(')') ? v.slice(1, -1) : v);
    const num = stripParens(fracMatch[1]);
    const den = stripParens(fracMatch[2]);
    targetLabel = targetLabel || fracMatch[0];
    anchorPos = Math.min(anchorPos, start);
    pushUnique(
      makeItem({
        id: 'suggest-frac',
        kind: 'suggest',
        label: 'Chuyển thành phân số',
        previewText: `\\frac{${num}}{${den}}`,
        previewTex: `\\frac{${num}}{${den}}`,
        rangeStart: start,
        rangeEnd: pos,
        replacement: `\\frac{${num}}{${den}}`,
      }),
    );
  }

  // 6) Đang gõ lệnh \... -> sửa lỗi chính tả HOẶC autocomplete lệnh LaTeX
  const cmdMatch = /\\([A-Za-z]{1,20})$/.exec(lineBefore);
  if (cmdMatch) {
    const typed = cmdMatch[1];
    const start = pos - cmdMatch[0].length;
    targetLabel = targetLabel || cmdMatch[0];
    anchorPos = Math.min(anchorPos, start);

    const typo = COMMAND_TYPOS[typed.toLowerCase()];
    if (typo) {
      pushUnique(
        makeItem({
          id: `typo-${typed}`,
          kind: 'fix',
          label: typo.hint ? `Sửa lỗi: ${typo.hint}` : 'Sửa lệnh LaTeX',
          previewText: typo.label,
          previewTex: typo.tex,
          rangeStart: start,
          rangeEnd: pos,
          replacement: typo.insert,
          caretBack: typo.caretBack || 0,
        }),
      );
    }

    const prefixMatches = LATEX_COMMANDS.filter((c) => c.cmd.startsWith(typed) && c.cmd !== typed);
    for (const c of prefixMatches.slice(0, 4)) {
      pushUnique(
        makeItem({
          id: `cmd-${c.cmd}`,
          kind: 'suggest',
          label: c.hint,
          previewText: c.label,
          previewTex: c.tex,
          rangeStart: start,
          rangeEnd: pos,
          replacement: c.insert,
          caretBack: c.caretBack || 0,
        }),
      );
    }

    // Nếu không khớp prefix nào và >= 3 ký tự, thử tìm lệnh gần nhất (fuzzy)
    if (!typo && prefixMatches.length === 0 && typed.length >= 3) {
      let best = null;
      let bestDist = 3;
      for (const c of LATEX_COMMANDS) {
        const d = editDistance(typed.toLowerCase(), c.cmd.toLowerCase());
        if (d > 0 && d < bestDist) {
          bestDist = d;
          best = c;
        }
      }
      if (best) {
        pushUnique(
          makeItem({
            id: `fuzzy-${best.cmd}`,
            kind: 'fix',
            label: `Có phải ý bạn là ${best.label}?`,
            hint: best.hint,
            previewText: best.label,
            previewTex: best.tex,
            rangeStart: start,
            rangeEnd: pos,
            replacement: best.insert,
            caretBack: best.caretBack || 0,
          }),
        );
      }
    }
  }

  // 7) Gợi ý theo ngữ cảnh toán học trước con trỏ (vd: x^3 + x^2, a_1 + a_2, a^2 + b^2, \in, \sum_, \lim_)
  // 7a) Đa thức giảm dần: x^3 + x^2 -> + x + 1, + x, hoặc x^2(x + 1)
  const polyDescMatch = /([A-Za-z])\^(\d+)\s*([+-])\s*\1\^(\d+)$/.exec(mathBefore);
  if (polyDescMatch) {
    const [full, v, e1Str, sign, e2Str] = polyDescMatch;
    const e1 = Number(e1Str);
    const e2 = Number(e2Str);
    if (e1 - e2 === 1 && e2 >= 2) {
      const exprStart = pos - full.length;
      const lastTerm = `${v}^${e2Str}`;
      targetLabel = targetLabel || lastTerm;
      anchorPos = Math.min(anchorPos, pos - lastTerm.length);
      if (e2 === 2) {
        pushUnique(
          makeItem({
            id: 'ctx-poly-complete',
            kind: 'suggest',
            label: 'Tiếp tục đa thức',
            hint: `Nối tiếp sau ${lastTerm}`,
            previewText: ` ${sign} ${v} + 1`,
            previewTex: `${full} ${sign} ${v} + 1`,
            rangeStart: pos,
            rangeEnd: pos,
            replacement: ` ${sign} ${v} + 1`,
            collapseOnApply: true,
          }),
        );
        pushUnique(
          makeItem({
            id: 'ctx-poly-next',
            kind: 'suggest',
            label: 'Bậc kế tiếp',
            previewText: ` ${sign} ${v}`,
            previewTex: `${full} ${sign} ${v}`,
            rangeStart: pos,
            rangeEnd: pos,
            replacement: ` ${sign} ${v}`,
            collapseOnApply: true,
          }),
        );
        pushUnique(
          makeItem({
            id: 'ctx-poly-factor',
            kind: 'suggest',
            label: 'Đặt nhân tử chung',
            previewText: `${v}^2(${v} ${sign} 1)`,
            previewTex: `${v}^2(${v} ${sign} 1)`,
            rangeStart: exprStart,
            rangeEnd: pos,
            replacement: `${v}^2(${v} ${sign} 1)`,
            collapseOnApply: true,
          }),
        );
      } else {
        const nextTerm = `${v}^${e2 - 1}`;
        pushUnique(
          makeItem({
            id: 'ctx-poly-step',
            kind: 'suggest',
            label: 'Bậc kế tiếp',
            previewText: ` ${sign} ${nextTerm}`,
            previewTex: `${full} ${sign} ${nextTerm}`,
            rangeStart: pos,
            rangeEnd: pos,
            replacement: ` ${sign} ${nextTerm}`,
            collapseOnApply: true,
          }),
        );
      }
    }
  }

  // 7b) Dãy chỉ số tăng dần: a_1 + a_2 -> + \dots + a_n, hoặc x_1, x_2 -> , \dots, x_n
  const seqPlusMatch = /([A-Za-z])_1\s*\+\s*\1_2$/.exec(mathBefore);
  if (seqPlusMatch) {
    const v = seqPlusMatch[1];
    const lastTerm = `${v}_2`;
    targetLabel = targetLabel || lastTerm;
    anchorPos = Math.min(anchorPos, pos - lastTerm.length);
    pushUnique(
      makeItem({
        id: 'ctx-seq-dots',
        kind: 'suggest',
        label: 'Tổng dãy tới n',
        previewText: ` + \\cdots + ${v}_n`,
        previewTex: `${v}_1 + ${v}_2 + \\cdots + ${v}_n`,
        rangeStart: pos,
        rangeEnd: pos,
        replacement: ` + \\cdots + ${v}_n`,
        collapseOnApply: true,
      }),
    );
    pushUnique(
      makeItem({
        id: 'ctx-seq-next',
        kind: 'suggest',
        label: 'Số hạng kế tiếp',
        previewText: ` + ${v}_3`,
        previewTex: `${v}_1 + ${v}_2 + ${v}_3`,
        rangeStart: pos,
        rangeEnd: pos,
        replacement: ` + ${v}_3`,
        collapseOnApply: true,
      }),
    );
  }

  const seqCommaMatch = /([A-Za-z])_1\s*,\s*\1_2$/.exec(mathBefore);
  if (seqCommaMatch) {
    const v = seqCommaMatch[1];
    const lastTerm = `${v}_2`;
    targetLabel = targetLabel || lastTerm;
    anchorPos = Math.min(anchorPos, pos - lastTerm.length);
    pushUnique(
      makeItem({
        id: 'ctx-comma-dots',
        kind: 'suggest',
        label: 'Liệt kê tới n',
        previewText: `, \\dots, ${v}_n`,
        previewTex: `${v}_1, ${v}_2, \\dots, ${v}_n`,
        rangeStart: pos,
        rangeEnd: pos,
        replacement: `, \\dots, ${v}_n`,
        collapseOnApply: true,
      }),
    );
  }

  // 7c) Pythagore / phương trình đường tròn: a^2 + b^2 hoặc x^2 + y^2
  if (/(?:^|[^A-Za-z])a\^2\s*\+\s*b\^2$/.test(mathBefore)) {
    targetLabel = targetLabel || 'b^2';
    anchorPos = Math.min(anchorPos, pos - 3);
    pushUnique(
      makeItem({
        id: 'ctx-pythagoras',
        kind: 'suggest',
        label: 'Định lý Pythagore',
        previewText: ' = c^2',
        previewTex: 'a^2 + b^2 = c^2',
        rangeStart: pos,
        rangeEnd: pos,
        replacement: ' = c^2',
        collapseOnApply: true,
      }),
    );
  } else if (/(?:^|[^A-Za-z])x\^2\s*\+\s*y\^2$/.test(mathBefore)) {
    targetLabel = targetLabel || 'y^2';
    anchorPos = Math.min(anchorPos, pos - 3);
    pushUnique(
      makeItem({
        id: 'ctx-circle',
        kind: 'suggest',
        label: 'Phương trình đường tròn',
        previewText: ' = r^2',
        previewTex: 'x^2 + y^2 = r^2',
        rangeStart: pos,
        rangeEnd: pos,
        replacement: ' = r^2',
        collapseOnApply: true,
      }),
    );
  }

  // 7d) Sau \in -> tập số phổ biến
  if (/\\in\s*$/.test(lineBefore)) {
    targetLabel = targetLabel || '\\in';
    anchorPos = Math.min(anchorPos, pos);
    const pad = lineBefore.endsWith(' ') ? '' : ' ';
    for (const [setChar, name] of [
      ['R', 'Số thực'],
      ['Z', 'Số nguyên'],
      ['N', 'Số tự nhiên'],
      ['Q', 'Số hữu tỉ'],
    ]) {
      pushUnique(
        makeItem({
          id: `ctx-set-${setChar}`,
          kind: 'suggest',
          label: name,
          previewText: `\\mathbb{${setChar}}`,
          previewTex: `\\in \\mathbb{${setChar}}`,
          rangeStart: pos,
          rangeEnd: pos,
          replacement: `${pad}\\mathbb{${setChar}}`,
        }),
      );
    }
  }

  // 7e) Sau \sum_ hoặc \lim_ -> mẫu cận chuẩn
  if (/\\sum_$/.test(lineBefore)) {
    const start = pos - 5;
    targetLabel = targetLabel || '\\sum_';
    anchorPos = Math.min(anchorPos, start);
    pushUnique(
      makeItem({
        id: 'ctx-sum-i',
        kind: 'suggest',
        label: 'Cận i = 1 đến n',
        previewText: '\\sum_{i=1}^{n}',
        previewTex: '\\sum_{i=1}^{n}',
        rangeStart: start,
        rangeEnd: pos,
        replacement: '\\sum_{i=1}^{n}',
      }),
    );
    pushUnique(
      makeItem({
        id: 'ctx-sum-k',
        kind: 'suggest',
        label: 'Cận k = 0 đến n',
        previewText: '\\sum_{k=0}^{n}',
        previewTex: '\\sum_{k=0}^{n}',
        rangeStart: start,
        rangeEnd: pos,
        replacement: '\\sum_{k=0}^{n}',
      }),
    );
  }

  if (/\\lim_$/.test(lineBefore)) {
    const start = pos - 5;
    targetLabel = targetLabel || '\\lim_';
    anchorPos = Math.min(anchorPos, start);
    pushUnique(
      makeItem({
        id: 'ctx-lim-inf',
        kind: 'suggest',
        label: 'n tiến ra vô cực',
        previewText: '\\lim_{n \\to \\infty}',
        previewTex: '\\lim_{n \\to \\infty}',
        rangeStart: start,
        rangeEnd: pos,
        replacement: '\\lim_{n \\to \\infty}',
      }),
    );
    pushUnique(
      makeItem({
        id: 'ctx-lim-0',
        kind: 'suggest',
        label: 'x tiến tới 0',
        previewText: '\\lim_{x \\to 0}',
        previewTex: '\\lim_{x \\to 0}',
        rangeStart: start,
        rangeEnd: pos,
        replacement: '\\lim_{x \\to 0}',
      }),
    );
  }

  if (!items.length) return null;
  return {
    targetLabel,
    anchorPos,
    items: items.slice(0, 5),
  };
}

// Điểm vào chính: trả về { contextMode, targetLabel, anchorPos, items }
export function analyzeLatexContext(text, caret, { forceMathMode, allowBlockEnv = true, singleLine = false } = {}) {
  const s = String(text ?? '');
  const pos = Math.max(0, Math.min(caret ?? s.length, s.length));
  if (forceMathMode === 'inline' || forceMathMode === 'display') {
    const result = analyzeMathMode(s, pos, 0);
    return {
      contextMode: forceMathMode,
      targetLabel: result?.targetLabel || '',
      anchorPos: result?.anchorPos ?? pos,
      items: result?.items || [],
    };
  }

  const ctx = getLatexContext(s, pos);

  if (ctx.mode === 'code') {
    return { contextMode: 'code', targetLabel: '', anchorPos: pos, items: [] };
  }

  if (ctx.mode === 'inline' || ctx.mode === 'display') {
    const result = analyzeMathMode(s, pos, ctx.mathStart);
    return {
      contextMode: ctx.mode,
      targetLabel: result?.targetLabel || '',
      anchorPos: result?.anchorPos ?? pos,
      items: result?.items || [],
    };
  }

  const result = analyzeTextMode(s, pos, allowBlockEnv, singleLine);
  return {
    contextMode: 'text',
    targetLabel: result?.targetLabel || '',
    anchorPos: result?.anchorPos ?? pos,
    items: result?.items || [],
  };
}

// Tính toạ độ pixel tương đối so với khung textarea để đặt pop-up ngay cạnh đoạn text đang gõ
const MIRROR_PROPS = [
  'boxSizing',
  'width',
  'paddingTop',
  'paddingRight',
  'paddingBottom',
  'paddingLeft',
  'borderTopWidth',
  'borderRightWidth',
  'borderBottomWidth',
  'borderLeftWidth',
  'fontStyle',
  'fontVariant',
  'fontWeight',
  'fontStretch',
  'fontSize',
  'lineHeight',
  'fontFamily',
  'letterSpacing',
  'textIndent',
  'textTransform',
  'wordSpacing',
  'tabSize',
];

export function getTextareaCaretCoords(textarea, position) {
  if (!textarea || typeof window === 'undefined') return { top: 28, left: 16, lineHeight: 22 };
  const computed = window.getComputedStyle(textarea);
  const mirror = document.createElement('div');
  mirror.style.position = 'absolute';
  mirror.style.visibility = 'hidden';
  mirror.style.pointerEvents = 'none';
  mirror.style.top = '0';
  mirror.style.left = '-9999px';
  mirror.style.whiteSpace = 'pre-wrap';
  mirror.style.wordWrap = 'break-word';
  mirror.style.overflow = 'hidden';

  for (const prop of MIRROR_PROPS) {
    mirror.style[prop] = computed[prop];
  }

  const pos = Math.max(0, Math.min(position ?? 0, textarea.value.length));
  mirror.textContent = textarea.value.slice(0, pos);
  const marker = document.createElement('span');
  marker.textContent = '\u200b';
  mirror.appendChild(marker);
  document.body.appendChild(mirror);

  const lineHeight = parseFloat(computed.lineHeight) || parseFloat(computed.fontSize) * 1.5 || 22;
  const top = marker.offsetTop - textarea.scrollTop;
  const left = marker.offsetLeft - textarea.scrollLeft;

  document.body.removeChild(mirror);
  return { top, left, lineHeight };
}
