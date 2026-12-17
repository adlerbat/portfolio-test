// Apple-style continuous corners. Takes whatever border-radius an element already has
// and redraws it as a smooth curve. To turn this off, remove the corners.js line from the pages.
(() => {
  if (!window.CSS || !CSS.supports('clip-path', 'path("M0 0H1V1Z")')) return;
  const SEL = '.hero, .wed, .split, .split > img, .gal img, .stills img, .grid > iframe, .grid > * > div:first-child, .card, .svc, .stats > div, ul.creds, .btn, .lb img';
  const seen = new Map();
  const K = 1.528665;
  function path(w, h, radii, i) {
    const [a, b, c, d] = radii.map(r => Math.max(0, Math.min(r - i, (Math.min(w, h) / 2 - i) / K)));
    const f = n => +n.toFixed(2);
    // one corner: origin (x,y), u = direction we arrive from, v = direction we leave in
    const corner = (x, y, r, ux, uy, vx, vy) => {
      if (!r) return `L${f(x)} ${f(y)}`;
      const p = (s, t) => `${f(x + (ux * s + vx * t) * r)} ${f(y + (uy * s + vy * t) * r)}`;
      return `L${p(K, 0)}C${p(1.08849, 0)} ${p(.868407, 0)} ${p(.631494, .074911)}` +
             `C${p(.372824, .16906)} ${p(.16906, .372824)} ${p(.074911, .631494)}` +
             `C${p(0, .868407)} ${p(0, 1.08849)} ${p(0, K)}`;
    };
    const L = i, T = i, R = w - i, B = h - i;
    return `M${f(w / 2)} ${f(T)}` + corner(R, T, b, -1, 0, 0, 1) + corner(R, B, c, 0, -1, -1, 0) +
           corner(L, B, d, 1, 0, 0, -1) + corner(L, T, a, 0, 1, 1, 0) + 'Z';
  }
  function draw(e) {
    const st = seen.get(e), w = e.offsetWidth, h = e.offsetHeight;
    if (!w || !h) return;
    e.style.clipPath = ''; e.style.borderColor = ''; e.style.backgroundImage = '';
    const cs = getComputedStyle(e);
    const radii = ['TopLeft', 'TopRight', 'BottomRight', 'BottomLeft'].map(k => parseFloat(cs['border' + k + 'Radius']) || 0);
    if (!radii.some(r => r >= 6)) return;
    e.style.clipPath = `path("${path(w, h, radii, 0)}")`;
    const bw = parseFloat(cs.borderTopWidth);
    if (bw && cs.borderTopStyle === 'solid' && e.tagName !== 'IMG' && cs.backgroundImage === 'none') {
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><path d="${path(w, h, radii, bw / 2)}" fill="none" stroke="${cs.borderTopColor}" stroke-width="${bw}"/></svg>`;
      e.style.borderColor = 'transparent';
      e.style.backgroundImage = `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
      e.style.backgroundOrigin = 'border-box';
      e.style.backgroundRepeat = 'no-repeat';
    }
  }
  const ro = new ResizeObserver(es => es.forEach(x => draw(x.target)));
  const collect = () => document.querySelectorAll(SEL).forEach(e => {
    if (!seen.has(e)) { seen.set(e, 1); ro.observe(e, { box: 'border-box' }); }
  });
  collect();
  new MutationObserver(collect).observe(document.body, { childList: true, subtree: true });
  addEventListener('resize', () => seen.forEach((_, e) => draw(e)));
})();
