/* SITORA Studio — pick templates and edit the page by hand. Hidden with ?live in the URL. */
(() => {
'use strict';
if (new URLSearchParams(location.search).has('live')) return;
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const PAGES = [['01','Home','live'],['02','Collection','next'],['03','Product','next'],['04','The Palace — story','next'],['05','Visit & contact','next'],['06','Bag & checkout','next']];
const SECTION_NAMES = {hero:'Hero',marquee:'Announcement strip',newin:'New in — products',palace:'Palace story',categories:'Categories',visit:'Visit & map',newsletter:'Newsletter'};
const FONTS = [['Bodoni Moda','Didone — sharp, fashion'],['Cormorant Garamond','Garamond — soft, classic'],['Playfair Display','Playfair — warm contrast'],['Inter','Grotesk — modern, clean']];
const THEMES = [['white','#ffffff','White'],['ivory','#f4efe7','Ivory'],['night','#0f0f10','Night']];
const ACCENTS = ['#2c6b6e','#1b2a4a','#c9a45c','#9e3b2f','#111111'];
const TYPES = ['ring','earrings','pendant','cuff','necklace','brooch','bangle'];
const CATS = ['rings','earrings','necklaces','bracelets','gifts'];
const TONES = ['sand','clay','ivory','rose','turq','lapis','ink'];
let A, tab = sessionStorage.getItem('st.tab') || 'templates';

const thumb = {
  A:'<i class="b f"></i><i class="b f"></i><em></em>', B:'<i class="q"></i><i class="q"></i><i class="q"></i><i class="q"></i>', C:'<i class="c"></i><i class="c"></i><i class="c"></i><u></u>',
  grand:'<b class="lg"></b><s></s>', compact:'<b class="sm"></b><s></s>',
  clean:'<i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i>', framed:'<i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i>', editorial:'<i class="big"></i><i></i><i></i><i></i><i></i><i></i><i></i>'
};
const opt = (key, val, name, note, kind) => `<button class="st-opt ${A.S[key]===val?'on':''}" data-set="${key}" data-val="${val}"><span class="th th-${kind} th-${val}">${thumb[val]}</span><span class="st-on"><b>${name}</b><small>${note}</small></span></button>`;

function panel(){
  const S = A.S;
  const T = {
    pages: `<p class="st-h">PAGES</p><p class="st-p">We build the site one page at a time. Finish and approve each page before the next one starts.</p>
      <ol class="st-pages">${PAGES.map(p=>`<li class="${p[2]}"><span>${p[0]}</span><b>${p[1]}</b><em>${p[2]==='live'?'EDITING':'NEXT'}</em></li>`).join('')}</ol>`,
    templates: `<p class="st-h">HERO LAYOUT</p><div class="st-grid">${opt('template','A','Editorial','Full-screen slides','hero')}${opt('template','B','Mosaic','2 × 2 split, hover to open','hero')}${opt('template','C','Lookbook','Drag-to-scroll rail','hero')}</div>
      <p class="st-h">HEADER</p><div class="st-grid two">${opt('header','grand','Grand wordmark','Huge logo, shrinks on scroll','hdr')}${opt('header','compact','Compact','Centred logo, solid on scroll','hdr')}</div>
      <p class="st-h">PRODUCT GRID</p><div class="st-grid">${opt('grid','clean','Clean','Edge to edge','grid')}${opt('grid','framed','Framed','Cards with frames','grid')}${opt('grid','editorial','Editorial','First piece large','grid')}</div>
      <p class="st-h">PRODUCTS PER ROW</p><div class="st-seg">${[2,3,4,6].map(n=>`<button data-set="cols" data-val="${n}" data-num class="${S.cols===n?'on':''}">${n}</button>`).join('')}</div>`,
    style: `<p class="st-h">THEME</p><div class="st-seg">${THEMES.map(t=>`<button data-set="theme" data-val="${t[0]}" class="${S.theme===t[0]?'on':''}"><i class="sw" style="background:${t[1]}"></i>${t[2]}</button>`).join('')}</div>
      <p class="st-h">ACCENT COLOUR</p><div class="st-sw">${ACCENTS.map(c=>`<button data-set="accent" data-val="${c}" class="${S.accent===c?'on':''}" style="background:${c}" aria-label="${c}"></button>`).join('')}<label class="st-pick" title="Custom colour"><input type="color" data-input="accent" value="${S.accent}"><span>CUSTOM</span></label></div>
      <p class="st-h">HEADLINE FONT</p><div class="st-list">${FONTS.map(f=>`<button data-set="display" data-val="${f[0]}" class="${S.display===f[0]?'on':''}"><b style="font-family:'${f[0]}'">Aa — ${S.brand}</b><small>${f[1]}</small></button>`).join('')}</div>
      <p class="st-h">BRAND NAME</p><input class="st-in" data-input="brand" value="${esc(S.brand)}" maxlength="18">
      <label class="st-range"><span>LOGO LETTER SPACING <output>${S.logoLs}</output></span><input type="range" min="-8" max="30" data-input="logoLs" data-num value="${S.logoLs}"></label>
      <label class="st-range"><span>CORNER RADIUS <output>${S.radius}px</output></span><input type="range" min="0" max="24" data-input="radius" data-num value="${S.radius}"></label>
      <p class="st-h">CURRENCY</p><div class="st-seg">${Object.keys(A.CUR).map(c=>`<button data-set="currency" data-val="${c}" class="${S.currency===c?'on':''}">${c}</button>`).join('')}</div>`,
    content: `<p class="st-h">EDIT ON THE PAGE</p>
      <label class="st-sw2"><input type="checkbox" id="stText" ${document.body.classList.contains('text-edit')?'checked':''}><i></i><span><b>Edit text</b><small>Click any headline or paragraph and type</small></span></label>
      <label class="st-sw2"><input type="checkbox" id="stImg" ${document.body.classList.contains('img-edit')?'checked':''}><i></i><span><b>Replace images</b><small>Click any picture to upload your photo</small></span></label>
      <p class="st-h">SECTIONS · ORDER &amp; VISIBILITY</p>
      <ul class="st-secs">${S.order.map((id,i)=>`<li><label><input type="checkbox" data-sec="${id}" ${S.hidden.includes(id)?'':'checked'}>${SECTION_NAMES[id]||id}</label><span><button data-mv="${i}" data-d="-1" ${i?'':'disabled'} aria-label="Move up">↑</button><button data-mv="${i}" data-d="1" ${i<S.order.length-1?'':'disabled'} aria-label="Move down">↓</button></span></li>`).join('')}</ul>
      <button class="st-link" id="stClearText">Restore original text</button> <button class="st-link" id="stClearImg">Remove uploaded images</button>`,
    products: `<p class="st-h">PRODUCTS · ${A.prods().length}</p><p class="st-p">Change name, price (USD), label, shape, colour and description. Upload photos in Content → Replace images.</p>
      <div class="st-prods">${A.prods().map((p,i)=>`<details class="st-prod"><summary><span class="st-mini">${A.art(p.type,p.tone,p.gem)}</span><b>${esc(p.name)}</b><em>$${p.price}</em></summary>
        <div class="st-pf"><label>NAME<input data-p="${i}" data-k="name" value="${esc(p.name)}"></label><label>PRICE USD<input type="number" min="0" data-p="${i}" data-k="price" value="${p.price}"></label>
        <label>LABEL<input data-p="${i}" data-k="tag" value="${esc(p.tag||'')}" placeholder="NEW, BESTSELLER…"></label>
        <label>CATEGORY<select data-p="${i}" data-k="cat">${CATS.map(c=>`<option ${c===p.cat?'selected':''}>${c}</option>`).join('')}</select></label>
        <label>DRAWING<select data-p="${i}" data-k="type">${TYPES.map(c=>`<option ${c===p.type?'selected':''}>${c}</option>`).join('')}</select></label>
        <label>BACKGROUND<select data-p="${i}" data-k="tone">${TONES.map(c=>`<option ${c===p.tone?'selected':''}>${c}</option>`).join('')}</select></label>
        <label class="w">SIZES (comma separated, empty = one size)<input data-p="${i}" data-k="sizes" value="${(p.sizes||[]).join(', ')}"></label>
        <label class="w">DESCRIPTION<textarea rows="3" data-p="${i}" data-k="desc">${esc(p.desc||'')}</textarea></label>
        <button class="st-link danger" data-del="${i}">Delete product</button></div></details>`).join('')}</div>
      <button class="st-btn" id="stAddP">+ ADD PRODUCT</button>`
  };
  return T[tab];
}

function build(){
  const root = document.createElement('div');
  root.innerHTML = `<button class="st-fab" id="stFab" aria-label="Open Studio"><i></i>STUDIO</button>
  <aside class="st" id="st" aria-label="Studio">
    <div class="st-top"><div><b>STUDIO</b><small>PAGE 01 · HOME</small></div><button class="st-x" id="stX" aria-label="Close Studio"></button></div>
    <nav class="st-tabs">${['pages','templates','style','content','products'].map(t=>`<button data-tab="${t}">${t.toUpperCase()}</button>`).join('')}</nav>
    <div class="st-body" id="stBody"></div>
    <div class="st-foot"><button id="stPrev">PREVIEW</button><button id="stExp">EXPORT</button><button id="stImp">IMPORT</button><button id="stReset">RESET</button></div>
    <p class="st-saved" id="stSaved">Changes save automatically in this browser</p>
  </aside><div class="st-pop" id="stPop" hidden></div>`;
  document.body.append(...root.children);
  draw();
}
function draw(){
  $('#stBody').innerHTML = panel();
  $$('.st-tabs button').forEach(b=>b.classList.toggle('on', b.dataset.tab === tab));
}
const toggle = on => { const st=$('#st'); on = on ?? !st.classList.contains('open'); st.classList.toggle('open', on); document.body.classList.toggle('st-open', on); sessionStorage.setItem('st.open', on ? 1 : ''); };
let savedT;
function commit(kind){
  A.save();
  if (kind === 'style') A.applyStyle(); else A.renderAll();
  const s = $('#stSaved'); s.textContent = 'Saved ✓'; clearTimeout(savedT); savedT = setTimeout(()=>s.textContent='Changes save automatically in this browser', 1400);
}
const STYLE_KEYS = ['theme','accent','display','brand','logoLs','radius','header'];

/* ---------- text & image edit modes ---------- */
function setTextMode(on){
  document.body.classList.toggle('text-edit', on);
  $$('[data-edit]').forEach(el=>{ if (on){ try { el.contentEditable = 'plaintext-only'; } catch(e){ el.contentEditable = 'true'; } el.spellcheck = false; } else el.removeAttribute('contenteditable'); });
}
document.addEventListener('input', e => {
  const el = e.target.closest?.('[data-edit][contenteditable]'); if (!el) return;
  A.S.texts[el.dataset.edit] = el.innerText.replace(/\n$/,'');
  if (el.dataset.edit === 'mq') $$('.mq-track span:not(:first-child)').forEach(s=>s.textContent = el.innerText);
  A.save();
});
function pickFile(cb){
  const i = document.createElement('input'); i.type = 'file'; i.accept = 'image/*';
  i.onchange = () => { const f = i.files[0]; if (!f) return; const r = new FileReader();
    r.onload = () => { const img = new Image(); img.onload = () => { const k = Math.min(1, 1500/Math.max(img.width,img.height)), c = document.createElement('canvas'); c.width = img.width*k; c.height = img.height*k; c.getContext('2d').drawImage(img,0,0,c.width,c.height); cb(c.toDataURL('image/jpeg',.8)); }; img.src = r.result; };
    r.readAsDataURL(f); };
  i.click();
}
function setImage(slot, src){
  const prev = A.S.images[slot];
  if (src) A.S.images[slot] = src; else delete A.S.images[slot];
  if (!A.save()){ if (prev) A.S.images[slot] = prev; else delete A.S.images[slot]; }
  A.applyImages();
}
document.addEventListener('click', e => {
  if (!document.body.classList.contains('img-edit') || e.target.closest('.st,.st-pop,.st-fab,.hdr,.x')) return;
  let slots = document.elementsFromPoint(e.clientX, e.clientY).filter(m=>m.matches?.('.media[data-slot]'));
  const cm = slots[0]?.closest('.card-media'); if (cm) slots = $$('.media[data-slot]', cm).reverse();
  if (!slots.length) return;
  e.preventDefault(); e.stopPropagation();
  const pop = $('#stPop'), name = s => s.classList.contains('alt') ? 'HOVER IMAGE' : 'IMAGE';
  pop.innerHTML = `<p>${slots.length>1?'PRODUCT IMAGES':'IMAGE'} · ${esc(slots[slots.length-1].dataset.slot)}</p>` +
    slots.reverse().map(s=>`<button data-up="${s.dataset.slot}">UPLOAD ${name(s)}</button>`).join('') +
    `<button data-url="${slots[0].dataset.slot}">USE IMAGE LINK</button><button data-clr="${slots.map(s=>s.dataset.slot).join(' ')}">RESET TO DRAWING</button>`;
  pop.hidden = false;
  const w = 220, h = pop.offsetHeight;
  pop.style.left = Math.min(e.clientX, innerWidth - w - 12) + 'px'; pop.style.top = Math.min(e.clientY, innerHeight - h - 12) + 'px';
}, true);
document.addEventListener('click', e => {
  const pop = $('#stPop'); if (!pop || pop.hidden) return;
  const b = e.target.closest('.st-pop button');
  if (b?.dataset.up){ const slot = b.dataset.up; pickFile(src => { setImage(slot, src); A.toast('IMAGE UPDATED'); }); }
  if (b?.dataset.url){ pop.innerHTML = `<p>PASTE IMAGE LINK</p><input class="st-in" id="stUrl" placeholder="https://…"><button data-go-url="${b.dataset.url}">USE THIS IMAGE</button>`; $('#stUrl').focus(); return; }
  if (b?.dataset.goUrl){ const u = $('#stUrl').value.trim(); if (/^https?:\/\//.test(u)) setImage(b.dataset.goUrl, u); }
  if (b?.dataset.clr) b.dataset.clr.split(' ').forEach(s=>setImage(s, null));
  if (!e.target.closest('.st-pop') || b) pop.hidden = true;
});

/* ---------- panel events ---------- */
function bind(){
  $('#stFab').onclick = () => toggle(true);
  $('#stX').onclick = () => toggle(false);
  addEventListener('keydown', e => { if ((e.metaKey||e.ctrlKey) && e.key.toLowerCase() === 'e'){ e.preventDefault(); toggle(); } });
  $('.st-tabs').onclick = e => { const b = e.target.closest('[data-tab]'); if (!b) return; tab = b.dataset.tab; sessionStorage.setItem('st.tab', tab); draw(); };
  const st = $('#st');
  st.addEventListener('click', e => {
    const t = e.target, S = A.S;
    const set = t.closest('[data-set]');
    if (set){ const k = set.dataset.set; S[k] = set.hasAttribute('data-num') ? +set.dataset.val : set.dataset.val; commit(STYLE_KEYS.includes(k) ? 'style' : 'all'); draw(); return; }
    const mv = t.closest('[data-mv]');
    if (mv){ const i = +mv.dataset.mv, j = i + +mv.dataset.d; [S.order[i], S.order[j]] = [S.order[j], S.order[i]]; commit('style'); draw(); return; }
    if (t.id === 'stClearText') ask('Restore all original text?','RESTORE').then(ok=>{ if(!ok) return; A.S.texts = {}; commit(); setTextMode(document.body.classList.contains('text-edit')); });
    if (t.id === 'stClearImg') ask('Remove all uploaded images?','REMOVE').then(ok=>{ if(ok){ A.S.images = {}; commit(); } });
    if (t.id === 'stAddP'){ ensureP(); S.products.push({id:'p'+Date.now().toString(36),name:'New piece',cat:'rings',type:'ring',price:100,tone:'sand',gem:'turq',tag:'NEW',desc:''}); commit(); draw(); $$('.st-prod').pop().open = true; }
    const del = t.closest('[data-del]'); if (del) ask('Delete this product?','DELETE').then(ok=>{ if(!ok) return; ensureP(); A.S.products.splice(+del.dataset.del,1); commit(); draw(); });
  });
  st.addEventListener('input', e => {
    const t = e.target, S = A.S;
    if (t.dataset.input){ const k = t.dataset.input; S[k] = t.hasAttribute('data-num') ? +t.value : t.value; if (k === 'brand' && !t.value.trim()) return;
      const o = t.closest('label')?.querySelector('output'); if (o) o.textContent = t.value + (k === 'radius' ? 'px' : '');
      commit('style'); if (k === 'accent') $$('.st-sw button').forEach(b=>b.classList.remove('on')); }
  });
  st.addEventListener('change', e => {
    const t = e.target, S = A.S;
    if (t.id === 'stText') return setTextMode(t.checked);
    if (t.id === 'stImg'){ document.body.classList.toggle('img-edit', t.checked); if (t.checked) A.toast('CLICK ANY PICTURE TO REPLACE IT'); return; }
    if (t.dataset.sec){ const id = t.dataset.sec; S.hidden = t.checked ? S.hidden.filter(x=>x!==id) : [...S.hidden, id]; commit('style'); return; }
    if (t.dataset.p != null){ ensureP(); const p = S.products[+t.dataset.p], k = t.dataset.k;
      p[k] = k === 'price' ? Math.max(0, +t.value || 0) : k === 'sizes' ? (t.value.split(',').map(s=>s.trim()).filter(Boolean)) : t.value;
      if (k === 'sizes' && !p.sizes.length) delete p.sizes;
      const open = $$('.st-prod').findIndex(d=>d.open); commit(); draw(); if (open > -1) $$('.st-prod')[open].open = true; }
  });
  $('#stPrev').onclick = () => { toggle(false); setTextMode(false); document.body.classList.remove('img-edit'); document.body.classList.add('st-preview'); A.toast('PREVIEW — PRESS CTRL/⌘ + E TO REOPEN STUDIO'); };
  $('#stExp').onclick = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(A.S,null,2)],{type:'application/json'})); a.download = 'site-config.json'; a.click(); URL.revokeObjectURL(a.href); A.toast('SAVED SITE-CONFIG.JSON'); };
  $('#stImp').onclick = () => { const i = document.createElement('input'); i.type = 'file'; i.accept = '.json,application/json';
    i.onchange = () => i.files[0]?.text().then(txt => { try { A.S = Object.assign(structuredClone(A.base), JSON.parse(txt)); commit(); draw(); A.toast('SETTINGS IMPORTED'); } catch (err) { A.toast('THAT FILE IS NOT A VALID CONFIG'); } }); i.click(); };
  $('#stReset').onclick = () => ask('Reset every change on this page?','RESET').then(ok=>{ if(!ok) return; try{localStorage.removeItem('sitora.v1')}catch(e){} A.S = structuredClone(A.base); commit(); draw(); });
}
function ask(msg, ok='CONFIRM'){ return new Promise(res=>{ const d=document.createElement('div'); d.className='st-ask'; d.innerHTML=`<div><p>${esc(msg)}</p><span><button data-a="0">CANCEL</button><button data-a="1" class="ok">${ok}</button></span></div>`; $('#st').append(d); d.onclick=e=>{const b=e.target.closest('[data-a]'); if(!b&&e.target!==d) return; d.remove(); res(b?.dataset.a==='1');}; }); }
const ensureP = () => { if (!A.S.products) A.S.products = structuredClone(A.PRODUCTS); };

document.addEventListener('app:render', () => { if (document.body.classList.contains('text-edit')) setTextMode(true); });
document.addEventListener('app:ready', () => {
  A = window.App; build(); bind();
  document.body.classList.remove('st-preview');
  if (sessionStorage.getItem('st.open') !== '') toggle(sessionStorage.getItem('st.open') === '1' || (sessionStorage.getItem('st.open') === null && innerWidth > 900));
  addEventListener('keydown', e => { if ((e.metaKey||e.ctrlKey) && e.key.toLowerCase() === 'e') document.body.classList.remove('st-preview'); });
});
})();
