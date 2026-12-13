"""Checks for look-and-feel bugs that unit tests cannot see. Needs `npm run dev` on port 5173."""
from playwright.sync_api import sync_playwright

URL = 'http://localhost:5173/'
problems = []
def fail(name, detail): problems.append(f'{name}: {detail}')

# Rest the pointer just inside the lower edge of something that lifts on hover: it must not jitter.
def steady(pg, selector, nth, label):
    el = pg.locator(selector).nth(nth)
    r = el.bounding_box()
    x = r['x'] + r['width'] * .25
    y = pg.evaluate("([s, n, x, top, bottom]) => { const e = document.querySelectorAll(s)[n]; for (let y = bottom; y > top; y--) if (e.contains(document.elementFromPoint(x, y))) return y; }",
                    [selector, nth, x, r['y'], r['y'] + r['height'] + 4])
    pg.mouse.move(x, y - 3)
    pg.wait_for_timeout(500)
    seen = []
    for _ in range(12):
        seen.append(pg.evaluate("([s, n]) => { const e = document.querySelectorAll(s)[n]; return [e, ...e.querySelectorAll('*')].map(c => Math.round(c.getBoundingClientRect().y)).join() }", [selector, nth]))
        pg.wait_for_timeout(70)
    # the gentle floating of the home fan moves by a few pixels; a flicker jumps back and forth
    ys = [int(s.split(',')[0]) for s in seen]
    if max(ys) - min(ys) > 4: fail('flicker', f'{label} jumps between {min(ys)} and {max(ys)} under a still pointer')
    pg.mouse.move(2, 2)

def draw_three(pg):
    pg.goto('about:blank'); pg.goto(URL + '#/reading'); pg.wait_for_timeout(400)
    pg.get_by_role('button', name='Myself').click()
    pg.locator('.spreads button:has(strong:text-is("Past, present, future"))').click()
    pg.get_by_role('button', name='Shuffle the deck').click(); pg.wait_for_timeout(1500)
    pg.get_by_role('button', name='Cut the deck').click()
    pg.get_by_role('button', name='Pile 2').click(); pg.wait_for_timeout(1200)

with sync_playwright() as p:
    b = p.chromium.launch()
    for w, h in [(1280, 631), (1024, 650), (1920, 1080)]:
        pg = b.new_page(viewport={'width': w, 'height': h})

        draw_three(pg)
        steady(pg, '.hand button', 11, f'{w}x{h} a card in the deck')
        for _ in range(3): pg.locator('.hand button').last.dispatch_event('click'); pg.wait_for_timeout(150)
        pg.wait_for_timeout(1000)
        pg.locator('.spot button').nth(0).click(); pg.wait_for_timeout(1500)
        ring = pg.locator('.spot button[aria-pressed=true]').bounding_box()
        name = pg.locator('.spot li').nth(0).locator('.where').bounding_box()
        if ring['y'] + ring['height'] + 8 > name['y'] + 2: fail('overlap', f'{w}x{h} the gold outline covers the position name')

        pg.goto('about:blank'); pg.goto(URL); pg.wait_for_timeout(1600)
        steady(pg, '.fan li > a', 5, f'{w}x{h} a card on the home page')
        hint = pg.locator('.music p').bounding_box()
        for el in pg.locator('.thing strong, .thing > span:last-child, .later li').all():
            r = el.bounding_box()
            if hint['x'] < r['x'] + r['width'] and r['x'] < hint['x'] + hint['width'] and hint['y'] < r['y'] + r['height'] and r['y'] < hint['y'] + hint['height']:
                fail('overlap', f'{w}x{h} the music hint covers "{el.inner_text()}"')

        pg.goto('about:blank'); pg.goto(URL + '#/library'); pg.wait_for_timeout(1500)
        steady(pg, '.library li a', 1, f'{w}x{h} a card in the library')

        for i in range(22):
            pg.goto(URL + f'#/card/{i}'); pg.wait_for_timeout(250)
            hit = pg.evaluate("""() => {
              const book = document.querySelector('.book').getBoundingClientRect(), k = book.width / document.querySelector('.book').offsetWidth;
              const mark = getComputedStyle(document.querySelector('.book'), '::before'), from = parseFloat(mark.right), wide = parseFloat(mark.width);
              const ribbon = { left: book.right - (from + wide) * k, right: book.right - from * k, bottom: book.top + 62 * k };
              const range = document.createRange(); range.selectNodeContents(document.querySelector('.card-name'));
              return [...range.getClientRects()].some(r => r.right > ribbon.left && r.left < ribbon.right && r.top + r.height * .25 < ribbon.bottom);
            }""")
            if hit: fail('overlap', f'{w}x{h} the bookmark covers the title of card {i}')
        pg.close()

    pg = b.new_page(viewport={'width': 1280, 'height': 631})
    pg.goto(URL + '#/lesson/0'); pg.wait_for_timeout(600)
    ratio = pg.locator('.journey').first.evaluate("""e => {
      const lum = c => { const [r, g, b] = c.match(/\\d+/g).slice(0, 3).map(v => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4 }); return .2126 * r + .7152 * g + .0722 * b };
      const [a, b] = [lum(getComputedStyle(e).color), lum(getComputedStyle(e.closest('.learn')).backgroundColor)].sort((x, y) => y - x);
      return (a + .05) / (b + .05);
    }""")
    if ratio < 4.5: fail('unreadable', f'the story line in lessons has contrast {ratio:.1f}, needs 4.5')

    for w, h in [(390, 780), (360, 640)]:
        pg = b.new_page(viewport={'width': w, 'height': h})
        pg.goto(URL); pg.wait_for_timeout(1600)
        for i, a in enumerate(pg.locator('.fan li > a').all()):
            r = a.bounding_box()
            if r['x'] < -2 or r['x'] + r['width'] > w + 2: fail('cut off', f'{w}x{h} home card {i + 1} runs off the side')
        pg.close()
    b.close()

print('\n'.join(problems) or 'no problems found')
raise SystemExit(1 if problems else 0)
