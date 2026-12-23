// Requests are emailed to Adler by web3forms.com. The key only identifies his inbox and is meant to be public.
{
const KEY = 'cdd4df6c-e041-4f38-b168-dfed4b59d528', MAIL = 'adler.batiansila@gmail.com';
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, OUT = 'cubic-bezier(.23,1,.32,1)';
const form = document.querySelector('.book form'), done = document.querySelector('.book .sent'), $ = id => document.getElementById(id), date = $('f-date'), later = $('f-later');
if (date) { const d = new Date(); date.min = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }

// Clear button: the text dissolves
form.querySelectorAll('.box.clear').forEach(box => {
  const input = box.querySelector('input'), x = document.createElement('button');
  x.type = 'button'; x.className = 'wipe'; x.setAttribute('aria-label', 'Clear ' + box.dataset.name);
  const sync = () => box.classList.toggle('has', !!input.value);
  input.addEventListener('input', sync);
  x.onclick = () => {
    if (!calm) {
      const g = document.createElement('span'); g.className = 'ghost'; g.textContent = input.value; g.setAttribute('aria-hidden', 'true'); box.append(g);
      g.animate([{ opacity: 1, filter: 'blur(0)', transform: 'none' }, { opacity: 0, filter: 'blur(7px)', transform: 'translateX(10px)' }], { duration: 280, easing: OUT }).finished.finally(() => g.remove());
    }
    input.value = ''; sync(); input.focus();
  };
  box.append(x); sync();
});
if (later) later.onchange = () => { date.disabled = later.checked; if (later.checked) { date.value = ''; fault(date, ''); } };

const fault = (input, text) => {
  const f = input.closest('.field'), p = f.querySelector('.err');
  f.classList.toggle('bad', !!text); p.textContent = text; p.hidden = !text; input.setAttribute('aria-invalid', !!text);
};
form.addEventListener('input', e => { if (e.target.closest('.bad')) fault(e.target, ''); });

const burst = from => {
  if (calm) return;
  const c = document.createElement('canvas'), x = c.getContext('2d'), r = from.getBoundingClientRect(), s = Math.min(devicePixelRatio, 2);
  c.className = 'bits'; c.width = innerWidth * s; c.height = innerHeight * s; document.body.append(c); x.scale(s, s);
  const colors = form.dataset.colors.split(',');
  const bits = Array.from({ length: 70 }, () => { const a = -Math.PI / 2 + (Math.random() - .5) * 2, v = 320 + Math.random() * 420;
    return { x: r.left + r.width / 2, y: r.top + r.height / 2, vx: Math.cos(a) * v, vy: Math.sin(a) * v, w: 5 + Math.random() * 5, a: Math.random() * 6, s: (Math.random() - .5) * 9, c: colors[Math.random() * 6 | 0] }; });
  let last = performance.now(); const start = last;
  const step = now => {
    const t = Math.min((now - last) / 1000, .03), age = (now - start) / 1000; last = now;
    x.clearRect(0, 0, innerWidth, innerHeight); x.globalAlpha = Math.max(0, Math.min(1, (2.1 - age) / .6));
    bits.forEach(b => { b.vy += 760 * t; b.vx *= 1 - 1.3 * t; b.vy *= 1 - 1.1 * t; b.x += b.vx * t; b.y += b.vy * t; b.a += b.s * t;
      x.save(); x.translate(b.x, b.y); x.rotate(b.a); x.scale(1, Math.abs(Math.cos(b.a * 1.3)) * .7 + .3); x.fillStyle = b.c; x.beginPath(); x.ellipse(0, 0, b.w, b.w * .6, 0, 0, 7); x.fill(); x.restore(); });
    age < 2.1 ? requestAnimationFrame(step) : c.remove();
  };
  requestAnimationFrame(step);
};

let busy = false;
form.onsubmit = async e => {
  e.preventDefault();
  form.querySelectorAll('[data-need]').forEach(i => {
    const v = i.value.trim(), fine = i.type === 'email' ? /^\S+@\S+\.\S+$/.test(v) : v || i.disabled;
    fault(i, fine ? '' : i.dataset.need);
  });
  const bad = [...form.querySelectorAll('.bad')];
  if (bad.length) {
    if (!calm) bad.forEach(f => f.querySelector('.box, .area').animate([0, -7, 6, -4, 3, 0].map(n => ({ transform: `translateX(${n}px)` })), { duration: 320, easing: 'ease-out' }));
    bad[0].querySelector('input, textarea').focus(); return;
  }
  if (busy) return;
  busy = true;
  const when = date && date.value ? new Date(date.value + 'T12:00').toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }) : '';
  const data = {};
  form.querySelectorAll('[data-out], [data-group]').forEach(i => {
    if (i.dataset.group) data[i.dataset.group] = [...i.querySelectorAll(':checked')].map(c => c.value).join(', ') || 'None picked';
    else data[i.dataset.out] = i === date ? when || (later.checked ? later.closest('label').textContent.trim() : 'Not given') : i.value.trim() || 'Not given';
  });
  const { Name: name, Email: email, ...rest } = data;
  const send = form.querySelector('.btn'), fail = $('f-fail');
  send.textContent = 'Sending...'; send.setAttribute('aria-disabled', 'true'); fail.hidden = true;
  const stop = new AbortController(), clock = setTimeout(() => stop.abort(), 20000);
  let ok = false;
  try {
    const res = await fetch('https://api.web3forms.com/submit', {
      method: 'POST', signal: stop.signal, headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ access_key: KEY, from_name: 'adlerbat.com', subject: form.dataset.kind + ': ' + name + (when ? ', ' + when : ''), botcheck: form.querySelector('.bot').checked, name, email, ...rest })
    });
    ok = res.ok && (await res.json()).success === true;
  } catch { /* handled below */ }
  clearTimeout(clock); busy = false; send.textContent = 'Send request'; send.removeAttribute('aria-disabled');
  if (!ok) { fail.textContent = 'The request may not have gone through. Try again, or email ' + MAIL + '.'; fail.hidden = false; return; }
  form.hidden = true; done.hidden = false;
  done.querySelector('p').textContent = when ? form.dataset.yes.replace('{date}', when) : form.dataset.nodate;
  done.scrollIntoView({ block: 'center', behavior: calm ? 'auto' : 'smooth' });
  done.querySelector('h3').focus({ preventScroll: true });
  if (!calm) done.querySelectorAll('path,circle').forEach((p, i) => { const n = p.getTotalLength(); p.style.strokeDasharray = n; p.animate([{ strokeDashoffset: n }, { strokeDashoffset: 0 }], { duration: i ? 280 : 480, delay: i ? 380 : 0, easing: OUT, fill: 'backwards' }); });
  setTimeout(() => burst(done.querySelector('svg')), calm ? 0 : 450);
};
}
