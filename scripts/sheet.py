"""Picture sheet of summons. Needs `npm run dev` on 5173. Usage: python3 scripts/sheet.py 0,1,2 name"""
import sys
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(viewport={'width': 1500, 'height': 400}); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.on('console', lambda m: m.type == 'error' and errs.append(m.text))
    pg.goto(f'http://localhost:5173/scripts/sheet.html#{sys.argv[1]}')
    try: pg.wait_for_function('window.ready', timeout=90000)
    except Exception as e: print('not ready')
    pg.screenshot(path=f'shots/{sys.argv[2]}.png', full_page=True); print('errors', errs[:3]); b.close()
