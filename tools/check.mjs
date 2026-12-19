// فحص قبل أي رفع: eslint (اسم غير معرّف، استيراد خاطئ)
import { execSync } from 'node:child_process';
try { execSync('npx eslint -c eslint.config.mjs src/js', { stdio: 'inherit' }); console.log('الفحص تمام'); }
catch { console.error('\nالفحص فشل'); process.exit(1); }
