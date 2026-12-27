# Draws the app icons (green gradient rounded square with a check mark) as PNGs, stdlib only.
# Usage: python3 scripts/generate-icons.py public
import struct, zlib, sys, math
out = sys.argv[1]
def png(path, size, maskable=False):
    top, bot = (0x4a, 0xde, 0x80), (0x25, 0x6f, 0x40)
    bg = (0x0f, 0x11, 0x17)
    rows = []
    r = size * (0.0 if maskable else 0.22)
    inset = 0 if maskable else size * 0.04
    s = size / 512
    # check mark polyline
    pts = [(150*s, 270*s), (225*s, 345*s), (365*s, 185*s)]
    if maskable:  # keep the mark inside the safe zone
        c = size/2; pts = [(c+(x-c)*0.75, c+(y-c)*0.75) for x, y in pts]
    w = 44*s*(0.75 if maskable else 1)
    def seg_d(px, py, a, b):
        ax, ay = a; bx, by = b; dx, dy = bx-ax, by-ay
        t = max(0, min(1, ((px-ax)*dx+(py-ay)*dy)/(dx*dx+dy*dy)))
        return math.hypot(px-ax-t*dx, py-ay-t*dy)
    for y in range(size):
        row = bytearray([0])
        for x in range(size):
            px, py = x+0.5, y+0.5
            lo, hi = inset, size-inset
            qx = min(max(px, lo+r), hi-r); qy = min(max(py, lo+r), hi-r)
            inside = (lo <= px <= hi and lo <= py <= hi) and math.hypot(px-qx, py-qy) <= r if r else (lo <= px <= hi and lo <= py <= hi)
            if not inside:
                row += bytes([*bg, 0]) if not maskable else bytes([*bg, 255]); continue
            t = ((px-lo)+(py-lo))/(2*(hi-lo))
            col = [round(top[i]+(bot[i]-top[i])*t) for i in range(3)]
            d = min(seg_d(px, py, pts[0], pts[1]), seg_d(px, py, pts[1], pts[2]))
            a = max(0, min(1, w/2 - d + 0.5))
            col = [round(c*(1-a) + 0x0f*a) for c in col]
            row += bytes([*col, 255])
        rows.append(bytes(row))
    raw = b''.join(rows)
    chunk = lambda t, d: struct.pack('>I', len(d)) + t + d + struct.pack('>I', zlib.crc32(t+d) & 0xffffffff)
    data = b'\x89PNG\r\n\x1a\n' + chunk(b'IHDR', struct.pack('>IIBBBBB', size, size, 8, 6, 0, 0, 0)) + chunk(b'IDAT', zlib.compress(raw, 9)) + chunk(b'IEND', b'')
    open(path, 'wb').write(data)
png(f'{out}/pwa-192.png', 192)
png(f'{out}/pwa-512.png', 512)
png(f'{out}/pwa-maskable-512.png', 512, maskable=True)
png(f'{out}/apple-touch-icon.png', 180, maskable=True)
