# أرياش (Aryash) — دليل الشغل على التطبيق

تطبيق ويب (PWA) لإدارة مشروع حمام. المالك يتكلم سعودي، ويبي الردود **باللهجة السعودية ومختصرة**.

- الموقع: https://aryash-app.web.app (Firebase Hosting، موقع aryash-app بمشروع aryash-d0587؛ aryash-d0587.web.app نسخة ثانية تودّي له). ينرفع لحاله من `main` بعد ما تنجح الاختبارات (وظيفة `deploy` في `.github/workflows/ci.yml`، تحتاج سر `FIREBASE_SERVICE_ACCOUNT`، وتقدر تعيدها بـ workflow_dispatch).
- الرابط القديم https://nassserz.github.io/aryash/ (GitHub Pages): `boot.js` يودّي منه للرابط الجديد. المستودع يتحول خاص فـ Pages يوقف.
- من هذا الجهاز (Claude Code السحابي) ما ينفع تنزيل متصفح Playwright: شغّل الاختبارات بدفع فرع `dev/...` وشوف نتيجة CI.
- Firebase: مشروع "Aryash" (`aryash-d0587`) — Auth + Firestore
- المالك: `awa.aziz.awa@gmail.com`

## طريقة الشغل (مهمة)

- **إيجنت يفحصون ويطلعون المشاكل، وأنت تصلح.**
- **جرّب قبل ما ترفع.** بعد الاختبار ارفع على `main` مباشرة وقل للمالك وش تغيّر (قال: «لا تشاور» في التصليحات والتعديلات اللي طلبها).
- المالك يعدّل أحياناً من حساب ثاني، فـ**اسحب آخر `main` قبل أي تعديل**، وشغّل `npm ci` بعد السحب (فيه حزم تنضاف).
- كل إصدار: زِد `APP_VER` (semver: patch للتصليح، minor للميزة) و`APP_V` (رقم يزيد 1) في `src/js/version.js`.
- رسالة الكومِت بالعربي تبدأ برقم الإصدار، مثل: `3.18.0: العشش: فلتر بالنوع…`.
- لا تبدأ بأشياء أجّلها المالك إلا إذا طلبها: فتح التطبيق للعموم (multi-tenant)، نشر `firestore.rules` لصلاحيات العمال، الاشتراك المدفوع.

## البنية

```
src/
  index.html          الصفحة
  js/app.js           كل منطق التطبيق (ملف واحد كبير)
  js/main.js          نقطة الدخول (Vite)
  js/version.js       APP_VER / APP_V
  css/01-base … 08-design.css   (08-design.css = الهوية الحالية، وآخر قواعد تغلب)
  public/             sw.js، الشعارات والأيقونات، manifest، boot.js، firestore.rules
tools/check.mjs       eslint + فحوصات
tools/release.mjs     يبني dist/ وينسخه لجذر المستودع (index.html، assets/، version.json…)
tests/                pytest + Playwright (Chrome)، harness.py
```

الجذر فيه **نسخة مبنية** (index.html, assets/, sw.js…) لأن GitHub Pages يخدم من الجذر. لا تعدّلها يدوياً: عدّل `src/` وشغّل `release`.

## الأوامر

```bash
git fetch origin main && git reset --hard origin/main
npm ci
npm run check                 # لازم يطلع «الفحص تمام»
node tools/release.mjs        # يبني وينسخ للجذر
python3 -m pytest -q tests    # 12 اختبار، لازم كلها تنجح (لا تربطها بـ | tail مع &&)
rm -rf beta && mkdir beta && cp -r dist/. beta/ && rm -f beta/firestore.rules
git add -A && git commit -m "X.Y.Z: …" && git push origin HEAD:main
```

## أشياء لازم تعرفها

- `vite.config.mjs` فيه `cssTarget: ['safari17.5','chrome123','firefox120']` عشان lightningcss **ما يحوّل `light-dark()`**، وإلا يخرب زر المظهر (فاتح/داكن/تلقائي). فيه اختبار يتأكد.
- المظهر: `document.documentElement.dataset.mode` (auto/light/dark) + ألوان `light-dark()`.
- الـ service worker يعرف نطاقه: النسخة الأساسية تتجاهل `/beta/`. التنقل network-first، والملفات stale-while-revalidate.
- iOS: Safari والتطبيق المضاف للشاشة الرئيسية لهم تخزين وSW منفصل. الأيقونة ما تتحدث إلا لو انحذفت وانضافت.
- مكتبات PDF (html2canvas + jsPDF) تنحمل من cdnjs وقت الحاجة (`libs()`).

## البيانات (Firestore)

- `records/{id}`: كل عملية. الحقول: `pen`, `type`, `date` (YYYY-MM-DD), `count`, `amount`, `note`, `ts`، وحسب النوع: `cat`, `price`, `dest`, `who`, `next`, `bad`, `src`, `male`, `female`.
  - الأنواع (`T`): `egg` بيض، `hatch` فقس، `pull` سحب، `death` نفوق، `sale` بيع، `vaccine` تطعيم، `expense` مصروف، `pair` إضافة أزواج، `add` شراء طيور (قديم، مخفي من الاختيار).
  - `pen:'عام'` للمصاريف العامة. التسجيلات الأولية: `type:'pair', note:'العدد الأولي'` (`isInit`).
  - **الجرد** (`invSheet`/`saveInv`): العامل يكتب الموجود (بيض، فروخ حية) + بيض تالف + فروخ ميتة + نفوق كبار، والتطبيق يقارن بالحالة الحالية (`invCalc`) ويولّد سجلات egg/hatch(+bad)/death عادية عليها `inv:1`. أول جرد لوحدة ما لها بيض قبل = رصيد أول `open:1` وما ينحسب إنتاج.
  - `adj` (نقل، مخفي من الاختيار): يضيف/ينقص بيض (`eggs`,`edate`) وفروخ (`chicks`,`cdate`) وأزواج (`pairs`) بدون ما ينحسب إنتاج. الجرد يستخدمه ينقل بيض/فروخ العشة لمحاكرها بعد التقسيم (`invMove`).
  - دمج المحاكر (`delKids`): سجلات المحاكر تنتقل للعشة (`pen` = العشة، `cage` = المحكر القديم)، ما تنحذف.
  - المصاريف الثابتة تنسجل تلقائياً بمعرّف `rc_<id>_<YYYYMM>` (ما تتكرر).
- `settings/main`: `hatchDays`, `pullAge`, `pullDays`, `sheetCols`, `recurring`, `sys` (نظام الحظيرة: `pen` عشش / `cage` محاكر / `both`؛ `SYS()` يخفي خيارات النظام الثاني).
- `settings/pens`: `list` (الرموز)، `kinds`، `info` (`{A2:{breed,desc}}`).
- `settings/team`: `workers` (إيميلات العمال).
- **الحظاير المستقلة (من 3.42.0) والتسجيل العام (3.43.0):**
  - `members/{email}` = `{farm, role:'owner'|'worker'}` يحدد حظيرة الحساب ودوره.
  - `farms/{id}` = `{name, owner(email), created}`، وبياناتها في `farms/{id}/records` و`farms/{id}/settings/*` (نفس الشكل القديم).
  - `FP()` يرجّع البادئة `farms/{id}/`، وكل `db.doc`/`fs.collection` يمر عليه.
  - حساب ما له `members` تطلع له «أنشئ حظيرتك» (`#farmForm`): دفعة وحدة تكتب الحظيرة والعضوية، وبعدها `settings/pens` = `{list:[],empty:true}` (حظيرة جديدة تبدأ بدون العشش الافتراضية A1–A20).
  - الدخول: قوقل (`signInWithPopup` وإذا ما ينفع redirect)، والإيميل مع «حساب جديد» و«نسيت كلمة المرور».
  - المكان القديم (`records/`, `settings/`) نسخة احتياطية للمالك بس من قبل النقل.
  - الاختبارات: الـ mock يعطي `a@b.c` عضوية بحظيرة `ftest`، ويحوّل `farms/ftest/…` للمسار القديم عشان الاختبارات القديمة تشتغل (`page(..., farm=False)` لحساب بدون حظيرة).
  - الخطة الباقية: دعوة العمال برمز، ثم حذف الحساب وسياسة الخصوصية والنشر على قوقل بلاي (TWA)، وبعدها أبل.

## المفاهيم

- **عشة** (pen) مثل `A1`، وممكن يكون **داخلها محاكر** (cages) مثل `A1-3` (زوج واحد بكل محكر).
- **محاكر لحالها**: مجموعة نوعها `cage` بدون عشة أم.
- `rawInfo(p)` يحسب الأزواج والطيور والبيض والفروخ والجاهز للسحب من السجلات؛ `penInfo(p)` يجمع العشة مع محاكرها.
- السحب أيام محددة (افتراضياً الإثنين والخميس). الفرخ يصير جاهز بعد `pullAge` يوم من الفقس.
- العامل (`ISW()`): يسجّل للعشش بس، ما يحذف ولا يسجّل بيع/مصروف ولا يشوف المالية.

## الهوية

- الشعار: طير زيتوني وذهبي (`logo-mark.png` شفاف، `logo.png` و`icon-*` على خلفية داكنة، `mark-gold/olive/line.png` للزخرفة).
- الألوان: زيتوني `#3d4a2a`/`#2c371d`، قمحي/ذهبي `#b38a45`، عاجي `#f6f1e5`.
- ألوان الحالات (`--vio` بيض قمحي، `--chk` فروخ زيتوني، `--warn` جاهز ذهبي برتقالي، `--bad` متأخر طوبي).
- الخطوط: Readex Pro للتطبيق، Tajawal و Reem Kufi للأوراق المطبوعة.
- المالك ما يحب: البنفسجي، الأخضر الفسفوري، الزحمة، والخطوط الكبيرة. يحب الوضع الداكن، والتصميم المرتب.

## الأوراق المطبوعة

`SHEETS` (يومية عرضي، سحب طولي) تتحول PDF عبر `makeSheet`. ثلاث لغات للعمال: عربي، أردو، أمهري. المالك يقدر يخفي الأعمدة ويرتبها (`sheetCols`). فيه كمان تقرير مالي (`makeReport`) وتقرير سجل (`makeLogReport`).
