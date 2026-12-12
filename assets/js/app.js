/* SITORA — site engine: data, art, rendering, interactions. Exposes window.App for the Studio. */
(() => {
'use strict';
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const KEY = 'sitora.v1', BAGKEY = 'sitora.bag';
const esc = s => String(s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));

/* ---------- data ---------- */
const TONES = {sand:['#ebe4d8','#7d6c55'],clay:['#d8c8b1','#5e4c36'],turq:['#2c6b6e','#d9eae5'],lapis:['#1b2a4a','#d9c79a'],ink:['#151515','#c9b68c'],ivory:['#f4efe7','#9a876b'],rose:['#e8d6cf','#7f5244']};
const ALT = {sand:'clay',clay:'sand',ivory:'sand',rose:'ivory',turq:'lapis',lapis:'ink',ink:'lapis'};
const GEM = {turq:'#3f8f8c',lapis:'#2a4b8d',coral:'#b6533f',gold:'#c9a45c',pearl:'#efe9de'};
let PRODUCTS = [], SHOP = {}, SOURCE = 'demo', DIRTY = false;
const SLIDES = [
  {k:'s1',kicker:'NEW COLLECTION',title:'STAR & MOON',sub:'Silver and lapis, inspired by the summer palace of the last Emir of Bukhara.',cta:'DISCOVER',href:'#newin',tone:'lapis',gem:'gold',motif:'star',dark:1},
  {k:'s2',kicker:'HANDMADE IN BUKHARA',title:'THE EMIR’S SILVER',sub:'Filigree cuffs and chains, worked by hand in our atelier.',cta:'SHOP BRACELETS',href:'#newin',filter:'bracelets',tone:'sand',gem:'gold',motif:'cuff'},
  {k:'s3',kicker:'TURQUOISE EDIT',title:'CARVED IN LIGHT',sub:'Eight-point stars and ganch patterns, mirrored in silver.',cta:'SHOP RINGS',href:'#newin',filter:'rings',tone:'turq',gem:'gold',motif:'girih',dark:1},
  {k:'s4',kicker:'VISIT THE BOUTIQUE',title:'AT THE PALACE GATE',sub:'Five minutes from Sitorai Mohi-Khosa. Open every day.',cta:'HOW TO FIND US',href:'#visit',tone:'ink',gem:'gold',motif:'crescent',dark:1}
];
const CATS = [['rings','RINGS','ring','sand','turq'],['earrings','EARRINGS','earrings','ivory','lapis'],['necklaces','NECKLACES','pendant','clay','lapis'],['bracelets','BRACELETS','cuff','sand','gold'],['gifts','BROOCHES & GIFTS','brooch','rose','turq']];
const CUR = {USD:[1,2],EUR:[.95,2],UZS:[12800,0]};
const D = {template:'A',grid:'clean',cols:4,header:'grand',theme:'white',accent:'#2c6b6e',display:'Bodoni Moda',brand:'SITORA',logoLs:-2,radius:0,currency:'USD',
  texts:{},images:{},order:['hero','marquee','newin','palace','categories','visit','newsletter'],hidden:[],products:null};

let base = structuredClone(D), S = structuredClone(D), bag = [];
const live = p => p.status !== 'draft' && p.status !== 'hidden';
const prods = () => PRODUCTS.filter(live).sort((a,b) => (b.featured?1:0) - (a.featured?1:0));
const byId = id => PRODUCTS.find(p => p.id === id);
const L = window.I18N || {LANGS:{en:'English'}};
let LANG = 'en';
const t = (k, d) => (L[LANG] && L[LANG][k]) ?? (L.en && L.en[k]) ?? d ?? k;
const pn = p => p.tr?.[LANG]?.name || p.name, pdsc = p => p.tr?.[LANG]?.desc || p.desc || '';
const tag = x => x ? t('tag.' + x, x) : '';
const soldOut = p => p.stock != null && p.stock !== '' && +p.stock <= 0;
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); return true; } catch (e) { toast('STORAGE FULL — USE A SMALLER IMAGE'); return false; } };
const saveBag = () => localStorage.setItem(BAGKEY, JSON.stringify(bag));
function price(n){const [r,d]=CUR[S.currency]||CUR.USD;let v=n*r;if(!d)v=Math.round(v/1000)*1000;return v.toLocaleString('en-US',{minimumFractionDigits:d,maximumFractionDigits:d}).replace(/,/g,d?',':' ')+' '+S.currency}

/* ---------- art (original line drawings in place of photography) ---------- */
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
      for (let t=.12,i=0;t<.89;t+=.04,i++){const x=(1-t)**2*40+2*(1-t)*t*150+t*t*260,y=(1-t)**2*40+2*(1-t)*t*400+t*t*40;d+=`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="5.5" ${i%2?'':G}/>`}
      return d + `<path d="M150 226v6"/><g ${G}>${star(150,250,18)}</g>${star(150,250,18)}`;
    case 'brooch':
      for (let i=0;i<9;i++){const a=-160+i*17.5,ex=150+62*Math.cos(rad(a)),ey=230+62*Math.sin(rad(a));d+=`<ellipse cx="${ex.toFixed(1)}" cy="${ey.toFixed(1)}" rx="11" ry="38" transform="rotate(${a+90} ${ex.toFixed(1)} ${ey.toFixed(1)})"/><circle cx="${(150+92*Math.cos(rad(a))).toFixed(1)}" cy="${(230+92*Math.sin(rad(a))).toFixed(1)}" r="5.5" ${G}/>`}
      return d + `<ellipse cx="150" cy="250" rx="15" ry="30"/><circle cx="150" cy="210" r="8"/><path d="M150 202v-12M146 192l4-2 4 2"/>`;
    case 'bangle':
      d = `<circle cx="150" cy="210" r="82"/><circle cx="150" cy="210" r="68"/>`;
      for (let i=0;i<12;i++){const a=rad(i*30);d+=`<g ${i%3?'':G}>${star(150+75*Math.cos(a),210+75*Math.sin(a),5.5)}</g>`}
      return d;
    case 'star': return `${star(150,200,130,.62)}${star(150,200,96,.62)}<circle cx="150" cy="200" r="56"/><circle cx="150" cy="200" r="150" stroke-dasharray="1 7"/><g ${G}>${star(150,200,16)}</g>`;
    case 'crescent': return `${moon(150,200,110)}<g ${G}>${star(176,200,24)}</g>${star(60,92,6)}${star(246,112,9)}${star(252,304,5)}${star(52,310,7)}`;
    case 'girih': return `${star(150,200,120,.7)}<circle cx="150" cy="200" r="84"/>${star(150,200,60,.7)}<g ${G}>${star(150,200,12)}</g>`;
  }
  return '';
}
function art(type, tone='sand', gem='turq', o={}){
  const [bg,st] = TONES[tone] || TONES.sand, g = GEM[gem] || gem, id = 'pt'+(uid++), W = o.wide ? 600 : 300, s = o.s || 1;
  return `<svg class="art" viewBox="0 0 ${W} 400" preserveAspectRatio="xMidYMid slice" aria-hidden="true" style="background:${bg};color:${st}">`+
    `<defs><pattern id="${id}" width="40" height="40" patternUnits="userSpaceOnUse"><g fill="none" stroke="currentColor" stroke-width=".5">${star(20,20,14,.62)}<circle cx="20" cy="20" r="4"/></g></pattern></defs>`+
    `<rect width="${W}" height="400" fill="url(#${id})" opacity="${o.pat ?? .1}"/>`+
    `<g fill="none" stroke="currentColor" stroke-width="${o.sw || 1.1}" stroke-linecap="round" transform="translate(${W/2} 200) scale(${s}) translate(-150 -200)">${draw(type,`fill="${g}" stroke="none"`)}</g></svg>`;
}

/* ---------- rendering ---------- */
function slideInner(s){
  return `<div class="media" data-slot="hero-${s.k}">${art(s.motif,s.tone,s.gem,{wide:1,s:1.3,pat:.2,sw:.8})}</div>`+
  `<div class="slide-txt"><p class="kicker" data-edit="${s.k}-k">${esc(s.kicker)}</p><h2 class="display" data-edit="${s.k}-t">${esc(s.title)}</h2><p class="sub" data-edit="${s.k}-s">${esc(s.sub)}</p><a class="cta" href="${s.href}" ${s.filter?`data-filter="${s.filter}"`:''} data-edit="${s.k}-c">${esc(s.cta)}</a></div>`;
}
function renderHero(){
  const h = $('#hero'), t = S.template, hd = s => `data-hdr="${s.dark?'dark':'light'}"`;
  h.className = 'hero t' + t;
  if (t === 'B') h.innerHTML = [[SLIDES[0],SLIDES[2]],[SLIDES[1],SLIDES[3]]].map(r=>`<div class="row">${r.map(s=>`<div class="tile in" ${hd(s)}>${slideInner(s)}</div>`).join('')}</div>`).join('');
  else if (t === 'C') h.innerHTML = `<div class="lb-head" data-hdr="light"><div><p class="kicker" data-edit="lb-k">LOOKBOOK · 2027</p><h2 class="display" data-edit="lb-t">STAR & MOON</h2></div><div class="lb-nav"><button data-lb="-1" aria-label="Previous">←</button><button data-lb="1" aria-label="Next">→</button></div></div>`+
    `<div class="lb-track">${SLIDES.map(s=>`<div class="card-lb in" ${hd(s)}>${slideInner(s)}</div>`).join('')}</div><div class="lb-bar"><span></span></div>`;
  else h.innerHTML = SLIDES.map((s,i)=>`<div class="slide" ${hd(s)} data-i="${i}">${slideInner(s)}<span class="slide-n">0${i+1} / 0${SLIDES.length}</span></div>`).join('') +
    `<nav class="dots off" aria-label="Slides">${SLIDES.map((s,i)=>`<button data-go="${i}" aria-label="Slide ${i+1}"></button>`).join('')}</nav>`;
  document.documentElement.classList.toggle('snap', t === 'A');
  if (t === 'C') bindRail();
}
const src = (p, i) => (p._img && p._img[i]) ? ` data-src="${esc(p._img[i])}"` : '';
function card(p){
  const so = soldOut(p), hover = p._img?.length ? (p._img[1] ? `<div class="media alt" data-slot="${p.id}b"${src(p,1)}></div>` : '') : `<div class="media alt" data-slot="${p.id}b">${art(p.type,ALT[p.tone]||'clay',p.gem,{s:1.7,pat:.06})}</div>`;
  return `<article class="card reveal${so?' sold':''}" data-id="${p.id}" data-cat="${p.cat}"><div class="card-media" data-qv="${p.id}">`+
  `<div class="media" data-slot="${p.id}" data-prod${src(p,0)}>${art(p.type,p.tone,p.gem)}</div>${hover}`+
  `${so?`<span class="tag">${t('soldout')}</span>`:p.tag?`<span class="tag">${esc(tag(p.tag))}</span>`:''}${so?'':`<button class="qadd" data-add="${p.id}" aria-label="${esc(t('add'))}: ${esc(pn(p))}"><i></i></button>`}</div>`+
  `<div class="card-info"><h3>${esc(pn(p))}</h3><span class="price">${p.compare>p.price?`<s>${price(p.compare)}</s> `:''}${price(p.price)}</span></div></article>`;
}
let filter = 'all';
function renderGrid(){
  const g = $('#grid');
  g.className = 'grid g-' + S.grid; g.style.setProperty('--cols', S.cols);
  g.innerHTML = prods().map(card).join('');
  const cats = ['all',...new Set(prods().map(p=>p.cat))];
  $('#filters').innerHTML = cats.map(c=>`<button data-f="${c}">${esc(c==='all'?t('all','ALL'):t('cat.'+c, c.toUpperCase()))}</button>`).join('');
  $('#views').innerHTML = [1,2,4,6].map(n=>`<button data-cols="${n}" aria-label="${n} per row">${'<i></i>'.repeat(n)}</button>`).join('');
  applyFilter(filter, true);
  $$('#views button').forEach(b=>b.classList.toggle('on', +b.dataset.cols === (matchMedia('(max-width:900px)').matches ? +(g.dataset.m||2) : S.cols)));
  $('#catList').innerHTML = CATS.map((c,i)=>`<li><a href="#newin" data-filter="${c[0]}" data-cat-i="${i}"><span class="n">0${i+1}</span><span class="w">${esc(t('cat.'+c[0],c[1]))}</span><span class="c">(${prods().filter(p=>p.cat===c[0]).length})</span></a></li>`).join('');
}
function applyFilter(f, quiet){
  filter = f;
  $$('#filters button').forEach(b=>b.classList.toggle('on', b.dataset.f === f));
  $$('#grid .card').forEach(c=>c.classList.toggle('hide', f !== 'all' && c.dataset.cat !== f));
  if (!quiet) $$('#grid .card:not(.hide)').forEach((c,i)=>{c.classList.remove('in');setTimeout(()=>c.classList.add('in'),30+i*50)});
}
function applyTexts(){
  const own = S.texts[LANG] || {};
  $$('[data-edit]').forEach(el=>{ if (el.dataset.def == null) el.dataset.def = el.textContent; const k = el.dataset.edit;
    el.textContent = own[k] ?? (LANG === 'en' ? el.dataset.def : (L[LANG]?.[k] ?? el.dataset.def)); });
  $$('[data-i18n]').forEach(el=>{ if (el.dataset.def == null) el.dataset.def = el.textContent; el.textContent = LANG === 'en' ? el.dataset.def : t(el.dataset.i18n, el.dataset.def); });
  $$('[data-i18n-ph]').forEach(el=>{ if (el.dataset.def == null) el.dataset.def = el.placeholder; el.placeholder = LANG === 'en' ? el.dataset.def : t(el.dataset.i18nPh, el.dataset.def); });
  const mq = $('.mq-track'), first = mq.firstElementChild;
  $$('span:not(:first-child)', mq).forEach(n=>n.remove());
  for (let i=0;i<3;i++){const c=document.createElement('span');c.textContent=first.textContent;c.setAttribute('aria-hidden','true');mq.append(c)}
}
function applyImages(){
  $$('.media[data-slot]').forEach(m=>{const src=(!m.hasAttribute('data-prod')&&S.images[m.dataset.slot])||m.dataset.src||S.images[m.dataset.slot];m.classList.toggle('has-img',!!src);m.style.backgroundImage=src?`url("${src}")`:''});
}
function applyStyle(){
  const r = document.documentElement.style, b = document.body;
  b.dataset.theme = S.theme;
  r.setProperty('--accent', S.accent);
  r.setProperty('--display', `'${S.display}',${S.display==='Inter'?'sans-serif':"'Playfair Display',serif"}`);
  document.documentElement.lang = LANG;
  $$('.langs').forEach(g=>g.innerHTML = Object.keys(L.LANGS).map(c=>`<button data-lang="${c}" class="${c===LANG?'on':''}" title="${L.LANGS[c]}" aria-pressed="${c===LANG}">${g.classList.contains('big')?L.LANGS[c]:c.toUpperCase()}</button>`).join(''));
  r.setProperty('--r', S.radius + 'px');
  r.setProperty('--ls-logo', (S.logoLs/100) + 'em');
  $('#hdr').classList.toggle('compact', S.header === 'compact');
  $$('[data-brand]').forEach(e=>e.textContent = S.brand);
  $('meta[name=theme-color]').content = getComputedStyle(b).getPropertyValue('--bg').trim() || '#fff';
  const main = $('#main');
  S.order.forEach(id=>{const s=$(`[data-section="${id}"]`); if (s){main.append(s); s.hidden = S.hidden.includes(id);}});
  $$('[data-currency]').forEach(sel=>{sel.innerHTML=Object.keys(CUR).map(c=>`<option ${c===S.currency?'selected':''}>${c}</option>`).join('')});
}
function renderAll(){
  applyStyle(); renderHero(); $('[data-slot=palace]').innerHTML = art('girih','clay','lapis',{s:1.15,pat:.16,sw:.9}); renderGrid(); applyTexts(); applyImages(); renderBag(); observe(); onScroll();
  document.dispatchEvent(new CustomEvent('app:render'));
}

/* ---------- bag ---------- */
function renderBag(){
  const n = bag.reduce((a,i)=>a+i.qty,0), tot = bag.reduce((a,i)=>a+(byId(i.id)?.price||0)*i.qty,0);
  $('#bagCount').textContent = n; $('#bagN').textContent = n; $('#bagTotal').textContent = price(tot);
  $('#bagList').innerHTML = bag.length ? bag.map((i,k)=>{const p=byId(i.id); if(!p) return ''; return `<div class="bag-item"><div class="th"><div class="media" data-slot="${p.id}" data-prod${src(p,0)}>${art(p.type,p.tone,p.gem)}</div></div><div><div class="nm"><span>${esc(pn(p))}</span><span>${price(p.price*i.qty)}</span></div><div class="meta">${i.size?t('size','SIZE')+' '+esc(i.size):t('onesize','ONE SIZE')} · ${t('silver','925 SILVER')}</div><div class="qty"><button data-q="${k}" data-d="-1" aria-label="−">−</button><span>${i.qty}</span><button data-q="${k}" data-d="1" aria-label="+">+</button></div><button class="rm" data-rm="${k}">${t('remove','REMOVE')}</button></div></div>`}).join('')
    : `<p class="bag-empty">${t('empty','YOUR BAG IS EMPTY')}</p>`;
  $('#checkout').disabled = !bag.length;
  applyImages();
}
function add(id, size){
  const p = byId(id); if (!p) return;
  if (soldOut(p)) return toast(t('soldout','SOLD OUT'));
  if (p.sizes?.length && !size) return openQV(id);
  const ex = bag.find(i=>i.id===id && i.size===size), have = bag.filter(i=>i.id===id).reduce((a,i)=>a+i.qty,0);
  if (p.stock != null && p.stock !== '' && have >= +p.stock) return toast(t('left','ONLY {n} LEFT').replace('{n}', p.stock));
  ex ? ex.qty++ : bag.push({id,size,qty:1});
  saveBag(); renderBag();
  const b = $('#bagOpen'); b.classList.remove('bump'); void b.offsetWidth; b.classList.add('bump');
  toast(`${pn(p).toUpperCase()} — ${t('added','ADDED TO BAG')}`);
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
  const show = i => { cur = (i + imgs.length) % imgs.length; const u = imgs[cur];
    $('#qvMedia').innerHTML = `<div class="media" data-slot="${p.id}" data-prod${u?` data-src="${esc(u)}"`:''}>${art(p.type,p.tone,p.gem)}</div>` +
      (imgs.length > 1 ? `<div class="qv-dots">${imgs.map((x,k)=>`<button data-img="${k}" class="${k===cur?'on':''}" aria-label="${k+1}"></button>`).join('')}</div><button class="qv-arr l" data-img="${cur-1}" aria-label="Previous">←</button><button class="qv-arr r" data-img="${cur+1}" aria-label="Next">→</button>` : '');
    applyImages(); };
  show(0);
  $('#qvInfo').innerHTML = `${p.tag&&!so?`<span class="kicker">${esc(tag(p.tag))}</span>`:''}<h2>${esc(pn(p))}</h2><span class="price">${p.compare>p.price?`<s>${price(p.compare)}</s> `:''}${price(p.price)}</span><p class="desc">${esc(pdsc(p))}</p>`+
    ((p.material||p.stone)?`<dl class="spec">${p.material?`<div><dt>${t('material','MATERIAL')}</dt><dd>${esc(p.material)}</dd></div>`:''}${p.stone?`<div><dt>${t('stone','STONE')}</dt><dd>${esc(p.stone)}</dd></div>`:''}</dl>`:'')+
    (p.sizes?.length?`<div><p class="kicker" style="margin-bottom:10px">${t('size','SIZE')}</p><div class="sizes">${p.sizes.map(z=>`<button data-size="${esc(z)}">${esc(z)}</button>`).join('')}</div></div>`:`<p class="kicker">${t('onesize','ONE SIZE')}</p>`)+
    (low?`<p class="low">${t('left','ONLY {n} LEFT').replace('{n}',p.stock)}</p>`:'')+
    `<button class="btn solid full" id="qvAdd" ${so?'disabled':''}>${so?t('soldout','SOLD OUT'):p.sizes?.length?t('select','SELECT A SIZE'):t('add','ADD TO BAG')}</button>`+
    `<div class="acc"><details><summary>${t('acc.care','MATERIALS & CARE')}</summary><p>${t('acc.care.t')}</p></details><details><summary>${t('acc.ship','SHIPPING & GIFTING')}</summary><p>${t('acc.ship.t')}</p></details></div>`;
  open($('#qv'));
  $('#qvMedia').onclick = e => { const b = e.target.closest('[data-img]'); if (b){ e.stopPropagation(); show(+b.dataset.img); } else if (!document.body.classList.contains('img-edit')) $('#qvMedia').classList.toggle('zoom'); };
  $('#qv').onkeydown = e => { if (imgs.length > 1 && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) show(cur + (e.key === 'ArrowRight' ? 1 : -1)); };
  $('#qvInfo').onclick = e => {
    const sb = e.target.closest('[data-size]');
    if (sb){ size = sb.dataset.size; $$('.sizes button').forEach(b=>b.classList.toggle('on', b===sb)); $('#qvAdd').textContent = t('add','ADD TO BAG'); }
    if (e.target.id === 'qvAdd'){ if (p.sizes?.length && !size){ const z=$('.sizes'); z.classList.remove('shake'); void z.offsetWidth; z.classList.add('shake'); return; } add(p.id,size); close(); }
  };
  $('#qv .x').focus();
}
let tt;
function toast(msg){ const t=$('#toast'); t.textContent=msg; t.classList.add('on'); clearTimeout(tt); tt=setTimeout(()=>t.classList.remove('on'),2400); }

/* ---------- search ---------- */
function search(q){
  q = q.trim().toLowerCase();
  const hay = p => [p.name,p.cat,p.gem,p.stone,p.material,p.desc,p.sku,t('cat.'+p.cat),...Object.values(p.tr||{}).flatMap(x=>[x.name,x.desc])].join(' ').toLowerCase();
  const r = q ? prods().filter(p=>hay(p).includes(q)) : prods();
  $('#qres').innerHTML = r.length ? r.map(card).join('') : `<p class="search-none">${t('q.none','NO RESULTS FOR')} “${esc(q.toUpperCase())}”</p>`;
  $$('#qres .card').forEach(c=>c.classList.add('in')); applyImages();
}

/* ---------- scroll behaviour ---------- */
let io;
function observe(){
  io?.disconnect();
  io = new IntersectionObserver(es=>es.forEach(e=>{ if (e.isIntersecting){ e.target.classList.add('in'); if (e.target.matches('.facts')) countUp(e.target); } }),{threshold:.18});
  $$('.reveal,.slide,.facts').forEach(el=>io.observe(el));
}
function countUp(el){ if (el.dataset.done) return; el.dataset.done=1; $$('[data-count]',el).forEach(d=>{const to=+d.dataset.count,from=to>1000?to-60:0,t0=performance.now();const f=t=>{const k=Math.min(1,(t-t0)/1400),e=1-Math.pow(1-k,3);d.textContent=Math.round(from+(to-from)*e);if(k<1)requestAnimationFrame(f)};requestAnimationFrame(f)}); }
let ticking = false;
function onScroll(){
  if (ticking) return; ticking = true;
  requestAnimationFrame(()=>{
    ticking = false;
    const y = scrollY, hdr = $('#hdr');
    hdr.classList.toggle('small', y > 40);
    const hero = $('#hero'); hdr.classList.toggle('solid', y > hero.offsetTop + hero.offsetHeight - 80 || hero.hidden);
    const under = document.elementsFromPoint(Math.min(60, innerWidth/2), 36).find(e=>!e.closest('#hdr') && e.closest('[data-hdr]'));
    hdr.classList.toggle('on-dark', !!under && under.closest('[data-hdr]').dataset.hdr === 'dark' && !(S.header==='compact' && y>40));
    const dots = $('.dots');
    if (dots){
      const slides = $$('.slide'), h = innerHeight, i = Math.min(slides.length-1, Math.round(y/h));
      dots.classList.toggle('off', y > h*(slides.length-.6));
      dots.classList.toggle('on-dark', slides[i]?.dataset.hdr === 'dark');
      $$('button',dots).forEach((b,k)=>b.classList.toggle('on',k===i));
    }
    const pm = $('.palace .parallax');
    if (pm){ const r = pm.parentElement.getBoundingClientRect(); if (r.bottom>0 && r.top<innerHeight) pm.style.transform = `translateY(${(r.top+r.height/2-innerHeight/2)*-.08}px)`; }
  });
}
function bindRail(){
  const tr = $('.lb-track'), bar = $('.lb-bar span'); if (!tr) return;
  let down=false,x0=0,s0=0,moved=0;
  const upd=()=>{const max=tr.scrollWidth-tr.clientWidth,w=tr.clientWidth/tr.scrollWidth;bar.style.width=(w*100)+'%';bar.style.transform=`translateX(${max?tr.scrollLeft/max*(1/w-1)*100:0}%)`};
  tr.addEventListener('scroll',upd,{passive:true}); upd();
  tr.addEventListener('pointerdown',e=>{if(e.pointerType!=='mouse')return;down=true;moved=0;x0=e.clientX;s0=tr.scrollLeft;tr.classList.add('drag')});
  addEventListener('pointermove',e=>{if(!down)return;moved=Math.abs(e.clientX-x0);tr.scrollLeft=s0-(e.clientX-x0)});
  addEventListener('pointerup',()=>{if(!down)return;down=false;tr.classList.remove('drag')});
  tr.addEventListener('click',e=>{if(moved>6){e.preventDefault();e.stopPropagation()}},true);
}

/* ---------- events ---------- */
function bind(){
  addEventListener('scroll', onScroll, {passive:true});
  addEventListener('resize', onScroll);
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
    const t = e.target;
    if (t.closest('[data-close]')) return close();
    if (document.body.classList.contains('text-edit') && t.closest('[contenteditable]')) return e.preventDefault();
    const a = t.closest('[data-add]'); if (a){ e.stopPropagation(); return add(a.dataset.add); }
    const qv = t.closest('[data-qv]'); if (qv && !document.body.classList.contains('img-edit')) return openQV(qv.dataset.qv);
    const f = t.closest('[data-f]'); if (f) return applyFilter(f.dataset.f);
    const fl = t.closest('[data-filter]'); if (fl){ close(); applyFilter(fl.dataset.filter); }
    const v = t.closest('[data-cols]');
    if (v){ const g=$('#grid'), n=+v.dataset.cols; if (matchMedia('(max-width:900px)').matches) g.dataset.m = n; else { S.cols = n; g.style.setProperty('--cols', n); save(); }
      $$('#views button').forEach(b=>b.classList.toggle('on',b===v)); return; }
    const go = t.closest('[data-go]'); if (go) return scrollTo({top: innerHeight * +go.dataset.go, behavior:'smooth'});
    const lb = t.closest('[data-lb]'); if (lb){ const tr=$('.lb-track'); tr.scrollBy({left: +lb.dataset.lb * tr.querySelector('.card-lb').offsetWidth + 8 * +lb.dataset.lb, behavior:'smooth'}); }
    const q = t.closest('[data-q]'); if (q){ const i=bag[+q.dataset.q]; i.qty += +q.dataset.d; if (i.qty<1) bag.splice(+q.dataset.q,1); saveBag(); renderBag(); }
    const rm = t.closest('[data-rm]'); if (rm){ bag.splice(+rm.dataset.rm,1); saveBag(); renderBag(); }
    const soon = t.closest('[data-soon]'); if (soon){ e.preventDefault(); toast((soon.textContent || soon.dataset.soon).toUpperCase() + ' — ' + t('soon','COMING SOON')); }
    if (t.closest('.menu a[href^="#"]')) close();
  });
  document.addEventListener('change', e => { if (e.target.matches('[data-currency]')){ S.currency = e.target.value; save(); renderGrid(); renderBag(); applyTexts(); applyImages(); applyStyle(); document.dispatchEvent(new CustomEvent('app:render')); } });

  // category hover preview follows the cursor
  const cf = $('#catFloat'); let cx=0,cy=0,fx=0,fy=0,raf;
  const loop=()=>{fx+=(cx-fx)*.18;fy+=(cy-fy)*.18;cf.style.left=fx+'px';cf.style.top=fy+'px';raf=requestAnimationFrame(loop)};
  $('#catList').addEventListener('mousemove', e => { cx=e.clientX; cy=e.clientY; const a=e.target.closest('[data-cat-i]');
    if (a && cf.dataset.i !== a.dataset.catI){ const c=CATS[a.dataset.catI]; cf.dataset.i=a.dataset.catI; cf.innerHTML=art(c[2],c[3],c[4],{s:1.1}); }
    if (!raf){ fx=cx; fy=cy; loop(); } cf.classList.toggle('on', !!a); });
  $('#catList').addEventListener('mouseleave', () => { cf.classList.remove('on'); cancelAnimationFrame(raf); raf=null; });

  $('#newsForm').onsubmit = e => {
    e.preventDefault();
    const em=$('#newsEmail'), ok=$('#newsOk'), m=$('.form-msg'), good=/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em.value);
    em.parentElement.classList.toggle('err',!good); ok.parentElement.classList.toggle('err',!ok.checked);
    m.textContent = !good ? t('n.bad') : !ok.checked ? t('n.priv') : t('n.ok');
    if (good && ok.checked) e.target.reset();
  };
  $('#yr').textContent = new Date().getFullYear();
}

/* ---------- checkout: send the order to the boutique by WhatsApp or Telegram ---------- */
let ref = '';
const waNum = () => (SHOP.whatsapp||'').replace(/\D/g,''), tgUser = () => (SHOP.telegram||'').trim().replace(/^@/,'').replace(/^https?:\/\/t\.me\//,'');
function renderCheckout(){
  ref = ref || 'SIT-' + Date.now().toString(36).slice(-5).toUpperCase();
  const tot = bag.reduce((a,i)=>a+(byId(i.id)?.price||0)*i.qty,0);
  $('#coSum').innerHTML = bag.map(i=>{const p=byId(i.id); return p?`<div><span>${i.qty} × ${esc(pn(p))}${i.size?' · '+esc(i.size):''}</span><span>${price(p.price*i.qty)}</span></div>`:''}).join('') + `<div class="tot"><span>${t('total','TOTAL')}</span><span>${price(tot)}</span></div><div class="ref"><span>${t('co.ref')}</span><span>${ref}</span></div>`;
  $('#coBtns').innerHTML = (waNum()?`<button type="button" class="btn solid full" data-send="wa">${t('co.wa')}</button>`:'') + (tgUser()?`<button type="button" class="btn full" data-send="tg">${t('co.tg')}</button>`:'') + (!waNum()&&!tgUser()?`<p class="note">${t('co.none')}</p>`:'');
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
  try { const r = await fetch('site-config.json', {cache:'no-store'}); if (r.ok) Object.assign(base, await r.json()); } catch (e) {}
  try { S = Object.assign(structuredClone(base), JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) { S = structuredClone(base); }
  try { bag = JSON.parse(localStorage.getItem(BAGKEY) || '[]'); } catch (e) { bag = []; }
  if (S.texts && Object.values(S.texts).some(v => typeof v === 'string')) S.texts = {en: S.texts};
  S.texts ||= {}; delete S.products;
  let saved = null; try { saved = localStorage.getItem('sitora.lang'); } catch (e) {}
  const qs = new URLSearchParams(location.search), nav = (navigator.language || 'en').slice(0,2);
  LANG = qs.get('lang') || saved || (L.LANGS[nav] ? nav : 'en'); if (!L.LANGS[LANG]) LANG = 'en';
  try { const c = await window.Store.catalog({live: qs.has('live')}); PRODUCTS = await window.Store.resolve(c.products || []); SHOP = c.shop || {}; SOURCE = c.source; DIRTY = c.source === 'draft' && (c.updated||0) > (c.publishedAt||0); }
  catch (e) { PRODUCTS = window.Store ? structuredClone(window.Store.DEFAULT_PRODUCTS) : []; }
  bag = bag.filter(i => byId(i.id));
  $('#draftbar').hidden = !DIRTY;
  bind(); renderAll();
  document.addEventListener('click', e => { const b = e.target.closest('[data-lang]'); if (b) setLang(b.dataset.lang); });
  window.App = Object.assign(window.App || {}, {get S(){return S}, set S(v){S=v}, base, D, get PRODUCTS(){return PRODUCTS}, SLIDES, CATS, CUR, save, renderAll, applyStyle, applyTexts, applyImages, renderGrid, toast, art, prods, setLang, get lang(){return LANG}, get LANGS(){return L.LANGS}});
  document.dispatchEvent(new CustomEvent('app:ready'));
}
boot();
})();
