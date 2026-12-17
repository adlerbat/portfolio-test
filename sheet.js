// Paste your published Google Sheet CSV link between the quotes. You only do this once.
const SHEET = "https://docs.google.com/spreadsheets/d/e/2PACX-1vTgGR3Oc_HkIbMrfsYMycQpJsK50ETPyv6AV6zb-wJm8qA8a713xnlf2Lk9GoNMq2NVsmn34DpaO-ZS/pub?output=csv";

// Sheet columns: A = video link, B = page (weddings, travel or client), C = title (optional), D = cover photo (optional)
(() => {
  const page = document.body.dataset.page, grid = document.querySelector('.grid');
  function show(u, title, cover) {
    let src, m;
    if ((m = u.match(/(?:youtu\.be\/|v=|shorts\/|embed\/)([\w-]{11})/))) src = 'https://www.youtube.com/embed/' + m[1] + '?rel=0';
    else if ((m = u.match(/vimeo\.com\/(?:video\/)?(\d+)/))) src = 'https://player.vimeo.com/video/' + m[1];
    else if ((m = u.match(/tiktok\.com\/.*video\/(\d+)/))) src = 'https://www.tiktok.com/player/v1/' + m[1];
    else if ((m = u.match(/instagram\.com\/(?:[^\/]+\/)?(reels?|p)\/([\w-]+)/))) src = 'https://www.instagram.com/' + (m[1] === 'p' ? 'p' : 'reel') + '/' + m[2] + '/embed';
    else return;
    const tall = /tiktok|instagram|shorts/.test(u);
    const card = document.createElement('div');
    card.style.cssText = 'aspect-ratio:auto;background:none;border-radius:0;max-width:' + (tall ? '340px' : '960px');
    const frame = document.createElement('div');
    frame.style.cssText = 'position:relative;border-radius:6px;overflow:hidden;background:#000;aspect-ratio:' + (tall ? '9/16' : '16/9');
    const fill = 'position:absolute;inset:0;width:100%;height:100%;border:0;';
    const play = auto => {
      const e = document.createElement('iframe');
      e.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen'; e.allowFullscreen = true;
      e.referrerPolicy = 'strict-origin-when-cross-origin'; e.loading = 'lazy'; e.title = title || 'Video';
      e.src = auto && !/instagram/.test(src) ? src + (src.includes('?') ? '&' : '?') + 'autoplay=1' : src;
      e.style.cssText = fill;
      frame.replaceChildren(e);
    };
    if (cover) {
      if ((m = cover.match(/drive\.google\.com\/(?:file\/d\/|open\?id=)([\w-]+)/))) cover = 'https://drive.google.com/thumbnail?id=' + m[1] + '&sz=w1600';
      const btn = document.createElement('button'), img = document.createElement('img'), icon = document.createElement('span');
      btn.style.cssText = fill + 'padding:0;cursor:pointer;background:#000';
      btn.setAttribute('aria-label', 'Play ' + (title || 'video'));
      img.alt = ''; img.style.cssText = fill + 'object-fit:cover';
      img.onerror = () => play(false);
      img.src = cover;
      icon.textContent = '\u25B6\uFE0E';
      icon.style.cssText = 'position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:64px;height:64px;border-radius:50%;border:2px solid #fffc;background:#0005;color:#fff;font-size:24px;line-height:60px';
      btn.append(img, icon); btn.onclick = () => play(true);
      frame.append(btn);
    } else play(false);
    card.append(frame);
    if (title) {
      const t = document.createElement('div');
      t.textContent = title;
      t.style.cssText = 'padding-top:12px;font-weight:600;text-align:left';
      card.append(t);
    }
    grid.appendChild(card);
  }
  function parse(t) {
    const rows = [[]]; let cell = '', q = false;
    for (let i = 0; i < t.length; i++) {
      const c = t[i];
      if (q) { if (c === '"' && t[i + 1] === '"') { cell += '"'; i++; } else if (c === '"') q = false; else cell += c; }
      else if (c === '"') q = true;
      else if (c === ',') { rows.at(-1).push(cell); cell = ''; }
      else if (c === '\n') { rows.at(-1).push(cell); cell = ''; rows.push([]); }
      else if (c !== '\r') cell += c;
    }
    rows.at(-1).push(cell);
    return rows;
  }
  const fallback = () => { if (page === 'weddings') show('https://www.youtube.com/watch?v=hZ7hxPQIDsw'); };
  if (!SHEET) return fallback();
  fetch(SHEET).then(r => { if (!r.ok) throw r.status; return r.text(); }).then(t => {
    for (const row of parse(t)) {
      const [u = '', tag = '', title = '', cover = ''] = row.map(x => x.trim());
      if (!/^https?:/.test(u)) continue;
      const k = tag.toLowerCase();
      const p = /wedding/.test(k) ? 'weddings' : /travel|adventure/.test(k) ? 'travel' : /client/.test(k) ? 'client' : null;
      if (p === page) show(u, title, cover);
    }
    if (!grid.children.length) fallback();
  }).catch(e => { console.error('Could not load the sheet', e); fallback(); });
})();
