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
    assert 'إنتاج الأسبوع' in app.inner_text('body')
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

def test_login_required_when_closed():
    """الوضع مقفول: بدون مستخدم مسجّل لازم تطلع شاشة الدخول."""
    from playwright.sync_api import sync_playwright
    from harness import page
    errs = []
    with sync_playwright() as p:
        pg = page(p, errs, user=None)
        assert pg.eval_on_selector('#login', "e=>e.classList.contains('on')")
    assert not errs


def test_delete_all_kids_keeps_pen_and_pairs(app):
    """0 محاكر = دمجها: المحاكر تنشال، العشة تبقى بنفس عدد الأزواج"""
    docs = {'settings/pens': {'list': ['A1', 'A2', 'A1-1', 'A1-2', 'A1-3']}}
    for k in (1, 2, 3):
        docs[f'records/k{k}'] = {'pen': f'A1-{k}', 'type': 'pair', 'count': 1, 'date': '2026-12-01', 'note': 'العدد الأولي', 'ts': k}
    docs['records/a2'] = {'pen': 'A2', 'type': 'pair', 'count': 10, 'date': '2026-12-01', 'note': '', 'ts': 9}
    seed(app, docs)
    go(app, 'pens')
    app.click('.ptile[data-p=A1]'); app.wait_for_timeout(300)
    app.click('.pkids .pen-go[data-p=A1]'); app.wait_for_timeout(400)
    app.click('[data-editpen=A1]'); app.wait_for_timeout(400)
    app.fill('#eKids', '0')
    app.click('#eBtn'); app.wait_for_timeout(400)
    assert 'دمج محاكر' in app.text_content('.askbg h3')
    app.click('.askbg [data-ok]'); app.wait_for_timeout(800)
    lst = app.evaluate("()=>window.__store['settings/pens'].list")
    assert sorted(lst) == ['A1', 'A2']
    pairs = app.evaluate("()=>Object.values(window.__store).filter(r=>r.pen==='A1'&&r.type==='pair').reduce((s,r)=>s+(+r.count||0),0)")
    assert pairs == 3
    assert not app.evaluate("()=>Object.values(window.__store).some(r=>typeof r.pen==='string'&&r.pen.startsWith('A1-'))")


def test_delete_last_n_kids(app):
    """حذف آخر عدد من المحاكر بس، والباقي يبقى"""
    docs = {'settings/pens': {'list': ['A1', 'A2'] + [f'A1-{k}' for k in range(1, 11)]}}
    for k in range(1, 11):
        docs[f'records/k{k}'] = {'pen': f'A1-{k}', 'type': 'pair', 'count': 1, 'date': '2026-12-01', 'note': 'العدد الأولي', 'ts': k}
    seed(app, docs)
    go(app, 'pens')
    app.click('.ptile[data-p=A1]'); app.wait_for_timeout(300)
    app.click('.pkids .pen-go[data-p=A1]'); app.wait_for_timeout(400)
    app.click('[data-editpen=A1]'); app.wait_for_timeout(400)
    app.fill('#eKids', '3')
    app.click('#eBtn'); app.wait_for_timeout(400)
    app.click('.askbg [data-ok]'); app.wait_for_timeout(800)
    lst = app.evaluate("()=>window.__store['settings/pens'].list")
    assert sorted(lst) == sorted(['A1', 'A2', 'A1-1', 'A1-2', 'A1-3'])


def test_add_kids_by_count(app):
    """زيادة عدد المحاكر تضيف محاكر جديدة بعد آخر رقم"""
    seed(app, {'settings/pens': {'list': ['A1', 'A2', 'A1-1', 'A1-2']}})
    go(app, 'pens')
    app.click('.ptile[data-p=A1]'); app.wait_for_timeout(300)
    app.click('.pkids .pen-go[data-p=A1]'); app.wait_for_timeout(400)
    app.click('[data-editpen=A1]'); app.wait_for_timeout(400)
    app.fill('#eKids', '5')
    app.click('#eBtn'); app.wait_for_timeout(800)
    lst = app.evaluate("()=>window.__store['settings/pens'].list")
    assert sorted(lst) == sorted(['A1', 'A2'] + [f'A1-{k}' for k in range(1, 6)])


def test_pen_breed_and_desc(app):
    """النوع والوصف ينحفظون للعشة ويطلعون في البطاقة"""
    seed(app, {'settings/pens': {'list': ['A1', 'A2']}, 'records/x': {'pen': 'A2', 'type': 'pair', 'count': 30, 'date': '2026-12-01', 'note': '', 'ts': 1}})
    go(app, 'pens')
    app.click('.ptile[data-p=A2]'); app.wait_for_timeout(400)
    app.click('.pdesc.add'); app.wait_for_timeout(400)
    app.fill('#eBreed', 'هوملي')
    app.fill('#eDesc', 'زاجل للسباقات')
    app.click('#eBtn'); app.wait_for_timeout(800)
    info = app.evaluate("()=>window.__store['settings/pens'].info")
    assert info['A2'] == {'breed': 'هوملي', 'desc': 'زاجل للسباقات'}
    assert 'زاجل للسباقات' in app.inner_text('#sheet')
    app.keyboard.press('Escape'); app.wait_for_timeout(300)
    assert 'هوملي' in app.inner_text('.ptile[data-p=A2]')


def test_form_summary_follows_pen(app):
    """تغيير العشة في التسجيل الجديد لازم يحدّث سطر الملخص فوق «حفظ»"""
    seed(app, RECS)
    go(app, 'home')
    app.click('#fab'); app.wait_for_timeout(400)
    s = app.locator('#sheet')
    s.get_by_text('بيض', exact=True).click(); app.wait_for_timeout(200)
    s.locator('#fTop').select_option('A3'); app.wait_for_timeout(200)
    assert 'A3' in app.inner_text('#fSum')


def test_tab_keeps_scroll_and_retap_goes_top(app):
    """مثل التطبيقات: كل تبويب يتذكر مكانه، والضغط على التبويب المفتوح يطلعك فوق"""
    pens = [f'A{i}' for i in range(1, 21)]
    docs = {'settings/pens': {'list': pens, 'kinds': {}, 'info': {}}}
    for i, p in enumerate(pens):
        docs[f'records/q{i}'] = {'pen': p, 'type': 'pair', 'count': 10 + i, 'date': '2026-11-01', 'note': 'العدد الأولي', 'ts': i}
    seed(app, docs)
    app.click('.nav a[data-v=pens]'); app.wait_for_timeout(400)
    app.evaluate("()=>scrollTo(0,600)"); app.wait_for_timeout(200)
    y = app.evaluate("()=>scrollY")
    assert y > 300
    app.click('.nav a[data-v=log]'); app.wait_for_timeout(400)
    assert app.evaluate("()=>scrollY") == 0
    app.click('.nav a[data-v=pens]'); app.wait_for_timeout(400)
    assert app.evaluate("()=>scrollY") == y
    app.click('.nav a[data-v=pens]'); app.wait_for_timeout(900)
    assert app.evaluate("()=>scrollY") == 0


def test_record_form_is_bottom_sheet_over_pen(app):
    """التسجيل من صفحة العشة يطلع ورقة من تحت، والعشة باينة وراها، وبعد الحفظ ترجع للعشة والعملية تنوّر"""
    seed(app, RECS)
    go(app, 'pens')
    app.locator('#v-pens .ptile, #v-pens .prow').first.click(); app.wait_for_timeout(400)
    app.click('#sheet [data-quick=egg]'); app.wait_for_timeout(400)
    cls = lambda c: app.evaluate(f"()=>document.querySelector('#sheetBg').classList.contains('{c}')")
    assert cls('half') and not app.evaluate("()=>document.querySelector('#under').hidden")
    app.click('#sheet [data-cq="3"]'); app.click('#sheet button[type=submit]'); app.wait_for_timeout(600)
    assert cls('on') and not cls('half')
    assert app.evaluate("()=>!!document.querySelector('#sheet .qp')")
    assert app.evaluate("()=>document.querySelectorAll('#sheet .row.flash').length") == 1


def test_log_filter_button(app):
    """فلاتر السجل تحت زر «فلتر»، والفلتر المختار يطلع شارة تقدر تشيلها"""
    seed(app, RECS)
    go(app, 'log')
    assert app.evaluate("()=>document.querySelector('.lfilt').hidden")
    app.click('[data-lfilt]'); app.wait_for_timeout(200)
    app.click('[data-logt=egg]'); app.wait_for_timeout(200)
    app.click('[data-lfilt]'); app.wait_for_timeout(200)
    assert 'بيض' in app.inner_text('.lact')
    app.click('[data-lclr=t]'); app.wait_for_timeout(200)
    assert app.locator('.lact').count() == 0


def test_pen_row_badges_do_not_overlap(app):
    """عرض القائمة: عشة فيها شارات كثيرة (إنتاج، فروخ، بيض) ما تركب الشارات على الأرقام ولا تطلع برا الصف"""
    app.evaluate("()=>localStorage.setItem('ar.penView','list')")
    seed(app, {'settings/pens': {'list': ['TES1'], 'kinds': {}, 'info': {}},
               'records/t1': {'pen': 'TES1', 'type': 'pair', 'count': 20, 'date': '2026-11-01', 'note': 'العدد الأولي', 'ts': 1},
               'records/t2': {'pen': 'TES1', 'type': 'egg', 'count': 10, 'date': '2026-12-15', 'ts': 2},
               'records/t3': {'pen': 'TES1', 'type': 'hatch', 'count': 10, 'date': '2026-12-10', 'ts': 3}})
    app.reload(); app.wait_for_timeout(800)
    seed(app, {'settings/pens': {'list': ['TES1'], 'kinds': {}, 'info': {}},
               'records/t1': {'pen': 'TES1', 'type': 'pair', 'count': 20, 'date': '2026-11-01', 'note': 'العدد الأولي', 'ts': 1},
               'records/t2': {'pen': 'TES1', 'type': 'egg', 'count': 10, 'date': '2026-12-15', 'ts': 2},
               'records/t3': {'pen': 'TES1', 'type': 'hatch', 'count': 10, 'date': '2026-12-10', 'ts': 3}})
    go(app, 'pens')
    bad = app.locator('.prow[data-p=TES1]').evaluate("""e=>{const v=e.querySelector('.rv'),p=e.querySelector('.rp'),row=e.getBoundingClientRect();
      return v.scrollWidth>v.clientWidth+1||p.scrollWidth>p.clientWidth+1||[...p.querySelectorAll('em')].some(b0=>{const b=b0.getBoundingClientRect();return b.left<row.left-1||b.right>row.right+1})}""")
    assert not bad


def test_nav_indicator_follows_tab(app):
    """علامة التبويب المختار في الشريط السفلي تنزلق وتوقف على الزر الصح"""
    app.click('.nav a[data-v=log]'); app.wait_for_timeout(700)
    d = app.evaluate("""()=>{const i=document.querySelector('.nav-ind').getBoundingClientRect(),v=document.querySelector('.nav a.on').getBoundingClientRect();
      return Math.abs((i.left+i.width/2)-(v.left+v.width/2))+Math.abs((i.top+i.height/2)-(v.top+v.height/2))}""")
    assert d < 2


def test_tab_tap_gives_haptic_and_stretches_indicator(app):
    """اختيار تبويب جديد يهزّ الجوال هزة خفيفة والعلامة تتمدد وترجع، والضغط على نفس التبويب ما يهز"""
    app.evaluate("()=>{window.__vib=[];navigator.vibrate=ms=>{window.__vib.push(ms);return true}}")
    app.evaluate("()=>{window.__lz=new Set();const o=new MutationObserver(m=>m.forEach(x=>{if(x.target.classList.contains('lz'))window.__lz.add(x.target.dataset.v)}));document.querySelectorAll('.nav a').forEach(a=>o.observe(a,{attributes:true,attributeFilter:['class']}))}")
    app.click('.nav a[data-v=log]'); app.wait_for_timeout(60)
    assert app.evaluate("()=>window.__vib") == [8]
    assert app.evaluate("()=>document.querySelector('.nav-ind').getAnimations().some(a=>a.effect&&a.effect.getKeyframes().some(k=>k.scale&&k.scale!=='1 1'))")
    app.click('.nav a[data-v=log]'); app.wait_for_timeout(60)
    assert app.evaluate("()=>window.__vib") == [8]
    app.click('.nav a[data-v=settings]'); app.wait_for_timeout(700)
    assert {'money'} <= set(app.evaluate("()=>[...window.__lz]"))
    assert app.evaluate("()=>document.querySelectorAll('.nav a.lz').length") == 0


def test_tabs_do_not_stack_history(app):
    """تبديل التبويبات ما يزيد خطوات رجوع، والرجوع من صفحة العشة يسكّرها ويبقيك بنفس التبويب"""
    seed(app, RECS)
    n0 = app.evaluate("()=>history.length")
    for v in ('pens', 'log', 'money', 'pens'):
        app.click(f'.nav a[data-v={v}]'); app.wait_for_timeout(250)
    assert app.evaluate("()=>history.length") == n0
    assert app.evaluate("()=>location.hash") == '#pens'
    app.locator('#v-pens .ptile, #v-pens .prow').first.click(); app.wait_for_timeout(400)
    assert app.evaluate("()=>document.querySelector('#sheetBg').classList.contains('on')")
    app.go_back(); app.wait_for_timeout(400)
    assert not app.evaluate("()=>document.querySelector('#sheetBg').classList.contains('on')")
    assert app.evaluate("()=>location.hash") == '#pens'


def test_pull_sheet_layout_and_save_gate(app):
    """ورقة السحب: الضغط يختار الجاهز، والفروخ الصغيرة تفتح مربع العدد مع تنبيه، وزر الحفظ يعرض المجموع"""
    docs = {'settings/pens': {'list': ['T1'] + [f'T1-{i}' for i in range(1, 9)], 'kinds': {'T1': 'pen'}, 'info': {}}}
    for i in range(1, 9):
        docs[f'records/c{i}'] = {'pen': f'T1-{i}', 'type': 'pair', 'count': 1, 'date': '2026-11-01', 'note': 'العدد الأولي', 'ts': i}
    docs['records/h1'] = {'pen': 'T1-2', 'type': 'hatch', 'count': 2, 'date': '2026-12-20', 'ts': 20}
    docs['records/h2'] = {'pen': 'T1-3', 'type': 'hatch', 'count': 2, 'date': '2026-11-15', 'ts': 21}
    seed(app, docs)
    go(app, 'home')
    app.evaluate("()=>[...document.querySelectorAll('button')].find(x=>x.textContent.includes('إدخال ورقة السحب')).click()"); app.wait_for_timeout(400)
    assert app.evaluate("()=>document.querySelector('#bSave').disabled")
    cell = lambda c, js: app.evaluate(f"()=>{{const e=document.querySelector('#bulk [data-bt=\"{c}\"]');return {js}}}")
    # المحكر الجاهز: ضغطة وحدة تختار الجاهز كله
    app.click('#bulk [data-bt="T1-3"]'); app.wait_for_timeout(200)
    assert cell('T1-3', "e.querySelector('[data-bp]').value") == '2'
    assert not app.evaluate("()=>document.querySelector('#bSave').disabled")
    assert '2' in app.inner_text('#bSave')
    # فروخ ما جهزت: ما ينختار، يطلع مربع العدد مع تنبيه
    app.click('#bulk [data-bt="T1-2"]'); app.wait_for_timeout(200)
    assert not app.evaluate("()=>document.querySelector('#bpop').hidden")
    assert 'ما جهزت' in app.inner_text('#bpopW')
    assert not cell('T1-2', "e.classList.contains('on')")
    app.click('#bpop [data-bstep="-1"]'); app.click('#bpop [data-bpopok]'); app.wait_for_timeout(200)
    assert app.evaluate("()=>document.querySelector('#bpop').hidden")
    assert cell('T1-2', "e.querySelector('[data-bp]').value") == '1'
    assert 'من' in app.inner_text('#bSave')
    # المربع داخل الشاشة
    app.click('#bAll'); app.wait_for_timeout(200)
    app.click('#bulk [data-bt="T1-5"]'); app.wait_for_timeout(200)
    assert 'ما فيه فروخ' in app.inner_text('#bpopW')
    assert app.evaluate("()=>{const r=document.querySelector('#bpop').getBoundingClientRect();return r.left>=0&&r.right<=innerWidth&&r.top>=0}")


def test_tab_motion_counts_up_and_leaves_nothing_hidden(app):
    """التنقل بين التبويبات فيه حركة: الأرقام تعدّ وترجع لقيمتها، وما يبقى شي مخفي"""
    docs = {'settings/pens': {'list': ['T1'] + [f'T1-{i}' for i in range(1, 9)], 'kinds': {'T1': 'pen'}, 'info': {}}}
    for i in range(1, 9):
        docs[f'records/c{i}'] = {'pen': f'T1-{i}', 'type': 'pair', 'count': 7, 'date': '2026-11-01', 'note': 'العدد الأولي', 'ts': i}
    seed(app, docs)
    go(app, 'home')
    app.click('.nav a[data-v="pens"]'); app.wait_for_timeout(60)
    assert app.evaluate("()=>document.querySelector('#v-pens').classList.contains('vin')")
    mid = app.evaluate("()=>[...document.querySelectorAll('#v-pens .num')].map(e=>e.textContent).join('|')")
    app.wait_for_timeout(1200)
    end = app.evaluate("()=>[...document.querySelectorAll('#v-pens .num')].map(e=>e.textContent).join('|')")
    assert mid != end and '56' in end
    app.click('.nav a[data-v="money"]'); app.wait_for_timeout(300)
    app.click('.nav a[data-v="pens"]'); app.wait_for_timeout(300)
    assert app.evaluate("()=>[...document.querySelectorAll('.sr')].every(e=>e.getBoundingClientRect().top>innerHeight)")


def test_sheet_columns_per_page_cut_pages(app):
    """الورقة المطبوعة: نختار كم عمود بالصفحة، وعدد الصفحات ينقص"""
    pens = ['A1', 'B1']
    lst = pens + [f'A1-{i}' for i in range(1, 31)] + [f'B1-{i}' for i in range(1, 31)]
    seed(app, {'settings/pens': {'list': lst, 'kinds': {p: 'pen' for p in pens}, 'info': {}}})
    go(app, 'settings')
    app.evaluate("()=>document.querySelector('[data-docs=\"pull\"]').click()"); app.wait_for_timeout(400)
    txt = lambda c: app.inner_text(f'#pkCols [data-pkc="{c}"]')
    assert '4' in txt(1) and 'صفحتين' in txt(2) and 'وحدة' in txt(3)
    app.click('#pkCols [data-pkc="3"]'); app.wait_for_timeout(200)
    assert app.evaluate("()=>document.querySelector('#pkCols [data-pkc=\"3\"]').classList.contains('on')")
    assert app.evaluate("()=>localStorage.getItem('ar.sk.pull')") == '3'


def test_sheet_columns_editor_hide_and_restore(app):
    """أعمدة الأوراق: ✕ يخفي العمود وينزل تحت كزر، والضغط عليه يرجعه آخر الأعمدة"""
    seed(app, {'settings/pens': {'list': ['A1'], 'kinds': {}, 'info': {}}})
    go(app, 'settings')
    app.evaluate("()=>document.querySelector('[data-docs=\"daily\"]').click()"); app.wait_for_timeout(400)
    app.evaluate("()=>document.querySelector('[data-cols=\"daily\"]').click()"); app.wait_for_timeout(300)
    n = app.locator('#colsBox .colr').count()
    first = app.locator('#colsBox .colr').first.locator('.ct span').inner_text()
    app.locator('#colsBox .colr').first.locator('[data-a=off]').click(); app.wait_for_timeout(100)
    assert app.locator('#colsBox .colr').count() == n - 1
    assert first in app.inner_text('#colsBox .colo')
    app.locator('#colsBox .colo button').first.click(); app.wait_for_timeout(100)
    assert app.locator('#colsBox .colr').count() == n
    assert app.locator('#colsBox .colr').last.locator('.ct span').inner_text() == first


def test_quick_action_from_cage_opens_focused_form(app):
    """من صفحة المحكر: زر «بيض» يفتح فورم مركّز بدون اختيار النوع والعشة والمحاكر مرة ثانية"""
    seed(app, {'settings/pens': {'list': ['A1', 'A1-1', 'A1-2'], 'kinds': {'A1': 'pen'}, 'info': {}},
               'records/c1': {'pen': 'A1-1', 'type': 'pair', 'count': 1, 'date': '2026-11-01', 'note': 'العدد الأولي', 'ts': 1},
               'records/c2': {'pen': 'A1-2', 'type': 'pair', 'count': 1, 'date': '2026-11-01', 'note': 'العدد الأولي', 'ts': 2}})
    go(app, 'pens')
    app.evaluate("()=>document.querySelector('.ptile[data-p=\"A1\"]').click()"); app.wait_for_timeout(400)
    if app.locator('.pkids').count():
        app.evaluate("()=>document.querySelector('.pkids .pen-go').click()"); app.wait_for_timeout(500)
    app.evaluate("()=>[...document.querySelectorAll('#sheet .cgrid [data-p]')].find(e=>e.dataset.p==='A1-2').click()"); app.wait_for_timeout(500)
    app.evaluate("()=>document.querySelector('#sheet [data-quick=\"egg\"]').click()"); app.wait_for_timeout(400)
    assert app.evaluate("()=>document.querySelector('#form').classList.contains('focus')")
    assert not app.locator('#form .ftypes').is_visible()
    assert not app.locator('#kidPick').is_visible()
    assert 'A1-2' in app.inner_text('#form .fhd')
    app.click('#form [type=submit]'); app.wait_for_timeout(500)
    assert app.evaluate("()=>Object.values(window.__store).some(r=>r.type==='egg'&&r.pen==='A1-2')")


def test_settings_page_ios_layout(app):
    """الإعدادات: كرت الحساب فوق، أزرار +/− تحفظ، أيام السحب سطر واحد، وإضافة عامل من نافذة"""
    go(app, 'settings')
    assert app.locator('#v-settings .acc #logout').count() == 1
    app.click('[data-stp=hd][data-d="1"]'); app.wait_for_timeout(300)
    assert app.evaluate("()=>window.__store['settings/main'].hatchDays") == 19
    tops = app.evaluate("()=>[...document.querySelectorAll('.dsel button')].map(b=>Math.round(b.getBoundingClientRect().top))")
    assert len(tops) == 7 and len(set(tops)) == 1
    assert app.locator('#wEmail').count() == 0
    app.click('[data-addw]'); app.wait_for_timeout(400)
    assert app.locator('#sheet #wForm').count() == 1
    app.fill('#wEmail', 'bad'); app.click('#wBtn'); app.wait_for_timeout(200)
    assert 'الإيميل' in app.inner_text('#wErr')


def test_tapping_pen_does_not_replay_page_motion(app):
    """فتح عشة بعد ما تفتح الصفحة: الكروت ما تعيد حركة الدخول (كانت الشاشة تهتز)"""
    pens = ['A1', 'A2']
    seed(app, {'settings/pens': {'list': pens + ['A1-1', 'A1-2'], 'kinds': {p: 'pen' for p in pens}, 'info': {}}})
    go(app, 'pens'); app.wait_for_timeout(1600)
    assert not app.evaluate("()=>document.querySelector('#v-pens').classList.contains('vin')")
    app.locator('#v-pens .pen-x').first.click(); app.wait_for_timeout(50)
    assert app.evaluate("()=>document.getAnimations().filter(a=>a.animationName==='rise').length") == 0


def test_open_pen_grows_full_width_without_copy(app):
    """فتح عشة بالمربعات: نفس المربع يكبر لعرض الشاشة والمحاكر داخله، بدون نسخة ثانية"""
    pens = ['A1', 'A2']
    seed(app, {'settings/pens': {'list': pens + ['A1-1', 'A1-2', 'A2-1'], 'kinds': {p: 'pen' for p in pens}, 'info': {}}})
    go(app, 'pens'); app.wait_for_timeout(1600)
    app.locator('#v-pens .pen-x[data-p=A2]').click(); app.wait_for_timeout(600)
    assert app.locator('#v-pens .ptile[data-p=A2]').count() == 1
    full = app.evaluate("()=>{const c=document.querySelector('#v-pens .pfull'),g=c.parentElement;return [c.getBoundingClientRect().width,g.getBoundingClientRect().width,!!c.querySelector('.pkids')]}")
    assert abs(full[0] - full[1]) < 2 and full[2]


def test_sheet_opens_mid_and_expands_on_scroll(app):
    """الورقة تفتح بالنص عائمة، وإذا نزلت فيها تكبر وتصير كاملة"""
    go(app, 'home'); app.wait_for_timeout(600)
    app.click('#fab'); app.wait_for_timeout(600)
    assert app.evaluate("()=>{const b=document.querySelector('#sheetBg');return b.classList.contains('half')&&!b.classList.contains('big')}")
    app.evaluate("()=>{document.querySelector('#sheet').scrollTop=60}"); app.wait_for_timeout(300)
    assert app.evaluate("()=>document.querySelector('#sheetBg').classList.contains('big')")


def test_sheet_close_button_pops_then_closes(app):
    """زر الإغلاق يكبر لحظة وبعدين يسكّر الورقة"""
    go(app, 'home'); app.wait_for_timeout(600)
    app.click('#fab'); app.wait_for_timeout(600)
    app.click('#sheet .shd .x'); app.wait_for_timeout(60)
    assert app.evaluate("()=>document.querySelector('#sheet .shd .x').classList.contains('pop')")
    app.wait_for_timeout(500)
    assert not app.evaluate("()=>document.querySelector('#sheetBg').classList.contains('on')")


def test_sheet_type_change_keeps_height_and_title(app):
    """تغيير النوع يغيّر العنوان، والورقة الكاملة ما تنكمش"""
    go(app, 'home'); app.wait_for_timeout(600)
    app.click('#fab'); app.wait_for_timeout(600)
    app.evaluate("()=>{document.querySelector('#sheet').scrollTop=60}"); app.wait_for_timeout(600)
    h1 = app.evaluate("()=>document.querySelector('#sheet').offsetHeight")
    app.click('#sheet [data-type=expense]'); app.wait_for_timeout(600)
    h2 = app.evaluate("()=>document.querySelector('#sheet').offsetHeight")
    assert abs(h1 - h2) < 4
    assert 'مصروف' in app.inner_text('#sheet .shd h2')


def test_fab_only_on_home_and_nav_fixed(app):
    """زر الإضافة بالرئيسية بس، والبار نفس العرض بكل الصفحات"""
    go(app, 'home'); app.wait_for_timeout(700)
    w1 = app.evaluate("()=>document.querySelector('#nav').offsetWidth")
    assert app.evaluate("()=>getComputedStyle(document.querySelector('#fab')).opacity") == '1'
    go(app, 'log'); app.wait_for_timeout(700)
    assert app.evaluate("()=>getComputedStyle(document.querySelector('#fab')).opacity") == '0'
    assert app.evaluate("()=>document.querySelector('#nav').offsetWidth") == w1


def test_back_button_pops_and_long_press_menu(app):
    """زر الرجوع: الضغط المطوّل يطلع قائمة، والضغطة العادية تكبّره ثم ترجع"""
    pens = ['A1', 'A2']
    seed(app, {'settings/pens': {'list': pens + ['A1-1', 'A2-1'], 'kinds': {p: 'pen' for p in pens}, 'info': {}}})
    go(app, 'pens'); app.wait_for_timeout(1600)
    app.locator('#v-pens .pen-x[data-p=A2]').click(); app.wait_for_timeout(600)
    app.locator('#v-pens .pen-go[data-p=A2]').click(); app.wait_for_timeout(800)
    assert app.evaluate("()=>document.querySelector('#sheetBg').classList.contains('on')")
    b = app.locator('#sheet .sbar .back').bounding_box()
    app.mouse.move(b['x'] + 10, b['y'] + 10); app.mouse.down(); app.wait_for_timeout(600); app.mouse.up()
    app.wait_for_timeout(200)
    assert app.locator('.bmenu button').count() == 1
    assert app.evaluate("()=>document.querySelector('#sheetBg').classList.contains('on')")
    app.locator('.bmenu button').click(); app.wait_for_timeout(500)
    assert not app.evaluate("()=>document.querySelector('#sheetBg').classList.contains('on')")


def _d(n):
    import datetime
    return (datetime.date.today() + datetime.timedelta(days=n)).isoformat()


def test_stock_item_warns_on_home(app):
    """المخزون: تضيف صنف وإذا قرب يخلص يطلع تنبيه بالرئيسية"""
    seed(app, RECS)
    go(app, 'home'); app.wait_for_timeout(600)
    app.click('[data-stockpage]'); app.wait_for_timeout(400)
    app.click('#sheet [data-stock=""]'); app.wait_for_timeout(500)
    app.fill('#stName', 'علف'); app.fill('#stQty', '6'); app.fill('#stDaily', '2')
    app.click('#stForm [type=submit]'); app.wait_for_timeout(600)
    assert 'علف' in app.inner_text('#sheet')
    app.keyboard.press('Escape'); go(app, 'home'); app.wait_for_timeout(500)
    assert 'علف قرب يخلص' in app.inner_text('#v-home')


def test_vax_schedule_shows_on_home_and_sets_next(app):
    """جدول التطعيم: يطلع موعده بالرئيسية، وإذا سجّلته ينحسب الجاي"""
    seed(app, RECS)
    go(app, 'home'); app.wait_for_timeout(600)
    app.click('[data-vaxpage]'); app.wait_for_timeout(400)
    app.click('#sheet [data-vax=""] >> nth=0'); app.wait_for_timeout(500)
    app.fill('#vxName', 'نيوكاسل'); app.fill('#vxEvery', '30')
    app.click('#vxForm [type=submit]'); app.wait_for_timeout(600)
    app.keyboard.press('Escape'); go(app, 'home'); app.wait_for_timeout(500)
    assert 'تطعيم نيوكاسل' in app.inner_text('#v-home')
    app.click('[data-vaxgo]'); app.wait_for_timeout(700)
    assert app.input_value('#x_med') == 'نيوكاسل'


def test_rank_card_and_sheet(app):
    """ترتيب الإنتاج: الأفضل والأضعف بالرئيسية، والترتيب الكامل بورقة"""
    r = dict(RECS)
    r['records/h1'] = {'pen': 'A3', 'type': 'hatch', 'count': 6, 'date': _d(-5), 'ts': 30}
    seed(app, r)
    go(app, 'home'); app.wait_for_timeout(600)
    assert 'ترتيب الإنتاج' in app.inner_text('#v-home')
    assert app.locator('.rkc .chip.good').first.inner_text().startswith('A3')
    app.click('[data-rank]'); app.wait_for_timeout(600)
    assert app.locator('#sheet .rkr').count() == 8


def test_qr_link_opens_pen_page(app):
    """رابط الـQR يفتح صفحة العشة على طول"""
    seed(app, RECS)
    go(app, 'p=A2'); app.wait_for_timeout(900)
    assert app.evaluate("()=>document.querySelector('#sheetBg').classList.contains('on')")
    assert 'A2' in app.inner_text('#sheet')


def test_feed_expense_adds_to_stock(app):
    """مصروف علف يزيد مخزون العلف إذا كتبت الكمية"""
    seed(app, RECS)
    go(app, 'home'); app.wait_for_timeout(600)
    app.click('[data-stockpage]'); app.wait_for_timeout(400)
    app.click('#sheet [data-stock=""]'); app.wait_for_timeout(500)
    app.fill('#stName', 'علف'); app.fill('#stQty', '3'); app.fill('#stDaily', '0')
    app.click('#stForm [type=submit]'); app.wait_for_timeout(600)
    app.keyboard.press('Escape'); go(app, 'home'); app.wait_for_timeout(400)
    app.click('#fab'); app.wait_for_timeout(600)
    app.click('#sheet [data-type=expense]'); app.wait_for_timeout(400)
    assert app.is_visible('#x_stq')
    app.fill('#x_amount', '500'); app.fill('#x_stq', '10')
    app.click('#form [type=submit]'); app.wait_for_timeout(800)
    go(app, 'home'); app.wait_for_timeout(500)
    app.click('[data-stockpage]'); app.wait_for_timeout(400)
    txt = app.inner_text('#sheet').replace('\u2066', '').replace('\u2069', '')
    assert 'باقي 13 كيس' in txt


def test_log_initial_records_toggle_inside_filter(app):
    """العدد الأولي يطلع من خيار داخل الفلتر، ويطلع شارة تقدر تشيلها"""
    r = dict(RECS)
    r['records/i1'] = {'pen': 'A9', 'type': 'pair', 'count': 5, 'date': '2026-11-01', 'note': 'العدد الأولي', 'ts': 40}
    seed(app, r)
    go(app, 'log'); app.wait_for_timeout(600)
    app.click('[data-lfilt]'); app.wait_for_timeout(300)
    app.click('.lini'); app.wait_for_timeout(400)
    assert app.is_checked('[data-loginit]')
    app.click('[data-lfilt]'); app.wait_for_timeout(300)
    assert app.locator('[data-lclr=i]').count() == 1
    app.click('[data-lclr=i]'); app.wait_for_timeout(300)
    assert app.locator('[data-lclr=i]').count() == 0


def _nrec(pg):
    return pg.evaluate("()=>(document.querySelector('.vfoot')||{}).textContent||''").replace('\u2066', '').replace('\u2069', '')


def test_worker_member_reads_farm_and_role(app):
    """عضو في حظيرة كعامل: يقرأ بيانات حظيرته ويصير دوره عامل"""
    seed(app, {'members/a@b.c': {'farm': 'fabc123', 'role': 'worker'},
               'farms/fabc123/records/x1': {'pen': 'A1', 'type': 'pair', 'count': 7, 'date': '2026-12-01', 'ts': 1},
               'records/old': {'pen': 'A2', 'type': 'pair', 'count': 9, 'date': '2026-12-01', 'ts': 2}})
    app.wait_for_timeout(400)
    assert app.evaluate("()=>document.body.dataset.role") == 'worker'
    go(app, 'settings'); app.wait_for_timeout(400)
    assert '1 سجل' in _nrec(app)


def test_new_account_creates_farm():
    """حساب جديد ما له حظيرة: تطلع «أنشئ حظيرتك»، وبعد الإنشاء يصير مالكها والعشش فاضية"""
    from playwright.sync_api import sync_playwright
    from harness import page
    errs = []
    with sync_playwright() as p:
        pg = page(p, errs, farm=False)
        pg.wait_for_timeout(400)
        assert pg.evaluate("()=>document.querySelector('#login').className") == 'login farm on'
        assert pg.is_visible('#farmForm') and not pg.is_visible('#loginForm')
        assert 'a@b.c' in pg.text_content('#fMail')
        pg.click('#fBtn'); pg.wait_for_timeout(200)
        assert 'اكتب اسم' in pg.text_content('#fErr')
        pg.fill('#fName', 'حظيرة سعد'); pg.click('[data-fsys=cage]'); pg.click('#fBtn'); pg.wait_for_timeout(800)
        st = pg.evaluate("()=>window.__store")
        m = st['members/a@b.c']
        assert m['role'] == 'owner'
        f = m['farm']
        assert st[f'farms/{f}'] == {'name': 'حظيرة سعد', 'owner': 'a@b.c', 'created': st[f'farms/{f}']['created'], 'fresh': 1}
        assert st[f'farms/{f}/settings/pens']['list'] == [] and st[f'farms/{f}/settings/pens']['empty']
        assert st[f'farms/{f}/settings/main']['sys'] == 'cage'
        assert not pg.evaluate("()=>document.querySelector('#login').classList.contains('on')")
        pg.evaluate("()=>{location.hash='#settings'}"); pg.wait_for_timeout(500)
        assert 'حظيرة سعد' in pg.text_content('.acc')
        pg.close()
    assert errs == [], errs


def test_login_signup_toggle_and_forgot():
    """شاشة الدخول: زر قوقل، والتبديل لحساب جديد، ونسيت كلمة المرور يطلب الإيميل"""
    from playwright.sync_api import sync_playwright
    from harness import page
    errs = []
    with sync_playwright() as p:
        pg = page(p, errs, user=None)
        assert pg.is_visible('#gBtn') and not pg.is_visible('#lEmail')
        pg.click('#mBtn'); pg.wait_for_timeout(100)
        assert pg.is_visible('#lEmail') and not pg.is_visible('#gBtn')
        pg.click('#lForgot'); pg.wait_for_timeout(100)
        assert 'اكتب إيميلك' in pg.text_content('#lErr')
        pg.fill('#lEmail', 'x@y.z'); pg.click('#lForgot'); pg.wait_for_timeout(200)
        assert 'أرسلنا' in pg.text_content('#lErr')
        pg.click('#lMode'); pg.wait_for_timeout(100)
        assert pg.text_content('#lBtn') == 'إنشاء حساب' and not pg.is_visible('#lForgot')
        pg.fill('#lPass', '123'); pg.click('#lBtn'); pg.wait_for_timeout(100)
        assert '٦ خانات' in pg.text_content('#lErr')
        pg.close()
    assert errs == [], errs


def test_logged_out_flag_shows_login_at_boot():
    """إذا آخر مرة كان طالع: شاشة الدخول تطلع من أول لحظة بدون ما يبان التحميل"""
    from playwright.sync_api import sync_playwright
    from harness import MOCK, APP
    errs = []
    with sync_playwright() as p:
        b = p.chromium.launch(); pg = b.new_page(viewport={'width': 390, 'height': 800})
        pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.route('**/*', lambda r: r.abort() if any(h in r.request.url for h in ('gstatic', 'googleapis', 'cdnjs', 'jsdelivr')) else r.continue_())
        # المصادقة تتأخر ثانيتين، وشاشة الدخول لازم تكون ظاهرة قبلها
        pg.add_init_script("window.__noUser=true;localStorage.setItem('ar.authed','0')")
        pg.add_init_script(MOCK.replace("setTimeout(()=>cb(user),0)", "setTimeout(()=>cb(user),2000)"))
        pg.goto(APP); pg.wait_for_timeout(500)
        assert pg.evaluate("()=>document.querySelector('#login').classList.contains('on')")
        pg.wait_for_timeout(1800)
        assert pg.evaluate("()=>localStorage.getItem('ar.authed')") == '0'
        b.close()
    assert errs == [], errs


def test_print_pick_top_pens_only(app):
    """ورقة السحب: خيار «العشش بس» يطلع سطر لكل عشة بدون محاكرها"""
    seed(app, {'settings/pens': {'list': ['A1', 'A2', 'A1-1', 'A1-2', 'A1-3']},
               'records/k1': {'pen': 'A1-1', 'type': 'pair', 'count': 1, 'date': '2026-12-01', 'ts': 1}})
    go(app, 'settings')
    app.evaluate("()=>document.querySelector('[data-docs=\"pull\"]').click()"); app.wait_for_timeout(400)
    assert app.locator('[data-toponly]').count() == 1
    assert not app.is_checked('[data-toponly]')
    app.click('#pickBox .lini'); app.wait_for_timeout(300)
    assert app.is_checked('[data-toponly]')
    assert app.evaluate("()=>localStorage.getItem('ar.top.pull')") == '1'
    app.click('#pickBox .lini'); app.wait_for_timeout(300)
    assert not app.is_checked('[data-toponly]')


def test_inventory_no_double_count(app):
    """الجرد: العامل يكتب الموجود، والتطبيق يحسب الجديد بس بدون تكرار، والتالف ينشال"""
    import datetime
    d = lambda n: (datetime.date.today() - datetime.timedelta(days=n)).isoformat()
    docs = {'settings/pens': {'list': ['A1', 'A2']},
            'records/i1': {'pen': 'A1', 'type': 'pair', 'count': 10, 'date': d(60), 'note': 'العدد الأولي', 'ts': 1},
            'records/i2': {'pen': 'A2', 'type': 'pair', 'count': 10, 'date': d(60), 'note': 'العدد الأولي', 'ts': 2},
            'records/e1': {'pen': 'A1', 'type': 'egg', 'count': 20, 'date': d(4), 'ts': 3},
            'records/e0': {'pen': 'A1', 'type': 'egg', 'count': 10, 'date': d(20), 'ts': 4},
            'records/h0': {'pen': 'A1', 'type': 'hatch', 'count': 10, 'date': d(2), 'ts': 5}}
    seed(app, docs)
    info = lambda p: app.evaluate(f"()=>{{const s=Object.values(window.__store).filter(r=>r.pen==='{p}');return s.length}}")
    go(app, 'home')
    app.click('#invGo'); app.wait_for_timeout(500)
    assert app.input_value('[data-iv=A1][data-k=e]') == '20'
    assert app.input_value('[data-iv=A1][data-k=c]') == '10'
    assert app.is_disabled('#ivSave')
    # نفس البيض (ما يتكرر) + فرخين جدد + بيضة تالفة
    app.fill('[data-iv=A1][data-k=e]', '17'); app.fill('[data-iv=A1][data-k=c]', '12'); app.fill('[data-iv=A1][data-k=t]', '1')
    app.fill('[data-iv=A2][data-k=e]', '4'); app.fill('[data-iv=A2][data-k=d]', '1')
    app.wait_for_timeout(200)
    assert 'فقس' in app.text_content('[data-ivr=A1] .ivd')
    app.click('#ivSave'); app.wait_for_timeout(800)
    new = app.evaluate("()=>Object.values(window.__store).filter(r=>r.inv)")
    a1 = [r for r in new if r['pen'] == 'A1']; a2 = [r for r in new if r['pen'] == 'A2']
    assert not any(r['type'] == 'egg' for r in a1)          # ما فيه بيض جديد في A1
    h = [r for r in a1 if r['type'] == 'hatch'][0]
    assert h['count'] == 2 and h['bad'] == 1
    op = [r for r in a2 if r['type'] == 'adj'][0]
    assert op['eggs'] == 4 and not any(r['type'] in ('egg', 'hatch') for r in a2)   # أول جرد = رصيد أول، ما ينحسب إنتاج
    dd = [r for r in a2 if r['type'] == 'death'][0]
    assert dd['count'] == 1 and dd['who'] == 'كبار'
    # بعد الحفظ: الأرقام في الجرد الجاي تطلع مثل ما كتبها العامل
    app.click('#invGo'); app.wait_for_timeout(500)
    assert app.input_value('[data-iv=A1][data-k=e]') == '17'
    assert app.input_value('[data-iv=A1][data-k=c]') == '12'
    assert app.input_value('[data-iv=A2][data-k=e]') == '4'


def test_inventory_whole_pen(app):
    """جرد العشة كاملة: سطر واحد للعشة، والفرق ينقسم على المحاكر بدون تكرار"""
    import datetime
    d = lambda n: (datetime.date.today() - datetime.timedelta(days=n)).isoformat()
    docs = {'settings/pens': {'list': ['A1', 'A1-1', 'A1-2', 'A1-3', 'A2']}}
    for k in (1, 2, 3):
        docs[f'records/k{k}'] = {'pen': f'A1-{k}', 'type': 'pair', 'count': 1, 'date': d(60), 'note': 'العدد الأولي', 'ts': k}
    docs['records/e1'] = {'pen': 'A1-1', 'type': 'egg', 'count': 2, 'date': d(17), 'ts': 10}
    docs['records/e2'] = {'pen': 'A1-2', 'type': 'egg', 'count': 2, 'date': d(5), 'ts': 11}
    seed(app, docs)
    go(app, 'home')
    app.evaluate("document.querySelector('#invGo').click()"); app.wait_for_timeout(400)
    app.click('[data-ivpick=A1]'); app.wait_for_timeout(200)
    app.click('[data-ivmode=pen][data-ivp=A1]'); app.wait_for_timeout(400)
    assert app.locator('[data-ivr]').count() == 2            # A1 و A2 بس
    assert app.evaluate("()=>window.__store['settings/main'].invModes.A1") == 'pen'   # يتذكرها للعشة
    assert app.input_value('[data-iv=A1][data-k=e]') == '4'
    # بيضتين فقست (من الأقدم A1-1) + بيضة جديدة
    app.fill('[data-iv=A1][data-k=e]', '3'); app.fill('[data-iv=A1][data-k=c]', '2'); app.wait_for_timeout(200)
    app.click('#ivSave'); app.wait_for_timeout(800)
    new = app.evaluate("()=>Object.values(window.__store).filter(r=>r.inv)")
    h = [r for r in new if r['type'] == 'hatch']
    assert len(h) == 1 and h[0]['pen'] == 'A1-1' and h[0]['count'] == 2
    eg = [r for r in new if r['type'] == 'egg']
    assert len(eg) == 1 and eg[0]['pen'] == 'A1' and eg[0]['count'] == 1
    app.evaluate("document.querySelector('#invGo').click()"); app.wait_for_timeout(400)
    assert app.input_value('[data-iv=A1][data-k=e]') == '3'
    assert app.input_value('[data-iv=A1][data-k=c]') == '2'


def test_inventory_from_new_record(app):
    """«جرد» موجود في التسجيل الجديد ويفتح شاشة الجرد"""
    seed(app, {'settings/pens': {'list': ['A1', 'A2']}})
    go(app, 'home')
    app.evaluate("document.querySelector('#fab').click()"); app.wait_for_timeout(500)
    app.click('[data-invform]'); app.wait_for_timeout(500)
    assert app.locator('#invF').count() == 1
    assert app.locator('[data-ivr]').count() == 2


def test_farm_system_hides_options(app):
    """نظام الحظيرة: عشش بس = ما يطلع خيار المحاكر، والجرد بالعشة بدون اختيار"""
    seed(app, {'settings/pens': {'list': ['A1', 'A1-1', 'A1-2', 'A2']}})
    go(app, 'settings')
    app.click('[data-sys=pen]'); app.wait_for_timeout(400)
    assert app.evaluate("()=>window.__store['settings/main'].sys") == 'pen'
    go(app, 'home')
    app.evaluate("document.querySelector('#invGo').click()"); app.wait_for_timeout(400)
    assert app.locator('[data-ivmode]').count() == 0
    assert app.locator('[data-ivr]').count() == 2          # A1 كاملة و A2
    app.keyboard.press('Escape'); app.wait_for_timeout(400); go(app, 'pens')
    app.evaluate("document.querySelector('#addPens').click()"); app.wait_for_timeout(500)
    assert app.locator('[data-pkind]').count() == 1
    assert not app.is_visible('[data-pkind]')


def test_merge_cages_keeps_records(app):
    """دمج المحاكر: تصير عشة كاملة، والسجلات تنتقل لها بدون ما تنحذف"""
    import datetime
    d = lambda n: (datetime.date.today() - datetime.timedelta(days=n)).isoformat()
    docs = {'settings/pens': {'list': ['A1', 'A1-1', 'A1-2', 'A2']},
            'records/k1': {'pen': 'A1-1', 'type': 'pair', 'count': 1, 'date': d(60), 'note': 'العدد الأولي', 'ts': 1},
            'records/k2': {'pen': 'A1-2', 'type': 'pair', 'count': 1, 'date': d(60), 'note': 'العدد الأولي', 'ts': 2},
            'records/e1': {'pen': 'A1-1', 'type': 'egg', 'count': 2, 'date': d(5), 'ts': 3},
            'records/e2': {'pen': 'A1-2', 'type': 'egg', 'count': 1, 'date': d(3), 'ts': 4}}
    seed(app, docs)
    go(app, 'pens')
    app.click('.ptile[data-p=A1]'); app.wait_for_timeout(300)
    app.click('.pkids .pen-go[data-p=A1]'); app.wait_for_timeout(400)
    app.click('[data-editpen=A1]'); app.wait_for_timeout(400)
    app.click('[data-mergek=A1]'); app.wait_for_timeout(300)
    app.click('.ask [data-ok]'); app.wait_for_timeout(900)
    st = app.evaluate("()=>window.__store")
    assert st['settings/pens']['list'] == ['A1', 'A2'] or sorted(st['settings/pens']['list']) == ['A1', 'A2']
    for k in ('k1', 'k2', 'e1', 'e2'):
        assert st['records/' + k]['pen'] == 'A1'
    assert st['records/e1']['cage'] == 'A1-1'
    go(app, 'home')
    app.evaluate("document.querySelector('#invGo').click()"); app.wait_for_timeout(400)
    assert app.input_value('[data-iv=A1][data-k=e]') == '3'


def test_split_then_cage_inventory_no_double(app):
    """بعد تقسيم العشة لمحاكر: البيض والفروخ اللي على العشة تنتقل للمحاكر بالجرد، ما تنحسب جديدة"""
    import datetime
    d = lambda n: (datetime.date.today() - datetime.timedelta(days=n)).isoformat()
    docs = {'settings/pens': {'list': ['A1', 'A1-1', 'A1-2', 'A2']},
            'records/k1': {'pen': 'A1-1', 'type': 'pair', 'count': 1, 'date': d(60), 'note': 'العدد الأولي', 'ts': 1},
            'records/k2': {'pen': 'A1-2', 'type': 'pair', 'count': 1, 'date': d(60), 'note': 'العدد الأولي', 'ts': 2},
            'records/e1': {'pen': 'A1', 'type': 'egg', 'count': 4, 'date': d(5), 'ts': 3}}
    seed(app, docs)
    go(app, 'home')
    app.evaluate("document.querySelector('#invGo').click()"); app.wait_for_timeout(400)
    app.click('[data-ivpick=A1]'); app.wait_for_timeout(200)
    # المحكر الأول: ضغطتين = بيضتين؛ الثاني: نكتب 3 من الضغطة الطويلة
    app.click('.ivt[data-ivr=A1-1]'); app.click('.ivt[data-ivr=A1-1]'); app.wait_for_timeout(100)
    app.evaluate("()=>{const i=document.querySelector('[data-iv=\"A1-2\"][data-k=e]');i.value='3';i.dispatchEvent(new Event('input',{bubbles:true}))}")
    app.wait_for_timeout(200)
    app.click('#ivSave'); app.wait_for_timeout(800)
    new = app.evaluate("()=>Object.values(window.__store).filter(r=>r.inv)")
    eggs = [r for r in new if r['type'] == 'egg']
    assert sum(r['count'] for r in eggs) == 1            # 4 كانت على العشة + 1 جديدة بس
    adj = {r['pen']: r for r in new if r['type'] == 'adj'}
    assert adj['A1']['eggs'] == -4
    app.evaluate("document.querySelector('#invGo').click()"); app.wait_for_timeout(400)
    app.click('[data-ivpick=A1]'); app.wait_for_timeout(200)
    app.click('[data-ivmode=pen][data-ivp=A1]'); app.wait_for_timeout(300)
    assert app.input_value('[data-iv=A1][data-k=e]') == '5'


def test_inventory_dead_chicks(app):
    """فروخ ميتة: فقست ثنتين وماتت ثنتين بنفس الفترة، الفقس والنفوق ينحسبون صح"""
    import datetime
    d = lambda n: (datetime.date.today() - datetime.timedelta(days=n)).isoformat()
    seed(app, {'settings/pens': {'list': ['A1']},
               'records/i1': {'pen': 'A1', 'type': 'pair', 'count': 10, 'date': d(60), 'note': 'العدد الأولي', 'ts': 1},
               'records/e1': {'pen': 'A1', 'type': 'egg', 'count': 20, 'date': d(4), 'ts': 3},
               'records/e0': {'pen': 'A1', 'type': 'egg', 'count': 10, 'date': d(20), 'ts': 4},
               'records/h0': {'pen': 'A1', 'type': 'hatch', 'count': 10, 'date': d(2), 'ts': 5}})
    go(app, 'home')
    app.evaluate("document.querySelector('#invGo').click()"); app.wait_for_timeout(400)
    app.fill('[data-iv=A1][data-k=e]', '18'); app.fill('[data-iv=A1][data-k=x]', '2'); app.wait_for_timeout(200)
    app.click('#ivSave'); app.wait_for_timeout(800)
    new = app.evaluate("()=>Object.values(window.__store).filter(r=>r.inv)")
    h = [r for r in new if r['type'] == 'hatch'][0]
    assert h['count'] == 2 and not h.get('bad')
    dd = [r for r in new if r['type'] == 'death']
    assert len(dd) == 1 and dd[0]['count'] == 2 and dd[0]['who'] == 'فروخ'
    assert not any(r['type'] == 'egg' for r in new)


def test_inventory_enter_moves_next(app):
    """الجرد: خانات أرقام بس، وانتر ينقل للخانة اللي بعدها"""
    seed(app, {'settings/pens': {'list': ['A1', 'A2']}})
    go(app, 'home')
    app.evaluate("document.querySelector('#invGo').click()"); app.wait_for_timeout(400)
    assert app.locator('[data-ivs]').count() == 0
    app.focus('[data-iv=A1][data-k=e]'); app.keyboard.type('3'); app.keyboard.press('Enter')
    assert app.evaluate("()=>document.activeElement.dataset.k") == 'c'
    for _ in range(4): app.keyboard.press('Enter'); app.wait_for_timeout(80)
    assert app.evaluate("()=>document.activeElement.dataset.iv+document.activeElement.dataset.k") == 'A2e'
    assert app.locator('#invF').count() == 1
    w = app.evaluate("()=>[document.querySelector('#sheet').scrollWidth,document.querySelector('#sheet').clientWidth]")
    assert app.evaluate("()=>Math.min(...[...document.querySelectorAll('input[data-iv]:not([type=hidden])')].map(i=>parseFloat(getComputedStyle(i).fontSize)))") >= 16   # أقل من 16 يخلي الآيفون يقرّب الشاشة
    assert w[0] <= w[1] + 1


def test_inventory_scrolls_to_bottom(app):
    """الجرد بعشش كثيرة: الصفحة تنزل لآخرها ويبان زر الحفظ"""
    seed(app, {'settings/pens': {'list': [f'A{k}' for k in range(1, 21)]}})
    go(app, 'home')
    app.evaluate("document.querySelector('#invGo').click()"); app.wait_for_timeout(500)
    # بالجوال الصفحة كلها هي اللي تنزل: لو صارت الورقة نفسها حاوية تمرير، الآيفون ما يخليك تنزل
    assert app.evaluate("()=>getComputedStyle(document.querySelector('#sheet')).overflowY") == 'visible'
    last = app.locator('[data-iv=A20][data-k=e]')
    last.scroll_into_view_if_needed(); app.wait_for_timeout(300)
    box = last.bounding_box(); vh = app.viewport_size['height']
    assert box and 0 <= box['y'] < vh
    sb = app.locator('#ivSave').bounding_box()
    assert sb and sb['y'] + sb['height'] <= vh + 1


def test_inventory_missing_chicks_asks_pull_or_dead(app):
    """الفروخ نقصت وما فيه سحب: يسأل ماتت ولا مفقودة؛ ولو دخلت ورقة السحب بعدين، تشيلها من المفقود"""
    import datetime
    d = lambda n: (datetime.date.today() - datetime.timedelta(days=n)).isoformat()
    seed(app, {'settings/pens': {'list': ['A1', 'A2']},
               'records/i1': {'pen': 'A1', 'type': 'pair', 'count': 10, 'date': d(60), 'note': 'العدد الأولي', 'ts': 1},
               'records/e0': {'pen': 'A1', 'type': 'egg', 'count': 10, 'date': d(40), 'ts': 4},
               'records/h0': {'pen': 'A1', 'type': 'hatch', 'count': 10, 'date': d(22), 'ts': 5}})
    go(app, 'home')
    app.evaluate("document.querySelector('#invGo').click()"); app.wait_for_timeout(400)
    app.fill('[data-iv=A1][data-k=c]', '4'); app.wait_for_timeout(200)
    assert app.is_visible('[data-ivr=A1] .ivq')
    assert app.locator('[data-ivq=pull]').count() == 0
    assert app.is_disabled('#ivSave')
    app.evaluate('window.scrollTo(0,document.body.scrollHeight)'); app.wait_for_timeout(200)
    app.click('[data-ivr=A1] [data-ivq=lost]'); app.wait_for_timeout(200)
    app.click('#ivSave'); app.wait_for_timeout(800)
    new = app.evaluate("()=>Object.values(window.__store).filter(r=>r.inv)")
    assert len(new) == 1 and new[0]['type'] == 'death' and new[0]['lost'] == 1 and new[0]['count'] == 6
    # ورقة السحب دخلت بعد الجرد (السحب قبل يومين): تشيل المفقود
    app.click('#bulkPull'); app.wait_for_timeout(500)
    app.evaluate(f"()=>{{const i=document.querySelector('#bDate');i.value='{d(2)}';i.dispatchEvent(new Event('change',{{bubbles:true}}))}}")
    app.evaluate("()=>{const i=document.querySelector('[data-bp=A1]');i.value='6';i.dispatchEvent(new Event('input',{bubbles:true}))}")
    app.evaluate("document.querySelector('#bulk').requestSubmit()"); app.wait_for_timeout(900)
    lost = app.evaluate("()=>Object.values(window.__store).filter(r=>r.lost)")
    assert lost == []
    app.evaluate("document.querySelector('#invGo').click()"); app.wait_for_timeout(400)
    assert app.input_value('[data-iv=A1][data-k=c]') == '4'

def test_form_warns_when_pen_is_inventoried(app):
    """تسجيل بيض بيدك لعشة تنجرد: يطلع تنبيه إن الجرد يحسبه"""
    import datetime
    d = lambda n: (datetime.date.today() - datetime.timedelta(days=n)).isoformat()
    seed(app, {'settings/pens': {'list': ['A1', 'A2']},
               'records/v1': {'pen': 'A1', 'type': 'egg', 'count': 2, 'date': d(3), 'ts': 4, 'inv': 1}})
    go(app, 'home')
    app.evaluate("document.querySelector('#fab').click()"); app.wait_for_timeout(500)
    app.click('[data-type=egg]'); app.wait_for_timeout(300)
    app.select_option('#fTop', 'A2'); app.wait_for_timeout(200)
    assert not app.is_visible('#fWarn')
    app.select_option('#fTop', 'A1')
    app.wait_for_timeout(300)
    assert app.is_visible('#fWarn') and 'تنجرد' in app.text_content('#fWarn')


def test_first_inventory_is_opening_balance(app):
    """أول جرد لعشة ما لها سجلات: البيض والفروخ رصيد أول، ما ينحسب فقس ولا بيض جديد"""
    seed(app, {'settings/pens': {'list': ['A1']}})
    go(app, 'home')
    app.evaluate("document.querySelector('#invGo').click()"); app.wait_for_timeout(400)
    app.fill('[data-iv=A1][data-k=e]', '17'); app.fill('[data-iv=A1][data-k=c]', '18'); app.fill('[data-iv=A1][data-k=x]', '1'); app.wait_for_timeout(200)
    t = app.text_content('[data-ivr=A1] .ivd')
    assert 'رصيد أول' in t and 'فقس' not in t
    app.click('#ivSave'); app.wait_for_timeout(800)
    new = app.evaluate("()=>Object.values(window.__store).filter(r=>r.inv)")
    assert not any(r['type'] in ('egg', 'hatch') for r in new)
    app.evaluate("document.querySelector('#invGo').click()"); app.wait_for_timeout(400)
    assert app.input_value('[data-iv=A1][data-k=e]') == '17'
    assert app.input_value('[data-iv=A1][data-k=c]') == '18'


def test_stock_items_in_expense_categories(app):
    """أصناف المخزون تطلع ببنود المصروف، واختيارها يطلع خانة الكمية ويزيد المخزون"""
    import datetime
    t = datetime.date.today().isoformat()
    seed(app, {'settings/pens': {'list': ['A1']},
               'settings/main': {'stock': [{'id': 's1', 'name': 'ذرة', 'unit': 'كيس', 'qty': 5, 'daily': 0, 'at': t}]}})
    go(app, 'home')
    app.evaluate("document.querySelector('#fab').click()"); app.wait_for_timeout(500)
    app.click('[data-type=expense]'); app.wait_for_timeout(300)
    opts = app.evaluate("()=>[...document.querySelectorAll('#x_cat option')].map(o=>o.value)")
    assert 'ذرة' in opts and opts[-1] == 'أخرى'
    app.select_option('#x_cat', 'ذرة'); app.wait_for_timeout(200)
    assert app.is_visible('#stkBox')
    app.fill('#x_amount', '300'); app.fill('#x_stq', '10')
    app.click('#form button[type=submit]'); app.wait_for_timeout(800)
    st = app.evaluate("()=>window.__store['settings/main'].stock")
    assert st[0]['qty'] == 15


def test_delete_expense_reverts_stock(app):
    """حذف مصروف زاد المخزون: الكمية تنقص من المخزون، والتراجع يرجّعها"""
    import datetime
    t = datetime.date.today().isoformat()
    seed(app, {'settings/pens': {'list': ['A1']},
               'settings/main': {'stock': [{'id': 's1', 'name': 'ذرة', 'unit': 'كيس', 'qty': 5, 'daily': 0, 'at': t}]}})
    go(app, 'home')
    app.evaluate("document.querySelector('#fab').click()"); app.wait_for_timeout(500)
    app.click('[data-type=expense]'); app.wait_for_timeout(300)
    app.select_option('#x_cat', 'ذرة'); app.fill('#x_amount', '300'); app.fill('#x_stq', '10')
    app.click('#form button[type=submit]'); app.wait_for_timeout(800)
    assert app.evaluate("()=>window.__store['settings/main'].stock[0].qty") == 15
    rid = app.evaluate("()=>Object.entries(window.__store).find(([k,v])=>k.startsWith('records/')&&v.type==='expense')[0].slice(8)")
    go(app, 'log'); app.wait_for_timeout(400)
    app.evaluate(f"document.querySelector('[data-more=\"{rid}\"]').click()"); app.wait_for_timeout(300)
    app.click(f'[data-del="{rid}"]'); app.wait_for_timeout(300)
    app.click('.askbg [data-ok]'); app.wait_for_timeout(800)
    assert app.evaluate("()=>window.__store['settings/main'].stock[0].qty") == 5


def test_cage_tiles_tap_and_long_press(app):
    """جرد المحاكر بالمربعات: الضغطة تغيّر الحالة، والضغطة الطويلة تفتح الأرقام"""
    import datetime
    d = lambda n: (datetime.date.today() - datetime.timedelta(days=n)).isoformat()
    docs = {'settings/pens': {'list': ['A1', 'A1-1', 'A1-2', 'A1-3']}}
    for k in (1, 2, 3):
        docs[f'records/k{k}'] = {'pen': f'A1-{k}', 'type': 'pair', 'count': 1, 'date': d(60), 'note': 'العدد الأولي', 'ts': k}
    docs['records/e1'] = {'pen': 'A1-1', 'type': 'egg', 'count': 2, 'date': d(17), 'ts': 10}
    seed(app, docs)
    go(app, 'home')
    app.evaluate("document.querySelector('#invGo').click()"); app.wait_for_timeout(400)
    assert app.locator('.ivt').count() == 3
    assert 'بيضتين' in app.text_content('.ivt[data-ivr=A1-1]')
    # بيضتين → فرخ → فرخين (فقس 2)
    app.click('.ivt[data-ivr=A1-1]'); app.click('.ivt[data-ivr=A1-1]'); app.wait_for_timeout(150)
    assert 'فرخين' in app.text_content('.ivt[data-ivr=A1-1] .ivlb')
    # ضغطة طويلة على الثاني: بيضة تالفة ما تنحسب لأنه فاضي، نزيد بيضة
    box = app.locator('.ivt[data-ivr=A1-2]').bounding_box()
    app.mouse.move(box['x'] + 20, box['y'] + 20); app.mouse.down(); app.wait_for_timeout(700); app.mouse.up(); app.wait_for_timeout(300)
    assert app.is_visible('.ivpop')
    app.click('[data-ivpk="e|1"]'); app.wait_for_timeout(100)
    app.click('[data-ivpok]'); app.wait_for_timeout(200)
    assert app.locator('.ivpop').count() == 0
    app.evaluate('window.scrollTo(0,document.body.scrollHeight)')
    app.click('#ivSave'); app.wait_for_timeout(800)
    new = app.evaluate("()=>Object.values(window.__store).filter(r=>r.inv)")
    h = [r for r in new if r['type'] == 'hatch']
    assert len(h) == 1 and h[0]['pen'] == 'A1-1' and h[0]['count'] == 2
    eg = [r for r in new if r['type'] in ('egg', 'adj') and r['pen'] == 'A1-2']
    assert eg


def test_home_stock_and_vaccine_pages(app):
    """المخزون والتطعيم صاروا صفحات من الرئيسية؛ والتطعيم فيه تقويم ومواعيد بتاريخ"""
    import datetime
    t = datetime.date.today()
    d = lambda n: (t + datetime.timedelta(days=n)).isoformat()
    seed(app, {'settings/pens': {'list': ['A1']},
               'settings/main': {'stock': [{'id': 's1', 'name': 'علف', 'unit': 'كيس', 'qty': 5, 'daily': 1, 'at': d(0)}],
                                 'vax': [{'id': 'v1', 'name': 'نيوكاسل', 'date': d(5)}]}})
    go(app, 'settings'); app.wait_for_timeout(300)
    assert app.locator('#v-settings [data-stock]').count() == 0
    go(app, 'home'); app.wait_for_timeout(300)
    app.click('[data-stockpage]'); app.wait_for_timeout(400)
    assert 'علف' in app.text_content('#sheet')
    app.click('#sheet [data-stock=s1]'); app.wait_for_timeout(300)
    app.fill('#stQty', '8') if app.locator('#stQty').count() else None
    app.click('#stForm button[type=submit]'); app.wait_for_timeout(600)
    assert 'المخزون' in app.text_content('#sheet h2')        # يرجع لصفحة المخزون بعد الحفظ
    app.keyboard.press('Escape'); app.wait_for_timeout(300)
    app.click('[data-vaxpage]'); app.wait_for_timeout(400)
    assert app.locator('.vcal').count() == 1
    assert 'نيوكاسل' in app.text_content('#sheet')
    app.click('#sheet [data-vax=""] >> nth=0'); app.wait_for_timeout(300)
    app.fill('#vxName', 'جدري'); app.click('[data-vxk=date]'); app.fill('#vxDate', d(10))
    app.click('#vxForm button[type=submit]'); app.wait_for_timeout(600)
    vx = app.evaluate("()=>window.__store['settings/main'].vax")
    assert any(v['name'] == 'جدري' and v['date'] == d(10) for v in vx)
    assert 'جدري' in app.text_content('#sheet')


def _d(n):
    import datetime
    return (datetime.date.today() - datetime.timedelta(days=n)).isoformat()


def test_inventory_asks_even_after_pull_sheet_and_delete_restores(app):
    """3.57: الجرد يسأل ماتت ولا مفقودة حتى لو فيه ورقة سحب بعد آخر جرد؛ ورقة السحب المتأخرة تشيل المفقود بدون فقس وهمي؛ وحذفها يرجّعه"""
    seed(app, {'settings/pens': {'list': ['A1', 'A2']},
               'records/i1': {'pen': 'A1', 'type': 'pair', 'count': 10, 'date': _d(60), 'note': 'العدد الأولي', 'ts': 1},
               'records/e0': {'pen': 'A1', 'type': 'egg', 'count': 10, 'date': _d(40), 'ts': 2},
               'records/h0': {'pen': 'A1', 'type': 'hatch', 'count': 10, 'date': _d(22), 'ts': 3, 'inv': 1},
               'records/pm': {'pen': 'A1', 'type': 'pull', 'count': 4, 'date': _d(5), 'ts': 4}})
    go(app, 'home')
    app.evaluate("document.querySelector('#invGo').click()"); app.wait_for_timeout(400)
    assert app.input_value('[data-iv=A1][data-k=c]') == '6'
    app.fill('[data-iv=A1][data-k=c]', '2'); app.wait_for_timeout(200)
    assert app.is_visible('[data-ivr=A1] .ivq')          # قبل كان يسجلها نفوق بدون سؤال
    assert 'ماتت ولا مفقودة' in app.text_content('#ivSave')
    app.evaluate('window.scrollTo(0,document.body.scrollHeight)'); app.wait_for_timeout(200)
    app.click('[data-ivr=A1] [data-ivq=lost]'); app.wait_for_timeout(200)
    app.click('#ivSave'); app.wait_for_timeout(800)
    lost = app.evaluate("()=>Object.values(window.__store).filter(r=>r.lost)")
    assert len(lost) == 1 and lost[0]['count'] == 4
    # ورقة السحب الثانية تدخل بعد الجرد
    app.click('#bulkPull'); app.wait_for_timeout(500)
    app.evaluate(f"()=>{{const i=document.querySelector('#bDate');i.value='{_d(1)}';i.dispatchEvent(new Event('change',{{bubbles:true}}))}}")
    app.evaluate("()=>{const i=document.querySelector('[data-bp=A1]');i.value='4';i.dispatchEvent(new Event('input',{bubbles:true}))}")
    app.evaluate("document.querySelector('#bulk').requestSubmit()"); app.wait_for_timeout(900)
    assert not app.is_visible('.askbg')                  # ما يقترح فقس تلقائي
    assert app.evaluate("()=>Object.values(window.__store).filter(r=>r.lost)") == []
    assert app.evaluate("()=>Object.values(window.__store).filter(r=>r.type==='hatch').reduce((a,r)=>a+r.count,0)") == 10
    pid = app.evaluate("()=>Object.entries(window.__store).find(([k,v])=>v.type==='pull'&&v.lf)[0].slice(8)")
    # حذف السحب يرجّع المفقود، والتراجع يشيله مرة ثانية
    go(app, 'log'); app.wait_for_timeout(400)
    app.evaluate(f"document.querySelector('[data-more=\"{pid}\"]').click()"); app.wait_for_timeout(300)
    app.click(f'[data-del="{pid}"]'); app.wait_for_timeout(300)
    app.click('.askbg [data-ok]'); app.wait_for_timeout(800)
    lost = app.evaluate("()=>Object.values(window.__store).filter(r=>r.lost)")
    assert len(lost) == 1 and lost[0]['count'] == 4
    app.click('#toastB'); app.wait_for_timeout(800)
    assert app.evaluate("()=>Object.values(window.__store).filter(r=>r.lost)") == []


def test_form_pull_counts_lost_chicks(app):
    """سحب من النموذج العادي لفروخ محددة مفقودة: ما يقترح فقس وهمي، ويشيل المفقود"""
    seed(app, {'settings/pens': {'list': ['A1']},
               'records/i1': {'pen': 'A1', 'type': 'pair', 'count': 5, 'date': _d(60), 'note': 'العدد الأولي', 'ts': 1},
               'records/h0': {'pen': 'A1', 'type': 'hatch', 'count': 2, 'date': _d(28), 'ts': 2},
               'records/l0': {'pen': 'A1', 'type': 'death', 'count': 2, 'who': 'فروخ', 'lost': 1, 'reason': 'مفقود بالجرد', 'date': _d(0), 'ts': 3, 'inv': 1}})
    go(app, 'home')
    app.evaluate("document.querySelector('#fab').click()"); app.wait_for_timeout(500)
    app.click('[data-type=pull]'); app.wait_for_timeout(300)
    app.evaluate(f"()=>{{const i=document.querySelector('#fDate');i.value='{_d(2)}'}}")
    app.evaluate("()=>{document.querySelector('#x_count').value='2'}")
    app.click('#form button[type=submit]'); app.wait_for_timeout(800)
    assert not app.is_visible('.askbg')
    assert app.evaluate("()=>Object.values(window.__store).filter(r=>r.lost)") == []
    assert app.evaluate("()=>Object.values(window.__store).filter(r=>r.type==='hatch').length") == 1


def test_backdated_inventory_uses_that_days_state(app):
    """جرد بتاريخ قديم: الموجود ينحسب على الحالة بذاك اليوم، مو اليوم"""
    seed(app, {'settings/pens': {'list': ['A1']},
               'records/i1': {'pen': 'A1', 'type': 'pair', 'count': 10, 'date': _d(60), 'note': 'العدد الأولي', 'ts': 1},
               'records/e0': {'pen': 'A1', 'type': 'egg', 'count': 10, 'date': _d(40), 'ts': 2},
               'records/h0': {'pen': 'A1', 'type': 'hatch', 'count': 10, 'date': _d(22), 'ts': 3},
               'records/p1': {'pen': 'A1', 'type': 'pull', 'count': 4, 'date': _d(1), 'ts': 4}})
    go(app, 'home')
    app.evaluate("document.querySelector('#invGo').click()"); app.wait_for_timeout(400)
    assert app.input_value('[data-iv=A1][data-k=c]') == '6'
    app.evaluate(f"()=>{{const i=document.querySelector('#ivDate');i.value='{_d(3)}';i.dispatchEvent(new Event('change',{{bubbles:true}}))}}")
    app.wait_for_timeout(200)
    assert app.input_value('[data-iv=A1][data-k=c]') == '10'
    assert app.is_disabled('#ivSave')                    # العامل لقى 10 يومها = ما فيه تغيير


def test_pull_sheet_pen_cell_is_pen_only(app):
    """ورقة السحب: خانة «العشة» لعشة فيها محاكر تحسب فروخ العشة نفسها بس"""
    seed(app, {'settings/pens': {'list': ['A1', 'A1-1']},
               'records/h0': {'pen': 'A1', 'type': 'hatch', 'count': 2, 'date': _d(30), 'ts': 1},
               'records/h1': {'pen': 'A1-1', 'type': 'hatch', 'count': 4, 'date': _d(30), 'ts': 2}})
    go(app, 'home')
    app.click('#bulkPull'); app.wait_for_timeout(500)
    assert app.get_attribute('[data-bt=A1]', 'data-mx') == '2'


def test_pull_sheet_same_date_warns(app):
    """ورقة سحب بنفس التاريخ لنفس العشة: ينبّه قبل ما يحفظها مرة ثانية"""
    seed(app, {'settings/pens': {'list': ['A1']},
               'records/h0': {'pen': 'A1', 'type': 'hatch', 'count': 6, 'date': _d(30), 'ts': 1},
               'records/p0': {'pen': 'A1', 'type': 'pull', 'count': 2, 'date': _d(0), 'ts': 2}})
    go(app, 'home')
    app.click('#bulkPull'); app.wait_for_timeout(500)
    app.evaluate("()=>{const i=document.querySelector('[data-bp=A1]');i.value='2';i.dispatchEvent(new Event('input',{bubbles:true}))}")
    app.evaluate("document.querySelector('#bulk').requestSubmit()"); app.wait_for_timeout(500)
    assert app.is_visible('.askbg')
    assert 'نفس الورقة' in app.text_content('.askbg')


def test_deleted_recurring_expense_stays_deleted(app):
    """المصروف الثابت ينضاف لحاله، ولو انحذف ما يرجع"""
    seed(app, {'settings/pens': {'list': ['A1']},
               'settings/main': {'recurring': [{'id': 'r1', 'cat': 'علف', 'amount': 100, 'day': 1}]}})
    app.wait_for_timeout(500)
    rid = app.evaluate("()=>(Object.keys(window.__store).find(k=>k.startsWith('records/rc_r1_'))||'').slice(8)")
    assert rid
    go(app, 'log'); app.wait_for_timeout(400)
    app.evaluate(f"document.querySelector('[data-more=\"{rid}\"]').click()"); app.wait_for_timeout(300)
    app.click(f'[data-del="{rid}"]'); app.wait_for_timeout(300)
    app.click('.askbg [data-ok]'); app.wait_for_timeout(800)
    app.evaluate("()=>{window.__store['settings/main']={...window.__store['settings/main'],hatchDays:19};window.__notify()}"); app.wait_for_timeout(500)
    assert app.evaluate(f"()=>'records/{rid}' in window.__store") is False
    assert rid in app.evaluate("()=>window.__store['settings/main'].recSkip||[]")


def test_worker_settings_hide_owner_rows(app):
    """العامل ما يشوف نسخ البيانات (فيها المبالغ) ولا إعدادات الفقس والسحب"""
    seed(app, {'members/a@b.c': {'farm': 'fabc123', 'role': 'worker'},
               'farms/fabc123/records/x1': {'pen': 'A1', 'type': 'pair', 'count': 7, 'date': '2026-12-01', 'ts': 1}})
    app.wait_for_timeout(400)
    go(app, 'settings'); app.wait_for_timeout(400)
    assert app.locator('#csv2').count() == 0
    assert not app.is_visible('[data-pday="1"]')
