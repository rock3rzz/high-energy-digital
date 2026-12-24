"""Favicon and app icons: 12 dots around a bold H, drawn on a 4 unit grid so the H stays sharp at 16 px."""
import io, math, os
import cairosvg
from PIL import Image

PUB = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'public')
DOTS = ''.join(f'<circle cx="{32 + 26 * math.sin(math.pi * i / 6):.2f}" cy="{32 - 26 * math.cos(math.pi * i / 6):.2f}" r="4.4"/>' for i in range(12))
TAB_H = 'M20 20h8v8h8v-8h8v24h-8v-8h-8v8h-8z'
APP_H = 'M18.5 20.5h5.5v8.75h16v-8.75h5.5v23h-5.5v-8.75h-16v8.75h-5.5z'  # closer to the logo, for large icons


def svg(radius, scale=1.0):
    mark = f'<g fill="#ff6fdc">{DOTS}</g><path fill="#fff" d="{TAB_H if radius else APP_H}"/>'
    o = 32 - 32 * scale
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="{radius}" fill="#1a0615"/>'
            f'<g transform="translate({o:g} {o:g}) scale({scale:g})">{mark}</g></svg>')


def png(size, radius=0, scale=1.0):
    return Image.open(io.BytesIO(cairosvg.svg2png(bytestring=svg(radius, scale).encode(), output_width=size, output_height=size))).convert('RGBA')


def icons():
    p = lambda n: os.path.join(PUB, n)
    open(p('favicon.svg'), 'w').write(svg(14))
    ico = [png(n, 14) for n in (16, 32, 48)]
    ico[2].save(p('favicon.ico'), sizes=[(16, 16), (32, 32), (48, 48)], append_images=ico[:2])
    ico[1].save(p('favicon-32.png'))
    for name, size, scale in (('apple-touch-icon', 180, .84), ('icon-192', 192, .84), ('icon-512', 512, .84), ('icon-maskable-512', 512, .68)):
        png(size, 0, scale).convert('RGB').save(p(name + '.png'))


if __name__ == '__main__':
    icons()
