/* SITORA Studio — pick templates and edit the page by hand.
   Shown only to the owner: on a device where the admin PIN was set, after opening the site once with ?studio,
   or on a local/preview address. Visitors never see it. ?live hides it, ?embed is the admin's preview. */
(() => {
'use strict';
{ const q = new URLSearchParams(location.search), h = location.hostname; if (q.has('live') || q.has('embed')) return;
  let owner = false; try { if (q.has('studio')) localStorage.setItem('sitora.owner', '1'); owner = localStorage.getItem('sitora.owner') === '1' || !!localStorage.getItem('sitora.pin'); } catch (e) {}
  if (!owner && !/^(localhost|127\.0\.0\.1|)$/.test(h) && !/claude/.test(h)) return; }
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const PAGES = [['01','Home','live'],['02','Collection','next'],['03','Product','next'],['04','The Palace — story','next'],['05','Visit & contact','next'],['06','Bag & checkout','next']];
const SECTION_NAMES = {hero:'Hero',marquee:'Welcome ribbons',newin:'New in — products',palace:'Palace story',categories:'Categories',visit:'Visit & map',newsletter:'Newsletter'};
const FONTS = [['Fraunces','Soft, bold, a little playful'],['Gloock','High contrast, editorial'],['DM Serif Display','Warm, classic display'],['Playfair Display','Elegant, has Cyrillic']];
const TYPES = ['ring','earrings','pendant','cuff','necklace','brooch','bangle'];
const CATS = ['rings','earrings','necklaces','bracelets','gifts'];
const TONES = ['sand','clay','ivory','rose','turq','lapis','ink'];
let A, tab = sessionStorage.getItem('st.tab') || 'templates';

const thumb = {
  A:'<i style="width:62%;aspect-ratio:1;right:-14%;top:-18%;border-radius:50%;background:#c0392b;box-shadow:inset 0 0 0 7px #e8a628"></i><i style="width:20%;aspect-ratio:1;left:42%;bottom:-9%;border-radius:50%;background:#1f6f6b"></i><i style="left:8%;top:28%;width:42%;height:9px;background:#c0392b"></i><i style="left:8%;top:44%;width:30%;height:9px;background:#2a1913"></i><i style="left:8%;top:60%;width:36%;height:9px;background:#1f6f6b"></i><i style="left:60%;top:46%;width:15%;height:22%;background:#fff;transform:rotate(-9deg);border-radius:3px;box-shadow:0 2px 4px rgba(0,0,0,.2)"></i>',
  B:'<i style="width:40%;aspect-ratio:1;left:30%;top:10%;border-radius:50%;background:#c0392b;opacity:.2"></i><i style="left:28%;top:36%;width:44%;height:9px;background:#c0392b"></i><i style="left:34%;top:52%;width:32%;height:9px;background:#1f6f6b"></i><i style="left:4%;top:10%;width:13%;height:20%;background:#fff;transform:rotate(-10deg);border-radius:3px;box-shadow:0 2px 4px rgba(0,0,0,.2)"></i><i style="left:83%;top:8%;width:13%;height:20%;background:#fff;transform:rotate(9deg);border-radius:3px;box-shadow:0 2px 4px rgba(0,0,0,.2)"></i><i style="left:6%;top:62%;width:13%;height:20%;background:#fff;transform:rotate(7deg);border-radius:3px;box-shadow:0 2px 4px rgba(0,0,0,.2)"></i><i style="left:82%;top:64%;width:13%;height:20%;background:#fff;transform:rotate(-8deg);border-radius:3px;box-shadow:0 2px 4px rgba(0,0,0,.2)"></i>',
  stitched:'<i style="left:5%;top:16%;width:26%;height:68%;background:#c0392b;border-radius:5px;outline:1px dashed rgba(255,255,255,.7);outline-offset:-3px"></i><i style="left:37%;top:16%;width:26%;height:68%;background:#e8a628;border-radius:5px;outline:1px dashed rgba(255,255,255,.7);outline-offset:-3px"></i><i style="left:69%;top:16%;width:26%;height:68%;background:#1f6f6b;border-radius:5px;outline:1px dashed rgba(255,255,255,.7);outline-offset:-3px"></i>',
  arch:'<i style="left:5%;top:14%;width:26%;height:72%;background:#e9dcc6;border-radius:5px"></i><i style="left:37%;top:14%;width:26%;height:72%;background:#e9dcc6;border-radius:5px"></i><i style="left:69%;top:14%;width:26%;height:72%;background:#e9dcc6;border-radius:5px"></i><i style="left:9%;top:20%;width:18%;height:42%;background:#c0392b;border-radius:999px 999px 3px 3px"></i><i style="left:41%;top:20%;width:18%;height:42%;background:#e8a628;border-radius:999px 999px 3px 3px"></i><i style="left:73%;top:20%;width:18%;height:42%;background:#1f6f6b;border-radius:999px 999px 3px 3px"></i>',
  clean:'<i style="left:5%;top:16%;width:26%;height:50%;background:#c0392b;border-radius:5px"></i><i style="left:37%;top:16%;width:26%;height:50%;background:#e8a628;border-radius:5px"></i><i style="left:69%;top:16%;width:26%;height:50%;background:#1f6f6b;border-radius:5px"></i><i style="left:5%;top:72%;width:18%;height:5px;background:#2a1913"></i><i style="left:37%;top:72%;width:18%;height:5px;background:#2a1913"></i><i style="left:69%;top:72%;width:18%;height:5px;background:#2a1913"></i>',
  crossed:'<i style="left:-5%;right:-5%;top:38%;height:20%;background:#c0392b;transform:rotate(5deg)"></i><i style="left:-5%;right:-5%;top:38%;height:20%;background:#1f6f6b;transform:rotate(-6deg)"></i>',
  single:'<i style="left:-5%;right:-5%;top:40%;height:20%;background:#1f6f6b;transform:rotate(-3deg)"></i>'
};
const opt = (key, val, name, note, kind) => `<button class="st-opt ${A.S[key]===val?'on':''}" data-set="${key}" data-val="${val}"><span class="th th-sz th-${kind} th-${val}">${thumb[val]}</span><span class="st-on"><b>${name}</b><small>${note}</small></span></button>`;

function panel(){
  const S = A.S;
  const T = {
    pages: `<a class="st-dir" href="variations.html"><b>DESIGN DIRECTIONS</b><span>5 original concepts · compare &amp; customise →</span></a><p class="st-h">PAGES</p><p class="st-p">We build the site one page at a time. Finish and approve each page before the next one starts.</p>
      <ol class="st-pages">${PAGES.map(p=>`<li class="${p[2]}"><span>${p[0]}</span><b>${p[1]}</b><em>${p[2]==='live'?'EDITING':'NEXT'}</em></li>`).join('')}</ol>`,
    templates: `<a class="st-dir" href="variations.html"><b>DESIGN DIRECTIONS</b><span>5 original concepts · compare &amp; customise →</span></a><p class="st-h">HERO</p><div class="st-grid two">${opt('template','A','Medallions','Spinning suzani, 3 stickers','hero')}${opt('template','B','Sticker wall','Centred, 6 stickers to drag','hero')}</div>
      <p class="st-h">PRODUCT CARDS</p><div class="st-grid">${opt('card','stitched','Stitched','Coloured, sewn edge','card')}${opt('card','arch','Iwan arch','Palace doorway frame','card')}${opt('card','clean','Clean','Colour tile, text below','card')}</div>
      <p class="st-h">CARDS PER ROW</p><div class="st-seg">${[2,3,4].map(n=>`<button data-set="cols" data-val="${n}" data-num class="${S.cols===n?'on':''}">${n}</button>`).join('')}</div>
      <p class="st-h">WELCOME RIBBONS</p><div class="st-grid two">${opt('ribbons','crossed','Crossed','Two ribbons, opposite ways','rb')}${opt('ribbons','single','Single','One calm ribbon','rb')}</div>`,
    style: `<p class="st-h">PALETTE</p><div class="st-list">${Object.entries(A.PALETTES).map(([k,p])=>`<button data-set="palette" data-val="${k}" class="st-pal ${S.palette===k?'on':''}"><span>${[p.bg,p.a1,p.a2,p.a3].map(c=>`<i style="background:${c}"></i>`).join('')}</span><b>${p.name}</b></button>`).join('')}</div>
      <p class="st-h">YOUR OWN COLOURS</p><div class="st-cols">${['a1','a2','a3'].map((k,i)=>`<label class="st-pick"><input type="color" data-input="${k}" value="${S[k]||A.PALETTES[S.palette]?.[k]||'#000000'}"><span>${['MAIN','SECOND','THIRD'][i]}</span></label>`).join('')}${S.a1||S.a2||S.a3?'<button class="st-link" data-set="palette" data-val="'+S.palette+'">Back to palette colours</button>':''}</div>
      <p class="st-h">HEADLINE FONT</p><div class="st-list">${FONTS.map(f=>`<button data-set="display" data-val="${f[0]}" class="${S.display===f[0]?'on':''}"><b style="font-family:'${f[0]}'">Aa — ${esc(S.brand)}</b><small>${f[1]}</small></button>`).join('')}</div>
      <p class="st-h">MOTION</p><div class="st-seg">${[[1,'Lively'],[0,'Still']].map(([v,n])=>`<button data-set="motion" data-val="${v}" data-num class="${((S.motion??1)!=0)===!!v?'on':''}">${n}</button>`).join('')}</div>
      <p class="st-h">BRAND NAME</p><input class="st-in" data-input="brand" value="${esc(S.brand)}" maxlength="18">
      <label class="st-range"><span>LOGO LETTER SPACING <output>${S.logoLs}</output></span><input type="range" min="-8" max="30" data-input="logoLs" data-num value="${S.logoLs}"></label>
      <label class="st-range"><span>CORNER RADIUS <output>${S.radius}px</output></span><input type="range" min="0" max="40" data-input="radius" data-num value="${S.radius}"></label>
      <p class="st-h">CURRENCY</p><div class="st-seg">${Object.keys(A.CUR).map(c=>`<button data-set="currency" data-val="${c}" class="${S.currency===c?'on':''}">${c}</button>`).join('')}</div>`,
    content: `<p class="st-h">LANGUAGE YOU ARE EDITING</p><div class="st-seg">${Object.entries(A.LANGS).map(([c,n])=>`<button data-lang="${c}" class="${A.lang===c?'on':''}">${n}</button>`).join('')}</div>
      <p class="st-p" style="margin-top:8px">Text you type is saved for this language only. The other languages keep their own text.</p>
      <p class="st-h">EDIT ON THE PAGE</p>
      <label class="st-sw2"><input type="checkbox" id="stText" ${document.body.classList.contains('text-edit')?'checked':''}><i></i><span><b>Edit text</b><small>Click any headline or paragraph and type</small></span></label>
      <label class="st-sw2"><input type="checkbox" id="stImg" ${document.body.classList.contains('img-edit')?'checked':''}><i></i><span><b>Replace images</b><small>Click any picture to upload your photo</small></span></label>
      <p class="st-h">SECTIONS · ORDER &amp; VISIBILITY</p>
      <ul class="st-secs">${S.order.map((id,i)=>`<li><label><input type="checkbox" data-sec="${id}" ${S.hidden.includes(id)?'':'checked'}>${SECTION_NAMES[id]||id}</label><span><button data-mv="${i}" data-d="-1" ${i?'':'disabled'} aria-label="Move up">↑</button><button data-mv="${i}" data-d="1" ${i<S.order.length-1?'':'disabled'} aria-label="Move down">↓</button></span></li>`).join('')}</ul>
      <button class="st-link" id="stClearText">Restore original text</button> <button class="st-link" id="stClearImg">Remove uploaded images</button>`,
    products: `<p class="st-h">PRODUCTS & PHOTOS</p><p class="st-p">Products, photos, stock, prices, translations and orders are managed in the Admin panel. Changes there appear here instantly.</p>
      <a class="st-btn solid" href="admin.html">OPEN ADMIN PANEL →</a>`
  };
  return T[tab];
}

function build(){
  const root = document.createElement('div');
  root.innerHTML = `<button class="st-fab" id="stFab" aria-label="Open Studio"><i></i>STUDIO</button>
  <aside class="st" id="st" aria-label="Studio">
    <div class="st-top"><div><b>STUDIO</b><small>PAGE 01 · HOME</small></div><a class="st-adm" href="admin.html">ADMIN PANEL →</a><button class="st-x" id="stX" aria-label="Close Studio"></button></div>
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
const STYLE_KEYS = ['palette','a1','a2','a3','display','brand','logoLs','radius','motion','ribbons'];

/* ---------- text & image edit modes ---------- */
function setTextMode(on){
  const was = document.body.classList.contains('text-edit');
  document.body.classList.toggle('text-edit', on);
  if (was !== on) A.applyTexts();
  $$('[data-edit]').forEach(el=>{ if (on){ try { el.contentEditable = 'plaintext-only'; } catch(e){ el.contentEditable = 'true'; } el.spellcheck = false; } else el.removeAttribute('contenteditable'); });
}
document.addEventListener('input', e => {
  const el = e.target.closest?.('[data-edit][contenteditable]'); if (!el) return;
  (A.S.texts[A.lang] ||= {})[el.dataset.edit] = el.innerText.replace(/\n$/,'');
  if (el.closest('.mq-track')) $$('span:not(:first-child)', el.closest('.mq-track')).forEach(s=>s.textContent = el.innerText);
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
  const pop = $('#stPop');
  if (slots.some(m=>m.hasAttribute('data-prod')||m.closest('.card-media'))){ pop.innerHTML = `<p>PRODUCT PHOTOS</p><a class="st-pop-a" href="admin.html#products">MANAGE IN ADMIN PANEL →</a>`; pop.hidden = false; pop.style.left = Math.min(e.clientX, innerWidth-232)+'px'; pop.style.top = Math.min(e.clientY, innerHeight-90)+'px'; return; }
  const _x = 0, name = s => s.classList.contains('alt') ? 'HOVER IMAGE' : 'IMAGE';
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
    if (set){ const k = set.dataset.set; S[k] = set.hasAttribute('data-num') ? +set.dataset.val : set.dataset.val; if (k === 'palette') S.a1 = S.a2 = S.a3 = ''; commit(STYLE_KEYS.includes(k) ? 'style' : 'all'); draw(); return; }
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
      commit('style'); }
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

document.addEventListener('app:render', () => { if ($('#stBody') && tab === 'content') draw(); if (document.body.classList.contains('text-edit')) setTextMode(true); });
document.addEventListener('app:ready', () => {
  A = window.App; build(); bind();
  document.body.classList.remove('st-preview');
  if (sessionStorage.getItem('st.open') !== '') toggle(sessionStorage.getItem('st.open') === '1' || (sessionStorage.getItem('st.open') === null && innerWidth > 900));
  addEventListener('keydown', e => { if ((e.metaKey||e.ctrlKey) && e.key.toLowerCase() === 'e') document.body.classList.remove('st-preview'); });
});
})();
