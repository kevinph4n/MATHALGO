import katex from 'katex';

// vẽ công thức, gõ sai thì trả về null để nơi gọi tự hiện lại chữ gốc
// không dùng ô báo lỗi đỏ của katex vì công thức hỏng mà có chữ í hay ì thì nó in ra "undefined", che mất chữ người viết
export function texHtml(tex, options) {
  try {
    const html = katex.renderToString(tex, options);
    return html.includes('class="katex-error"') ? null : html;
  } catch {
    return null;
  }
}
