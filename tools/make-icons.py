#!/usr/bin/env python3
"""Generate TrustLens PNG icons (shield + exclamation) with pure Python — no dependencies."""
import struct, zlib, os

def shield_alpha(u, v):
    """Return 1 if (u,v) in [0,1]^2 is inside the shield outline."""
    if v < 0.06 or v > 0.95: return 0
    # half-width: broad top, tapering to a point at the bottom
    if v < 0.55: hw = 0.40
    else: hw = 0.40 * max(0.0, (0.95 - v) / 0.40) ** 0.75
    # slight notch/curve at the very top
    top_cut = 0.06 + 0.05 * (abs(u - 0.5) / 0.4) ** 2
    if v < top_cut: return 0
    return 1 if abs(u - 0.5) <= hw else 0

def mark(u, v):
    """Exclamation mark inside the shield."""
    if abs(u - 0.5) < 0.055 and 0.24 <= v <= 0.60: return 1
    cx, cy = 0.5, 0.72
    return 1 if (u - cx) ** 2 + (v - cy) ** 2 <= 0.065 ** 2 else 0

def render(size, ss=4):
    rows = []
    for y in range(size):
        row = bytearray()
        for x in range(size):
            a = m = 0
            for sy in range(ss):
                for sx in range(ss):
                    u = (x + (sx + 0.5) / ss) / size
                    v = (y + (sy + 0.5) / ss) / size
                    s = shield_alpha(u, v)
                    a += s
                    if s and mark(u, v): m += 1
            n = ss * ss
            alpha = a / n
            mixw = (m / a) if a else 0
            # gradient blue -> indigo, white mark
            t = y / size
            r = int((37 + 40 * t) * (1 - mixw) + 255 * mixw)
            g = int((99 - 10 * t) * (1 - mixw) + 255 * mixw)
            b = int((235 - 20 * t) * (1 - mixw) + 255 * mixw)
            row += bytes((r, g, b, int(alpha * 255)))
        rows.append(bytes(row))
    return rows

def png(size, path):
    rows = render(size)
    raw = b''.join(b'\x00' + r for r in rows)
    def chunk(t, d):
        c = struct.pack('>I', len(d)) + t + d
        return c + struct.pack('>I', zlib.crc32(t + d) & 0xffffffff)
    data = b'\x89PNG\r\n\x1a\n' + chunk(b'IHDR', struct.pack('>IIBBBBB', size, size, 8, 6, 0, 0, 0)) \
        + chunk(b'IDAT', zlib.compress(raw, 9)) + chunk(b'IEND', b'')
    with open(path, 'wb') as f: f.write(data)

if __name__ == '__main__':
    for folder, sizes in [('icons', (16, 32, 48, 128)), ('web', (192, 512))]:
        out = os.path.join(os.path.dirname(__file__), '..', folder)
        os.makedirs(out, exist_ok=True)
        for s in sizes:
            png(s, os.path.join(out, f'icon{s}.png'))
