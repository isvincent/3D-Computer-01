"""標題字型子集：Noto Sans TC（SIL OFL 1.1）取 900 字重，只收標題與 3D 標示用字。
用法：python tools/font.py [NotoSansTC-VF.ttf 路徑]。標題或 3D 標示加了新字就重跑一次。"""
import re, sys, pathlib
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
from fontTools import subset
R = pathlib.Path(__file__).resolve().parent.parent
src = sys.argv[1] if len(sys.argv) > 1 else r'C:\Windows\Fonts\NotoSansTC-VF.ttf'
s = ''.join((R / f).read_text('utf-8') for f in ['index.html', 'js/main.js', 'js/core/hall.js', 'js/core/people.js'])
for f in (R / 'js/units').glob('*.js'):
    t = f.read_text('utf-8')
    s += ''.join(re.findall(r"(?:name|\bt|title|group|tag): '([^']*)'", t)) + ''.join(re.findall(r"text\([^;]*?;", t)) + ''.join(re.findall(r"blk\([^;]*?;", t))
chars = {c for c in s if ord(c) > 0x2000} | {chr(i) for i in range(32, 127)}
f = instantiateVariableFont(TTFont(src), {'wght': 900})
o = subset.Options(); o.flavor = 'woff2'; o.layout_features = ['kern', 'liga', 'palt']; o.name_IDs = ['*']
sb = subset.Subsetter(o); sb.populate(unicodes=[ord(c) for c in chars]); sb.subset(f)
(R / 'fonts').mkdir(exist_ok=True); f.flavor = 'woff2'; f.save(R / 'fonts/head.woff2')
print(len(chars), 'glyphs', (R / 'fonts/head.woff2').stat().st_size // 1024, 'KB')
