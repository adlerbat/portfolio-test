// Text reveal: headlines rise in line by line with a slight tilt, supporting text fades up after.
// Photos and videos don't animate. Plays once per element.
(() => {
  document.querySelectorAll('.reveal').forEach(e => e.classList.remove('reveal'));
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || !window.IntersectionObserver || !document.body.animate) return;
  const HEAD = 'h1, h2';
  const SOFT = '.top p, .wtxt p, .wtxt .btn, section > p, section > .btn, #about p, #contact p, #contact .btn, .split > div p, .split > div .btn, .adds';
  const ease = 'cubic-bezier(.19,1,.22,1)';
  function lines(el) {
    const html = el.innerHTML, words = [];
    const walk = n => [...n.childNodes].forEach(c => {
      if (c.nodeType === 3) {
        const f = document.createDocumentFragment();
        c.textContent.split(/(\s+)/).forEach(t => {
          if (!t.trim()) { if (t) f.append(t); return; }
          const o = document.createElement('span'), i = document.createElement('span');
          o.style.cssText = 'display:inline-block;vertical-align:top;clip-path:inset(-20% -30% -4% -30%)';
          i.style.cssText = 'display:inline-block;transform-origin:0 100%';
          i.textContent = t; o.append(i); f.append(o); words.push(i);
        });
        c.replaceWith(f);
      } else if (c.nodeType === 1 && !/^(IMG|SVG|BR)$/i.test(c.tagName)) walk(c);
    });
    walk(el);
    el.style.opacity = '';
    if (!words.length) return;
    let line = -1, last = -1e9;
    const at = words.map(w => { const t = w.parentNode.offsetTop; if (t > last + 4) { line++; last = t; } return line; });
    Promise.all(words.map((w, n) => w.animate(
      [{ transform: 'translateY(115%) rotate(5deg)' }, { transform: 'none' }],
      { duration: 1100, delay: at[n] * 120, easing: ease, fill: 'backwards' }).finished))
      .catch(() => {}).then(() => { el.innerHTML = html; });
  }
  function soft(el) {
    el.style.opacity = '';
    el.animate([{ opacity: 0, translate: '0 14px' }, { opacity: 1, translate: '0 0' }],
      { duration: 900, delay: 280, easing: ease, fill: 'backwards' });
  }
  const io = new IntersectionObserver(es => es.forEach(x => {
    if (!x.isIntersecting) return;
    io.unobserve(x.target);
    (x.target.matches(HEAD) ? lines : soft)(x.target);
  }), { threshold: .01 });
  document.querySelectorAll(HEAD + ',' + SOFT).forEach(e => {
    if (e.closest('dialog') || e.parentElement.closest(HEAD)) return;
    e.style.opacity = '0'; io.observe(e);
  });
})();
