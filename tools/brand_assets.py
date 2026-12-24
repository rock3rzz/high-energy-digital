import json, math, os, io, random
import numpy as np
import cairocffi as cairo
import cairosvg
from PIL import Image, ImageFont, ImageDraw, ImageFilter
from fontTools.ttLib import TTFont

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
PUB = os.path.join(ROOT, 'public')
DOTS = json.load(open(os.path.join(ROOT, 'src', 'dots.json')))
H_PATH = [(15.5, 0), (13.609375, 0), (13.609375, -5.03125), (3.5625, -5.03125), (3.5625, 0), (1.671875, 0), (1.671875, -11.9375), (3.5625, -11.9375), (3.5625, -6.921875), (13.609375, -6.921875), (13.609375, -11.9375), (15.5, -11.9375)]
H_W, H_H, H_X0 = 15.5 - 1.671875, 11.9375, 1.671875

NIGHT = (10, 3, 8)
INK = (246, 232, 242)
MAG = (215, 61, 191)
HOT = (255, 95, 216)
CORE = (255, 226, 246)


def font_path():
    out = '/tmp/hed-archivo.ttf'
    if not os.path.exists(out):
        f = TTFont(os.path.join(PUB, 'fonts', 'archivo.woff2'))
        f.flavor = None
        f.save(out)
    return out


def font(size, wght, wdth=110):
    f = ImageFont.truetype(font_path(), size)
    f.set_variation_by_axes([wght, wdth])
    return f


def surface_to_rgba(s):
    w, h = s.get_width(), s.get_height()
    a = np.frombuffer(s.get_data(), np.uint8).reshape(h, s.get_stride() // 4, 4)[:, :w]
    b, g, r, al = a[..., 0].astype(np.float32), a[..., 1].astype(np.float32), a[..., 2].astype(np.float32), a[..., 3].astype(np.float32)
    m = np.maximum(al, 1) / 255.0
    rgb = np.stack([r / m, g / m, b / m], -1)
    rgb = np.clip(rgb, 0, 255)
    return np.dstack([rgb, al]).astype(np.uint8)


def draw_mark(size, scale, cx, cy, lit=True, h_scale=0.30, min_dot=0.0):
    s = cairo.ImageSurface(cairo.FORMAT_ARGB32, size[0], size[1])
    c = cairo.Context(s)
    c.set_antialias(cairo.ANTIALIAS_BEST)
    for x, y, r in DOTS:
        px, py = cx + x * scale, cy - y * scale
        rad = max(r * scale, min_dot)
        ang = math.atan2(-y, x)
        sweep = 0.5 + 0.5 * math.cos(ang - math.radians(-40)) if lit else 0.8
        big = min(1.0, r / 0.032)
        k = 0.78 + 0.22 * sweep
        g = cairo.RadialGradient(px, py, 0, px, py, rad)
        core = [min(1, (CORE[i] / 255) * k) for i in range(3)]
        edge = [min(1, (HOT[i] / 255) * k) for i in range(3)]
        g.add_color_stop_rgba(0, *core, 1)
        g.add_color_stop_rgba(0.35 + 0.25 * (1 - big), *core, 1)
        g.add_color_stop_rgba(0.82, *edge, 1)
        g.add_color_stop_rgba(1, *edge, 0.85)
        c.set_source(g)
        c.arc(px, py, rad, 0, 2 * math.pi)
        c.fill()
    hs = scale * h_scale * 2 / H_H
    hw, hh = H_W * hs, H_H * hs
    ox, oy = cx - hw / 2 - H_X0 * hs, cy + hh / 2
    c.move_to(ox + H_PATH[0][0] * hs, oy + H_PATH[0][1] * hs)
    for px, py in H_PATH[1:]:
        c.line_to(ox + px * hs, oy + py * hs)
    c.close_path()
    c.set_source_rgba(1, 1, 1, 1)
    c.fill()
    return Image.fromarray(surface_to_rgba(s), 'RGBA')


def bloom(layer, radii, tint, strength):
    w, h = layer.size
    small = layer.resize((w // 4, h // 4), Image.BILINEAR)
    out = np.zeros((h, w, 3), np.float32)
    for rr, st in zip(radii, strength):
        b = small.filter(ImageFilter.GaussianBlur(rr / 4)).resize((w, h), Image.BILINEAR)
        a = np.asarray(b, np.float32)
        lum = a[..., 3:4] / 255.0
        out += lum * np.array(tint, np.float32) * st
    return out


def add_rgba(base, layer):
    a = np.asarray(layer, np.float32)
    al = a[..., 3:4] / 255.0
    return base * (1 - al) + a[..., :3] * al


def grain(arr, amt, seed=7):
    rng = np.random.default_rng(seed)
    n = rng.normal(0, amt, arr.shape[:2])[..., None]
    return arr + n


def background(w, h, cx, cy, glow_r):
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    d = np.hypot(xx - cx, yy - cy) / glow_r
    base = np.ones((h, w, 3), np.float32) * np.array(NIGHT, np.float32)
    plum = np.array((36, 9, 30), np.float32)
    base += (np.exp(-d * d * 1.6)[..., None]) * (plum - np.array(NIGHT))
    base += (np.exp(-d * d * 5.0)[..., None]) * np.array((30, 6, 26), np.float32)
    vx = (xx / w - 0.5) * 2
    vy = (yy / h - 0.5) * 2
    vig = 1 - 0.38 * np.clip(vx * vx * 0.55 + vy * vy * 0.85, 0, 1)
    return base * vig[..., None]


def dust(w, h, cx, cy, ring_r, count, seed, sizes):
    rng = random.Random(seed)
    s = cairo.ImageSurface(cairo.FORMAT_ARGB32, w, h)
    c = cairo.Context(s)
    for _ in range(count):
        a = rng.random() * math.tau
        rr = ring_r * (1.05 + abs(rng.gauss(0, 0.55)))
        x, y = cx + math.cos(a) * rr, cy + math.sin(a) * rr * 0.92
        if not (0 <= x < w and 0 <= y < h):
            continue
        fall = max(0.0, 1 - (rr - ring_r) / (ring_r * 1.8))
        al = (0.08 + 0.32 * rng.random()) * (0.25 + 0.75 * fall)
        pick = HOT if rng.random() < 0.7 else CORE
        c.set_source_rgba(pick[0] / 255, pick[1] / 255, pick[2] / 255, al)
        c.arc(x, y, rng.uniform(*sizes), 0, math.tau)
        c.fill()
    return Image.fromarray(surface_to_rgba(s), 'RGBA')


def svg_wordmark(width):
    png = cairosvg.svg2png(url=os.path.join(PUB, 'brand', 'hed-title.svg'), output_width=width)
    return Image.open(io.BytesIO(png)).convert('RGBA')


def text_layer(w, h, items):
    im = Image.new('RGBA', (w, h), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    for txt, f, y, col in items:
        tw = d.textlength(txt, font=f)
        d.text(((w - tw) / 2, y), txt, font=f, fill=col)
    return im


def og_layer():
    S = 2
    W, H = 1200 * S, 630 * S
    cx, cy = 878 * S, 315 * S
    scale = 236 * S
    base = background(W, H, cx, cy, 620 * S)
    far = dust(W, H, cx, cy, scale, 1300, 3, (0.8 * S, 2.4 * S))
    base = add_rgba(base, far.filter(ImageFilter.GaussianBlur(1.3 * S)))
    mark = draw_mark((W, H), scale, cx, cy, lit=True, h_scale=0.19)
    base += bloom(mark, [6 * S, 24 * S, 80 * S], (255, 80, 210), [0.55, 0.5, 0.4])
    base = add_rgba(base, mark)
    xx = np.mgrid[0:H, 0:W][1].astype(np.float32) / W
    shade = np.clip((0.62 - xx) / 0.5, 0, 1) ** 1.2
    base *= (1 - 0.45 * shade)[..., None]
    Image.fromarray(np.clip(base, 0, 255).astype(np.uint8), 'RGB').save('/tmp/hed-og-layer.png')


def og_finish(shot):
    im = np.asarray(Image.open(shot).convert('RGB'), np.float32)
    im = grain(im, 3.0)
    img = Image.fromarray(np.clip(im, 0, 255).astype(np.uint8), 'RGB').resize((1200, 630), Image.LANCZOS)
    img.save(os.path.join(PUB, 'og.jpg'), quality=92, optimize=False, progressive=True, subsampling=0)


def icon(size, pad, bg=True, simplify=False):
    S = 4
    W = size * S
    cx = cy = W / 2
    scale = (W / 2 - pad * S) / 1.03
    base = np.ones((W, W, 3), np.float32) * np.array(NIGHT, np.float32)
    if bg:
        base = background(W, W, cx, cy, W * 0.7)
    if simplify:
        s = cairo.ImageSurface(cairo.FORMAT_ARGB32, W, W)
        c = cairo.Context(s)
        for i, rr in enumerate([0.94, 0.66]):
            n = [16, 12][i] if size <= 16 else [24, 18][i]
            dr = scale * (0.135 if size <= 16 else 0.1) * (1 if i == 0 else 0.8)
            for k in range(n):
                a = k / n * math.tau + (0.0 if i == 0 else math.pi / n)
                col = HOT if i == 0 else (235, 120, 210)
                c.set_source_rgba(col[0] / 255, col[1] / 255, col[2] / 255, 1)
                c.arc(cx + math.cos(a) * rr * scale, cy + math.sin(a) * rr * scale, dr, 0, math.tau)
                c.fill()
        hs = scale * 0.42 * 2 / H_H
        hw, hh = H_W * hs, H_H * hs
        ox, oy = cx - hw / 2 - H_X0 * hs, cy + hh / 2
        stroke_fix = 1.0 if size > 16 else 1.25
        c.save()
        c.translate(cx, cy)
        c.scale(stroke_fix, 1)
        c.translate(-cx, -cy)
        c.move_to(ox + H_PATH[0][0] * hs, oy + H_PATH[0][1] * hs)
        for px, py in H_PATH[1:]:
            c.line_to(ox + px * hs, oy + py * hs)
        c.close_path()
        c.restore()
        c.set_source_rgba(1, 1, 1, 1)
        c.fill()
        mark = Image.fromarray(surface_to_rgba(s), 'RGBA')
    else:
        mark = draw_mark((W, W), scale, cx, cy, lit=True, h_scale=0.27, min_dot=1.1 * S)
        base += bloom(mark, [W * 0.03, W * 0.09], (215, 61, 191), [0.45, 0.35])
    base = add_rgba(base, mark)
    img = Image.fromarray(np.clip(base, 0, 255).astype(np.uint8), 'RGB').resize((size, size), Image.LANCZOS)
    return img


def round_mask(img, radius_frac):
    w = img.width
    m = Image.new('L', (w * 4, w * 4), 0)
    ImageDraw.Draw(m).rounded_rectangle([0, 0, w * 4 - 1, w * 4 - 1], radius=int(w * 4 * radius_frac), fill=255)
    m = m.resize((w, w), Image.LANCZOS)
    out = img.convert('RGBA')
    out.putalpha(m)
    return out


def favicon_svg():
    parts = []
    for x, y, r in DOTS:
        parts.append(f'<circle cx="{x * 46 + 50:.2f}" cy="{-y * 46 + 50:.2f}" r="{max(r * 46, 0.9):.2f}"/>')
    hs = 46 * 0.27 * 2 / H_H
    hw, hh = H_W * hs, H_H * hs
    ox, oy = 50 - hw / 2 - H_X0 * hs, 50 + hh / 2
    d = 'M' + ' L'.join(f'{ox + px * hs:.2f} {oy + py * hs:.2f}' for px, py in H_PATH) + 'Z'
    svg = ('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">'
           '<defs><radialGradient id="g" cx="50%" cy="50%" r="60%"><stop offset="0" stop-color="#2e0c26"/><stop offset="1" stop-color="#0a0308"/></radialGradient></defs>'
           '<rect width="100" height="100" rx="22" fill="url(#g)"/>'
           f'<g fill="#ff6fdc">{"".join(parts)}</g><path d="{d}" fill="#fff"/></svg>')
    open(os.path.join(PUB, 'favicon.svg'), 'w').write(svg)


def icons():
    i16 = icon(16, 0.6, simplify=True)
    i32 = icon(32, 1.2, simplify=True)
    i48 = icon(48, 2.2, simplify=True)
    ico = [round_mask(i, 0.22) for i in (i16, i32, i48)]
    ico[2].save(os.path.join(PUB, 'favicon.ico'), sizes=[(16, 16), (32, 32), (48, 48)], append_images=ico[:2])
    round_mask(i32, 0.22).save(os.path.join(PUB, 'favicon-32.png'))
    icon(180, 14).save(os.path.join(PUB, 'apple-touch-icon.png'))
    icon(192, 15).save(os.path.join(PUB, 'icon-192.png'))
    icon(512, 40).save(os.path.join(PUB, 'icon-512.png'))
    icon(512, 92).save(os.path.join(PUB, 'icon-maskable-512.png'))
    favicon_svg()
    manifest = {
        'name': 'High Energy Digital', 'short_name': 'HED', 'start_url': '/', 'display': 'standalone',
        'background_color': '#0a0308', 'theme_color': '#0a0308',
        'icons': [
            {'src': '/icon-192.png', 'sizes': '192x192', 'type': 'image/png'},
            {'src': '/icon-512.png', 'sizes': '512x512', 'type': 'image/png'},
            {'src': '/icon-maskable-512.png', 'sizes': '512x512', 'type': 'image/png', 'purpose': 'maskable'}]}
    json.dump(manifest, open(os.path.join(PUB, 'site.webmanifest'), 'w'), indent=2)


if __name__ == '__main__':
    import sys
    if len(sys.argv) > 1 and sys.argv[1] == 'finish':
        og_finish(sys.argv[2])
    else:
        og_layer()
        import favicon
        favicon.icons()
