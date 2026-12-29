"""Карта района: дороги, реки и сёла из OpenStreetMap (плитки лежат в konys-invest/map). Результат: shanyraq-jer/a/map.svg"""
import gzip, math, os, sys
from pmtiles.reader import Reader, MmapSource
import mapbox_vector_tile as M
from shapely.geometry import shape, box, LineString, MultiLineString
from shapely.ops import linemerge, unary_union
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../..')
W, S, E, N = 76.40, 43.135, 76.985, 43.475
K = math.cos(math.radians((S + N) / 2)); VW = 1000; VH = round(VW * (N - S) / ((E - W) * K))
def xy(lon, lat): return (lon - W) / (E - W) * VW, (N - lat) / (N - S) * VH
if __name__ == '__main__':
    r = Reader(MmapSource(open(R + '/konys-invest/map/almaty.pmtiles', 'rb'))); Z = 11; n = 2 ** Z
    def tx(lon): return (lon + 180) / 360 * n
    def ty(lat): return (1 - math.asinh(math.tan(math.radians(lat))) / math.pi) / 2 * n
    L = {}
    for x in range(int(tx(W)), int(tx(E)) + 1):
        for y in range(int(ty(N)), int(ty(S)) + 1):
            d = r.get(Z, x, y)
            if not d: continue
            T = M.decode(gzip.decompress(d) if d[:2] == b'\x1f\x8b' else d, default_options={'y_coord_down': True})
            for k, v in T.items():
                ex = v['extent']
                def cv(p):
                    lon = (x + p[0] / ex) / n * 360 - 180; lat = math.degrees(math.atan(math.sinh(math.pi * (1 - 2 * (y + p[1] / ex) / n)))); return xy(lon, lat)
                from shapely.ops import transform
                for f in v['features']:
                    try: g = transform(lambda a, b: tuple(zip(*[cv(p) for p in zip(a, b)])) if hasattr(a, '__iter__') else cv((a, b)), shape(f['geometry']))
                    except Exception as e: continue
                    L.setdefault(k, []).append((f['properties'], g))
    B = box(-5, -5, VW + 5, VH + 5)
    def lines(k, cl, tol):
        g = [a for p, a in L.get(k, []) if p.get('c') in cl]
        u = unary_union([a.intersection(B) for a in g if a.is_valid])
        if u.geom_type == 'MultiLineString': u = linemerge(u)
        u = u.simplify(tol); gs = u.geoms if hasattr(u, 'geoms') else [u]
        return ''.join('M' + 'L'.join(f'{a:.1f} {b:.1f}' for a, b in q.coords) for q in gs if q.geom_type == 'LineString' and q.length > 3)
    def polys(k, cl, tol, mn):
        u = unary_union([a.buffer(0).intersection(B) for p, a in L.get(k, []) if cl is None or p.get('c') in cl]).simplify(tol)
        gs = u.geoms if hasattr(u, 'geoms') else [u]; o = ''
        for q in gs:
            if q.geom_type == 'Polygon' and q.area > mn: o += 'M' + 'L'.join(f'{a:.0f} {b:.0f}' for a, b in q.exterior.coords) + 'Z'
        return o
    import collections
    print({k: collections.Counter(str(p.get('c')) for p, _ in v) for k, v in L.items()})
    P = [('<path fill="#d3e2cc" d="%s"/>', polys('l', ['farm', 'orch', 'grass'], 1.2, 40)), ('<path fill="#e6e0d2" d="%s"/>', polys('l', ['res', 'dacha'], 1, 25)), ('<path fill="#dcdcdc" d="%s"/>', polys('l', ['ind'], 1, 25)),
         ('<path fill="#a9cfe0" d="%s"/>', polys('w', None, .5, 6)), ('<path fill="none" stroke="#a9cfe0" stroke-width="1.4" d="%s"/>', lines('s', [1, 2], .8))]
    rd = [(c, lines('r', [c], .5)) for c in (4, 3, 2, 1)]
    wd = {4: (1.3, '#fff'), 3: (2, '#fff'), 2: (3, '#fff'), 1: (5, '#f0c14b')}
    s = f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {VW} {VH}"><rect width="{VW}" height="{VH}" fill="#e4ecdf"/>' + ''.join(a % b for a, b in P if b)
    s += '<g fill="none" stroke-linejoin="round" stroke-linecap="round">' + f'<path stroke="#c79a22" stroke-width="7" d="{rd[3][1]}"/>' + ''.join(f'<path stroke="{wd[c][1]}" stroke-width="{wd[c][0]}" d="{d}"/>' for c, d in rd if d) + '</g></svg>'
    open(R + '/shanyraq-jer/a/map.svg', 'w').write(s); print(VW, VH, len(s))
