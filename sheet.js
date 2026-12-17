// Paste your published Google Sheet CSV link between the quotes. You only do this once.
const SHEET = "";

// Sheet columns: A = video link, B = page (weddings, travel or client)
(() => {
  const page = document.body.dataset.page, grid = document.querySelector('.grid');
  function show(u) {
    let src, m;
    if ((m = u.match(/(?:youtu\.be\/|v=|shorts\/|embed\/)([\w-]{11})/))) src = 'https://www.youtube.com/embed/' + m[1] + '?rel=0';
    else if ((m = u.match(/vimeo\.com\/(?:video\/)?(\d+)/))) src = 'https://player.vimeo.com/video/' + m[1];
    else if ((m = u.match(/tiktok\.com\/.*video\/(\d+)/))) src = 'https://www.tiktok.com/player/v1/' + m[1];
    else if ((m = u.match(/instagram\.com\/(?:[^\/]+\/)?(reel|p)\/([\w-]+)/))) src = 'https://www.instagram.com/' + m[1] + '/' + m[2] + '/embed';
    else return;
    const e = document.createElement('iframe');
    e.allow = 'encrypted-media; picture-in-picture; fullscreen'; e.allowFullscreen = true;
    e.referrerPolicy = 'strict-origin-when-cross-origin'; e.loading = 'lazy'; e.src = src;
    if (/tiktok|instagram|shorts/.test(u)) e.style.cssText = 'aspect-ratio:9/16;max-width:340px';
    else e.style.cssText = 'aspect-ratio:16/9;max-width:960px';
    grid.appendChild(e);
  }
  const fallback = () => { if (page === 'weddings') show('https://www.youtube.com/watch?v=hZ7hxPQIDsw'); };
  if (!SHEET) return fallback();
  fetch(SHEET).then(r => { if (!r.ok) throw r.status; return r.text(); }).then(t => {
    for (const line of t.split(/\r?\n/)) {
      const u = (line.match(/https?:\/\/[^\s",]+/) || [])[0];
      if (!u) continue;
      const tag = line.replace(u, '').toLowerCase();
      const p = /wedding/.test(tag) ? 'weddings' : /travel|adventure/.test(tag) ? 'travel' : /client/.test(tag) ? 'client' : null;
      if (p === page) show(u);
    }
    if (!grid.children.length) fallback();
  }).catch(e => { console.error('Could not load the sheet', e); fallback(); });
})();
