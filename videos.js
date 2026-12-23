// Videos on the Weddings, Travel and Client work pages come from this published Google Sheet.
// Sheet columns: A = video link, B = page (weddings, travel or client), C = title (optional), D = cover photo (optional)
{
const SHEET = "https://docs.google.com/spreadsheets/d/e/2PACX-1vTgGR3Oc_HkIbMrfsYMycQpJsK50ETPyv6AV6zb-wJm8qA8a713xnlf2Lk9GoNMq2NVsmn34DpaO-ZS/pub?output=csv";

// Titles and covers for current videos, used when the sheet leaves C or D empty.
// The same list is shown if the sheet can't be reached.
const KNOWN = [
  ['weddings', 'https://www.youtube.com/watch?v=hZ7hxPQIDsw', 'Brown wedding', 'film-brown.jpg'],
  ['weddings', 'https://www.youtube.com/watch?v=mrvaUyu-Sxc', 'Seth and Sophia', 'film-seth.jpg'],
  ['weddings', 'https://www.youtube.com/watch?v=cargLD5cmxY', 'Butlig wedding', 'film-butlig.jpg'],
  ['client', 'https://www.youtube.com/watch?v=072OjwAtD2U', 'CBU airport tour', 'film-cbu.jpg'],
  ['client', 'https://www.instagram.com/p/DceL8eHFJFJ/', 'Coca-Cola', 'reel-coke.jpg'],
  ['client', 'https://www.instagram.com/reel/DJUehIHvzBc/', 'CBU Aviation', 'reel-cbu.jpg'],
  ['travel', 'https://www.tiktok.com/@adlerbat/video/7605413048572022030', '', ''],
  ['travel', 'https://www.tiktok.com/@adlerbat/video/7614233758694264078', '', ''],
  ['travel', 'https://www.tiktok.com/@adlerbat/video/7670430764042882317', '', ''],
  ['travel', 'https://www.tiktok.com/@adlerbat/video/7688226761447836942', '', '']
];
const page = document.body.dataset.page, box = document.querySelector('.films');

// Turn a link into { id, src, tall, yt }
const read = u => {
  let m;
  if ((m = u.match(/(?:youtu\.be\/|v=|shorts\/|embed\/)([\w-]{11})/))) return { id: m[1], yt: true, tall: /shorts/.test(u), src: 'https://www.youtube.com/embed/' + m[1] + '?rel=0&autoplay=1' };
  if ((m = u.match(/vimeo\.com\/(?:video\/)?(\d+)/))) return { id: m[1], src: 'https://player.vimeo.com/video/' + m[1] };
  if ((m = u.match(/tiktok\.com\/.*video\/(\d+)/))) return { id: m[1], tall: true, src: 'https://www.tiktok.com/player/v1/' + m[1] };
  if ((m = u.match(/instagram\.com\/(?:[^\/]+\/)?(reels?|p)\/([\w-]+)/))) return { id: m[2], tall: true, src: 'https://www.instagram.com/' + (m[1] === 'p' ? 'p' : 'reel') + '/' + m[2] + '/embed' };
};

const make = (url, title, cover) => {
  const v = read(url);
  if (!v) return;
  const k = KNOWN.find(r => r[1].includes(v.id)) || [];
  title = title || k[2] || '';
  cover = cover || k[3] || (v.yt ? 'https://i.ytimg.com/vi/' + v.id + '/hqdefault.jpg' : '');
  const d = cover.match(/drive\.google\.com\/(?:file\/d\/|open\?id=)([\w-]+)/);
  if (d) cover = 'https://drive.google.com/thumbnail?id=' + d[1] + '&sz=w1600';
  const fig = document.createElement('figure'), frame = document.createElement('div');
  fig.className = v.tall ? 'tall' : 'wide-film';
  frame.className = 'frame';
  const play = () => {
    const f = document.createElement('iframe');
    f.src = v.src; f.title = title || 'Video'; f.loading = 'lazy'; f.allowFullscreen = true;
    f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
    f.referrerPolicy = 'strict-origin-when-cross-origin';
    frame.replaceChildren(f);
    return f;
  };
  if (cover) {
    const b = document.createElement('button'), img = document.createElement('img'), s = document.createElement('span');
    b.type = 'button'; b.setAttribute('aria-label', 'Play ' + (title || 'video'));
    img.alt = ''; img.className = 'soft'; img.onload = () => img.classList.remove('soft'); img.onerror = play; img.src = cover;
    // reel-*.jpg covers already have a play symbol in the picture
    b.append(img, s); s.hidden = /^reel-/.test(cover); b.onclick = () => play().focus();
    frame.append(b);
  } else play();
  fig.append(frame);
  if (title) { const c = document.createElement('figcaption'); c.textContent = title; fig.append(c); }
  return fig;
};

const parse = t => {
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
};
const fill = list => {
  const figs = list.map(r => make(...r)).filter(Boolean);
  // With an odd number of wide films, the first one takes the full row
  const wide = figs.filter(f => f.className === 'wide-film');
  if (wide.length % 2 && !(wide.length === 1 && figs.length > 1)) wide[0].classList.add('lead');
  box.replaceChildren(...figs);
  return figs.length;
};
// Grey placeholders in the right shapes until the sheet answers
const ghosts = KNOWN.filter(r => r[0] === page).map(r => {
  const v = read(r[1]), g = document.createElement('figure'), f = document.createElement('div');
  g.className = (v.tall ? 'tall' : 'wide-film') + ' wait'; f.className = 'frame'; g.append(f); g.setAttribute('aria-hidden', 'true');
  return g;
});
const flat = ghosts.filter(g => g.classList.contains('wide-film'));
if (flat.length % 2 && !(flat.length === 1 && ghosts.length > 1)) flat[0].classList.add('lead');
box.replaceChildren(...ghosts);

const backup = () => fill(KNOWN.filter(r => r[0] === page).map(r => r.slice(1)));

fetch(SHEET).then(r => { if (!r.ok) throw r.status; return r.text(); }).then(t => {
  const list = parse(t).map(r => r.map(x => x.trim())).filter(([u = '', tag = '']) => {
    const p = /wedding/i.test(tag) ? 'weddings' : /travel|adventure/i.test(tag) ? 'travel' : /client/i.test(tag) ? 'client' : '';
    return /^https?:/.test(u) && p === page;
  }).map(([u, , title = '', cover = '']) => [u, title, cover]);
  if (!fill(list)) backup();
}).catch(e => { console.error('Could not load the sheet', e); backup(); });
}
