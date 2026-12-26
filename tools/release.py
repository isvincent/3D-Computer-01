"""發佈：更新 sw.js 的版本與快取清單，並產生 dist/how-computer-works-3d.zip。改過任何檔案後執行一次。"""
import hashlib, pathlib, re, zipfile
R = pathlib.Path(__file__).resolve().parent.parent
skip = {'dist', '.git', '.claude', '__pycache__', 'node_modules'}
al = sorted(p for p in R.rglob('*') if p.is_file() and not skip & set(p.relative_to(R).parts))
web = [p for p in al if p.relative_to(R).parts[0] in ('css', 'js', 'vendor', 'fonts', 'icons') and p.suffix != '.txt'] + [R / f for f in ('index.html', 'story.html', 'manifest.webmanifest')]
h = hashlib.sha256()
for p in web: h.update(p.relative_to(R).as_posix().encode()); h.update(p.read_bytes())
files = ['./'] + ['./' + p.relative_to(R).as_posix() for p in web]
s = (R / 'sw.js').read_text('utf-8')
s = re.sub(r"const VERSION = '.*?';", f"const VERSION = '{h.hexdigest()[:10]}';", s); s = re.sub(r'const FILES = \[.*?\];', 'const FILES = [' + ', '.join(f"'{f}'" for f in files) + '];', s, flags=re.S)
(R / 'sw.js').write_text(s, 'utf-8', newline='\n'); (R / 'dist').mkdir(exist_ok=True); z = R / 'dist/how-computer-works-3d.zip'
with zipfile.ZipFile(z, 'w', zipfile.ZIP_DEFLATED) as o:
    for p in al: o.write(p, p.relative_to(R).as_posix())
print(f'{len(al)} 個檔案，快取 {sum(p.stat().st_size for p in web) / 1e6:.1f} MB，ZIP {z.stat().st_size / 1e6:.1f} MB，版本 {h.hexdigest()[:10]}')
