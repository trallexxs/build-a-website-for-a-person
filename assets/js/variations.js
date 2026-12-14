/* Sitora — Design directions: five concepts, live customisation, compare view */
(() => {
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const KEY = 'sitora.directions';

/* ---------- geometry helpers ---------- */
const star = (cx, cy, R, r, n = 8, rot = -90) => { let p = ''; for (let i = 0; i < n * 2; i++) { const a = (rot + i * 180 / n) * Math.PI / 180, d = i % 2 ? r : R; p += (i ? 'L' : 'M') + (cx + d * Math.cos(a)).toFixed(1) + ' ' + (cy + d * Math.sin(a)).toFixed(1); } return p + 'Z'; };
const S8 = (cx, cy, R) => star(cx, cy, R, R * .765);
const dotsOn = (cx, cy, rx, ry, a0, a1, n, cls = 'jd', rr = 1.6) => { let s = ''; for (let i = 0; i < n; i++) { const a = (a0 + (a1 - a0) * i / (n - 1)) * Math.PI / 180; s += `<circle class="${cls}" cx="${(cx + rx * Math.cos(a)).toFixed(1)}" cy="${(cy + ry * Math.sin(a)).toFixed(1)}" r="${rr}"/>`; } return s; };
document.documentElement.style.setProperty('--st8', 'polygon(' + Array.from({ length: 16 }, (_, i) => { const a = (-90 + i * 22.5) * Math.PI / 180, d = i % 2 ? 38.3 : 50; return (50 + d * Math.cos(a)).toFixed(1) + '% ' + (50 + d * Math.sin(a)).toFixed(1) + '%'; }).join(',') + ')');
const rng = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
const uri = s => `url("data:image/svg+xml,${encodeURIComponent(s)}")`;
const lattice = c => uri(`<svg xmlns="http://www.w3.org/2000/svg" width="56" height="56" viewBox="0 0 56 56"><g fill="none" stroke="${c}" stroke-width=".8">${[[0, 0], [56, 0], [0, 56], [56, 56], [28, 28]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="28"/><path d="${S8(x, y, 8)}"/>`).join('')}</g></svg>`);

/* ---------- jewellery drawings (original line art) ---------- */
const J = {
  zirak: () => `<path class="jl" d="M100 16c18 0 18 24 0 28"/><circle class="jl" cx="100" cy="52" r="7"/><path class="jl" d="M100 59v23"/>
    <path class="jm" d="M56 100A44 44 0 0 0 144 100A44 30 0 0 1 56 100Z"/>${dotsOn(100, 100, 50, 50, 22, 158, 13)}
    <path class="jm" d="${S8(100, 96, 14)}"/><circle class="jg" cx="100" cy="96" r="4.5"/>
    ${[[72, 134, 26, 4], [86, 142, 36, 5], [100, 144, 46, 6], [114, 142, 36, 5], [128, 134, 26, 4]].map(([x, y, l, r], i) => `<path class="jl" d="M${x} ${y}v${l}"/><circle class="${i % 2 ? 'jg2' : 'jg'}" cx="${x}" cy="${y + l + r}" r="${r}"/>`).join('')}`,
  star: () => `<path class="jl" d="M36 8Q100 76 164 8"/><circle class="jl" cx="100" cy="49" r="7"/>
    <path class="jm" d="${S8(100, 118, 62)}"/><path class="jl" d="${S8(100, 118, 44)}"/>
    <circle class="jg" cx="100" cy="118" r="14"/><path class="jh" d="M93 112q4-5 10-5"/>${dotsOn(100, 118, 52, 52, -90, 225, 8, 'jd', 2)}
    <path class="jl" d="M100 180v16"/><path class="jg2" d="M100 196c8 10 8 18 0 22c-8-4-8-12 0-22Z"/>`,
  tumor: () => `<path class="jl" d="M40 6L80 64M160 6L120 64"/><rect class="jm" x="62" y="62" width="76" height="16" rx="8"/>${dotsOn(100, 70, 30, 0, 180, 360, 9, 'jd', 1.3)}
    <path class="jm" d="M68 82H132L100 156Z"/><path class="jl" d="M84 92H116L100 132Z"/><circle class="jg" cx="100" cy="104" r="6"/>
    ${[[79, 106, 22, 'jg2'], [89, 132, 30, 'jg'], [100, 156, 40, 'jg2'], [111, 132, 30, 'jg'], [121, 106, 22, 'jg2']].map(([x, y, l, c]) => `<path class="jl" d="M${x} ${y}v${l}"/><circle class="${c}" cx="${x}" cy="${y + l + 4}" r="4"/>`).join('')}`,
  ring: () => `<ellipse class="jl" cx="100" cy="176" rx="56" ry="22"/><ellipse class="jl" cx="100" cy="180" rx="49" ry="16"/>
    <path class="jm" d="M70 160C74 138 126 138 130 160C120 168 80 168 70 160Z"/>
    <ellipse class="jg" cx="100" cy="128" rx="25" ry="21"/><path class="jh" d="M86 121q7-9 19-8"/>${dotsOn(100, 128, 32, 27, 0, 337.5, 16, 'jd', 1.8)}
    <path class="jl" d="M72 106l-8-8M128 106l8-8M100 92v-12"/>`,
  bracelet: () => `<circle class="jl" cx="100" cy="122" r="80"/><circle class="jl" cx="100" cy="122" r="70"/>
    ${[-67.5, -22.5, 22.5, 157.5, 202.5, 247.5].map(d => { const a = d * Math.PI / 180; return `<path class="jm" d="${S8(100 + 75 * Math.cos(a), 122 + 75 * Math.sin(a), 8)}"/>`; }).join('')}
    <path class="jm" d="${S8(100, 200, 24)}"/><path class="jl" d="${S8(100, 200, 15)}"/><circle class="jg" cx="100" cy="200" r="7"/>`,
  tilla: () => `<path class="jm" d="M28 54Q100 132 172 54L162 46Q100 112 38 46Z"/><path class="jl" d="M28 54Q14 30 30 18M172 54Q186 30 170 18"/>
    ${[[40, 70, 58], [58, 82, 78], [79, 90, 96], [100, 93, 108], [121, 90, 96], [142, 82, 78], [160, 70, 58]].map(([x, y, l], i) => `<path class="jl" d="M${x} ${y}v${l - 9}"/><circle class="jm" cx="${x}" cy="${y + l}" r="9"/><circle class="jl" cx="${x}" cy="${y + l}" r="5"/><circle class="${i % 2 ? 'jg2' : 'jg'}" cx="${x}" cy="${y + l + 14}" r="3.5"/>`).join('')}`
};
const jw = (k, c = '') => `<svg class="jw ${c}" viewBox="0 0 200 240" aria-hidden="true">${J[k]()}</svg>`;
const af = (inner, cls = '') => `<div class="af ${cls}"><i class="af-o"></i><div class="af-i">${inner}</div></div>`;

const P = [
  { k: 'zirak', n: 'Zirak crescent earrings', m: '925 silver', s: 'Turquoise', w: '7.4 g', p: 85 },
  { k: 'star', n: 'Mohi-Khosa star pendant', m: '925 silver', s: 'Turquoise', w: '9.1 g', p: 120 },
  { k: 'tumor', n: 'Tumor amulet necklace', m: 'Gilded silver', s: 'Coral', w: '14.2 g', p: 140 },
  { k: 'ring', n: 'Shirin turquoise ring', m: '925 silver', s: 'Turquoise', w: '5.8 g', p: 65 },
  { k: 'tilla', n: 'Tilla temple drops', m: 'Gilded silver', s: 'Coral · turquoise', w: '18.0 g', p: 160 },
  { k: 'bracelet', n: 'Bozband star bracelet', m: '925 silver', s: 'Turquoise', w: '21.5 g', p: 95 }
];
const usd = p => p.toFixed(2) + ' USD';

/* ---------- 01 · Oq Zal ---------- */
const d1 = () => `
<header class="n1"><span>MENU</span><b class="logo">SITORA</b><span>BAG (0)</span></header>
<section class="h1x">
  <div class="h1t"><p class="eb">Bukhara · Sitorai Mohi-Xosa</p><h1>Carved light,<br><i>worn close.</i></h1>
  <p class="lead">Silver made in the spirit of the Emir's White Hall, where carved ganch plaster lies over mirrors and catches every candle.</p>
  <span class="btn1">DISCOVER THE COLLECTION <em>→</em></span></div>
  <div class="niches">${[['zirak', 's'], ['star', 'l'], ['ring', 's']].map(([k, c]) => `<div class="niche ${c}">${af(jw(k) + (c === 'l' ? '<span class="tag">Nº 02 · 120.00 USD</span>' : ''), 'mir')}</div>`).join('')}</div>
</section>
<section class="sec"><div class="sh"><h2>The White Hall edit</h2><span class="eb">06 pieces · view all →</span></div>
  <div class="row">${P.slice(0, 4).map(p => `<article class="pi">${af(jw(p.k))}<h3>${p.n}</h3><p>${p.m} · ${p.s}</p><p class="pr">${usd(p.p)}</p></article>`).join('')}</div></section>
<section class="st1"><div><p class="eb">The palace</p><h2>Built for the summers of the last Emir of Bukhara.</h2>
  <p class="cap"><span class="dc">S</span>itorai Mohi-Xosa means a palace “like the moon and the stars”. Its White Hall was carved by the ganch master Usto Shirin Muradov: white plaster lace laid over mirrors. We draw our pieces from those walls, then make them by hand in Bukhara.</p></div>
  <div class="st1a">${af('<div class="latf"></div>' + jw('tilla'))}</div></section>
<section class="facts">${[['1912', 'the year building began at the Emir’s summer palace'], ['925', 'sterling silver, hallmarked on every piece'], ['1', 'maker for each piece, from wire to polish']].map(([a, b]) => `<div><b>${a}</b><p>${b}</p></div>`).join('')}</section>
<footer class="f1"><div class="band"></div><div class="fr"><span>INSTAGRAM · TELEGRAM</span><b class="logo">SITORA</b><span>© BUKHARA</span></div></footer>`;

/* ---------- 02 · Oy va Yulduz ---------- */
const d2 = () => {
  const r = rng(7); let sky = '';
  for (let i = 0; i < 70; i++) sky += `<i style="left:${(r() * 100).toFixed(1)}%;top:${(r() * 100).toFixed(1)}%;--s:${(r() * 7 + 2).toFixed(1)}px;--o:${(.3 + r() * .7).toFixed(2)};--d:${(r() * 4).toFixed(2)}s"></i>`;
  const pos = [[10, 34], [27, 70], [44, 28], [60, 64], [76, 26], [90, 62]];
  return `
<header class="n2"><span>Collection</span><span>The palace</span><b class="logo">Sitora</b><span>Visit</span><span>Bag · 0</span></header>
<section class="h2x"><div class="sky">${sky}</div><div class="moon"><div class="disc"><i class="shade"></i></div></div>
  <div class="h2t"><p class="eb">Sitorai Mohi-Xosa · Bukhara</p><h1>A palace like<br>the <i>moon</i> &amp;<br>the <i>stars</i></h1><p class="sub">Jewellery to carry the Bukhara night home.</p><span class="btn2">Enter the night collection</span></div>
  <p class="ph">Moon phase · <b class="phn">Waxing crescent · Hilol</b></p></section>
<section class="cst"><div class="sh2"><p class="eb">The constellation</p><h2>Six pieces, <i>one sky</i></h2></div>
  <div class="cmap"><svg class="lines" viewBox="0 0 100 100" preserveAspectRatio="none">${pos.slice(1).map((p, i) => `<line data-i="${i}" x1="${pos[i][0]}" y1="${pos[i][1]}" x2="${p[0]}" y2="${p[1]}"/>`).join('')}</svg>
  ${P.map((p, i) => `<div class="node" data-i="${i}" style="left:${pos[i][0]}%;top:${pos[i][1]}%"><div class="ring">${jw(p.k)}</div><h3>${p.n}</h3><p>${usd(p.p)}</p></div>`).join('')}</div></section>
<section class="phs"><h2>From <i>hilol</i> to <i>to‘lin oy</i></h2><p class="eb">Crescent to full moon: wear the phase you saw over the palace</p>
  <div class="prow">${['New', 'Crescent', 'Quarter', 'Gibbous', 'Full', 'Gibbous', 'Quarter', 'Crescent'].map((n, i) => `<div class="pm"><span class="mn" style="--p:${[0, -28, -50, -78, -110, 78, 50, 28][i]}%"><i></i></span><small>${n}</small></div>`).join('')}</div></section>
<footer class="f2"><p class="big">See you under the same <i>moon</i>.</p><div class="fr"><span>Sitora · Bukhara</span><span>Instagram · Telegram · WhatsApp</span><span>© 2026</span></div></footer>`;
};

/* ---------- 03 · Suzani ---------- */
const medal = () => {
  const ring = (n, R, a, b, c) => Array.from({ length: n }, (_, i) => `<ellipse class="${c}" cx="0" cy="${-R}" rx="${a}" ry="${b}" transform="rotate(${i * 360 / n})"/>`).join('');
  const dots = (n, R, c, r = 2.2) => Array.from({ length: n }, (_, i) => { const a = i * 2 * Math.PI / n; return `<circle class="${c}" cx="${(R * Math.cos(a)).toFixed(1)}" cy="${(R * Math.sin(a)).toFixed(1)}" r="${r}"/>`; }).join('');
  return `<svg class="md" viewBox="-100 -100 200 200" aria-hidden="true"><circle r="99" class="s1"/><circle r="93" class="stc"/>${ring(12, 72, 10, 20, 's2')}<circle r="56" class="sb"/>${dots(24, 64, 'sbd', 2)}${ring(8, 38, 8, 15, 's3')}<circle r="22" class="s1"/><path class="s2" d="${S8(0, 0, 14)}"/><circle r="4" class="sb"/>${dots(16, 86, 'sbd', 2.4)}</svg>`;
};
const d3 = () => {
  const mq = ['Xush kelibsiz', 'Добро пожаловать', 'Welcome', 'Bienvenue', 'Willkommen', 'ようこそ', '欢迎', 'Hoş geldiniz'].map(w => `<span>${w}</span><em>✺</em>`).join('');
  return `
<header class="n3"><b class="logo">sitora</b><nav><span>Shop</span><span>Suzani story</span><span>Visit us</span></nav><span class="pill">Bag 0</span></header>
<section class="h3x"><div class="meds"><div class="md1">${medal()}</div><div class="md2">${medal()}</div><div class="md3">${medal()}</div></div>
  <div class="h3t"><h1><span class="c1">Bukhara,</span><br><span class="c2">worn</span> <span class="c3">by&nbsp;you.</span></h1>
  <p>Silver, turquoise and coral in the colours of the palace suzani: pomegranate, saffron and garden green.</p><span class="btn3">Shop the bazaar <em>→</em></span></div>
  <div class="badge"><svg viewBox="0 0 120 120"><defs><path id="bc3" d="M60 60m-44 0a44 44 0 1 1 88 0a44 44 0 1 1-88 0"/></defs><text><textPath href="#bc3">HANDMADE IN BUKHARA ✺ 925 SILVER ✺ TURQUOISE ✺</textPath></text></svg><b>✺</b></div></section>
<div class="mq3"><div>${mq}${mq}</div></div>
<section class="cards3"><div class="sh3"><h2>Fresh from the <i>bazaar</i></h2><span>All 6 pieces →</span></div>
  <div class="g3">${P.map((p, i) => `<article class="cd k${i % 3 + 1}"><span class="tg">${p.p} $</span>${jw(p.k)}<div><h3>${p.n}</h3><p>${p.m} · ${p.s}</p></div></article>`).join('')}</div></section>
<section class="st3"><div class="bigmed">${medal()}</div><div><p class="eb">The suzani room</p><h2>The palace keeps a hall of <i>suzani</i>: embroidery stitched for years, for one wedding.</h2><p>We borrow its colours and its patience. Every bead is set by hand, and every piece is finished in Bukhara.</p></div></section>
<footer class="f3"><div class="ikat"></div><div class="fr"><b class="logo">sitora</b><span>Bukhara · Uzbekistan</span><span>Instagram · Telegram</span></div></footer>`;
};

/* ---------- 04 · Zargar ---------- */
const ICON = ['<path d="M16 22h28l-4 24H20z"/><path d="M24 14c0-4 4-4 4-8M33 14c0-4 4-4 4-8"/>', '<path d="M4 30h22M34 30h22"/><rect x="26" y="14" width="8" height="32"/><circle cx="30" cy="30" r="2"/>', '<path d="M30 30m-2 0a2 2 0 1 1 4 0a6 6 0 1 1-12 0a10 10 0 1 1 20 0a14 14 0 1 1-28 0"/>', '<path d="M18 26h24L30 48z"/><path d="M18 26l6-9h12l6 9M24 17l6 9 6-9"/>', `<path d="${S8(30, 30, 20)}"/><circle cx="30" cy="30" r="5"/>`];
const tech = () => `<svg class="tech jw" viewBox="0 0 400 400" aria-hidden="true"><defs><marker id="ar4" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="mk" d="M1 1L9 5L1 9"/></marker></defs>
  <g transform="translate(100 70)">${J.zirak()}</g>
  <path class="dim" d="M156 162V32M244 162V32M216 86H334M256 272H334"/>
  <path class="dl" d="M156 42H244" marker-start="url(#ar4)" marker-end="url(#ar4)"/><path class="dl" d="M322 86V272" marker-start="url(#ar4)" marker-end="url(#ar4)"/>
  <text class="tv" x="200" y="34" text-anchor="middle">24.0</text><text class="tv" transform="translate(340 184) rotate(90)" text-anchor="middle">52.0</text>
  <path class="ld" d="M190 166L110 122H34"/><text x="34" y="114">KHATAM STAR · 8 PT</text>
  <path class="ld" d="M200 268L156 330H34"/><text x="34" y="322">TURQUOISE Ø 3 MM</text>
  <path class="ld" d="M236 196L290 350H372"/><text x="372" y="342" text-anchor="end">HILOL · 925</text>
  <text x="34" y="388">SCALE 4:1 · MM</text><text x="372" y="388" text-anchor="end">DWG Nº 001</text></svg>`;
const d4 = () => `
<header class="n4"><span>Sitora / Zargar atelier</span><b class="logo">Sitora</b><span class="r">Index · Process · Visit · Bag (0)</span></header>
<section class="h4x"><div class="h4l gp"><div><p class="eb">Nº 001 — Hilol earring</p><h1>Made by hand<br>in <i>Bukhara.</i></h1></div>
  <dl>${[['Metal', '925 silver'], ['Stones', 'Turquoise × 5'], ['Weight', '7.4 g'], ['Hours at the bench', '11'], ['Price', '85.00 USD']].map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl></div>
  <div class="h4r gp">${tech()}<div class="xh"><i class="xv"></i><i class="xhz"></i><span class="xl">X 000 · Y 000</span></div></div></section>
<section class="ix"><div class="ixh"><h2>Index</h2><span>06 pieces · by number</span></div>
  <div class="tr th"><span>Nº</span><span>Name</span><span>Metal</span><span>Stone</span><span>Weight</span><span>Price</span></div>
  ${P.map((p, i) => `<div class="tr${i === P.length - 1 ? ' last' : ''}" data-i="${i}"><span>00${i + 1}</span><span class="nm">${p.n}</span><span>${p.m}</span><span>${p.s}</span><span>${p.w}</span><span>${usd(p.p)}</span></div>`).join('')}
  <div class="pv"></div></section>
<section class="proc"><h2>Five steps at the bench</h2><div class="steps">${[['Melt', 'Silver is melted and poured into a bar.'], ['Draw', 'The bar is pulled into wire, thinner each pass.'], ['Twist', 'Wire is twisted and curled into filigree.'], ['Set', 'Stones are set and the granules soldered.'], ['Polish', 'Hand-polished, stamped 925, wrapped.']].map(([a, b], i) => `<div><b>0${i + 1}</b><svg viewBox="0 0 60 60">${ICON[i]}</svg><h3>${a}</h3><p>${b}</p></div>`).join('')}</div></section>
<footer class="f4"><div class="hm"><b>925</b><small>BXR · UZ</small></div><p>Stamped by hand · Bukhara · Uzbekistan</p><p>Instagram · Telegram · © 2026</p></footer>`;

/* ---------- 05 · Tovus ---------- */
const eye = c => `<svg viewBox="0 0 20 28" class="${c}" aria-hidden="true"><ellipse cx="10" cy="12" rx="9" ry="11"/><ellipse cx="10" cy="13" rx="5" ry="7"/></svg>`;
const feather = () => {
  let barbs = ''; for (let i = 0; i < 16; i++) { const y = 560 - i * 28, w = 14 + i * 1.6; barbs += `<path d="M60 ${y}l${-w} -26M60 ${y}l${w} -26"/>`; }
  return `<svg viewBox="0 0 120 620" preserveAspectRatio="xMidYMax meet" aria-hidden="true"><path class="fv" d="M60 618C30 470 8 260 22 140C30 70 50 40 60 30C70 40 90 70 98 140C112 260 90 470 60 618Z"/><g class="fb">${barbs}</g><path class="fs" d="M60 618V40"/><ellipse class="e1" cx="60" cy="112" rx="40" ry="58"/><ellipse class="e2" cx="60" cy="118" rx="29" ry="42"/><ellipse class="e3" cx="60" cy="124" rx="18" ry="27"/><ellipse class="e4" cx="60" cy="128" rx="9" ry="14"/></svg>`;
};
const d5 = () => {
  const n = 13, fan = Array.from({ length: n }, (_, i) => `<div class="fth" style="--a:${((i - (n - 1) / 2) * 13).toFixed(1)}deg;--i:${i}">${feather()}</div>`).join('');
  return `
<header class="n5"><span>Collection · The garden</span><b class="logo">${eye('eye')}Sitora</b><span class="r">Visit · Bag (0)</span></header>
<section class="h5x"><div class="fan">${fan}</div><div class="door"><p class="eb">Sitorai Mohi-Xosa · Bukhara</p><h1>Walk the garden.<br><i>Take a little of it home.</i></h1><span class="btn5">Shop the collection</span></div></section>
<section class="cards5"><div class="sh5"><p class="eb">The peacock edit</p><h2>Colour, like the birds that still walk the palace lawns</h2></div>
  <div class="g5">${P.slice(0, 4).map(p => `<article>${af(jw(p.k), 'iri')}<h3>${p.n}</h3><p>${usd(p.p)}</p></article>`).join('')}</div></section>
<section class="pool"><div class="pa">${af(jw('star'))}<div class="refl">${af(jw('star'))}</div></div>
  <div class="pt"><p class="eb">By the palace pool</p><h2>The harem pavilion looks into still water. So does the evening light.</h2><p>Our <i>Hovuz</i> line is made to be worn near water: polished silver that holds reflections, set with turquoise.</p><span class="btn5 ln">Discover Hovuz →</span></div></section>
<footer class="f5"><div class="eyes">${Array.from({ length: 9 }, () => eye('')).join('')}</div><div class="fr"><span>Sitora · Bukhara</span><span>Instagram · Telegram · WhatsApp</span><span>© 2026</span></div></footer>`;
};

/* ---------- directions ---------- */
const DIRS = [
  { id: 'd1', no: '01', name: 'Oq Zal', en: 'The White Hall', arch: 'pointed', b: d1,
    idea: 'Ivory walls, carved ganch plaster and the mirror niches of the palace’s White Hall. Quiet, museum-calm luxury: the closest to ZARA, but clearly Bukhara.',
    tips: ['Move the mouse over the niches: a mirror glint follows you', 'Hover a product: its gold arch outline lifts', 'Try “Rose plaster” with the Onion arch'],
    fonts: [['Cormorant', '"Cormorant Garamond",serif'], ['Marcellus', 'Marcellus,serif'], ['Bodoni', '"Bodoni Moda",serif']],
    pal: [['Ivory & gold', { bg: '#f3eee3', bg2: '#e8dfcd', ink: '#1f1b15', mut: '#7b7262', a1: '#a6824a', jm: '#ece0c6', jl: '#3b3326', jg: '#3c9a94', jg2: '#c45a46' }],
          ['Chalk & silver', { bg: '#f4f4f2', bg2: '#e3e4e2', ink: '#121212', mut: '#6e6e6e', a1: '#7f868d', jm: '#e2e5e8', jl: '#2a2a2a', jg: '#2f8f8a', jg2: '#b04c3a' }],
          ['Rose plaster', { bg: '#f2e8e1', bg2: '#e7d6cb', ink: '#2a1d18', mut: '#8a6f63', a1: '#b0705a', jm: '#efd8c9', jl: '#3d2a22', jg: '#3f8f8a', jg2: '#a8443a' }]] },
  { id: 'd2', no: '02', name: 'Oy va Yulduz', en: 'Moon & Stars', arch: 'round', b: d2,
    idea: 'Built on the palace’s name, “like the moon and the stars”. A night palette, a moon that fills as you scroll, and the pieces laid out as a constellation.',
    tips: ['Scroll down: the moon fills from crescent to full', 'Move the mouse: little stars follow the cursor', 'Hover a piece in the constellation: its lines light up'],
    fonts: [['Bodoni', '"Bodoni Moda",serif'], ['Italiana', 'Italiana,serif'], ['Cormorant', '"Cormorant Garamond",serif']],
    pal: [['Midnight', { bg: '#0c1230', bg2: '#141b40', ink: '#f1e8d4', mut: '#9a98a8', a1: '#d8b46a', moon1: '#fbf3dc', moon2: '#d9c79c', jm: '#26305a', jl: '#e9d6a6', jg: '#4fbab0', jg2: '#e0735a' }],
          ['Ink & silver', { bg: '#0a0a0b', bg2: '#151517', ink: '#f0eee9', mut: '#8d8d8d', a1: '#cfd3d8', moon1: '#ffffff', moon2: '#c9ccd1', jm: '#222226', jl: '#e6e6e6', jg: '#58b7ae', jg2: '#d26b55' }],
          ['Twilight', { bg: '#26193b', bg2: '#33244c', ink: '#f7e9e2', mut: '#b29db8', a1: '#f0a86e', moon1: '#fff1df', moon2: '#f2c9a2', jm: '#3d2c58', jl: '#f8dcc4', jg: '#6cc6b9', jg2: '#ff8a6b' }]] },
  { id: 'd3', no: '03', name: 'Suzani', en: 'The Bazaar', arch: 'onion', b: d3,
    idea: 'Loud, warm and made for tourists. Suzani medallions, bazaar colours, price stickers and a welcome in eight languages.',
    tips: ['Hover a card: it tilts like a sticker in your hand', 'The medallions turn slowly; switch Motion off to freeze them', 'Try “Indigo bazaar” for a cooler market'],
    fonts: [['Fraunces', 'Fraunces,serif'], ['Gloock', 'Gloock,serif'], ['DM Serif', '"DM Serif Display",serif']],
    pal: [['Pomegranate', { bg: '#f6eee2', bg2: '#efe2cf', ink: '#2a1913', mut: '#7a6256', a1: '#c0392b', a2: '#e8a628', a3: '#1f6f6b', jm: '#f3e3c8', jl: '#2a1913', jg: '#2fa39a', jg2: '#c0392b' }],
          ['Indigo bazaar', { bg: '#f1f0ea', bg2: '#e4e3db', ink: '#141a36', mut: '#5d6278', a1: '#2f3fa8', a2: '#f08a3c', a3: '#23866a', jm: '#e4e6f2', jl: '#141a36', jg: '#2fa39a', jg2: '#f08a3c' }],
          ['Rose & olive', { bg: '#f8ece8', bg2: '#f0dcd5', ink: '#2b2320', mut: '#7d6a64', a1: '#c2466d', a2: '#d6a23e', a3: '#6b7a2e', jm: '#f5e0d8', jl: '#2b2320', jg: '#3aa597', jg2: '#c2466d' }]] },
  { id: 'd4', no: '04', name: 'Zargar', en: 'The Jeweller’s Notebook', arch: 'none', b: d4,
    idea: 'The jeweller’s notebook: technical drawings, measurements and a numbered index. Honest craft, clearly made by hand.',
    tips: ['Move over the drawing: a measuring crosshair follows', 'Hover a row in the index: the piece appears beside the cursor', 'Try “Blueprint” for a night-workshop feel'],
    fonts: [['Instrument', '"Instrument Serif",serif'], ['Newsreader', 'Newsreader,serif'], ['Bodoni', '"Bodoni Moda",serif']],
    pal: [['Paper', { bg: '#eeebe3', bg2: '#e4dfd3', ink: '#1a1a1a', mut: '#6b675f', a1: '#b4452c', grid: 'rgba(26,26,26,.1)', jm: '#e2dccd', jl: '#1a1a1a', jg: '#2f8f8a', jg2: '#b4452c' }],
          ['Blueprint', { bg: '#12284a', bg2: '#183257', ink: '#e9f0fa', mut: '#9fb3cf', a1: '#ffd36a', grid: 'rgba(233,240,250,.1)', jm: '#1c3a63', jl: '#e9f0fa', jg: '#7fd1c7', jg2: '#ff9a7a' }],
          ['Graphite', { bg: '#e8e8e5', bg2: '#dcdcd8', ink: '#111111', mut: '#666666', a1: '#2c6b6e', grid: 'rgba(0,0,0,.09)', jm: '#d6d6d2', jl: '#111111', jg: '#2c6b6e', jg2: '#a94b33' }]] },
  { id: 'd5', no: '05', name: 'Tovus', en: 'The Peacock Garden', arch: 'onion', b: d5,
    idea: 'The peacocks that still walk the palace garden. An opening tail of feathers frames a palace doorway, with a jewel-tone shimmer.',
    tips: ['The tail opens on load; move the mouse to spread it', 'The arch shape changes the palace doorway in the middle', 'Product frames shimmer like feathers'],
    fonts: [['DM Serif', '"DM Serif Display",serif'], ['Playfair', '"Playfair Display",serif'], ['Cormorant', '"Cormorant Garamond",serif']],
    pal: [['Emerald', { bg: '#0e3a35', bg2: '#14463f', ink: '#f3ecd9', mut: '#a9bfb5', a1: '#1fa596', a2: '#d4ad4e', a3: '#2f6f9e', deep: '#0a1f2e', jm: '#1a5048', jl: '#f0e2b8', jg: '#3fc4b4', jg2: '#e07a5a' }],
          ['Garden day', { bg: '#f2eee2', bg2: '#e6e0cd', ink: '#16332e', mut: '#5f6f68', a1: '#1a8a7a', a2: '#c9952f', a3: '#2f5f9a', deep: '#10302b', jm: '#ece2c4', jl: '#16332e', jg: '#1f9c8e', jg2: '#c0553c' }],
          ['Plum dusk', { bg: '#2a1530', bg2: '#351c3d', ink: '#f5e7ec', mut: '#b79fb0', a1: '#3fb3a3', a2: '#e0ae55', a3: '#6c5fc7', deep: '#140a18', jm: '#3e2348', jl: '#f3dcc0', jg: '#4fc7b8', jg2: '#ff8f7a' }]] }
];
const D = id => DIRS.find(d => d.id === id);
const ARCH = [['pointed', 'Iwan'], ['round', 'Round'], ['onion', 'Onion'], ['none', 'None']];
const ARCHI = { pointed: 'M2 34V15C2 9 8 6 12 2 16 6 22 9 22 15V34Z', round: 'M2 34V12A10 10 0 0 1 22 12V34Z', onion: 'M2 34V16C2 11 6 10 8 8 11 6 11 4 12 2 13 4 13 6 16 8 18 10 22 11 22 16V34Z', none: 'M2 34V2H22V34Z' };

/* ---------- state ---------- */
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const def = id => ({ pal: 0, font: 0, arch: D(id).arch, orn: 70, motion: !reduce });
let st; try { st = JSON.parse(localStorage.getItem(KEY)); } catch (e) { }
if (!st || !st.t) st = { cur: 'd1', chosen: null, t: {} };
DIRS.forEach(d => { st.t[d.id] = Object.assign(def(d.id), st.t[d.id] || {}); });
if (/^#d[1-5]$/.test(location.hash)) st.cur = location.hash.slice(1);
if (!D(st.cur)) st.cur = 'd1';
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) { } };

function paint(el, d, t) {
  const pv = d.pal[t.pal][1];
  for (const k in pv) el.style.setProperty('--' + k, pv[k]);
  el.style.setProperty('--hf', d.fonts[t.font][1]);
  el.style.setProperty('--arch', `url(#a-${t.arch})`);
  el.style.setProperty('--orn', t.orn / 100);
  if (d.id === 'd1') el.style.setProperty('--lat', lattice(pv.a1));
  el.classList.toggle('still', !t.motion);
}
const build = (d, cls = '') => `<div class="dir ${d.id} ${cls}">${d.b()}</div>`;

/* ---------- interactions per direction ---------- */
const still = root => root.classList.contains('still');
function moon() {
  const root = $('#stage .d2'); if (!root) return;
  const h = $('.h2x', root), p = Math.min(1, Math.max(0, scrollY / (h.offsetHeight * .85)));
  $('.shade', root).style.transform = `translateX(${-30 - 80 * p}%)`;
  $('.phn', root).textContent = p < .2 ? 'Waxing crescent · Hilol' : p < .45 ? 'First quarter' : p < .85 ? 'Waxing gibbous' : 'Full moon · To‘lin oy';
}
addEventListener('scroll', moon, { passive: true });
const FX = {
  d1(root) { $('.h1x', root).addEventListener('pointermove', e => { root.style.setProperty('--mx', e.clientX + 'px'); root.style.setProperty('--my', e.clientY + 'px'); }); },
  d2(root) {
    let last = 0;
    root.addEventListener('pointermove', e => {
      if (still(root) || e.pointerType === 'touch') return;
      const t = performance.now(); if (t - last < 45) return; last = t;
      const b = root.getBoundingClientRect(), s = document.createElement('i');
      s.className = 'spk'; s.style.left = (e.clientX - b.left) + 'px'; s.style.top = (e.clientY - b.top) + 'px'; s.style.setProperty('--z', (5 + Math.random() * 8).toFixed(1) + 'px');
      root.appendChild(s); setTimeout(() => s.remove(), 1000);
    });
    const lines = $$('.lines line', root);
    $$('.node', root).forEach(n => {
      const i = +n.dataset.i;
      n.onpointerenter = () => lines.forEach(l => l.classList.toggle('on', +l.dataset.i === i || +l.dataset.i === i - 1));
      n.onpointerleave = () => lines.forEach(l => l.classList.remove('on'));
    });
    moon();
  },
  d3(root) {
    $$('.cd', root).forEach(c => {
      c.onpointermove = e => { if (still(root) || e.pointerType === 'touch') return; const b = c.getBoundingClientRect(), x = (e.clientX - b.left) / b.width - .5, y = (e.clientY - b.top) / b.height - .5; c.style.transform = `perspective(900px) rotateY(${(x * 12).toFixed(2)}deg) rotateX(${(-y * 12).toFixed(2)}deg)`; };
      c.onpointerleave = () => { c.style.transform = ''; };
    });
  },
  d4(root) {
    const r = $('.h4r', root), xl = $('.xl', root), pad = n => String(Math.round(n)).padStart(3, '0');
    r.onpointermove = e => { const b = r.getBoundingClientRect(), x = e.clientX - b.left, y = e.clientY - b.top; r.style.setProperty('--cx', x + 'px'); r.style.setProperty('--cy', y + 'px'); xl.classList.toggle('fl', x > b.width - 220); xl.textContent = `X ${pad(x)} · Y ${pad(y)} · ${(x / 15).toFixed(1)} MM`; r.classList.add('on'); };
    r.onpointerleave = () => r.classList.remove('on');
    const ix = $('.ix', root), pv = $('.pv', root);
    $$('.tr[data-i]', root).forEach(t => { t.onpointerenter = () => { pv.innerHTML = jw(P[+t.dataset.i].k); pv.classList.add('on'); }; t.onpointerleave = () => pv.classList.remove('on'); });
    ix.onpointermove = e => { const b = ix.getBoundingClientRect(); pv.style.transform = `translate(${e.clientX - b.left + 28}px,${e.clientY - b.top - 150}px)`; };
  },
  d5(root) {
    const h = $('.h5x', root);
    requestAnimationFrame(() => requestAnimationFrame(() => h.classList.add('open')));
    h.onpointermove = e => { if (still(root) || e.pointerType === 'touch') return; const b = h.getBoundingClientRect(), x = (e.clientX - b.left) / b.width; h.style.setProperty('--spread', (.8 + .32 * (1 - Math.abs(x - .5) * 2)).toFixed(3)); };
    h.onpointerleave = () => h.style.removeProperty('--spread');
  }
};

/* ---------- rendering ---------- */
function render() {
  const d = D(st.cur), stage = $('#stage');
  stage.innerHTML = build(d);
  const root = stage.firstElementChild;
  paint(root, d, st.t[d.id]); FX[d.id](root);
  tabs(); panel();
  $('#pgn').textContent = `${d.no} / 05 · ${d.name.toUpperCase()}`;
  try { history.replaceState(null, '', '#' + d.id); } catch (e) { }
  document.title = `${d.no} ${d.name} — Sitora design directions`;
}
function tabs() {
  $('#tabs').innerHTML = DIRS.map(d => `<button class="vtab${d.id === st.cur ? ' on' : ''}" data-d="${d.id}" style="--c:${d.pal[st.t[d.id].pal][1].a1}"><small>${d.no}</small>${d.name}<i></i>${st.chosen === d.id ? '<span class="ok">✓</span>' : ''}</button>`).join('');
}
const code = () => { const d = D(st.cur), t = st.t[d.id]; return `SITORA · ${d.no} ${d.name} · ${d.pal[t.pal][0]} · ${d.fonts[t.font][0]} · ${ARCH.find(a => a[0] === t.arch)[1]} arch · ornament ${t.orn}% · motion ${t.motion ? 'on' : 'off'}`; };
function panel() {
  const d = D(st.cur), t = st.t[d.id], chosen = st.chosen === d.id;
  $('#panel').innerHTML = `
  <div class="p-top"><div><small>DIRECTION ${d.no} / 05</small><h2>${d.name}</h2><p class="p-en">${d.en}</p></div><button class="p-x" data-act="close" aria-label="Close">×</button></div>
  <p class="p-idea">${d.idea}</p>
  <p class="p-lbl">PALETTE</p><div class="pal">${d.pal.map(([n, v], i) => `<button data-pal="${i}" class="${i === t.pal ? 'on' : ''}"><span class="sw">${['bg', 'ink', 'a1', v.a2 ? 'a2' : 'jg'].map(k => `<i style="background:${v[k]}"></i>`).join('')}</span>${n}</button>`).join('')}</div>
  <p class="p-lbl">HEADLINE TYPE</p><div class="fonts">${d.fonts.map(([n, f], i) => `<button data-font="${i}" class="${i === t.font ? 'on' : ''}"><b style="font-family:${f.replace(/"/g, '&quot;')}">Aa</b><small>${n}</small></button>`).join('')}</div>
  <p class="p-lbl">ARCH SHAPE</p><div class="arches">${ARCH.map(([k, n]) => `<button data-arch="${k}" class="${k === t.arch ? 'on' : ''}"><svg viewBox="0 0 24 36"><path d="${ARCHI[k]}"/></svg><small>${n}</small></button>`).join('')}</div>
  <p class="p-lbl">ORNAMENT <span id="ornV">${t.orn}%</span></p><input type="range" min="0" max="100" step="5" value="${t.orn}" id="orn" aria-label="Ornament amount">
  <label class="sw2"><span>MOTION &amp; EFFECTS</span><input type="checkbox" id="mot" ${t.motion ? 'checked' : ''}><i></i></label>
  <p class="p-lbl">TRY THIS</p><ul class="tips">${d.tips.map(x => `<li>${x}</li>`).join('')}</ul>
  <button class="use${chosen ? ' done' : ''}" data-act="use">${chosen ? '✓ THIS IS YOUR DIRECTION' : 'USE THIS DIRECTION'}</button>
  <p class="p-lbl">YOUR CHOICE · SEND THIS LINE TO CLAUDE</p><div class="code" id="code">${code()}</div><button class="copy" data-act="copy">COPY</button>
  <button class="reset" data-act="reset">Reset this direction</button>`;
}
function live() { const d = D(st.cur), root = $('#stage .dir'); paint(root, d, st.t[d.id]); tabs(); panel(); }
function go(id) { if (!D(id)) return; st.cur = id; save(); closeGrid(); render(); scrollTo(0, 0); }
function togglePanel(v) { $('#panel').classList.toggle('open', v); document.body.classList.toggle('pan', v); $('#cusBtn').setAttribute('aria-pressed', String(v)); }
function openGrid() {
  togglePanel(false);
  $('#gridIn').innerHTML = DIRS.map(d => `<article class="gcard${st.chosen === d.id ? ' chosen' : ''}" data-d="${d.id}"><div class="thumb"><div class="frame">${build(d, 'static')}</div></div><div class="gmeta"><b>${d.no}</b><div><h3>${d.name} · ${d.en}</h3><p>${d.idea}</p></div><span class="go">OPEN →</span></div></article>`).join('');
  $$('#gridIn .gcard').forEach(c => { const d = D(c.dataset.d); paint($('.dir', c), d, st.t[d.id]); });
  $('#grid').hidden = false; $('#cmpBtn').setAttribute('aria-pressed', 'true'); fit();
}
function fit() { $$('#grid .thumb').forEach(t => { $('.frame', t).style.transform = `scale(${t.clientWidth / 1440})`; }); }
function closeGrid() { $('#grid').hidden = true; $('#gridIn').innerHTML = ''; $('#cmpBtn').setAttribute('aria-pressed', 'false'); }
let tt; function toast(m) { const t = $('#toast'); t.textContent = m; t.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => t.classList.remove('on'), 2800); }
function copy() {
  const s = code(), done = () => toast('Copied. Paste it to Claude in the chat');
  const fallback = () => { const r = document.createRange(); r.selectNodeContents($('#code')); const sel = getSelection(); sel.removeAllRanges(); sel.addRange(r); try { document.execCommand('copy') ? done() : toast('Selected: press Ctrl/⌘ + C'); } catch (e) { toast('Selected: press Ctrl/⌘ + C'); } };
  if (navigator.clipboard && isSecureContext) navigator.clipboard.writeText(s).then(done, fallback); else fallback();
}

/* ---------- events ---------- */
$('#tabs').addEventListener('click', e => { const b = e.target.closest('[data-d]'); if (b) go(b.dataset.d); });
$('#gridIn').addEventListener('click', e => { const c = e.target.closest('.gcard'); if (c) go(c.dataset.d); });
$('#cmpBtn').onclick = () => $('#grid').hidden ? openGrid() : closeGrid();
$('#cusBtn').onclick = () => togglePanel(!$('#panel').classList.contains('open'));
$('.pager').addEventListener('click', e => { const b = e.target.closest('[data-step]'); if (!b) return; const i = DIRS.findIndex(d => d.id === st.cur); go(DIRS[(i + +b.dataset.step + DIRS.length) % DIRS.length].id); });
$('#panel').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  const d = D(st.cur), t = st.t[d.id], a = b.dataset.act;
  if (b.dataset.pal) t.pal = +b.dataset.pal;
  else if (b.dataset.font) t.font = +b.dataset.font;
  else if (b.dataset.arch) t.arch = b.dataset.arch;
  else if (a === 'close') return togglePanel(false);
  else if (a === 'copy') return copy();
  else if (a === 'use') { st.chosen = d.id; save(); tabs(); panel(); return toast(`Saved: ${d.no} ${d.name}. Send me the line below`); }
  else if (a === 'reset') st.t[d.id] = def(d.id);
  else return;
  save(); live();
});
$('#panel').addEventListener('input', e => {
  const d = D(st.cur), t = st.t[d.id];
  if (e.target.id === 'orn') { t.orn = +e.target.value; $('#ornV').textContent = t.orn + '%'; }
  else if (e.target.id === 'mot') t.motion = e.target.checked;
  else return;
  save(); paint($('#stage .dir'), d, t); $('#code').textContent = code();
});
addEventListener('keydown', e => {
  if (e.target.matches('input,textarea,select') || e.metaKey || e.ctrlKey || e.altKey) return;
  const i = DIRS.findIndex(d => d.id === st.cur);
  if (e.key === 'ArrowRight') go(DIRS[(i + 1) % 5].id);
  else if (e.key === 'ArrowLeft') go(DIRS[(i + 4) % 5].id);
  else if (e.key === 'c' || e.key === 'C') $('#grid').hidden ? openGrid() : closeGrid();
  else if (e.key === 'Escape') { closeGrid(); togglePanel(false); }
});
addEventListener('resize', () => { if (!$('#grid').hidden) fit(); });
if (!/variations\.html$/.test(location.pathname)) $('#backShop').remove();

render();
if (innerWidth >= 1100) togglePanel(true);
})();
