import { defineConfig } from 'vite';
import fs from 'node:fs';

// يكتب version.json بجانب التطبيق من src/js/version.js (فحص التحديث يقرأه بدل ما يقرأ index.html)
const versionJson = () => ({
  name: 'version-json',
  /* علامة للنسخ القديمة (قبل البنية الجديدة) اللي تدوّر رقم النسخة داخل index.html */
  transformIndexHtml(html) {
    const t = fs.readFileSync('src/js/version.js', 'utf8');
    const v = +/APP_V = (\d+)/.exec(t)[1], ver = /APP_VER = '([\d.]+)'/.exec(t)[1];
    return html.replace('</head>', `<!-- const APP_V=${v}; const APP_VER='${ver}'; -->\n</head>`);
  },
  generateBundle() {
    const t = fs.readFileSync('src/js/version.js', 'utf8');
    const v = +/APP_V = (\d+)/.exec(t)[1], ver = /APP_VER = '([\d.]+)'/.exec(t)[1];
    this.emitFile({ type: 'asset', fileName: 'version.json', source: JSON.stringify({ APP_V: v, APP_VER: ver }) });
  },
});

export default defineConfig({
  root: 'src', base: './', publicDir: 'public',
  plugins: [versionJson()],
  build: { outDir: '../dist', emptyOutDir: true, target: 'es2020',
    /* لازم نخلي light-dark() مثل ما هي: لو انترجمت تصير تتبع إعداد الجوال وتتجاهل اختيار «المظهر» */
    cssTarget: ['safari17.5', 'chrome123', 'firefox120'] },
});
