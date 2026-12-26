"""產生 PWA 圖示（晶片造型）。"""
from PIL import Image, ImageDraw
import pathlib
R = pathlib.Path(__file__).resolve().parent.parent / 'icons'
def make(n, pad, name):
    S = 1024; im = Image.new('RGB', (S, S), '#0b3f2f'); d = ImageDraw.Draw(im); a, b = pad, S - pad; w = (b - a)
    for i in range(5):
        c = a + w * (.26 + .12 * i); t = w * .032
        for x0, y0, x1, y1 in [(c - t, a, c + t, b), (a, c - t, b, c + t)]: d.rounded_rectangle((x0, y0, x1, y1), t, fill='#dca23a')
    d.rounded_rectangle((a + w * .14, a + w * .14, b - w * .14, b - w * .14), w * .06, fill='#f6f5ec'); d.rounded_rectangle((a + w * .25, a + w * .25, b - w * .25, b - w * .25), w * .03, fill='#12543f')
    c = S / 2; r = w * .11; d.polygon([(c - r * .75, c - r * 1.1), (c + r * 1.15, c), (c - r * .75, c + r * 1.1)], fill='#f0c065'); im.resize((n, n), Image.LANCZOS).save(R / name, optimize=True)
make(192, 110, 'icon-192.png'); make(512, 110, 'icon-512.png'); make(512, 215, 'maskable-512.png')
