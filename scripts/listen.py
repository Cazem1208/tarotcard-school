"""Loudness check of every card's sound, saved as shots/audio/<id>.wav. Needs `npm run dev` on 5173."""
import base64, os, wave
from playwright.sync_api import sync_playwright
os.makedirs('shots/audio', exist_ok=True)
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto('http://localhost:5173/scripts/listen.html'); pg.wait_for_function('window.ready')
    for i in range(22):
        r = pg.evaluate(f'window.render({i}, 16)')
        with wave.open(f'shots/audio/{i}.wav', 'wb') as w:
            w.setnchannels(2); w.setsampwidth(2); w.setframerate(r['rate']); w.writeframes(base64.b64decode(r['pcm']))
        print(f"{i:2} peak {r['peak']:.2f} rms {r['rms']:.3f} bad {r['bad']}")
    print('errors', errs); b.close()
