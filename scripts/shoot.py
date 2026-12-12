"""Frames of each summon, app above and approved reference below. Needs `npm run dev` on port 5173."""
import pathlib, subprocess
from playwright.sync_api import sync_playwright

root = pathlib.Path(__file__).resolve().parent.parent
out = root / 'shots'; out.mkdir(exist_ok=True)
CASES = {4: ('emperor', 1, 2.6), 16: ('tower', 2, 6.85), 17: ('star', 3, 8.09)}
errors = []
with sync_playwright() as p:
    b = p.chromium.launch()
    for card, (name, button, settle) in CASES.items():
        times = [0.5, 2.0, 4.45 if card == 16 else min(settle, 3.2), settle]
        for kind in ('app', 'ref'):
            pg = b.new_page(viewport={'width': 700, 'height': 1100})
            pg.on('pageerror', lambda e: errors.append(str(e)))
            pg.clock.install(time=0)
            if kind == 'app':
                pg.goto(f'http://localhost:5173/scripts/harness.html#{card}')
                pg.wait_for_function('window.ready')
                canvas = pg.locator('#c')
            else:
                pg.goto((root / 'reference/three-summons.html').as_uri())
                canvas = pg.locator('#stage')
            pg.clock.pause_at(1000)
            canvas.click() if kind == 'app' else pg.click(f'#cards button:nth-child({button})')
            last = 0
            for i, u in enumerate(times):
                t = 2.3 + u
                pg.clock.run_for(int((t - last) * 1000)); last = t
                canvas.screenshot(path=str(out / f'{name}-{kind}{i}.png'))
            pg.close()
        rows = [f'-i {out}/{name}-{k}{i}.png' for k in ('app', 'ref') for i in range(4)]
        subprocess.run(f"ffmpeg -v error -y {' '.join(rows)} -filter_complex "
                       f"\"[0]scale=300:450[a];[1]scale=300:450[b];[2]scale=300:450[c];[3]scale=300:450[d];[4]scale=300:450[e];[5]scale=300:450[f];[6]scale=300:450[h];[7]scale=300:450[i];[a][b][c][d][e][f][h][i]xstack=inputs=8:layout=0_0|306_0|612_0|918_0|0_456|306_456|612_456|918_456:fill=white\" -frames:v 1 {out}/{name}.png", shell=True, check=True)
    b.close()
print('page errors:', errors)
