"""Layout and speed checks in Chromium. Needs `npm run dev` on port 5173."""
import pathlib
from playwright.sync_api import sync_playwright

root = pathlib.Path(__file__).resolve().parent.parent
out = root / 'shots'; out.mkdir(exist_ok=True)
URL = 'http://localhost:5173/'
SIZES = [(1366, 768), (1920, 1080), (1000, 700), (360, 780), (360, 640)]
problems = []

def box(pg, sel):
    return pg.locator(sel).first.bounding_box()

with sync_playwright() as p:
    b = p.chromium.launch()
    for w, h in SIZES:
        pg = b.new_page(viewport={'width': w, 'height': h})
        pg.on('pageerror', lambda e: problems.append(f'page error: {e}'))
        pg.on('console', lambda m: m.type == 'error' and problems.append(f'console: {m.text}'))
        for name, path in [('home', ''), ('library', '#/library'), ('card', '#/card/16'), ('lessons', '#/lessons'), ('learn', '#/lesson/0'), ('quiz', '#/lesson/0')]:
            pg.goto('about:blank'); pg.goto(URL + path); pg.wait_for_timeout(900)
            if name == 'quiz':
                pg.get_by_role('button', name='Start quiz').click(); pg.wait_for_timeout(200)
                low = max(x.bounding_box()['y'] + x.bounding_box()['height'] for x in pg.get_by_test_id('option').all())
                if low > h: problems.append(f'{w}x{h} quiz: answers end at {low:.0f}')
            if name == 'card':
                pieces = ['.summon canvas', '.controls button >> nth=0', '.controls button >> nth=4']
                if w >= 900: pieces += ['.reference img', 'article h1']
                for focus, sel in [(None, None), ('original', '.reference button'), ('text', 'article h1'), ('card', '.summon canvas')]:
                    if sel: pg.locator(sel).click(); pg.wait_for_timeout(700)
                    if w < 900: continue
                    for piece in pieces:
                        r = box(pg, piece)
                        if r['y'] + r['height'] > h + 0.5 or r['x'] + r['width'] > w + 0.5 or r['x'] < -0.5:
                            problems.append(f'{w}x{h} card, {focus or "rest"}: {piece} off screen {r}')
                pg.wait_for_timeout(7000)
            wide = pg.evaluate('document.documentElement.scrollWidth')
            if wide > w: problems.append(f'{w}x{h} {name}: sideways scroll ({wide})')
            pg.screenshot(path=str(out / f'{name}-{w}x{h}.png'))
        pg.close()

    # after answering, the result and Next must be on a short screen (address bar showing)
    for w, h in [(360, 640), (360, 540)]:
        pg = b.new_page(viewport={'width': w, 'height': h})
        pg.goto(URL + '#/lesson/0'); pg.get_by_role('button', name='Start quiz').click()
        for i in range(5):
            pg.get_by_test_id('option').first.click(); pg.wait_for_timeout(300)
            for loc in (pg.get_by_role('status'), pg.get_by_role('button', name='Next')):
                r = loc.bounding_box()
                if r['y'] < -0.5 or r['y'] + r['height'] > h + 0.5:
                    problems.append(f'{w}x{h} quiz question {i + 1}: result or Next off screen')
            pg.get_by_role('button', name='Next').click(); pg.wait_for_timeout(200)
        pg.close()

    # speed with a CPU four times slower
    pg = b.new_page(viewport={'width': 360, 'height': 780})
    cdp = pg.context.new_cdp_session(pg); cdp.send('Emulation.setCPUThrottlingRate', {'rate': 4})
    for card in range(22):
        pg.goto('about:blank'); pg.goto(URL + f'#/card/{card}')
        t = pg.evaluate("""() => new Promise(done => { const look = () => document.querySelector('canvas') ? done(performance.now()) : setTimeout(look, 20); look(); })""")
        pg.get_by_role('button', name='Play').click()
        frames = pg.evaluate("""() => new Promise(done => { const gaps = []; let last = performance.now(); const start = last;
          const f = now => { gaps.push(now - last); last = now; now - start < 7000 ? requestAnimationFrame(f) : done(gaps) }; requestAnimationFrame(f) })""")
        frames = sorted(frames[1:])
        print(f'card {card}: ready {t/1000:.1f}s, frame avg {sum(frames)/len(frames):.0f}ms, 95th {frames[int(len(frames)*.95)]:.0f}ms')
    pg.goto('about:blank'); pg.goto(URL + '#/library')
    t = pg.evaluate("""() => new Promise(done => { const look = () => document.querySelectorAll('.library img').length === 22 ? done(performance.now()) : setTimeout(look, 20); look(); })""")
    done = pg.evaluate("""() => new Promise(done => { const look = () => [...document.querySelectorAll('.library img')].every(i => i.src) ? done(performance.now()) : setTimeout(look, 50); look(); })""")
    print(f'library names shown {t/1000:.1f}s, all pictures {done/1000:.1f}s')
    b.close()
print('problems:', *problems, sep='\n  ')
