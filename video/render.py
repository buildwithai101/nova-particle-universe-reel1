# Usage: python render.py START END   (frames; 30fps, replays from 0 for determinism)
import sys, os
from playwright.sync_api import sync_playwright
s, e = int(sys.argv[1]), int(sys.argv[2]); out = os.path.join(os.path.dirname(__file__), 'frames'); os.makedirs(out, exist_ok=True)
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-gl=swiftshader']); pg = b.new_page(viewport={'width':1080,'height':1920})
    pg.goto('http://localhost:8765/video/reel.html')
    pg.wait_for_function('window.ready()'); pg.evaluate('window.frames[0].NOVA.manual()')
    for f in range(0, e):
        pg.evaluate(f'frame({f})')
        if f >= s and not os.path.exists(f'{out}/f{f:05d}.jpg'): pg.screenshot(path=f'{out}/f{f:05d}.jpg', type='jpeg', quality=94)
    b.close()
