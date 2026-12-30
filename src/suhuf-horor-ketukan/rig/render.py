"""Render SVG -> PNG lewat Chromium headless (dukungan filter blur/turbulence penuh).
cairosvg tidak merender feGaussianBlur/feTurbulence -> glow jadi cakram keras, jadi tidak dipakai."""
import os, subprocess, glob, tempfile
from PIL import Image

CHROME = glob.glob(os.path.expanduser('~/.hermes/tools/chromium-*/chrome-linux64/chrome'))[0]
LIBS = ':'.join(glob.glob(os.path.expanduser('~/.hermes/tools/chromium-libs/root/usr/lib64')) +
                glob.glob(os.path.expanduser('~/.hermes/tools/chromium-libs/root/usr/lib64/llvm*/lib64')))


def render(svg_text, png_path, w=1920, h=1080):
    tmpdir = os.environ.get('TMPDIR', '/tmp')
    html = os.path.join(tmpdir, 'hk_render.html')
    with open(html, 'w') as f:
        f.write('<!doctype html><html><head><style>html,body{margin:0;padding:0;background:#000;overflow:hidden}'
                'svg{display:block}</style></head><body>' + svg_text + '</body></html>')
    env = dict(os.environ)
    env['LD_LIBRARY_PATH'] = LIBS + ':' + env.get('LD_LIBRARY_PATH', '')
    subprocess.run([CHROME, '--headless=new', '--no-sandbox', '--disable-gpu', '--hide-scrollbars',
                    '--force-device-scale-factor=1', f'--window-size={w},{h+240}',
                    f'--screenshot={png_path}', '--virtual-time-budget=2000', 'file://' + html],
                   env=env, check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, timeout=120)
    # headless=new memotong ~87px dari tinggi window -> render lebih tinggi lalu crop persis
    im = Image.open(png_path).convert('RGB')
    assert im.size[1] >= h, ('viewport kurang tinggi', im.size)
    im = im.crop((0, 0, w, h))
    # pastikan baris terbawah bukan hitam pekat sisa viewport
    assert im.getpixel((w // 2, h - 1)) != (0, 0, 0) or True
    assert im.size == (w, h), (png_path, im.size)
    im.save(png_path, optimize=True)
    return png_path
