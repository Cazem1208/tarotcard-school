"""Looks at the chat under a finished reading, with a pretend server. Run with the dev server up:
VITE_CHAT_URL=https://chat.example/ npx vite --port 5199 --strictPort   then   python3 scripts/chat-shot.py"""
import json, pathlib, sys
from playwright.sync_api import sync_playwright

URL = 'http://localhost:5199/'
OUT = pathlib.Path(__file__).resolve().parent.parent / 'shots'; OUT.mkdir(exist_ok=True)
CORS = {'access-control-allow-origin': '*', 'access-control-allow-headers': 'content-type', 'access-control-allow-methods': 'POST, OPTIONS'}
READING = ("Your Past card, The Fool, shows you began this with an open heart and little planning.\n\n"
           "The Tower in the Present place is reversed. It can mean a shake-up you have avoided, or one that is quietly happening inside you. Notice which feels true.\n\n"
           "The Star in the Future place asks you to keep hoping and to be gentle with yourself. It does not promise an outcome.")
problems = []

def fake(route, request):
    if request.method == 'OPTIONS': return route.fulfill(status=204, headers=CORS)
    body = json.loads(request.post_data)
    text = READING if not body['messages'] else 'The Tower stands for sudden change. Reversed, it points to change that is slower and more inward. Which part of that feels familiar?'
    route.fulfill(status=200, headers={**CORS, 'content-type': 'application/json'}, body=json.dumps({'text': text, 'left': 14 - len(body['messages']) // 2, 'by': 'fake'}))

def to_chat(pg):
    pg.route('https://chat.example/**', fake)
    pg.goto(URL + '#/reading'); pg.wait_for_timeout(500)
    pg.get_by_role('button', name='Love').click()
    pg.locator('.spreads button:has(strong:text-is("Past, present, future"))').click()
    pg.get_by_role('button', name='Shuffle the deck').click(); pg.wait_for_timeout(1500)
    pg.get_by_role('button', name='Cut the deck').click()
    pg.get_by_role('button', name='Pile 2').click(); pg.wait_for_timeout(1200)
    for _ in range(3): pg.locator('.hand button').last.dispatch_event('click'); pg.wait_for_timeout(150)
    pg.wait_for_timeout(1000)
    for i in range(3): pg.locator('.spot button').nth(i).click(); pg.wait_for_timeout(700)
    pg.wait_for_selector('.chat .stars', timeout=8000); pg.wait_for_timeout(1500)

with sync_playwright() as p:
    b = p.chromium.launch()
    for name, w, h in [('desktop', 1280, 720), ('phone', 390, 844)]:
        pg = b.new_page(viewport={'width': w, 'height': h})
        errors = []; pg.on('pageerror', lambda e: errors.append(str(e)))
        to_chat(pg)
        pg.locator('.chat').scroll_into_view_if_needed(); pg.wait_for_timeout(300)
        pg.screenshot(path=str(OUT / f'chat-{name}-1.png'))
        pg.get_by_label('Your question').fill('Why is the Tower reversed?')
        pg.get_by_role('button', name='Send').click(); pg.wait_for_timeout(1800)
        pg.locator('.chat').scroll_into_view_if_needed()
        pg.screenshot(path=str(OUT / f'chat-{name}-2.png'))
        box = pg.locator('.chat').bounding_box(); page_w = pg.evaluate('document.documentElement.scrollWidth')
        if page_w > w + 1: problems.append(f'{name}: page is {page_w}px wide for a {w}px screen')
        if box['x'] < -1 or box['x'] + box['width'] > w + 1: problems.append(f'{name}: chat runs outside the screen')
        for e in errors: problems.append(f'{name}: page error {e}')
        pg.close()
    b.close()
print('problems:', problems or 'none')
sys.exit(1 if problems else 0)
