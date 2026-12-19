from harness import seed

RECS = {f'records/p{i}': {'pen': f'A{i}', 'type': 'pair', 'count': 30 + i, 'date': '2026-12-01', 'note': '', 'ts': i} for i in range(1, 9)}
RECS['records/e1'] = {'pen': 'A1', 'type': 'egg', 'count': 4, 'date': '2026-12-10', 'ts': 20}
RECS['records/s1'] = {'pen': 'A2', 'type': 'sale', 'count': 3, 'who': 'فروخ', 'amount': 150, 'date': '2026-12-11', 'ts': 21}


def go(pg, h):
    pg.evaluate(f"()=>{{location.hash='#{h}'}}")
    pg.wait_for_timeout(400)


def test_pages_render_with_data(app):
    seed(app, RECS)
    go(app, 'home')
    assert 'الأزواج' in app.inner_text('body')
    go(app, 'pens')
    assert 'A1' in app.inner_text('body')
    for h in ('log', 'money', 'settings'):
        go(app, h)
        assert app.inner_text('body').strip()


def test_pairs_total_on_home(app):
    seed(app, RECS)
    go(app, 'home')
    # مجموع الأزواج 31..38 = 276
    assert '276' in app.inner_text('body')


def test_fab_opens_sheet(app):
    seed(app, RECS)
    go(app, 'home')
    app.click('#fab')
    app.wait_for_timeout(400)
    assert app.evaluate("()=>document.querySelector('#sheetBg').classList.contains('on')")


def test_version_json_served(app):
    r = app.evaluate("async()=>await (await fetch('./version.json')).json()")
    assert r['APP_V'] >= 57 and r['APP_VER']


def test_css_keeps_light_dark():
    """البناء ما يترجم light-dark() (الترجمة تكسر اختيار المظهر)"""
    import glob, os
    css = ''.join(open(f).read() for f in glob.glob(os.path.join(os.path.dirname(__file__), '..', 'dist', 'assets', '*.css')))
    assert 'light-dark(' in css and 'lightningcss-dark' not in css


def test_mode_switch_overrides_phone_setting(app):
    """جوال على الداكن واختار «فاتح»: الخلفية لازم تصير فاتحة"""
    app.emulate_media(color_scheme='dark')
    go(app, 'settings')
    bg = lambda: app.evaluate("()=>getComputedStyle(document.body).backgroundColor")
    dark = bg()
    app.click('.mode [data-mode=light]'); app.wait_for_timeout(200)
    light = bg()
    assert light != dark
    app.click('.mode [data-mode=dark]'); app.wait_for_timeout(200)
    assert bg() == dark

def test_open_mode_no_login():
    """الوضع المفتوح المؤقت: بدون مستخدم مسجّل، التطبيق يفتح مباشرة بدون شاشة الدخول."""
    from playwright.sync_api import sync_playwright
    from harness import page
    errs = []
    with sync_playwright() as p:
        pg = page(p, errs, user=None)
        assert not pg.eval_on_selector('#login', "e=>e.classList.contains('on')")
        assert pg.evaluate("document.body.dataset.role") == 'owner'
    assert not errs
