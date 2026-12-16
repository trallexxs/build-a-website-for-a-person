/* SITORA — site engine (Suzani design): data, art, rendering, interactions. Exposes window.App for the Studio. */
(() => {
'use strict';
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const KEY = 'sitora.v1', BAGKEY = 'sitora.bag';
const esc = s => String(s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const fine = matchMedia('(hover:hover) and (pointer:fine)');
const small = () => matchMedia('(max-width:900px)').matches;

/* ---------- data ---------- */
const GEM = {turq:'#3fb0a6',lapis:'#3557b5',coral:'#e0674f',gold:'#e9b949',pearl:'#fbf6ea'};
const PALETTES = {
  pomegranate:{name:'Pomegranate',bg:'#f6eee2',bg2:'#efe2cf',ink:'#2a1913',mut:'#7a6256',a1:'#c0392b',a2:'#e8a628',a3:'#1f6f6b'},
  indigo:{name:'Indigo bazaar',bg:'#f1f0ea',bg2:'#e4e2d8',ink:'#141a36',mut:'#5c6078',a1:'#2f3fa8',a2:'#f08a3c',a3:'#23866a'},
  rose:{name:'Rose & olive',bg:'#f8ece8',bg2:'#f0dcd5',ink:'#2b2320',mut:'#7d6a63',a1:'#c2466d',a2:'#d6a23e',a3:'#6b7a2e'},
  night:{name:'Night bazaar',bg:'#1d1512',bg2:'#2b201b',ink:'#f6eee2',mut:'#b9a596',a1:'#e0553f',a2:'#f0b23a',a3:'#2f9c94',dark:1}
};
const FONTW = {'Fraunces':800,'Gloock':400,'DM Serif Display':400,'Playfair Display':800};
let PRODUCTS = [], SHOP = {}, SOURCE = 'demo', DIRTY = false;
const CATS = [['rings','RINGS','ring','turq'],['earrings','EARRINGS','earrings','coral'],['necklaces','NECKLACES','pendant','lapis'],['bracelets','BRACELETS','cuff','gold'],['gifts','BROOCHES & GIFTS','brooch','turq']];
const CUR = {USD:[1,2],EUR:[.95,2],UZS:[12800,0]};
const D = {v:2,template:'A',card:'stitched',cols:3,ribbons:'crossed',palette:'pomegranate',a1:'',a2:'',a3:'',display:'Fraunces',brand:'sitora',logoLs:-3,radius:26,motion:true,currency:'USD',
  texts:{},images:{},order:['hero','marquee','newin','palace','categories','visit','newsletter'],hidden:[],products:null};
// text keys whose meaning changed in the Suzani redesign: old edits to them are dropped once
const OLD_KEYS = ['ni-t','pal-k','pal-t','pal-p1','pal-p2','f1','f2','f3','cat-k','v-t','n-t','n-p','mq'];

let base = structuredClone(D), S = structuredClone(D), bag = [];
const live = p => p.status !== 'draft' && p.status !== 'hidden';
const prods = () => PRODUCTS.filter(live).sort((a,b) => (b.featured?1:0) - (a.featured?1:0));
const byId = id => PRODUCTS.find(p => p.id === id);
const kOf = p => /^k[123]$/.test(p.k || '') ? p.k : 'k' + (Math.max(0, PRODUCTS.indexOf(p)) % 3 + 1);
const L = window.I18N || {LANGS:{en:'English'}};
let LANG = 'en';
const t = (k, d) => (L[LANG] && L[LANG][k]) ?? (L.en && L.en[k]) ?? d ?? k;
const pn = p => p.tr?.[LANG]?.name || p.name, pdsc = p => p.tr?.[LANG]?.desc || p.desc || '';
const tag = x => x ? t('tag.' + x, x) : '';
const soldOut = p => p.stock != null && p.stock !== '' && +p.stock <= 0;
const motion = () => (S.motion ?? 1) != 0 && !matchMedia('(prefers-reduced-motion:reduce)').matches;
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); return true; } catch (e) { toast('STORAGE FULL — USE A SMALLER IMAGE'); return false; } };
const saveBag = () => localStorage.setItem(BAGKEY, JSON.stringify(bag));
function price(n){const [r,d]=CUR[S.currency]||CUR.USD;let v=n*r;if(!d)v=Math.round(v/1000)*1000;return v.toLocaleString('en-US',{minimumFractionDigits:d,maximumFractionDigits:d}).replace(/,/g,d?',':' ')+' '+S.currency}
const priceHTML = p => `${p.compare>p.price?`<s>${price(p.compare)}</s>`:''}${price(p.price)}`;

/* ---------- art: original line drawings in place of photography ---------- */
const star = (cx,cy,r,k=.55) => {let p=[];for(let i=0;i<16;i++){const a=i*Math.PI/8-Math.PI/2,R=i%2?r*k:r;p.push((cx+R*Math.cos(a)).toFixed(1)+','+(cy+R*Math.sin(a)).toFixed(1))}return `<polygon points="${p.join(' ')}"/>`};
const moon = (cx,cy,r) => `<path d="M${cx} ${cy-r}A${r} ${r} 0 1 0 ${cx} ${cy+r}A${r*1.3} ${r*1.3} 0 0 1 ${cx} ${cy-r}Z"/>`;
const rad = d => d*Math.PI/180;
let uid = 0;
function draw(type, G){
  let d = '';
  switch(type){
    case 'ring': return `<ellipse cx="150" cy="238" rx="60" ry="62"/><ellipse cx="150" cy="238" rx="51" ry="53"/><path d="M130 182l20 12 20-12"/><g ${G}>${star(150,166,20)}</g>${star(150,166,20)}${star(150,166,9)}`;
    case 'earrings':
      for (const x of [108,192]) d += `<path d="M${x} 98c0-17 18-17 18 0"/><path d="M${x} 98v44"/><circle cx="${x}" cy="147" r="4"/><path d="M${x} 151v15"/>${moon(x,200,34)}<g ${G}>${star(x+4,200,9)}</g>`;
      return d;
    case 'pendant': return `<path d="M30 0Q150 300 270 0" stroke-dasharray=".5 6" stroke-width="2.4"/><circle cx="150" cy="156" r="6"/><path d="M150 162v6"/>${moon(150,220,52)}<g ${G}>${star(160,220,15)}</g>${star(160,220,15)}`;
    case 'cuff':
      d = `<path d="M96 300A66 100 0 1 1 204 300"/><path d="M112 292A50 82 0 1 1 188 292"/>`;
      for (let a=125;a<=415;a+=29) d += `<circle cx="${(150+58*Math.cos(rad(a))).toFixed(1)}" cy="${(241+91*Math.sin(rad(a))).toFixed(1)}" r="3.2" ${a%2?G:''}/>`;
      return d;
    case 'necklace':
      d = `<path d="M40 40Q150 400 260 40" stroke-width=".6"/>`;
      for (let k=.12,i=0;k<.89;k+=.04,i++){const x=(1-k)**2*40+2*(1-k)*k*150+k*k*260,y=(1-k)**2*40+2*(1-k)*k*400+k*k*40;d+=`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="5.5" ${i%2?'':G}/>`}
      return d + `<path d="M150 226v6"/><g ${G}>${star(150,250,18)}</g>${star(150,250,18)}`;
    case 'brooch':
      for (let i=0;i<9;i++){const a=-160+i*17.5,ex=150+62*Math.cos(rad(a)),ey=230+62*Math.sin(rad(a));d+=`<ellipse cx="${ex.toFixed(1)}" cy="${ey.toFixed(1)}" rx="11" ry="38" transform="rotate(${a+90} ${ex.toFixed(1)} ${ey.toFixed(1)})"/><circle cx="${(150+92*Math.cos(rad(a))).toFixed(1)}" cy="${(230+92*Math.sin(rad(a))).toFixed(1)}" r="5.5" ${G}/>`}
      return d + `<ellipse cx="150" cy="250" rx="15" ry="30"/><circle cx="150" cy="210" r="8"/><path d="M150 202v-12M146 192l4-2 4 2"/>`;
    case 'bangle':
      d = `<circle cx="150" cy="210" r="82"/><circle cx="150" cy="210" r="68"/>`;
      for (let i=0;i<12;i++){const a=rad(i*30);d+=`<g ${i%3?'':G}>${star(150+75*Math.cos(a),210+75*Math.sin(a),5.5)}</g>`}
      return d;
    case 'star': return `${star(150,200,130,.62)}${star(150,200,96,.62)}<circle cx="150" cy="200" r="56"/><g ${G}>${star(150,200,16)}</g>`;
    case 'crescent': return `${moon(150,200,110)}<g ${G}>${star(176,200,24)}</g>${star(60,92,6)}${star(246,112,9)}`;
    case 'girih': return `${star(150,200,120,.7)}<circle cx="150" cy="200" r="84"/>${star(150,200,60,.7)}<g ${G}>${star(150,200,12)}</g>`;
  }
  return '';
}
// Drawn in currentColor so it takes the colour of whatever card it sits on.
function art(type, tone, gem='turq', o={}){
  const g = GEM[gem] || gem, id = 'pt'+(uid++), s = o.s || 1.1;
  return `<svg class="art" viewBox="0 40 300 330" preserveAspectRatio="xMidYMid slice" aria-hidden="true">`+
    `<defs><pattern id="${id}" width="46" height="46" patternUnits="userSpaceOnUse"><g fill="none" stroke="currentColor" stroke-width=".7">${star(23,23,15,.62)}<circle cx="23" cy="23" r="3.5"/></g></pattern></defs>`+
    `<rect y="-40" width="300" height="480" fill="url(#${id})" opacity="${o.pat ?? .13}"/>`+
    `<g fill="none" stroke="currentColor" stroke-width="${o.sw || 1.6}" stroke-linecap="round" transform="translate(150 205) scale(${s}) translate(-150 -205)">${draw(type,`fill="${g}" stroke="currentColor" stroke-width=".8"`)}</g></svg>`;
}
// Suzani medallion: rings of petals, beads and a stitched circle. Groups r1–r3 bloom when clicked.
const S8 = (x,y,r) => { let p=''; for(let i=0;i<16;i++){const a=i*Math.PI/8-Math.PI/2,R=i%2?r*.5:r;p+=(i?'L':'M')+(x+R*Math.cos(a)).toFixed(1)+' '+(y+R*Math.sin(a)).toFixed(1)} return p+'Z'; };
function medal(){
  const ring = (n,R,a,b,c) => Array.from({length:n},(_,i)=>`<ellipse class="${c}" cx="0" cy="${-R}" rx="${a}" ry="${b}" transform="rotate(${i*360/n})"/>`).join('');
  const dots = (n,R,c,r=2.2) => Array.from({length:n},(_,i)=>{const a=i*2*Math.PI/n;return `<circle class="${c}" cx="${(R*Math.cos(a)).toFixed(1)}" cy="${(R*Math.sin(a)).toFixed(1)}" r="${r}"/>`}).join('');
  return `<svg class="md" viewBox="-100 -100 200 200" aria-hidden="true"><circle r="99" class="s1"/><circle r="93" class="stc"/><g class="r1">${ring(12,72,10,20,'s2')}${dots(16,86,'sbd',2.4)}</g><circle r="56" class="sb"/><g class="r2">${dots(24,64,'sbd',2)}${ring(8,38,8,15,'s3')}</g><circle r="22" class="s1"/><g class="r3"><path class="s2" d="${S8(0,0,14)}"/></g><circle r="4" class="sb"/></svg>`;
}

/* ---------- rendering ---------- */
const src = (p, i) => (p._img && p._img[i]) ? ` data-src="${esc(p._img[i])}"` : '';
const media = (p, i=0, cls='') => `<div class="media${cls}" data-slot="${p.id}${i?'b':''}" data-prod${src(p,i)}>${art(p.type,p.tone,p.gem,i?{s:1.7,pat:.06}:{})}</div>`;
const STK = {A:[[78,27,-8],[91,55,7],[72,73,-5]], B:[[9,28,-10],[90,24,8],[7,70,6],[92,66,-7],[17,93,4],[80,93,-4]], m:[[20,44,-8],[51,56,6],[81,42,-5]]};
function renderHero(){
  const h = $('#hero'), tp = S.template === 'B' ? 'B' : 'A';
  h.className = 'hero t' + tp;
  $$('.med-spin', h).forEach(m => { if (!m.firstChild) m.innerHTML = medal(); });
  const pos = small() ? STK.m : STK[tp], list = [...prods().filter(p=>p.sticker), ...prods().filter(p=>!p.sticker)].filter(p=>!soldOut(p)).slice(0, pos.length);
  $('#stickers').innerHTML = list.map((p,i)=>`<div class="stk ${kOf(p)}" data-stk="${p.id}" style="left:${pos[i][0]}%;top:${pos[i][1]}%;--rz:${pos[i][2]}deg;--i:${i}" role="button" tabindex="0" aria-label="${esc(pn(p))}"><span class="stk-in">${media(p)}<span class="tg">${price(p.price)}</span><b>${esc(pn(p))}</b></span></div>`).join('');
  h.dataset.mode = small() ? 'm' : tp;
}
function card(p){
  const so = soldOut(p), alt = p._img?.length ? (p._img[1] ? media(p,1,' alt') : '') : '';
  const sub = [p.stone, p.material].filter(Boolean).join(' · ');
  return `<article class="card reveal ${kOf(p)}${so?' sold':''}" data-id="${p.id}" data-cat="${p.cat}"><div class="card-media" data-qv="${p.id}">${media(p)}${alt}`+
  `${so?`<span class="tag">${t('soldout','SOLD OUT')}</span>`:p.tag?`<span class="tag">${esc(tag(p.tag))}</span>`:''}<span class="tg">${priceHTML(p)}</span>`+
  `${so?'':`<button class="qadd" data-add="${p.id}" aria-label="${esc(t('add','ADD TO BAG'))}: ${esc(pn(p))}"><i></i></button>`}</div>`+
  `<div class="card-info"><h3>${esc(pn(p))}</h3>${sub?`<p>${esc(sub)}</p>`:''}</div></article>`;
}
let filter = 'all';
function renderGrid(){
  const g = $('#grid'), cols = small() ? [1,2] : [2,3,4];
  g.className = 'grid c-' + (S.card || 'stitched'); g.style.setProperty('--cols', S.cols);
  g.innerHTML = prods().map(card).join('');
  const cats = ['all',...new Set(prods().map(p=>p.cat))];
  $('#filters').innerHTML = cats.map(c=>`<button data-f="${c}">${esc(c==='all'?t('all','ALL'):t('cat.'+c, c.toUpperCase()))}</button>`).join('');
  $('#views').innerHTML = cols.map(n=>`<button data-cols="${n}" aria-label="${n} per row">${'<i></i>'.repeat(n)}</button>`).join('');
  applyFilter(filter, true);
  $$('#views button').forEach(b=>b.classList.toggle('on', +b.dataset.cols === (small() ? +(g.dataset.m||2) : S.cols)));
  $('#catList').innerHTML = CATS.map((c,i)=>`<li class="k${i%3+1}"><a href="#newin" data-filter="${c[0]}" data-cat-i="${i}"><span class="n">0${i+1}</span><span class="w">${esc(t('cat.'+c[0],c[1]))}</span><span class="c">${prods().filter(p=>p.cat===c[0]).length}</span></a></li>`).join('');
}
function applyFilter(f, quiet){
  filter = f;
  $$('#filters button').forEach(b=>b.classList.toggle('on', b.dataset.f === f));
  $$('#grid .card').forEach(c=>c.classList.toggle('hide', f !== 'all' && c.dataset.cat !== f));
  if (!quiet) $$('#grid .card:not(.hide)').forEach((c,i)=>{c.classList.remove('in');setTimeout(()=>c.classList.add('in'),30+i*60)});
}
// Splits a heading into letters that spring on hover. Skipped while the Studio edits text.
function split(el){
  if (document.body.classList.contains('text-edit')) return;
  const s = el.textContent; let n = +(el.dataset.n0 || 0);
  el.innerHTML = `<span class="sr">${esc(s)}</span>` + s.split(/(\s+)/).map(w => /^\s+$/.test(w) ? ' ' : w ? `<span class="wd" aria-hidden="true">${[...w].map(ch => `<i style="--i:${n++}">${esc(ch)}</i>`).join('')}</span>` : '').join('');
}
function applyTexts(){
  const own = S.texts[LANG] || {};
  $$('[data-edit]').forEach(el=>{ if (el.dataset.def == null) el.dataset.def = el.textContent; const k = el.dataset.edit;
    el.textContent = own[k] ?? (LANG === 'en' ? el.dataset.def : (L[LANG]?.[k] ?? el.dataset.def)); });
  $$('[data-i18n]').forEach(el=>{ if (el.dataset.def == null) el.dataset.def = el.textContent; el.textContent = LANG === 'en' ? el.dataset.def : t(el.dataset.i18n, el.dataset.def); });
  $$('[data-i18n-ph]').forEach(el=>{ if (el.dataset.def == null) el.dataset.def = el.placeholder; el.placeholder = LANG === 'en' ? el.dataset.def : t(el.dataset.i18nPh, el.dataset.def); });
  $$('.mq-track').forEach(mq => { const first = mq.firstElementChild;
    $$('span:not(:first-child)', mq).forEach(n=>n.remove());
    for (let i=0;i<3;i++){const c=document.createElement('span');c.textContent=first.textContent;c.setAttribute('aria-hidden','true');mq.append(c)} });
  let n = 0; $$('.h1 .split').forEach(el => { el.dataset.n0 = n; n += el.textContent.length; split(el); });
  openNow();
}
function applyImages(){
  $$('.media[data-slot]').forEach(m=>{const src=(!m.hasAttribute('data-prod')&&S.images[m.dataset.slot])||m.dataset.src||S.images[m.dataset.slot];m.classList.toggle('has-img',!!src);m.style.backgroundImage=src?`url("${src}")`:''});
}
function applyStyle(){
  const r = document.documentElement.style, b = document.body, P = PALETTES[S.palette] || PALETTES.pomegranate;
  for (const k of ['bg','bg2','ink','mut']) r.setProperty('--'+k, P[k]);
  for (const k of ['a1','a2','a3']) r.setProperty('--'+k, S[k] || P[k]);
  r.setProperty('--dk', P.dark ? P.bg : P.ink); r.setProperty('--lt', P.dark ? P.ink : P.bg);
  r.setProperty('--line', `color-mix(in srgb,${P.ink} 14%,transparent)`);
  b.dataset.theme = P.dark ? 'dark' : 'light';
  r.setProperty('--display', `'${S.display}','Playfair Display',serif`);
  r.setProperty('--dw', FONTW[S.display] ?? 800);
  r.setProperty('--r', S.radius + 'px');
  r.setProperty('--ls-logo', (S.logoLs/100) + 'em');
  b.classList.toggle('still', (S.motion ?? 1) == 0);
  $('.ribbons').classList.toggle('single', S.ribbons === 'single');
  document.documentElement.lang = LANG;
  $$('.langs').forEach(g=>g.innerHTML = Object.keys(L.LANGS).map(c=>`<button data-lang="${c}" class="${c===LANG?'on':''}" title="${L.LANGS[c]}" aria-pressed="${c===LANG}">${g.classList.contains('big')?L.LANGS[c]:c.toUpperCase()}</button>`).join(''));
  $$('[data-brand]').forEach(e=>e.textContent = S.brand);
  const fm = $('.ftr-mark'); fm.innerHTML = [...S.brand].map(c=>`<i>${esc(c)}</i>`).join('');
  $('meta[name=theme-color]').content = P.bg;
  const main = $('#main');
  S.order.forEach(id=>{const s=$(`[data-section="${id}"]`); if (s){main.append(s); s.hidden = S.hidden.includes(id);}});
  $$('[data-currency]').forEach(sel=>{sel.innerHTML=Object.keys(CUR).map(c=>`<option ${c===S.currency?'selected':''}>${c}</option>`).join('')});
}
function renderAll(){
  applyStyle(); renderHero(); renderGrid(); applyTexts(); applyImages(); renderBag(); applyShop(); observe(); onScroll();
  const bm = $('#bigMed'); if (!bm.firstChild) bm.innerHTML = medal();
  document.dispatchEvent(new CustomEvent('app:render'));
}
function applyShop(){
  const q = encodeURIComponent(SHOP.map || 'Sitorai Mohi-Khosa Palace, Bukhara');
  const fr = $('.visit-map iframe'), src = `https://www.google.com/maps?q=${q}&z=${SHOP.zoom || 14}&output=embed`;
  if (fr && fr.getAttribute('src') !== src) fr.setAttribute('src', src);
  const dir = $('.visit-card a.btn[href*="maps"]'); if (dir) dir.href = `https://www.google.com/maps/dir/?api=1&destination=${q}`;
  const links = {Instagram: SHOP.instagram && (/^https?:/.test(SHOP.instagram) ? SHOP.instagram : 'https://instagram.com/' + SHOP.instagram.replace(/^@/, '')),
    Telegram: tgUser() && 'https://t.me/' + tgUser(), WhatsApp: waNum() && 'https://wa.me/' + waNum()};
  $$('.ftr-cols a').forEach(a => { const k = a.dataset.net || a.dataset.soon; if (!(k in links)) return; a.dataset.net = k;
    if (links[k]){ a.href = links[k]; a.target = '_blank'; a.rel = 'noopener'; delete a.dataset.soon; } else { a.href = '#'; a.removeAttribute('target'); a.dataset.soon = k; } });
}
function openNow(){
  const el = $('#openNow'); if (!el) return;
  const hm = v => { const m = /^(\d{1,2}):(\d{2})/.exec(v || ''); return m ? +m[1] + m[2]/60 : null; };
  const o = SHOP.open || '09:00', c = SHOP.close || '19:00', ho = hm(o) ?? 9, hc = hm(c) ?? 19;
  const d = new Date(Date.now() + (new Date().getTimezoneOffset() + 300) * 60000), h = d.getHours() + d.getMinutes()/60; // Bukhara is UTC+5
  const off = (SHOP.closedDays || []).includes(d.getDay()), open = !off && h >= ho && h < hc;
  el.classList.toggle('yes', open);
  el.textContent = open ? t('open.yes','Open now · closes at 19:00').replace(/\d{1,2}:\d{2}/, c) : t('open.no','Closed now · opens at 9:00').replace(/\d{1,2}:\d{2}/, o.replace(/^0/, ''));
}

/* ---------- bag ---------- */
function renderBag(){
  const n = bag.reduce((a,i)=>a+i.qty,0), tot = bag.reduce((a,i)=>a+(byId(i.id)?.price||0)*i.qty,0);
  $('#bagCount').textContent = n; $('#bagN').textContent = n; $('#bagTotal').textContent = price(tot);
  $('#bagList').innerHTML = bag.length ? bag.map((i,k)=>{const p=byId(i.id); if(!p) return ''; return `<div class="bag-item"><div class="th ${kOf(p)}">${media(p)}</div><div><div class="nm"><span>${esc(pn(p))}</span><span>${price(p.price*i.qty)}</span></div><div class="meta">${i.size?t('size','SIZE')+' '+esc(i.size):t('onesize','ONE SIZE')} · ${t('silver','925 SILVER')}</div><div class="qty"><button data-q="${k}" data-d="-1" aria-label="−">−</button><span>${i.qty}</span><button data-q="${k}" data-d="1" aria-label="+">+</button></div><button class="rm" data-rm="${k}">${t('remove','REMOVE')}</button></div></div>`}).join('')
    : `<p class="bag-empty">${t('empty','YOUR BAG IS EMPTY')}</p>`;
  $('#checkout').disabled = !bag.length;
  applyImages();
}
function bump(){ const b = $('#bagOpen'); b.classList.remove('bump'); void b.offsetWidth; b.classList.add('bump'); }
// A copy of the piece flies from where it was picked into the bag button.
function fly(from, p){
  const to = $('#bagOpen').getBoundingClientRect(), r = from?.getBoundingClientRect();
  if (!r || !r.width || !motion()) return bump();
  const f = document.createElement('div'); f.className = 'fly ' + kOf(p);
  const sz = Math.min(r.width, r.height, 260);
  Object.assign(f.style, {left:(r.left + r.width/2 - sz/2)+'px', top:(r.top + r.height/2 - sz/2)+'px', width:sz+'px', height:sz+'px'});
  f.innerHTML = media(p); document.body.append(f); applyImages();
  const dx = to.left + to.width/2 - (r.left + r.width/2), dy = to.top + to.height/2 - (r.top + r.height/2);
  f.animate([{transform:'translate(0,0) scale(1) rotate(0)',opacity:1},{transform:`translate(${dx*.55}px,${dy*.55 - 120}px) scale(.55) rotate(-14deg)`,opacity:1,offset:.55},{transform:`translate(${dx}px,${dy}px) scale(.08) rotate(30deg)`,opacity:.4}],
    {duration:850,easing:'cubic-bezier(.5,0,.3,1)'}).onfinish = () => { f.remove(); bump(); };
}
function add(id, size, from){
  const p = byId(id); if (!p) return;
  if (soldOut(p)) return toast(t('soldout','SOLD OUT'));
  if (p.sizes?.length && !size) return openQV(id);
  const ex = bag.find(i=>i.id===id && i.size===size), have = bag.filter(i=>i.id===id).reduce((a,i)=>a+i.qty,0);
  if (p.stock != null && p.stock !== '' && have >= +p.stock) return toast(t('left','ONLY {n} LEFT').replace('{n}', p.stock));
  ex ? ex.qty++ : bag.push({id,size,qty:1});
  saveBag(); renderBag(); fly(from, p);
  toast(`${pn(p)} — ${t('added','ADDED TO BAG')}`);
}

/* ---------- overlays ---------- */
let openEl = null;
function open(el){ close(); openEl = el; el.classList.add('open'); el.setAttribute('aria-hidden','false'); document.body.classList.add('lock'); if (el.id!=='qv') $('#scrim').classList.add('on'); }
function close(){
  if (!openEl) return;
  openEl.classList.remove('open'); openEl.setAttribute('aria-hidden','true');
  if (openEl.id === 'menu') $('#burger').setAttribute('aria-expanded','false');
  openEl = null; document.body.classList.remove('lock'); $('#scrim').classList.remove('on');
}
function openQV(id){
  const p = byId(id); if (!p) return; let size = null, cur = 0;
  const imgs = p._img?.length ? p._img : [null], so = soldOut(p), low = !so && p.stock !== '' && p.stock != null && +p.stock <= (SHOP.lowStock ?? 2);
  $('#qvMedia').className = 'qv-media ' + kOf(p);
  const show = i => { cur = (i + imgs.length) % imgs.length; const u = imgs[cur];
    $('#qvMedia').innerHTML = `<div class="media" data-slot="${p.id}" data-prod${u?` data-src="${esc(u)}"`:''}>${art(p.type,p.tone,p.gem,{s:1.2})}</div>` +
      (imgs.length > 1 ? `<div class="qv-dots">${imgs.map((x,k)=>`<button data-img="${k}" class="${k===cur?'on':''}" aria-label="${k+1}"></button>`).join('')}</div><button class="qv-arr l" data-img="${cur-1}" aria-label="Previous">←</button><button class="qv-arr r" data-img="${cur+1}" aria-label="Next">→</button>` : '');
    applyImages(); };
  show(0);
  $('#qvInfo').innerHTML = `${p.tag&&!so?`<span class="kicker">${esc(tag(p.tag))}</span>`:''}<h2>${esc(pn(p))}</h2><span class="price">${priceHTML(p)}</span><p class="desc">${esc(pdsc(p))}</p>`+
    ((p.material||p.stone)?`<dl class="spec">${p.material?`<div><dt>${t('material','MATERIAL')}</dt><dd>${esc(p.material)}</dd></div>`:''}${p.stone?`<div><dt>${t('stone','STONE')}</dt><dd>${esc(p.stone)}</dd></div>`:''}</dl>`:'')+
    (p.sizes?.length?`<div><p class="kicker" style="margin-bottom:10px">${t('size','SIZE')}</p><div class="sizes">${p.sizes.map(z=>`<button data-size="${esc(z)}">${esc(z)}</button>`).join('')}</div></div>`:`<p class="kicker">${t('onesize','ONE SIZE')}</p>`)+
    (low?`<p class="low">${t('left','ONLY {n} LEFT').replace('{n}',p.stock)}</p>`:'')+
    `<button class="btn full" id="qvAdd" ${so?'disabled':''}>${so?t('soldout','SOLD OUT'):p.sizes?.length?t('select','SELECT A SIZE'):t('add','ADD TO BAG')}</button>`+
    `<div class="acc"><details><summary>${t('acc.care','MATERIALS & CARE')}</summary><p>${t('acc.care.t')}</p></details><details><summary>${t('acc.ship','SHIPPING & GIFTING')}</summary><p>${t('acc.ship.t')}</p></details></div>`;
  open($('#qv'));
  $('#qvMedia').onclick = e => { const b = e.target.closest('[data-img]'); if (b){ e.stopPropagation(); show(+b.dataset.img); } else if (!document.body.classList.contains('img-edit')) $('#qvMedia').classList.toggle('zoom'); };
  $('#qv').onkeydown = e => { if (imgs.length > 1 && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) show(cur + (e.key === 'ArrowRight' ? 1 : -1)); };
  $('#qvInfo').onclick = e => {
    const sb = e.target.closest('[data-size]');
    if (sb){ size = sb.dataset.size; $$('.sizes button').forEach(b=>b.classList.toggle('on', b===sb)); $('#qvAdd').textContent = t('add','ADD TO BAG'); }
    if (e.target.id === 'qvAdd'){ if (p.sizes?.length && !size){ const z=$('.sizes'); z.classList.remove('shake'); void z.offsetWidth; z.classList.add('shake'); return; }
      const m = $('#qvMedia'); $('#qvMedia').classList.remove('zoom'); add(p.id,size,m); close(); }
  };
  $('#qv .x').focus();
}
let tt;
function toast(msg){ const el=$('#toast'); el.textContent=msg; el.classList.add('on'); clearTimeout(tt); tt=setTimeout(()=>el.classList.remove('on'),2400); }

/* ---------- search ---------- */
function search(q){
  q = q.trim().toLowerCase();
  const hay = p => [p.name,p.cat,p.gem,p.stone,p.material,p.desc,p.sku,t('cat.'+p.cat),...Object.values(p.tr||{}).flatMap(x=>[x.name,x.desc])].join(' ').toLowerCase();
  const r = q ? prods().filter(p=>hay(p).includes(q)) : prods();
  $('#qres').innerHTML = r.length ? r.map(card).join('') : `<p class="search-none">${t('q.none','NO RESULTS FOR')} “${esc(q)}”</p>`;
  $('#qres').style.setProperty('--cols', small() ? 2 : 4);
  $$('#qres .card').forEach(c=>c.classList.add('in')); applyImages();
}

/* ---------- scroll ---------- */
let io;
function observe(){
  io?.disconnect();
  io = new IntersectionObserver(es=>es.forEach(e=>{ if (e.isIntersecting){ e.target.classList.add('in'); if (e.target.matches('.facts')) countUp(e.target); } }),{threshold:.15});
  $$('.reveal,.facts').forEach(el=>io.observe(el));
}
function countUp(el){ if (el.dataset.done) return; el.dataset.done=1; $$('[data-count]',el).forEach(d=>{const to=+d.dataset.count,from=to>1000?to-60:0,t0=performance.now();const f=n=>{const k=Math.min(1,(n-t0)/1400),e=1-Math.pow(1-k,3);d.textContent=Math.round(from+(to-from)*e);if(k<1)requestAnimationFrame(f)};requestAnimationFrame(f)}); }
let ticking = false;
function onScroll(){
  if (ticking) return; ticking = true;
  requestAnimationFrame(()=>{
    ticking = false;
    const y = scrollY;
    $('#hdr').classList.toggle('small', y > 30);
    if (motion() && y < innerHeight * 1.5) $$('.med .md-rot').forEach((m,i)=>m.style.setProperty('--rot', (y * (i%2 ? -.12 : .08)) + 'deg'));
  });
}

/* ---------- playful bits ---------- */
// Hero medallions drift with the pointer; a click makes one bloom and change colour.
function bindHero(){
  const h = $('#hero'); let raf;
  h.addEventListener('pointermove', e => {
    if (!fine.matches || !motion()) return;
    const r = h.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
    cancelAnimationFrame(raf); raf = requestAnimationFrame(()=>$$('.med', h).forEach(m=>{ const d = +m.dataset.depth; m.style.transform = `translate(${x*d}px,${y*d}px)`; }));
  });
  h.addEventListener('pointerleave', () => $$('.med', h).forEach(m=>m.style.transform=''));
  $$('.med', h).forEach(m => m.addEventListener('click', () => {
    m.classList.toggle('bloom'); m.dataset.c = ((+m.dataset.c || 0) + 1) % 3;
    const rp = document.createElement('span'); rp.className = 'ripple'; m.append(rp); setTimeout(()=>rp.remove(), 950);
  }));
  // stickers: pick a product up and move it; a tap without moving opens it
  let drag = null, z = 10;
  h.addEventListener('pointerdown', e => {
    const s = e.target.closest('.stk'); if (!s || e.button > 0) return;
    const box = $('#stickers').getBoundingClientRect();
    drag = {s, x0:e.clientX, y0:e.clientY, l:parseFloat(s.style.left), t:parseFloat(s.style.top), box, moved:false, vx:0, lx:e.clientX, rz:parseFloat(s.style.getPropertyValue('--rz'))||0};
    s.setPointerCapture(e.pointerId); s.style.zIndex = ++z;
  });
  h.addEventListener('pointermove', e => {
    if (!drag) return; const d = drag, dx = e.clientX - d.x0, dy = e.clientY - d.y0;
    if (!d.moved && Math.hypot(dx,dy) < 6) return;
    if (!d.moved){ d.moved = true; d.s.classList.add('drag'); d.s.style.animation = 'none'; }
    d.vx = d.vx * .7 + (e.clientX - d.lx) * .3; d.lx = e.clientX;
    d.s.style.left = Math.max(2, Math.min(98, d.l + dx / d.box.width * 100)) + '%';
    d.s.style.top = Math.max(4, Math.min(96, d.t + dy / d.box.height * 100)) + '%';
    d.s.style.setProperty('--rz', (d.rz + Math.max(-25, Math.min(25, d.vx * 1.6))) + 'deg');
  });
  const up = () => {
    if (!drag) return; const d = drag; drag = null; d.s.classList.remove('drag');
    if (d.moved) d.s.style.setProperty('--rz', (d.rz + (Math.random()*10-5)).toFixed(1) + 'deg');
    else if (!document.body.classList.contains('img-edit')) openQV(d.s.dataset.stk);
  };
  h.addEventListener('pointerup', up); h.addEventListener('pointercancel', up);
  h.addEventListener('keydown', e => { const s = e.target.closest('.stk'); if (s && (e.key === 'Enter' || e.key === ' ')){ e.preventDefault(); openQV(s.dataset.stk); } });
}
// Story medallion: drag it round like a wheel; it keeps turning and slows down.
function bindSpinner(){
  const sp = $('#spinner'), m = $('#bigMed'); let rot = 0, v = .04, drag = null, vis = false, raf = null;
  const ang = e => { const r = sp.getBoundingClientRect(); return Math.atan2(e.clientY - r.top - r.height/2, e.clientX - r.left - r.width/2) * 180 / Math.PI; };
  const loop = () => { raf = null; if (!vis) return;
    if (!drag){ v += ((motion() ? .04 : 0) - v) * .02; rot += v; }
    m.style.setProperty('--rot', rot + 'deg'); raf = requestAnimationFrame(loop); };
  new IntersectionObserver(es => { vis = es[0].isIntersecting; if (vis && !raf) loop(); }).observe(sp);
  sp.addEventListener('pointerdown', e => { drag = {a:ang(e), t:performance.now()}; sp.setPointerCapture(e.pointerId); sp.classList.add('drag','used'); v = 0; });
  sp.addEventListener('pointermove', e => { if (!drag) return; const a = ang(e), now = performance.now(); let d = a - drag.a; if (d > 180) d -= 360; if (d < -180) d += 360;
    rot += d; v = d / Math.max(8, now - drag.t) * 16; drag = {a, t:now}; });
  const up = () => { if (!drag) return; drag = null; sp.classList.remove('drag'); v = Math.max(-30, Math.min(30, v)); };
  sp.addEventListener('pointerup', up); sp.addEventListener('pointercancel', up);
}
// Cards lean towards the pointer.
function bindTilt(){
  const g = $('#grid');
  g.addEventListener('pointermove', e => {
    if (!fine.matches || !motion()) return; const c = e.target.closest('.card.in'); if (!c) return;
    const r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
    c.classList.add('tilting'); c.style.transform = `perspective(1000px) rotateY(${x*9}deg) rotateX(${-y*9}deg) translateY(-6px)`;
  });
  g.addEventListener('pointerout', e => { const c = e.target.closest('.card'); if (c && !c.contains(e.relatedTarget)){ c.classList.remove('tilting'); c.style.transform = ''; } });
}
function confetti(from){
  if (!motion()) return; const r = from.getBoundingClientRect(), cs = getComputedStyle(document.documentElement), cols = ['--a1','--a2','--a3','--ink'].map(v=>cs.getPropertyValue(v).trim());
  for (let i=0;i<46;i++){
    const c = document.createElement('i'); c.className = 'confetti'; c.style.background = cols[i%4]; if (i%3===0) c.style.borderRadius = '50%';
    document.body.append(c);
    const x = r.left + r.width/2, y = r.top + r.height/2, a = Math.random()*Math.PI - Math.PI, sp = 140 + Math.random()*260, dx = Math.cos(a)*sp, dy = Math.sin(a)*sp;
    c.animate([{transform:`translate(${x}px,${y}px) rotate(0)`,opacity:1},{transform:`translate(${x+dx}px,${y+dy}px) rotate(${Math.random()*720}deg)`,opacity:1,offset:.5},{transform:`translate(${x+dx*1.3}px,${y+dy+300}px) rotate(${Math.random()*1080}deg)`,opacity:0}],
      {duration:1400+Math.random()*800,easing:'cubic-bezier(.2,.6,.4,1)'}).onfinish = () => c.remove();
  }
}

/* ---------- events ---------- */
function bind(){
  addEventListener('scroll', onScroll, {passive:true});
  let mode = small();
  addEventListener('resize', () => { onScroll(); if (small() !== mode){ mode = small(); renderHero(); renderGrid(); applyImages(); observe(); } });
  $('#burger').onclick = () => { const m=$('#menu'); if (m.classList.contains('open')) return close(); open(m); $('#burger').setAttribute('aria-expanded','true'); };
  $('#scrim').onclick = close;
  $('#searchOpen').onclick = () => { open($('#search')); $('#scrim').classList.remove('on'); search($('#q').value); setTimeout(()=>$('#q').focus(),300); };
  $('#q').oninput = e => search(e.target.value);
  $('.search-tags').onclick = e => { if (e.target.tagName==='BUTTON'){ $('#q').value = e.target.textContent; search(e.target.textContent); } };
  $('#bagOpen').onclick = () => open($('#bag'));
  $('#checkout').onclick = () => { if (!bag.length) return; $('#bag').classList.add('co-on'); renderCheckout(); setTimeout(()=>$('#coName').focus(), 350); };
  $('#coBack').onclick = () => $('#bag').classList.remove('co-on');
  $('#co').onsubmit = e => e.preventDefault();
  $('#coBtns').onclick = e => { const b = e.target.closest('[data-send]'); if (b) sendOrder(b.dataset.send); };
  addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
  $$('.menu-tabs button').forEach(b=>b.onclick=()=>{ $$('.menu-tabs button').forEach(x=>x.classList.toggle('on',x===b)); $$('.menu-panel').forEach(p=>p.classList.toggle('on',p.dataset.panel===b.dataset.tab)); });
  $('#qvMedia').addEventListener('mousemove', e => { const m=$('#qvMedia'),r=m.getBoundingClientRect(),md=$('.media',m); if(md) md.style.transformOrigin=`${(e.clientX-r.left)/r.width*100}% ${(e.clientY-r.top)/r.height*100}%`; });

  document.addEventListener('click', e => {
    const tg = e.target;
    if (tg.closest('[data-close]')) return close();
    if (document.body.classList.contains('text-edit') && tg.closest('[contenteditable]')) return e.preventDefault();
    const a = tg.closest('[data-add]'); if (a){ e.stopPropagation(); return add(a.dataset.add, null, a.closest('.card-media')); }
    const qv = tg.closest('[data-qv]'); if (qv && !document.body.classList.contains('img-edit')) return openQV(qv.dataset.qv);
    const f = tg.closest('[data-f]'); if (f) return applyFilter(f.dataset.f);
    const fl = tg.closest('[data-filter]'); if (fl){ close(); applyFilter(fl.dataset.filter); }
    const v = tg.closest('[data-cols]');
    if (v){ const g=$('#grid'), n=+v.dataset.cols; if (small()) g.dataset.m = n; else { S.cols = n; g.style.setProperty('--cols', n); save(); }
      $$('#views button').forEach(b=>b.classList.toggle('on',b===v)); document.dispatchEvent(new CustomEvent('app:render')); return; }
    const q = tg.closest('[data-q]'); if (q){ const i=bag[+q.dataset.q]; i.qty += +q.dataset.d; if (i.qty<1) bag.splice(+q.dataset.q,1); saveBag(); renderBag(); }
    const rm = tg.closest('[data-rm]'); if (rm){ bag.splice(+rm.dataset.rm,1); saveBag(); renderBag(); }
    const soon = tg.closest('[data-soon]'); if (soon){ e.preventDefault(); toast((soon.textContent || soon.dataset.soon) + ' — ' + t('soon','COMING SOON')); }
    if (tg.closest('.menu a[href^="#"]')) close();
  });
  document.addEventListener('change', e => { if (e.target.matches('[data-currency]')){ S.currency = e.target.value; save(); renderAll(); } });

  // category rows: a round preview of the craft follows the cursor
  const cf = $('#catFloat'); let cx=0,cy=0,fx=0,fy=0,raf;
  const loop=()=>{fx+=(cx-fx)*.18;fy+=(cy-fy)*.18;cf.style.left=fx+'px';cf.style.top=fy+'px';raf=requestAnimationFrame(loop)};
  $('#catList').addEventListener('mousemove', e => { cx=e.clientX; cy=e.clientY; const a=e.target.closest('[data-cat-i]');
    if (a && cf.dataset.i !== a.dataset.catI){ const c=CATS[a.dataset.catI]; cf.dataset.i=a.dataset.catI; cf.className='cat-float on k'+(+a.dataset.catI%3+1); cf.innerHTML=art(c[2],null,c[3],{s:1.1}); }
    if (!raf){ fx=cx; fy=cy; loop(); } cf.classList.toggle('on', !!a); });
  $('#catList').addEventListener('mouseleave', () => { cf.classList.remove('on'); cancelAnimationFrame(raf); raf=null; });

  $('#newsForm').onsubmit = e => {
    e.preventDefault();
    const em=$('#newsEmail'), ok=$('#newsOk'), m=$('.form-msg'), good=/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em.value);
    em.parentElement.classList.toggle('err',!good); ok.parentElement.classList.toggle('err',!ok.checked);
    m.textContent = !good ? t('n.bad','Please enter a valid e-mail.') : !ok.checked ? t('n.priv','Please accept the privacy statement.') : t('n.ok','Thank you — your first postcard is on its way.');
    if (good && ok.checked){ confetti(e.target.querySelector('.btn')); e.target.reset(); }
  };
  $('#yr').textContent = new Date().getFullYear();
  bindHero(); bindSpinner(); bindTilt();
  setInterval(openNow, 60000);
}

/* ---------- checkout: send the order to the boutique by WhatsApp or Telegram ---------- */
let ref = '';
const waNum = () => (SHOP.whatsapp||'').replace(/\D/g,''), tgUser = () => (SHOP.telegram||'').trim().replace(/^@/,'').replace(/^https?:\/\/t\.me\//,'');
function renderCheckout(){
  ref = ref || 'SIT-' + Date.now().toString(36).slice(-5).toUpperCase();
  const tot = bag.reduce((a,i)=>a+(byId(i.id)?.price||0)*i.qty,0);
  $('#coSum').innerHTML = bag.map(i=>{const p=byId(i.id); return p?`<div><span>${i.qty} × ${esc(pn(p))}${i.size?' · '+esc(i.size):''}</span><span>${price(p.price*i.qty)}</span></div>`:''}).join('') + `<div class="tot"><span>${t('total','TOTAL')}</span><span>${price(tot)}</span></div><div class="ref"><span>${t('co.ref')}</span><span>${ref}</span></div>`;
  $('#coBtns').innerHTML = (waNum()?`<button type="button" class="btn full" data-send="wa">${t('co.wa')}</button>`:'') + (tgUser()?`<button type="button" class="btn ghost full" data-send="tg">${t('co.tg')}</button>`:'') + (!waNum()&&!tgUser()?`<p class="note">${t('co.none')}</p>`:'');
}
function orderText(){
  const tot = bag.reduce((a,i)=>a+(byId(i.id)?.price||0)*i.qty,0), when = $('#coWhen').value.trim();
  return [t('co.msg'), ...bag.map(i=>{const p=byId(i.id); return p?`• ${i.qty} × ${pn(p)}${p.sku?' ('+p.sku+')':''}${i.size?' — '+t('size','SIZE')+' '+i.size:''} — ${price(p.price*i.qty)}`:''}),
    `${t('total','TOTAL')}: ${price(tot)}`, `${t('co.ref')}: ${ref}`, `${t('co.from')}: ${$('#coName').value.trim()}`, when ? `${t('co.visit')}: ${when}` : ''].filter(Boolean).join('\n');
}
async function sendOrder(via){
  const n = $('#coName'); n.parentElement.classList.toggle('err', !n.value.trim());
  if (!n.value.trim()) return toast(t('co.need'));
  const msg = orderText();
  if (via === 'wa') window.open(`https://wa.me/${waNum()}?text=${encodeURIComponent(msg)}`, '_blank', 'noopener');
  else { try { await navigator.clipboard.writeText(msg); toast(t('co.copied')); } catch (e) {} window.open(`https://t.me/${tgUser()}`, '_blank', 'noopener'); }
}
function setLang(l){
  if (!L.LANGS[l]) return; LANG = l; try { localStorage.setItem('sitora.lang', l); } catch (e) {}
  renderAll(); if ($('#bag').classList.contains('co-on')) renderCheckout();
}

/* ---------- boot ---------- */
async function boot(){
  try { const r = await fetch('site-config.json', {cache:'no-store'}); if (r.ok){ const c = await r.json(); if (c.v === 2) Object.assign(base, c); else Object.assign(base, {texts:c.texts||{}, images:c.images||{}, currency:c.currency||'USD'}); } } catch (e) {}
  let own = {}; try { own = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) {}
  if (own.v !== 2 && Object.keys(own).length){ // settings saved by the earlier design: keep only text, images, sections and currency
    const tx = own.texts && Object.values(own.texts).some(v => typeof v === 'string') ? {en: own.texts} : (own.texts || {});
    for (const l in tx) OLD_KEYS.forEach(k => delete tx[l][k]);
    own = {texts:tx, images:own.images||{}, hidden:own.hidden||[], currency:own.currency||'USD', v:2};
  }
  S = Object.assign(structuredClone(base), own);
  try { bag = JSON.parse(localStorage.getItem(BAGKEY) || '[]'); } catch (e) { bag = []; }
  S.texts ||= {}; delete S.products;
  let saved = null; try { saved = localStorage.getItem('sitora.lang'); } catch (e) {}
  const qs = new URLSearchParams(location.search), nav = (navigator.language || 'en').slice(0,2);
  LANG = qs.get('lang') || saved || (L.LANGS[nav] ? nav : 'en'); if (!L.LANGS[LANG]) LANG = 'en';
  try { const c = await window.Store.catalog({live: qs.has('live')}); PRODUCTS = await window.Store.resolve(c.products || []); SHOP = c.shop || {}; SOURCE = c.source; DIRTY = c.source === 'draft' && (c.updated||0) > (c.publishedAt||0); }
  catch (e) { PRODUCTS = window.Store ? structuredClone(window.Store.DEFAULT_PRODUCTS) : []; }
  bag = bag.filter(i => byId(i.id));
  $('#draftbar').hidden = !DIRTY || qs.has('embed'); if (qs.has('embed')) document.body.classList.add('embed');
  bind(); renderAll();
  document.addEventListener('click', e => { const b = e.target.closest('[data-lang]'); if (b) setLang(b.dataset.lang); });
  const api = {get S(){return S}, set S(v){S=v}, base, D, get PRODUCTS(){return PRODUCTS}, CATS, CUR, PALETTES, save, renderAll, applyStyle, applyTexts, applyImages, renderGrid, renderHero, toast, art, prods, setLang, get lang(){return LANG}, get SHOP(){return SHOP}, set SHOP(v){SHOP=v}, FONTW, kOf, openNow, get LANGS(){return L.LANGS}}; window.App = Object.defineProperties(window.App || {}, Object.getOwnPropertyDescriptors(api));
  document.dispatchEvent(new CustomEvent('app:ready'));
}
boot();
})();
