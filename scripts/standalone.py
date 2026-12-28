"""Packs the game into one HTML file that opens by double-clicking. Run: npm run standalone"""
import pathlib, re, shutil, subprocess

root = pathlib.Path(__file__).resolve().parent.parent
subprocess.run([shutil.which('npx'), 'vite', 'build', '--outDir', 'dist/one', '--assetsInlineLimit', '100000000'], cwd=root, check=True)
out = root / 'dist/one'
html = (out / 'index.html').read_text(encoding='utf-8')
read = lambda ref: (out / ref.removeprefix('./')).read_text(encoding='utf-8')

js = re.search(r'<script type="module" crossorigin src="([^"]+)"></script>', html)
css = re.search(r'<link rel="stylesheet" crossorigin href="([^"]+)">', html)
code = read(js[1]).replace('</script', '<\\/script')
html = html.replace(js[0], '').replace(css[0], f'<style>{read(css[1])}</style>')
html = html.replace('</body>', f'<script type="module">{code}</script>\n</body>')
for folder in ('music', 'rws', 'app'):  # these stay beside the page
    shutil.copytree(out / folder, root / 'dist' / folder, dirs_exist_ok=True)
shutil.copy(root / 'public/manifest.webmanifest', root / 'dist')
(root / 'dist/card-school.html').write_text(html, encoding='utf-8', newline='\n')
