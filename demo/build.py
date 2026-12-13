"""Packs the shake preview into one HTML file."""
import pathlib, re, subprocess
root = pathlib.Path(__file__).resolve().parent.parent
out = root / 'dist/demo'
subprocess.run(['npx', 'vite', 'build', 'demo', '--base', './', '--outDir', str(out), '--emptyOutDir', '--assetsInlineLimit', '100000000'], cwd=root, check=True)
html = (out / 'index.html').read_text()
js = re.search(r'<script type="module" crossorigin src="([^"]+)"></script>', html)
css = re.search(r'<link rel="stylesheet" crossorigin href="([^"]+)">', html)
read = lambda ref: (out / ref.removeprefix('./')).read_text()
code = read(js[1]).replace('</script', '<\\/script')
html = html.replace(js[0], '').replace(css[0], f'<style>{read(css[1])}</style>')
html = html.replace('</body>', f'<script type="module">{code}</script>\n</body>')
(root / 'dist/summon-bursts.html').write_text(html)
