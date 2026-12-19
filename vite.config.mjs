import { defineConfig } from 'vite';
import fs from 'node:fs';

// يكتب version.json بجانب التطبيق من src/js/version.js (فحص التحديث يقرأه بدل ما يقرأ index.html)
const versionJson = () => ({
  name: 'version-json',
  generateBundle() {
    const t = fs.readFileSync('src/js/version.js', 'utf8');
    const v = +/APP_V = (\d+)/.exec(t)[1], ver = /APP_VER = '([\d.]+)'/.exec(t)[1];
    this.emitFile({ type: 'asset', fileName: 'version.json', source: JSON.stringify({ APP_V: v, APP_VER: ver }) });
  },
});

export default defineConfig({
  root: 'src', base: './', publicDir: 'public',
  plugins: [versionJson()],
  build: { outDir: '../dist', emptyOutDir: true, target: 'es2020' },
});
