// Small interactions shared by every page
{
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const seen = (el, amount, run) => {
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { io.disconnect(); run(); } }), { threshold: amount });
  io.observe(el);
};

// Email address: tap to copy
document.querySelectorAll('.acts > span').forEach(s => {
  const mail = s.textContent.trim();
  if (!mail.includes('@') || !navigator.clipboard) return;
  const b = document.createElement('button');
  b.type = 'button'; b.className = 'copy'; b.setAttribute('aria-label', 'Copy email address ' + mail);
  b.innerHTML = '<span class="t"><span></span><span aria-hidden="true">Copied</span></span><span class="i" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M9 9h11v11H9zM15 9V4H4v11h5"/></svg><svg viewBox="0 0 24 24"><path class="ok" d="M4.500 12.500l5 5L19.500 7"/></svg></span>';
  b.querySelector('.t span').textContent = mail;
  const say = document.createElement('span');
  say.setAttribute('role', 'status'); say.style.cssText = 'position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)';
  let timer;
  b.onclick = () => navigator.clipboard.writeText(mail).then(() => {
    b.classList.add('done'); say.textContent = 'Email address copied';
    clearTimeout(timer); timer = setTimeout(() => { b.classList.remove('done'); say.textContent = ''; }, 1800);
  }, () => { b.replaceWith(s); getSelection().selectAllChildren(s); });
  s.replaceWith(b); b.after(say);
});

// Flight hours and pass rate pop in once
const nums = document.querySelectorAll('.n');
if (nums.length && !calm) {
  nums.forEach(n => n.style.opacity = 0);
  seen(nums[0].closest('section'), .5, () => nums.forEach((n, i) => {
    n.style.opacity = '';
    n.animate([{ opacity: 0, transform: 'translateY(45%) scale(.9)' }, { opacity: 1, transform: 'translateY(-5%) scale(1.03)', offset: .6 }, { opacity: 1, transform: 'none' }],
      { duration: 520, delay: i * 110, easing: 'cubic-bezier(.23,1,.32,1)', fill: 'backwards' });
  }));
}

// Photo stack
const stack = document.querySelector('.stack');
if (stack) {
  if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
    stack.onpointerenter = stack.onfocus = () => stack.classList.add('fan');
    stack.onpointerleave = stack.onblur = () => stack.classList.remove('fan');
  } else seen(stack, .65, () => stack.classList.add('fan'));
}

// Photo wall: fade each photo in when it arrives
document.querySelectorAll('.gal img').forEach(i => {
  if (i.complete) return;
  i.classList.add('soft');
  i.onload = i.onerror = () => i.classList.remove('soft');
});
}
