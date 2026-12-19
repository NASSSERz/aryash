// يبني التطبيق وينسخ الناتج إلى جذر المستودع (اللي يخدمه GitHub Pages)
import fs from 'node:fs';
import { execSync } from 'node:child_process';
execSync('npx vite build', { stdio: 'inherit' });
// نشيل ناتج البناء السابق فقط (مو src ولا tools ولا غيرها)
for (const f of fs.readdirSync('.')) {
  if (f === 'assets' || (fs.existsSync('dist/' + f) && fs.statSync('dist/' + f).isFile())) fs.rmSync(f, { recursive: true, force: true });
}
fs.cpSync('dist', '.', { recursive: true });
console.log('تم: الجذر محدّث من src/');
