// Scroll-linked zoom: things grow in as they enter the screen and ease out as they leave.
(() => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  document.querySelectorAll('.reveal').forEach(e => e.classList.remove('reveal'));
  const SEL = '.top, .wtxt, #about > div, #contact > div, .split > div, .split > img, .stats > div, .svc, .card, .stills img, .gal img, .galh, .grid > *, section > h2, section > p, section > .btn, .adds';
  // On phones the home flight section is a photo card, so animate it like Weddings and Client Work.
  const phone = matchMedia('(max-width: 900px)');
  const isCardImg = e => phone.matches && e.matches('.home .flight .split > img');
  const clamp = x => Math.min(1, Math.max(0, x));
  const ease = x => 1 - Math.pow(1 - x, 3);
  let items = [], queued = false;
  // Whatever is already on screen when a subpage opens (or when videos load in) zooms in once.
  const seen = new WeakSet();
  const intro = () => {
    if (document.body.classList.contains('home')) return;
    let n = 0;
    items.forEach(e => {
      if (seen.has(e)) return;
      seen.add(e);
      const r = e.getBoundingClientRect();
      if (r.top > innerHeight || r.bottom < 0 || !e.animate) return;
      e.animate([{ opacity: 0, transform: 'scale(.82)' }, { opacity: 1, transform: 'none' }],
        { duration: 900, delay: Math.min(n++ * 110, 700), easing: 'cubic-bezier(.2,.7,.2,1)', fill: 'backwards' });
    });
  };
  const collect = () => { items = [...document.querySelectorAll(SEL)]; intro(); queue(); };
  function frame() {
    queued = false;
    const vh = innerHeight, left = document.documentElement.scrollHeight - vh - scrollY;
    const rects = items.map(e => e.getBoundingClientRect());
    items.forEach((e, i) => {
      if (isCardImg(e)) { e.style.opacity = ''; return; }
      const r = rects[i], h = e.offsetHeight, mid = r.top + r.height / 2, top = mid - h / 2;
      let enter = clamp((vh - top) / (vh * .38));
      if (top + scrollY < vh * .85) enter = 1;
      enter = ease(Math.max(enter, clamp(1 - left / (vh * .38))));
      const exit = ease(clamp((mid + h / 2) / (vh * .32)));
      e.style.scale = ((.8 + .2 * enter) * (.88 + .12 * exit)).toFixed(4);
      e.style.opacity = (enter * (.2 + .8 * exit)).toFixed(3);
    });
    document.querySelectorAll(phone.matches ? '.wed > img, .tri .cell > img, .home .flight .split > img' : '.wed > img, .tri .cell > img').forEach(img => {
      const r = img.parentElement.getBoundingClientRect();
      img.parentElement.style.overflow = 'hidden';
      img.style.scale = (1 + .18 * Math.abs(clamp((vh - r.top) / (vh + r.height)) - .5) * 2).toFixed(4);
    });
    const hero = document.querySelector('.hero .bg img');
    if (hero) {
      hero.closest('.hero').style.overflow = 'hidden';
      hero.style.scale = (1 + .2 * clamp(scrollY / vh)).toFixed(4);
    }
  }
  function queue() { if (!queued) { queued = true; requestAnimationFrame(frame); } }
  addEventListener('scroll', queue, { passive: true });
  addEventListener('resize', queue);
  addEventListener('load', queue);
  new MutationObserver(collect).observe(document.body, { childList: true, subtree: true });
  new ResizeObserver(queue).observe(document.body);
  collect();
})();
