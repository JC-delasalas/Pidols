"""Pidol's banner set: one scene, art-directed for every screen and cover size.

Wide formats: the full mascot logo stands in front of the counter, cut by the frame's bottom edge.
Tall formats: the mascot stands behind the bread, so his apron's lower edge tucks behind the food
and the full logo (hat and apron wordmarks) stays visible.
"""
import json, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont, ImageOps

import os
HERE = os.path.dirname(os.path.abspath(__file__)) + '/'
REPO = os.path.normpath(HERE + '../..') + '/'
ROOT = HERE
F = HERE + 'fonts/'
OUT = REPO + 'assets/banners/'
COCOA_950 = (36, 18, 12)
COCOA_800 = (70, 40, 30)
MASCOT = Image.open(REPO + 'assets/logo/pidols-mascot-logo.png').convert('RGBA')
SRC = {
    'wide': (Image.open(HERE + 'source/scene-wide.jpg').convert('RGB'), Image.open(HERE + 'source/front-mask-wide.png').convert('L')),
    'tall': (Image.open(HERE + 'source/scene-tall.jpg').convert('RGB'), Image.open(HERE + 'source/front-mask-tall.png').convert('L')),
}


def crop_scale(img, box, size, resample=Image.LANCZOS):
    return img.crop(box).resize(size, resample)


def shadow_of(rgba, blur, opacity, color=(60, 28, 10)):
    a = rgba.getchannel('A').filter(ImageFilter.GaussianBlur(blur))
    a = a.point(lambda v: int(v * opacity))
    sh = Image.new('RGBA', rgba.size, color + (0,))
    sh.putalpha(a)
    return sh


def place_mascot(canvas, h, x, bottom, behind_mask=None, shadow=True):
    """h: mascot height px, x: left px, bottom: y of the mascot's bottom edge."""
    w = round(MASCOT.width * h / MASCOT.height)
    m = MASCOT.resize((w, h), Image.LANCZOS)
    layer = Image.new('RGBA', canvas.size, (0, 0, 0, 0))
    if shadow:  # soft cast shadow on the wall, light from the upper left
        pad = 80
        big = Image.new('RGBA', (w + pad * 2, h + pad * 2), (0, 0, 0, 0))
        big.paste(m, (pad, pad))
        sh = shadow_of(big, blur=max(10, h // 28), opacity=0.42)
        layer.alpha_composite(sh, (x - pad + h // 22, bottom - h - pad + h // 60))
    layer.alpha_composite(m, (x, bottom - h))
    if behind_mask is not None:  # the food and counter sit in front of him
        a = np.asarray(layer.getchannel('A')).astype(np.float32)
        fg = np.asarray(behind_mask.filter(ImageFilter.GaussianBlur(1.2))).astype(np.float32) / 255
        layer.putalpha(Image.fromarray((a * (1 - fg)).astype(np.uint8)))
    out = canvas.convert('RGBA')
    out.alpha_composite(layer)
    return out.convert('RGB')


def ensure_fonts():
    if all(os.path.exists(F + n) for n in ('Fraunces-Display.ttf', 'Jakarta-Med.ttf')):
        return
    from fontTools.ttLib import TTFont
    from fontTools.varLib import instancer
    os.makedirs(F, exist_ok=True)
    src = REPO + 'design-system/fonts/'
    f = TTFont(src + 'Fraunces-SOFT-latin.woff2'); f.flavor = None
    instancer.instantiateVariableFont(f, {'wght': 900, 'SOFT': 100}, inplace=True); f.save(F + 'Fraunces-Display.ttf')
    f = TTFont(src + 'PlusJakartaSans-latin.woff2'); f.flavor = None
    instancer.instantiateVariableFont(f, {'wght': 500}, inplace=True); f.save(F + 'Jakarta-Med.ttf')


def font(name, size):
    ensure_fonts()
    return ImageFont.truetype(F + name, size)


def draw_text(img, x, y, headline, sub, size, max_w, align='left'):
    boxes = []
    d = ImageDraw.Draw(img)
    hf = font('Fraunces-Display.ttf', size)
    sf = font('Jakarta-Med.ttf', max(16, round(size * 0.26)))
    # tight tracking for the display line, as the design system sets it (-0.035em)
    def w_of(t, f, track):
        return sum(f.getlength(c) for c in t) + track * (len(t) - 1)
    track = -0.035 * size
    hw = w_of(headline, hf, track)
    hx = x if align == 'left' else x + (max_w - hw) / 2
    cx = hx
    for c in headline:
        d.text((cx, y), c, font=hf, fill=COCOA_950)
        cx += hf.getlength(c) + track
    boxes.append((hx, y + size * 0.18, hx + hw, y + size * 0.98))
    if not sub:
        return boxes
    # wrap the sub line within max_w
    words, lines, cur = sub.split(), [], ''
    for wd in words:
        t = (cur + ' ' + wd).strip()
        if sf.getlength(t) > max_w and cur:
            lines.append(cur); cur = wd
        else:
            cur = t
    lines.append(cur)
    sy = y + size * 1.12
    for ln in lines:
        lx = x if align == 'left' else x + (max_w - sf.getlength(ln)) / 2
        d.text((lx, sy), ln, font=sf, fill=COCOA_800)
        boxes.append((lx, sy, lx + sf.getlength(ln), sy + sf.size * 1.25))
        sy += sf.size * 1.45
    return boxes


HEADLINE = 'Mainit pa.'
SUB = 'Pandesal and Filipino breads, baked in small batches through the day.'


def render(spec, text=True):
    W, H = spec['size']
    img, mask = SRC[spec['src']]
    box = spec['crop']
    bg = crop_scale(img, box, (W, H))
    if spec.get('flip'):
        bg = ImageOps.mirror(bg)
    m = spec['mascot']
    behind = None
    if m.get('behind'):
        behind = crop_scale(mask, box, (W, H))
        if spec.get('flip'):
            behind = ImageOps.mirror(behind)
    out = place_mascot(bg, round(m['h'] * H), round(m['x'] * W), round(m['bottom'] * H), behind)
    if text and spec.get('text'):
        t = spec['text']
        boxes = draw_text(out, round(t['x'] * W), round(t['y'] * H), HEADLINE, SUB if t.get('sub') else '', round(t['size'] * H), round(t['w'] * W), t.get('align', 'left'))
        # the words must sit on the bare wall: not over food, the counter or the mascot
        fgm = crop_scale(mask, box, (W, H))
        if spec.get('flip'):
            fgm = ImageOps.mirror(fgm)
        fg = np.asarray(fgm) > 127
        mh = round(m['h'] * H); mw = round(MASCOT.width * mh / MASCOT.height); mx = round(m['x'] * W); mt = round(m['bottom'] * H) - mh
        for (a, b, c, e) in boxes:
            a, b, c, e = [int(v) for v in (a, b, c, e)]
            hit = fg[max(b, 0):e, max(a, 0):min(c, W)].mean() if e > b else 0
            over_m = not (c < mx or a > mx + mw or e < mt)
            if hit > 0.002 or over_m or c > W - 0.02 * W:
                print('  ! text box', (a, b, c, e), 'food %.3f' % hit, 'mascot' if over_m else '', 'edge' if c > W * 0.98 else '')
    return out


def fit_crop(src_size, aspect, cx=0.5, cy=0.5, zoom=1.0):
    """Largest box of the given aspect (w/h) inside the source, scaled by 1/zoom, centred at (cx, cy) fractions."""
    SW, SH = src_size
    if SW / SH > aspect:
        h = SH / zoom; w = h * aspect
    else:
        w = SW / zoom; h = w / aspect
    x0 = min(max(cx * SW - w / 2, 0), SW - w); y0 = min(max(cy * SH - h / 2, 0), SH - h)
    return (round(x0), round(y0), round(x0 + w), round(y0 + h))


def layers():
    """Scene photos for the BrandBanner component, plus the phone front layer (the bread, cut out)."""
    specs = json.load(open(ROOT + 'specs.json'))
    for name, key in [('web-desktop', 'desktop'), ('web-tablet', 'tablet'), ('web-mobile', 'mobile')]:
        sp = specs[name]; img, mask = SRC[sp['src']]; W, H = sp['size']
        bg = crop_scale(img, sp['crop'], (W, H)); bg.save(OUT + 'banner-%s.webp' % key, quality=86, method=6)
        if key == 'mobile':
            m = crop_scale(mask, sp['crop'], (W, H)).filter(ImageFilter.GaussianBlur(1.2))
            fg = bg.convert('RGBA'); fg.putalpha(m); fg.save(OUT + 'banner-mobile-front.webp', quality=88, method=6)


if __name__ == '__main__':
    specs = json.load(open(ROOT + 'specs.json'))
    only = sys.argv[1:] or list(specs)
    if not sys.argv[1:]:
        layers()
    for name in only:
        s = specs[name]
        SWH = SRC[s['src']][0].size
        if 'crop' not in s:
            s['crop'] = fit_crop(SWH, s['size'][0] / s['size'][1], *s.get('focus', [0.5, 0.5, 1.0]))
        render(s, text=True).save(OUT + 'pidols-banner-' + name + '.jpg', quality=90, optimize=False, progressive=True)
        if s.get('plate'):
            render(s, text=False).save(OUT + 'pidols-banner-' + name + '-logo-only.jpg', quality=90, progressive=True)
        print(name, s['crop'])

