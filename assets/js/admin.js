/* SITORA Admin — products, photos, stock, translations, orders, activity log, settings and publishing. */
(() => {
'use strict';
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const St = window.Store, LANGS = window.I18N.LANGS, XL = Object.keys(LANGS).filter(l => l !== 'en');
const CATS = ['rings','earrings','necklaces','bracelets','gifts'], TYPES = ['ring','earrings','pendant','cuff','necklace','brooch','bangle'];
const TONES = ['sand','clay','ivory','rose','turq','lapis','ink'], GEMS = ['turq','lapis','coral','gold','pearl'];
const OSTAT = [['new','New','blue'],['reserved','Reserved','warn'],['paid','Paid','ok'],['done','Picked up / shipped','ok'],['cancelled','Cancelled','bad']];
const TONEC = {sand:'#ebe4d8',clay:'#d8c8b1',turq:'#2c6b6e',lapis:'#1b2a4a',ink:'#151515',ivory:'#f4efe7',rose:'#e8d6cf'};
const D = {cat:null, orders:[], log:[], pub:{branch:'main'}, media:[]}, U = new Map();
let view = 'overview', pf = {q:'', st:'all', cat:'', sort:'updated'}, sel = new Set(), of = 'all';

/* ---------- utils ---------- */
const money = n => '$' + (+n || 0).toLocaleString('en-US', {maximumFractionDigits: 2});
const ago = t => { if (!t) return '—'; const s = (Date.now() - t) / 1000; return s < 60 ? 'just now' : s < 3600 ? Math.floor(s/60) + ' min ago' : s < 86400 ? Math.floor(s/3600) + ' h ago' : new Date(t).toLocaleDateString(undefined, {day:'numeric', month:'short'}); };
const kb = b => b > 1048576 ? (b/1048576).toFixed(1) + ' MB' : Math.round(b/1024) + ' KB';
let tt; function toast(m, bad){ const t = $('#toast'); t.textContent = m; t.className = 'toast on' + (bad ? ' bad' : ''); clearTimeout(tt); tt = setTimeout(() => t.className = 'toast', 2600); }
const img = ref => ref ? (U.get(ref) || (ref.startsWith('idb:') ? '' : ref)) : '';
const low = p => p.stock !== '' && p.stock != null && +p.stock > 0 && +p.stock <= (+D.cat.shop.lowStock || 2);
const out = p => p.stock !== '' && p.stock != null && +p.stock <= 0;
const missingTr = p => XL.filter(l => !p.tr?.[l]?.name);
const thumb = p => { const u = img(p.images?.[0]); return u ? `<img src="${esc(u)}" alt="" loading="lazy">` : `<svg viewBox="0 0 30 40"><rect width="30" height="40" fill="${TONEC[p.tone]||'#eee'}"/><path d="M15 12l1.6 4 4-1.5-1.5 4 1.5 4-4-1.5-1.6 4-1.6-4-4 1.5 1.5-4-1.5-4 4 1.5z" fill="none" stroke="#8a7a63" stroke-width=".7"/></svg>`; };
const stPill = s => s === 'draft' ? '<span class="pill warn">Draft</span>' : s === 'hidden' ? '<span class="pill">Hidden</span>' : '<span class="pill ok">Live</span>';
const tr = (p, l) => ((p.tr ||= {})[l] ||= {});

/* ---------- data ---------- */
async function load(){
  let c = await St.get('catalog');
  if (!c){ const b = await St.catalog({live: true}); c = {products: b.products, shop: {...St.DEFAULT_SHOP, ...b.shop}, updated: Date.now(), publishedAt: b.source === 'published' ? Date.now() : 0}; }
  c.shop = {...St.DEFAULT_SHOP, ...c.shop};
  D.cat = c; D.orders = await St.get('orders') || []; D.log = await St.get('log') || []; D.pub = {branch:'main', ...(await St.get('pub') || {})};
  D.media = await St.mediaAll(); D.media.forEach(m => U.set('idb:' + m.id, URL.createObjectURL(m.blob)));
}
let sv; async function saveCat(msg){
  D.cat.updated = Date.now(); await St.set('catalog', D.cat); if (msg) await log(msg);
  const s = $('#saved'); s.textContent = 'Saved ✓'; clearTimeout(sv); sv = setTimeout(() => s.textContent = '', 1800); side();
}
async function log(msg){ D.log.unshift({t: Date.now(), msg}); D.log.length = Math.min(D.log.length, 800); await St.set('log', D.log); }
const saveOrders = () => St.set('orders', D.orders);
const dirty = () => (D.cat.updated || 0) > (D.cat.publishedAt || 0);

/* ---------- lock (PIN) ---------- */
async function hash(pin){ const s = 'sitora:' + pin; if (crypto.subtle) { const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)); return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2,'0')).join(''); } let h = 0; for (const c of s) h = (h*31 + c.charCodeAt(0)) | 0; return 'w' + h; }
function lockUI(){
  const has = localStorage.getItem('sitora.pin');
  $('#lockP').textContent = has ? 'Enter your PIN' : 'Create a PIN (4–12 digits) to protect the admin on this device';
  $('#pin2').hidden = !!has; $('#lockBtn').textContent = has ? 'Unlock' : 'Create PIN'; $('#pin').value = $('#pin2').value = ''; $('#lockErr').textContent = '';
  $('#lock').hidden = false; $('#app').hidden = true; setTimeout(() => $('#pin').focus(), 50);
}
$('#lockForm').onsubmit = async e => {
  e.preventDefault(); const p = $('#pin').value.trim(), has = localStorage.getItem('sitora.pin');
  if (!/^\d{4,12}$/.test(p)) return $('#lockErr').textContent = 'Use 4 to 12 digits';
  if (!has){ if (p !== $('#pin2').value.trim()) return $('#lockErr').textContent = 'The two PINs do not match'; localStorage.setItem('sitora.pin', await hash(p)); }
  else if (await hash(p) !== has){ $('#lockErr').textContent = 'Wrong PIN'; $('#pin').value = ''; return; }
  sessionStorage.setItem('sitora.adm', Date.now()); start();
};
$('#lockNow').onclick = () => { sessionStorage.removeItem('sitora.adm'); lockUI(); };
let idle; const poke = () => { clearTimeout(idle); idle = setTimeout(() => { sessionStorage.removeItem('sitora.adm'); lockUI(); toast('Locked after 30 minutes without activity'); }, 30*60*1000); };
['click','keydown'].forEach(ev => addEventListener(ev, poke, {passive: true}));

/* ---------- shell ---------- */
function side(){
  const P = D.cat.products;
  $('#nP').textContent = P.length; $('#nM').textContent = D.media.length; $('#nO').textContent = D.orders.filter(o => ['new','reserved'].includes(o.status)).length || '';
  const d = dirty(), pc = $('#pubcard'); pc.className = 'pubcard' + (d ? ' dirty' : '');
  pc.innerHTML = `<b><span class="dot"></span>${d ? 'Unpublished changes' : 'Everything is published'}</b><small>${D.cat.publishedAt ? 'Last published ' + ago(D.cat.publishedAt) : 'Never published yet'}</small>`;
  $('#pubBtn').textContent = d ? 'Publish changes' : 'Publish';
}
function go(v){
  view = ['overview','products','media','orders','activity','settings'].includes(v) ? v : 'overview';
  $$('#nav a').forEach(a => a.classList.toggle('on', a.dataset.v === view));
  $('#title').textContent = {overview:'Overview', products:'Products', media:'Photos', orders:'Orders', activity:'Activity log', settings:'Settings'}[view];
  $('.side').classList.remove('open'); sel.clear(); render();
}
function render(){ $('#view').innerHTML = V[view](); after[view]?.(); side(); }
addEventListener('hashchange', () => go(location.hash.slice(1)));
$('#menuB').onclick = () => $('.side').classList.toggle('open');

/* ---------- views ---------- */
const V = {}, after = {};
V.overview = () => {
  const P = D.cat.products, live = P.filter(p => p.status !== 'draft' && p.status !== 'hidden');
  const now = Date.now(), d30 = now - 30*864e5, paid = D.orders.filter(o => ['paid','done'].includes(o.status));
  const rev = paid.filter(o => o.date >= d30).reduce((a,o) => a + total(o), 0), open = D.orders.filter(o => ['new','reserved'].includes(o.status));
  const issues = [];
  P.forEach(p => {
    if (!p.images?.length) issues.push([p, 'No photo — the shop shows a drawing instead', 'warn']);
    if (out(p) && p.status !== 'hidden') issues.push([p, 'Sold out', 'bad']);
    else if (low(p)) issues.push([p, `Only ${p.stock} left in stock`, 'warn']);
    const m = missingTr(p); if (m.length) issues.push([p, 'Missing translation: ' + m.map(l => LANGS[l]).join(', '), 'blue']);
    if (!p.desc) issues.push([p, 'No description', 'warn']);
  });
  const byCat = CATS.map(c => [c, P.filter(p => p.cat === c).reduce((a,p) => a + (+p.stock || 0), 0)]), maxC = Math.max(1, ...byCat.map(x => x[1]));
  const days = [...Array(14)].map((_,i) => { const d = new Date(now - (13-i)*864e5); d.setHours(0,0,0,0); const s = d.getTime(); return [d, paid.filter(o => o.date >= s && o.date < s + 864e5).reduce((a,o) => a + total(o), 0)]; }), maxD = Math.max(1, ...days.map(x => x[1]));
  const best = {}; paid.forEach(o => o.items.forEach(i => best[i.id] = (best[i.id] || 0) + (+i.qty || 0)));
  const bestL = Object.entries(best).sort((a,b) => b[1]-a[1]).slice(0,5);
  return `<div class="kpis">
    <button class="kpi" data-goto="products" data-st="live"><span>Live in the shop</span><b>${live.length}</b><small>${P.length - live.length} draft or hidden</small></button>
    <button class="kpi ${P.filter(low).length?'warn':''}" data-goto="products" data-st="low"><span>Low stock</span><b>${P.filter(low).length}</b><small>${D.cat.shop.lowStock} or fewer left</small></button>
    <button class="kpi ${P.filter(out).length?'bad':''}" data-goto="products" data-st="out"><span>Sold out</span><b>${P.filter(out).length}</b><small>Hidden from “add to bag”</small></button>
    <button class="kpi" data-goto="products" data-st="nophoto"><span>Without photos</span><b>${P.filter(p => !p.images?.length).length}</b><small>${D.media.length} photos uploaded</small></button>
    <div class="kpi"><span>Stock value</span><b>${money(P.reduce((a,p) => a + (+p.price||0)*(+p.stock||0), 0))}</b><small>${P.reduce((a,p) => a + (+p.stock||0), 0)} pieces in stock</small></div>
    <button class="kpi" data-goto="orders"><span>Open orders</span><b>${open.length}</b><small>New or reserved</small></button>
    <div class="kpi"><span>Sales, last 30 days</span><b>${money(rev)}</b><small>${paid.filter(o => o.date >= d30).length} paid orders</small></div>
    <div class="kpi"><span>Site status</span><b style="font-size:16px;margin-top:6px">${dirty() ? 'Changes waiting' : 'Up to date'}</b><small>${D.cat.publishedAt ? 'Published ' + ago(D.cat.publishedAt) : 'Not published yet'}</small></div>
  </div>
  <div class="grid2">
    <div class="card"><h2>Needs attention <small>${issues.length}</small></h2><div class="list">${issues.slice(0,12).map(([p,m,c]) => `<div><span class="th">${thumb(p)}</span><span><b style="font-weight:500">${esc(p.name)}</b><br><span class="pill ${c}">${esc(m)}</span></span><button class="b sm when" data-edit="${p.id}">Fix</button></div>`).join('') || '<p class="empty">Nothing to fix. Everything looks good.</p>'}</div></div>
    <div class="card"><h2>Recent activity <a class="b sm" href="#activity">All</a></h2><div class="list">${D.log.slice(0,9).map(l => `<div><span>${esc(l.msg)}</span><span class="when">${ago(l.t)}</span></div>`).join('') || '<p class="empty">No activity yet.</p>'}</div></div>
  </div>
  <div class="grid2">
    <div class="card"><h2>Sales, last 14 days <small>from orders marked paid</small></h2><div class="cols">${days.map(([d,v]) => `<div title="${d.toLocaleDateString()} · ${money(v)}"><i style="height:${v/maxD*100}%"></i><small>${d.getDate()}</small></div>`).join('')}</div></div>
    <div class="card"><h2>Stock by category</h2><div class="bars">${byCat.map(([c,v]) => `<div><span>${c[0].toUpperCase()+c.slice(1)}</span><i style="width:${v/maxC*100}%"></i><em>${v}</em></div>`).join('')}</div>
      <h2 style="margin-top:20px">Best sellers</h2><div class="list">${bestL.map(([id,q]) => { const p = byId(id); return `<div><span>${esc(p?.name || id)}</span><span class="when">${q} sold</span></div>`; }).join('') || '<p class="empty">Record paid orders to see best sellers.</p>'}</div></div>
  </div>`;
};
const byId = id => D.cat.products.find(p => p.id === id);

V.products = () => {
  const P = D.cat.products, cnt = f => P.filter(f).length;
  const F = {all:[()=>1,'All'], live:[p=>p.status!=='draft'&&p.status!=='hidden','Live'], draft:[p=>p.status==='draft','Draft'], hidden:[p=>p.status==='hidden','Hidden'], low:[low,'Low stock'], out:[out,'Sold out'], nophoto:[p=>!p.images?.length,'No photo'], notr:[p=>missingTr(p).length,'Missing translation']};
  return `<div class="tools"><input class="search" id="pq" placeholder="Search name, SKU, stone…" value="${esc(pf.q)}" aria-label="Search products">
    <select class="sel" id="pcat" aria-label="Category"><option value="">All categories</option>${CATS.map(c => `<option ${pf.cat===c?'selected':''}>${c}</option>`).join('')}</select>
    <select class="sel" id="psort" aria-label="Sort">${[['updated','Recently edited'],['name','Name A–Z'],['price','Price low–high'],['-price','Price high–low'],['stock','Stock low–high']].map(([v,n]) => `<option value="${v}" ${pf.sort===v?'selected':''}>${n}</option>`).join('')}</select>
    <button class="b dark" id="newP">+ New product</button></div>
  <div class="chips" id="pchips">${Object.entries(F).map(([k,[f,n]]) => `<button data-st="${k}" class="${pf.st===k?'on':''}">${n}<b>${cnt(f)}</b></button>`).join('')}</div>
  <div class="tbl-wrap"><table><thead><tr><th><input type="checkbox" class="chk" id="all" aria-label="Select all"></th><th>Product</th><th class="hide-s">Category</th><th>Price</th><th>Stock</th><th>Status</th><th class="hide-s">Edited</th><th></th></tr></thead><tbody id="ptb"></tbody></table></div>
  <p class="note">Tip: drag photos from your computer straight onto a product row to add them. The first photo is the main picture, the second appears when a visitor hovers.</p>
  <div id="bulk"></div>`;
};
function prows(){
  const F = {all:()=>1, live:p=>p.status!=='draft'&&p.status!=='hidden', draft:p=>p.status==='draft', hidden:p=>p.status==='hidden', low, out, nophoto:p=>!p.images?.length, notr:p=>missingTr(p).length};
  const q = pf.q.toLowerCase();
  let L = D.cat.products.filter(F[pf.st]).filter(p => !pf.cat || p.cat === pf.cat).filter(p => !q || [p.name,p.sku,p.stone,p.material,p.cat,...Object.values(p.tr||{}).map(x=>x.name)].join(' ').toLowerCase().includes(q));
  const k = pf.sort.replace('-',''), dir = pf.sort[0] === '-' ? -1 : 1;
  L.sort((a,b) => k === 'updated' ? (b.updated||0)-(a.updated||0) : k === 'name' ? a.name.localeCompare(b.name) : dir*((+a[k]||0)-(+b[k]||0)));
  $('#ptb').innerHTML = L.map(p => { const m = missingTr(p);
    return `<tr data-id="${p.id}"><td><input type="checkbox" class="chk" data-sel="${p.id}" ${sel.has(p.id)?'checked':''} aria-label="Select ${esc(p.name)}"></td>
    <td><div class="pn" data-edit="${p.id}"><span class="th">${thumb(p)}</span><span><b>${esc(p.name)}${p.featured?' ★':''}</b><small>${esc(p.sku||'—')} · ${p.images?.length||0} photo${p.images?.length===1?'':'s'}</small><span class="langdots">${Object.keys(LANGS).map(l => `<i class="${l!=='en'&&m.includes(l)?'no':''}" title="${LANGS[l]}">${l.toUpperCase()}</i>`).join('')}</span></span></div></td>
    <td class="hide-s">${esc(p.cat)}</td><td>${money(p.price)}${p.compare>p.price?`<br><small style="color:var(--mut);text-decoration:line-through">${money(p.compare)}</small>`:''}</td>
    <td><span class="stock ${out(p)?'out':low(p)?'low':''}"><button data-stk="${p.id}" data-d="-1" aria-label="One less">−</button><input type="number" min="0" value="${esc(p.stock)}" data-stock="${p.id}" aria-label="Stock"><button data-stk="${p.id}" data-d="1" aria-label="One more">+</button></span></td>
    <td>${stPill(p.status)}</td><td class="hide-s" style="color:var(--mut);font-size:12px">${ago(p.updated)}</td>
    <td><div class="row-a"><button class="b sm" data-edit="${p.id}">Edit</button></div></td></tr>`; }).join('') || `<tr><td colspan="8"><p class="empty">No products match.</p></td></tr>`;
  $('#all').checked = L.length && L.every(p => sel.has(p.id));
  $('#bulk').innerHTML = sel.size ? `<div class="bulk"><span>${sel.size} selected</span><button class="b sm" data-bulk="published">Make live</button><button class="b sm" data-bulk="draft">Set to draft</button><button class="b sm" data-bulk="hidden">Hide</button><button class="b sm red" data-bulk="delete">Delete</button><button class="b sm" data-bulk="none">Clear</button></div>` : '';
  // drop photos onto a row
  $$('#ptb tr[data-id]').forEach(tr => {
    tr.ondragover = e => { if (e.dataTransfer.types.includes('Files')){ e.preventDefault(); tr.classList.add('drop'); } };
    tr.ondragleave = () => tr.classList.remove('drop');
    tr.ondrop = async e => { e.preventDefault(); tr.classList.remove('drop'); const p = byId(tr.dataset.id), ids = await upload(e.dataTransfer.files); if (!ids.length) return; p.images = [...(p.images||[]), ...ids]; p.updated = Date.now(); await saveCat(`Added ${ids.length} photo${ids.length>1?'s':''} to “${p.name}”`); prows(); };
  });
}
after.products = () => {
  prows();
  $('#pq').oninput = e => { pf.q = e.target.value; prows(); };
  $('#pcat').onchange = e => { pf.cat = e.target.value; prows(); };
  $('#psort').onchange = e => { pf.sort = e.target.value; prows(); };
  $('#pchips').onclick = e => { const b = e.target.closest('[data-st]'); if (b){ pf.st = b.dataset.st; $$('#pchips button').forEach(x => x.classList.toggle('on', x === b)); prows(); } };
  $('#newP').onclick = () => edit(null);
  $('#all').onchange = e => { $$('[data-sel]').forEach(c => e.target.checked ? sel.add(c.dataset.sel) : sel.delete(c.dataset.sel)); prows(); };
};

V.media = () => {
  const used = id => D.cat.products.filter(p => p.images?.includes('idb:' + id));
  return `<div class="drop" id="mdrop"><b>Upload photos</b> — drop files here or click. JPG, PNG or WebP. Large photos are resized to 1600 px and compressed automatically.</div>
  <div class="tools"><span style="color:var(--mut);font-size:13px">${D.media.length} photos · ${kb(D.media.reduce((a,m) => a + m.size, 0))} stored on this device</span>
  ${D.media.some(m => !used(m.id).length) ? '<button class="b sm red" id="delUnused" style="margin-left:auto">Delete unused photos</button>' : ''}</div>
  <div class="media-grid">${D.media.slice().sort((a,b) => b.date - a.date).map(m => { const u = used(m.id);
    return `<div class="mcard"><div class="img"><img src="${esc(U.get('idb:'+m.id))}" alt="${esc(m.name)}" loading="lazy">${m.published?'<span class="pill ok">Published</span>':'<span class="pill warn">Not published</span>'}</div>
    <div class="meta"><b title="${esc(m.name)}">${esc(m.name)}</b><small>${m.w}×${m.h} · ${kb(m.size)} · ${ago(m.date)}</small><small>${u.length ? 'Used by: ' + u.map(p => esc(p.name)).join(', ') : 'Not used yet'}</small></div>
    <div class="acts"><button class="b sm" data-assign="${m.id}">Add to product</button><button class="b sm red" data-delm="${m.id}" aria-label="Delete photo">Delete</button></div></div>`; }).join('') || ''}</div>
  ${D.media.length ? '' : '<p class="empty">No photos yet. Upload your first product photos above.</p>'}`;
};
after.media = () => { const d = $('#mdrop'); dropzone(d, async files => { const ids = await upload(files); if (ids.length){ await log(`Uploaded ${ids.length} photo${ids.length>1?'s':''}`); render(); } }); };

V.orders = () => {
  const L = D.orders.filter(o => of === 'all' || o.status === of).sort((a,b) => b.date - a.date);
  return `<p class="note">Visitors send orders to your WhatsApp or Telegram with a reference such as <b>SIT-4K2PQ</b>. Record each order here: marking it <b>Paid</b> takes the pieces out of stock, <b>Cancelled</b> puts them back.</p>
  <div class="tools"><div class="chips" id="ochips">${[['all','All'],...OSTAT].map(([k,n]) => `<button data-os="${k}" class="${of===k?'on':''}">${n}<b>${k==='all'?D.orders.length:D.orders.filter(o=>o.status===k).length}</b></button>`).join('')}</div>
  <button class="b dark" id="newO" style="margin-left:auto">+ Record order</button></div>
  <div class="tbl-wrap"><table><thead><tr><th>Ref</th><th>Date</th><th>Customer</th><th class="hide-s">Items</th><th>Total</th><th class="hide-s">Channel</th><th>Status</th><th></th></tr></thead><tbody>
  ${L.map(o => `<tr><td><b style="font-weight:500">${esc(o.ref)}</b></td><td style="white-space:nowrap">${new Date(o.date).toLocaleDateString(undefined,{day:'numeric',month:'short'})}</td><td>${esc(o.name)}<br><small style="color:var(--mut)">${esc(o.contact||'')}</small></td>
    <td class="hide-s" style="font-size:12px">${o.items.map(i => `${i.qty} × ${esc(byId(i.id)?.name || i.name || i.id)}${i.size?' ('+esc(i.size)+')':''}`).join('<br>')}</td><td>${money(total(o))}</td><td class="hide-s">${esc(o.channel)}</td>
    <td><select class="sel" data-ost="${o.id}" aria-label="Status" style="height:32px">${OSTAT.map(([k,n]) => `<option value="${k}" ${o.status===k?'selected':''}>${n}</option>`).join('')}</select></td>
    <td><button class="b sm" data-oedit="${o.id}">Edit</button></td></tr>`).join('') || '<tr><td colspan="8"><p class="empty">No orders recorded yet.</p></td></tr>'}</tbody></table></div>`;
};
after.orders = () => {
  $('#ochips').onclick = e => { const b = e.target.closest('[data-os]'); if (b){ of = b.dataset.os; render(); } };
  $('#newO').onclick = () => orderForm(null);
};
const total = o => o.items.reduce((a,i) => a + (+i.price||0)*(+i.qty||0), 0);

V.activity = () => `<div class="tools"><input class="search" id="aq" placeholder="Search the log…" aria-label="Search log"><button class="b sm" id="csvLog">Copy as text</button></div>
  <div class="card"><div class="list" id="alist"></div></div>`;
after.activity = () => {
  const draw = () => { const q = $('#aq').value.toLowerCase(); $('#alist').innerHTML = D.log.filter(l => l.msg.toLowerCase().includes(q)).map(l => `<div><span>${esc(l.msg)}</span><span class="when" title="${new Date(l.t).toLocaleString()}">${new Date(l.t).toLocaleString(undefined,{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})}</span></div>`).join('') || '<p class="empty">No activity.</p>'; };
  draw(); $('#aq').oninput = draw;
  $('#csvLog').onclick = async () => { try { await navigator.clipboard.writeText(D.log.map(l => new Date(l.t).toISOString() + '\t' + l.msg).join('\n')); toast('Log copied'); } catch (e) { toast('Copy is not allowed here', 1); } };
};

V.settings = () => { const s = D.cat.shop, g = D.pub;
  return `<div class="card"><h2>Shop contacts <small>where orders from the website are sent</small></h2><div class="f">
    <label>WhatsApp number <span class="hint">with country code, e.g. +998 90 123 45 67</span><input id="sWa" value="${esc(s.whatsapp)}" inputmode="tel"></label>
    <label>Telegram username <span class="hint">e.g. @sitora_bukhara</span><input id="sTg" value="${esc(s.telegram)}"></label>
    <label>Contact e-mail<input id="sEm" type="email" value="${esc(s.email)}"></label>
    <label>Low stock warning at <span class="hint">pieces left</span><input id="sLow" type="number" min="0" value="${esc(s.lowStock)}"></label></div>
    <div class="m-act" style="margin-top:14px"><button class="b dark" id="saveShop">Save contacts</button></div></div>
  <div class="card"><h2>Publishing to GitHub <small>${g.token ? 'connected' : 'not connected'}</small></h2>
    <div class="note"><ol><li>On GitHub, open <b>Settings → Developer settings → Personal access tokens → Fine-grained tokens</b> and create a token.</li><li>Give it access to <b>only the website repository</b>, with <b>Contents: Read and write</b>.</li><li>Paste it below. It is stored only in this browser and is sent only to GitHub.</li></ol></div>
    <div class="f three" style="margin-top:14px"><label>Owner<input id="gOwner" value="${esc(g.owner)}" placeholder="your-github-name"></label><label>Repository<input id="gRepo" value="${esc(g.repo)}" placeholder="sitora-bukhara"></label><label>Branch<input id="gBr" value="${esc(g.branch||'main')}"></label>
    <label class="w">Access token<input id="gTok" type="password" value="${esc(g.token)}" placeholder="github_pat_…" autocomplete="off"></label></div>
    <div class="m-act" style="margin-top:14px"><button class="b" id="testGh">Test connection</button><button class="b dark" id="saveGh">Save</button></div></div>
  <div class="card"><h2>Security</h2><div class="f"><label>New PIN<input id="nPin" type="password" inputmode="numeric" maxlength="12"></label><label>Repeat new PIN<input id="nPin2" type="password" inputmode="numeric" maxlength="12"></label></div>
    <div class="m-act" style="margin-top:14px"><button class="b" id="savePin">Change PIN</button></div>
    <p class="note" style="margin-top:12px">The PIN protects the admin on this device. The real lock on your live website is the GitHub token: without it, nobody can publish changes.</p></div>
  <div class="card"><h2>Backup</h2><p style="color:var(--mut);font-size:13px;margin-bottom:12px">Save everything (products, photos, orders, log) into one file, or restore it on another computer.</p>
    <div class="m-act" style="justify-content:flex-start"><button class="b" id="bkOut">Download backup</button><button class="b" id="bkIn">Restore from backup</button><button class="b red" id="resetDemo" style="margin-left:auto">Reset to demo products</button></div></div>`;
};
after.settings = () => {
  $('#saveShop').onclick = async () => { const s = D.cat.shop; Object.assign(s, {whatsapp:$('#sWa').value.trim(), telegram:$('#sTg').value.trim(), email:$('#sEm').value.trim(), lowStock:Math.max(0, +$('#sLow').value || 0)}); await saveCat('Updated shop contacts'); toast('Contacts saved'); };
  const readGh = () => ({owner:$('#gOwner').value.trim(), repo:$('#gRepo').value.trim(), branch:$('#gBr').value.trim() || 'main', token:$('#gTok').value.trim()});
  $('#saveGh').onclick = async () => { D.pub = {...D.pub, ...readGh()}; await St.set('pub', D.pub); await log('Updated publishing settings'); toast('Publishing settings saved'); render(); };
  $('#testGh').onclick = async () => { const g = readGh(); try { const r = await ghReq(g, ''); toast(r?.permissions?.push ? `Connected to ${r.full_name} ✓` : 'Connected, but this token cannot write. Allow “Contents: Read and write”.', !r?.permissions?.push); } catch (e) { toast(e.message, 1); } };
  $('#savePin').onclick = async () => { const a = $('#nPin').value.trim(); if (!/^\d{4,12}$/.test(a)) return toast('Use 4 to 12 digits', 1); if (a !== $('#nPin2').value.trim()) return toast('The PINs do not match', 1); localStorage.setItem('sitora.pin', await hash(a)); await log('Changed the admin PIN'); toast('PIN changed'); render(); };
  $('#bkOut').onclick = backup; $('#bkIn').onclick = restore;
  $('#resetDemo').onclick = () => confirmBox('Replace all products with the 8 demo products? Photos, orders and the log are kept.', 'Reset products', async () => { D.cat.products = structuredClone(St.DEFAULT_PRODUCTS); await saveCat('Reset products to the demo set'); toast('Products reset'); });
};

/* ---------- product editor ---------- */
let W = null;
function edit(id){
  const src = id ? byId(id) : null;
  W = src ? structuredClone(src) : {id:'p'+Date.now().toString(36), sku:'', name:'', cat:'rings', type:'ring', price:0, compare:0, stock:1, tone:'sand', gem:'turq', tag:'NEW', sizes:[], material:'925 sterling silver', stone:'', desc:'', status:'draft', images:[], featured:false, tr:{}};
  W._new = !src; let tl = XL[0];
  const box = $('#drawerBox');
  const draw = () => {
    box.innerHTML = `<div class="d-head"><h3>${W._new ? 'New product' : 'Edit product'}</h3><button class="x" data-x aria-label="Close">×</button></div>
    <div class="d-body">
      <div class="card"><div class="preview"><span class="th">${thumb(W)}</span><div><b>${esc(W.name || 'Product name')}</b><small>${money(W.price)} · ${stPill(W.status)} · ${out(W)?'Sold out':(W.stock===''?'Stock not tracked':W.stock+' in stock')}</small></div>
        <div class="seg" style="margin-left:auto" role="group" aria-label="Status">${[['published','Live'],['draft','Draft'],['hidden','Hidden']].map(([k,n]) => `<button data-status="${k}" class="${W.status===k?'on':''}">${n}</button>`).join('')}</div></div></div>
      <div class="card"><h2>Photos <small>drag to reorder · first = main · second = on hover</small><button class="b sm" id="fromLib">Choose from library</button></h2>
        <div class="drop" id="pdrop"><b>Add photos</b> — drop files here or click to upload</div>
        <div class="photos" id="photos">${W.images.map((r,i) => `<div class="ph" draggable="true" data-i="${i}"><img src="${esc(img(r))}" alt="">${i===0?'<em>MAIN</em>':i===1?'<em class="h">HOVER</em>':''}<button data-rmi="${i}" aria-label="Remove photo">×</button></div>`).join('')}</div></div>
      <div class="card"><h2>Details</h2><div class="f">
        <label class="w">Name (English)<input data-k="name" value="${esc(W.name)}" required></label>
        <label>SKU / code<input data-k="sku" value="${esc(W.sku)}" placeholder="SIT-R02"></label>
        <label>Category<select data-k="cat">${CATS.map(c => `<option ${W.cat===c?'selected':''}>${c}</option>`).join('')}</select></label>
        <label>Price (USD)<input data-k="price" type="number" min="0" step="0.01" value="${esc(W.price)}"></label>
        <label>Old price <span class="hint">shown crossed out, optional</span><input data-k="compare" type="number" min="0" step="0.01" value="${esc(W.compare||'')}"></label>
        <label>Stock <span class="hint">pieces available; empty = not tracked</span><input data-k="stock" type="number" min="0" value="${esc(W.stock)}"></label>
        <label>Label<input data-k="tag" list="tags" value="${esc(W.tag||'')}" placeholder="NEW, BESTSELLER…"><datalist id="tags"><option>NEW<option>BESTSELLER<option>HANDMADE</datalist></label>
        <label>Material<input data-k="material" value="${esc(W.material||'')}"></label>
        <label>Stone<input data-k="stone" value="${esc(W.stone||'')}"></label>
        <label class="w">Sizes <span class="hint">comma separated, e.g. 16, 17, 18 — leave empty for one size</span><input data-k="sizes" value="${esc((W.sizes||[]).join(', '))}"></label>
        <label class="w">Description (English)<textarea data-k="desc" rows="3">${esc(W.desc||'')}</textarea></label>
        <label class="w sw"><input type="checkbox" data-k="featured" ${W.featured?'checked':''}><i></i>Feature this piece first in the shop</label></div></div>
      <div class="card"><h2>Translations</h2><div class="tabs" id="tl">${XL.map(l => `<button data-tl="${l}" class="${tl===l?'on':''}">${LANGS[l]}${!W.tr?.[l]?.name?'<i>•</i>':''}</button>`).join('')}</div>
        <div class="f"><label class="w">Name (${LANGS[tl]})<input data-t="name" value="${esc(W.tr?.[tl]?.name||'')}" placeholder="${esc(W.name)}"></label><label class="w">Description (${LANGS[tl]})<textarea data-t="desc" rows="3" placeholder="${esc(W.desc||'')}">${esc(W.tr?.[tl]?.desc||'')}</textarea></label></div>
        <p style="color:var(--mut);font-size:12px;margin-top:8px">Empty fields fall back to English.</p></div>
      <div class="card"><h2>Drawing shown when there is no photo</h2><div class="f three">
        <label>Shape<select data-k="type">${TYPES.map(c => `<option ${W.type===c?'selected':''}>${c}</option>`).join('')}</select></label>
        <label>Background<select data-k="tone">${TONES.map(c => `<option ${W.tone===c?'selected':''}>${c}</option>`).join('')}</select></label>
        <label>Stone colour<select data-k="gem">${GEMS.map(c => `<option ${W.gem===c?'selected':''}>${c}</option>`).join('')}</select></label></div></div>
    </div>
    <div class="d-foot">${W._new ? '' : '<button class="b red" id="delP">Delete</button><button class="b" id="dupP">Duplicate</button>'}<span class="sp"></span><button class="b" data-x>Cancel</button><button class="b dark" id="saveP">${W._new ? 'Create product' : 'Save changes'}</button></div>`;
    bindEd();
  };
  const bindEd = () => {
    box.oninput = e => { const t = e.target;
      if (t.dataset.k){ const k = t.dataset.k; W[k] = t.type === 'checkbox' ? t.checked : ['price','compare'].includes(k) ? (+t.value || 0) : k === 'stock' ? (t.value === '' ? '' : Math.max(0, Math.floor(+t.value))) : k === 'sizes' ? t.value.split(',').map(x => x.trim()).filter(Boolean) : t.value;
        if (['name','price','stock'].includes(k)) { const pv = $('.preview', box); pv.querySelector('b').textContent = W.name || 'Product name'; } }
      if (t.dataset.t) tr(W, tl)[t.dataset.t] = t.value;
    };
    box.onclick = e => { const t = e.target;
      const s = t.closest('[data-status]'); if (s){ W.status = s.dataset.status; draw(); }
      const l = t.closest('[data-tl]'); if (l){ tl = l.dataset.tl; draw(); }
      const r = t.closest('[data-rmi]'); if (r){ e.stopPropagation(); W.images.splice(+r.dataset.rmi, 1); draw(); }
    };
    dropzone($('#pdrop'), async files => { const ids = await upload(files); W.images.push(...ids); draw(); });
    $('#fromLib').onclick = () => pickFromLib(ids => { W.images.push(...ids.filter(x => !W.images.includes(x))); draw(); });
    let from = null;
    $$('.ph', box).forEach(ph => {
      ph.ondragstart = () => { from = +ph.dataset.i; ph.classList.add('dragging'); };
      ph.ondragend = () => ph.classList.remove('dragging');
      ph.ondragover = e => { e.preventDefault(); ph.classList.add('over'); };
      ph.ondragleave = () => ph.classList.remove('over');
      ph.ondrop = e => { e.preventDefault(); const to = +ph.dataset.i; if (from == null || from === to) return; const [m] = W.images.splice(from, 1); W.images.splice(to, 0, m); from = null; draw(); };
    });
    $('#saveP').onclick = async () => {
      if (!W.name.trim()) { $('[data-k=name]', box).classList.add('bad'); $('[data-k=name]', box).focus(); return toast('Please give the product a name', 1); }
      const isNew = W._new; delete W._new; W.updated = Date.now(); if (!W.sizes?.length) delete W.sizes;
      const i = D.cat.products.findIndex(p => p.id === W.id); i > -1 ? D.cat.products[i] = W : D.cat.products.unshift(W);
      await saveCat(`${isNew ? 'Created' : 'Edited'} “${W.name}”`); closeD(); render(); toast(isNew ? 'Product created' : 'Changes saved');
    };
    $('#delP') && ($('#delP').onclick = () => confirmBox(`Delete “${W.name}”? Its photos stay in the photo library.`, 'Delete', async () => { D.cat.products = D.cat.products.filter(p => p.id !== W.id); await saveCat(`Deleted “${W.name}”`); closeD(); render(); }));
    $('#dupP') && ($('#dupP').onclick = async () => { const c = {...structuredClone(W), id:'p'+Date.now().toString(36), name: W.name + ' (copy)', status:'draft', updated: Date.now()}; delete c._new; D.cat.products.unshift(c); await saveCat(`Duplicated “${W.name}”`); render(); edit(c.id); });
  };
  draw(); $('#drawer').classList.add('open'); $('#drawer').setAttribute('aria-hidden','false');
}
const closeD = () => { $('#drawer').classList.remove('open'); $('#drawer').setAttribute('aria-hidden','true'); W = null; };

/* ---------- photos ---------- */
function dropzone(el, cb){
  el.onclick = () => { const f = $('#fileIn'); f.value = ''; f.accept = 'image/*'; f.onchange = () => cb(f.files); f.click(); };
  el.ondragover = e => { e.preventDefault(); el.classList.add('over'); };
  el.ondragleave = () => el.classList.remove('over');
  el.ondrop = e => { e.preventDefault(); el.classList.remove('over'); cb(e.dataTransfer.files); };
}
async function upload(files){
  const list = [...files].filter(f => f.type.startsWith('image/')), ids = [];
  if (!list.length) { toast('Please choose image files (JPG, PNG or WebP)', 1); return ids; }
  for (const [i,f] of list.entries()){
    toast(`Processing photo ${i+1} of ${list.length}…`);
    try { const m = await St.addPhoto(f); D.media.push(m); U.set('idb:' + m.id, URL.createObjectURL(m.blob)); ids.push('idb:' + m.id); }
    catch (e) { toast(`Could not read ${f.name}`, 1); }
  }
  if (ids.length) toast(`${ids.length} photo${ids.length>1?'s':''} added`);
  side(); return ids;
}
function pickFromLib(cb){
  const chosen = new Set();
  modal(`<div class="m-pad"><h3>Photo library</h3>${D.media.length ? `<div class="pick">${D.media.slice().sort((a,b)=>b.date-a.date).map(m => `<button data-pk="idb:${m.id}" aria-label="${esc(m.name)}"><img src="${esc(U.get('idb:'+m.id))}" alt=""></button>`).join('')}</div>` : '<p>No photos uploaded yet.</p>'}
    <div class="m-act"><button class="b" data-mx>Cancel</button><button class="b dark" id="pkOk">Add selected</button></div></div>`);
  $('#modalBox').onclick = e => { const b = e.target.closest('[data-pk]'); if (b){ chosen.has(b.dataset.pk) ? chosen.delete(b.dataset.pk) : chosen.add(b.dataset.pk); b.classList.toggle('on'); } if (e.target.id === 'pkOk'){ cb([...chosen]); closeM(); } };
}

/* ---------- orders ---------- */
function orderForm(id){
  const o = id ? structuredClone(D.orders.find(x => x.id === id)) : {id:'o'+Date.now().toString(36), ref:'', date:Date.now(), name:'', contact:'', channel:'WhatsApp', status:'new', note:'', items:[{id:D.cat.products[0]?.id, qty:1, size:'', price:D.cat.products[0]?.price||0}]};
  const draw = () => {
    modal(`<div class="m-pad"><h3>${id ? 'Edit order' : 'Record an order'}</h3><div class="f">
      <label>Order ref<input data-o="ref" value="${esc(o.ref)}" placeholder="SIT-XXXXX — from the customer message"></label><label>Date<input type="date" data-o="date" value="${new Date(o.date - new Date().getTimezoneOffset()*6e4).toISOString().slice(0,10)}"></label>
      <label>Customer name<input data-o="name" value="${esc(o.name)}"></label><label>Phone / username<input data-o="contact" value="${esc(o.contact)}"></label>
      <label>Channel<select data-o="channel">${['WhatsApp','Telegram','In the boutique','Instagram','Other'].map(c => `<option ${o.channel===c?'selected':''}>${c}</option>`).join('')}</select></label>
      <label>Status<select data-o="status">${OSTAT.map(([k,n]) => `<option value="${k}" ${o.status===k?'selected':''}>${n}</option>`).join('')}</select></label></div>
      <div class="items" id="items">${o.items.map((it,i) => `<div class="it"><select data-i="${i}" data-f="id" aria-label="Product">${D.cat.products.map(p => `<option value="${p.id}" ${p.id===it.id?'selected':''}>${esc(p.name)}</option>`).join('')}</select><input data-i="${i}" data-f="size" value="${esc(it.size)}" placeholder="Size" aria-label="Size"><input data-i="${i}" data-f="qty" type="number" min="1" value="${it.qty}" aria-label="Quantity"><input class="pr" data-i="${i}" data-f="price" type="number" min="0" step="0.01" value="${it.price}" aria-label="Price each"><button class="x" data-rmit="${i}" aria-label="Remove line">×</button></div>`).join('')}</div>
      <button class="b sm" id="addIt" style="justify-self:start">+ Add item</button>
      <div class="f"><label class="w">Note<textarea data-o="note" rows="2">${esc(o.note)}</textarea></label></div>
      <div class="m-act">${id ? '<button class="b red" id="delO" style="margin-right:auto">Delete</button>' : ''}<button class="b" data-mx>Cancel</button><button class="b dark" id="saveO">Save · ${money(total(o))}</button></div></div>`);
    const mb = $('#modalBox');
    mb.oninput = e => { const t = e.target;
      if (t.dataset.o) o[t.dataset.o] = t.dataset.o === 'date' ? new Date(t.value + 'T12:00').getTime() : t.value;
      if (t.dataset.f){ const it = o.items[+t.dataset.i]; it[t.dataset.f] = ['qty','price'].includes(t.dataset.f) ? +t.value : t.value; if (t.dataset.f === 'id'){ it.price = byId(t.value)?.price || 0; draw(); } else $('#saveO').textContent = 'Save · ' + money(total(o)); } };
    mb.onclick = async e => {
      if (e.target.id === 'addIt'){ o.items.push({id:D.cat.products[0]?.id, qty:1, size:'', price:D.cat.products[0]?.price||0}); draw(); }
      const r = e.target.closest('[data-rmit]'); if (r && o.items.length > 1){ o.items.splice(+r.dataset.rmit, 1); draw(); }
      if (e.target.id === 'delO'){ const old = D.orders.find(x => x.id === id); if (old.applied) applyStock(old, +1); D.orders = D.orders.filter(x => x.id !== id); await saveOrders(); await saveCat(`Deleted order ${old.ref}`); closeM(); render(); }
      if (e.target.id === 'saveO'){
        if (!o.name.trim()) return toast('Add the customer name', 1); if (!o.ref.trim()) o.ref = 'SIT-' + Date.now().toString(36).slice(-5).toUpperCase();
        const old = D.orders.find(x => x.id === o.id); if (old?.applied) applyStock(old, +1); o.applied = false;
        if (['paid','done'].includes(o.status)) { applyStock(o, -1); o.applied = true; }
        old ? Object.assign(old, o) : D.orders.push(o);
        await saveOrders(); await saveCat(`${old ? 'Updated' : 'Recorded'} order ${o.ref} (${OSTAT.find(s => s[0]===o.status)[1]}, ${money(total(o))})`); closeM(); render();
      }
    };
  };
  draw();
}
function applyStock(o, sign){ o.items.forEach(i => { const p = byId(i.id); if (p && p.stock !== '' && p.stock != null){ p.stock = Math.max(0, +p.stock + sign*(+i.qty||0)); p.updated = Date.now(); } }); }
async function setOrderStatus(id, st){
  const o = D.orders.find(x => x.id === id), was = o.status, pay = ['paid','done'];
  o.status = st;
  if (pay.includes(st) && !o.applied){ applyStock(o, -1); o.applied = true; }
  if (!pay.includes(st) && o.applied){ applyStock(o, +1); o.applied = false; }
  await saveOrders(); await saveCat(`Order ${o.ref}: ${OSTAT.find(s=>s[0]===was)[1]} → ${OSTAT.find(s=>s[0]===st)[1]}`); render();
}

/* ---------- modal helpers ---------- */
function modal(html, sm){ const b = $('#modalBox'); b.onclick = b.oninput = null; b.className = 'modal-box' + (sm ? ' sm' : ''); b.innerHTML = html; $('#modal').classList.add('open'); $('#modal').setAttribute('aria-hidden','false'); }
const closeM = () => { $('#modal').classList.remove('open'); $('#modal').setAttribute('aria-hidden','true'); };
function confirmBox(msg, ok, fn){ modal(`<div class="m-pad"><h3>Are you sure?</h3><p>${esc(msg)}</p><div class="m-act"><button class="b" data-mx>Cancel</button><button class="b dark" id="cOk">${esc(ok)}</button></div></div>`, 1); $('#cOk').onclick = async () => { closeM(); await fn(); }; }

/* ---------- publishing to GitHub ---------- */
async function ghReq(g, path, opt = {}){
  if (!g.owner || !g.repo || !g.token) throw new Error('Fill in owner, repository and token in Settings first');
  const r = await fetch(`https://api.github.com/repos/${encodeURIComponent(g.owner)}/${encodeURIComponent(g.repo)}${path ? '/' + path : ''}`, {...opt, headers:{Authorization:`Bearer ${g.token}`, Accept:'application/vnd.github+json', ...(opt.body ? {'Content-Type':'application/json'} : {})}});
  if (r.status === 404 && opt.allow404) return null;
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(r.status === 401 ? 'GitHub refused the token (401). Check that it is correct and not expired.' : r.status === 404 ? 'Repository not found, or the token has no access to it.' : `GitHub error ${r.status}: ${j.message || ''}`);
  return j;
}
const b64 = blob => new Promise(res => { const r = new FileReader(); r.onload = () => res(String(r.result).split(',')[1]); r.readAsDataURL(blob); });
async function putFile(path, blob, msg){
  const g = D.pub, cur = await ghReq(g, `contents/${path}?ref=${encodeURIComponent(g.branch)}`, {allow404: true});
  await ghReq(g, `contents/${path}`, {method:'PUT', body: JSON.stringify({message: msg, content: await b64(blob), branch: g.branch, ...(cur?.sha ? {sha: cur.sha} : {})})});
}
async function publish(){
  if (!D.pub.token) { toast('Connect GitHub in Settings first'); location.hash = 'settings'; return; }
  const refs = [...new Set(D.cat.products.flatMap(p => p.images || []).filter(r => r.startsWith('idb:')))];
  let studio = null; try { studio = JSON.parse(localStorage.getItem('sitora.v1') || 'null'); } catch (e) {}
  const studioImgs = studio ? Object.entries(studio.images || {}).filter(([,v]) => v.startsWith('data:')) : [];
  const steps = refs.length + studioImgs.length + (studio ? 2 : 1); let n = 0;
  modal(`<div class="m-pad"><h3>Publishing to the website</h3><div class="prog"><i id="pbar"></i></div><div class="steps" id="psteps"></div><div class="m-act"><button class="b" data-mx id="pClose" disabled>Close</button></div></div>`, 1);
  const step = m => { n++; $('#pbar').style.width = (n/steps*100) + '%'; $('#psteps').insertAdjacentHTML('afterbegin', `<div>✓ ${esc(m)}</div>`); };
  try {
    for (const ref of refs){
      const m = D.media.find(x => 'idb:' + x.id === ref); if (!m) continue;
      if (!m.published){ const path = `uploads/${m.id}.jpg`; await putFile(path, m.blob, `Add photo ${m.name}`); m.published = path; await St.mediaPut(m); }
      step('Photo ' + m.name);
    }
    const out = structuredClone(D.cat);
    out.products.forEach(p => { p.images = (p.images || []).map(r => r.startsWith('idb:') ? (D.media.find(x => 'idb:' + x.id === r)?.published || '') : r).filter(Boolean); delete p._img; });
    if (studio){
      for (const [slot, data] of studioImgs){ const path = `uploads/studio-${slot}-${Date.now().toString(36)}.jpg`; await putFile(path, await (await fetch(data)).blob(), `Add site image ${slot}`); studio.images[slot] = path; step('Site image ' + slot); }
      localStorage.setItem('sitora.v1', JSON.stringify(studio));
      await putFile('site-config.json', new Blob([JSON.stringify(studio, null, 1)]), 'Update site design from Studio'); step('Site design (Studio)');
    }
    const now = Date.now(); out.publishedAt = out.updated = now; delete out.source;
    await putFile('data/catalog.json', new Blob([JSON.stringify(out, null, 1)]), `Update catalog: ${out.products.length} products`); step('Products & contacts');
    D.cat.updated = D.cat.publishedAt = now; await St.set('catalog', D.cat);
    await log(`Published to GitHub: ${out.products.length} products, ${refs.length} photos`);
    $('#psteps').insertAdjacentHTML('afterbegin', '<div style="color:var(--ok)">Done. The live site updates in about a minute.</div>');
  } catch (e) { $('#psteps').insertAdjacentHTML('afterbegin', `<div style="color:var(--bad)">✕ ${esc(e.message)}</div>`); await log('Publishing failed: ' + e.message); }
  $('#pClose').disabled = false; side(); if (view !== 'settings') render();
}
$('#pubBtn').onclick = publish;

/* ---------- backup ---------- */
async function backup(){
  const media = await Promise.all(D.media.map(async m => ({...m, blob: undefined, data: await b64(m.blob)})));
  const blob = new Blob([JSON.stringify({v:1, date:Date.now(), catalog:D.cat, orders:D.orders, log:D.log, media})]);
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `sitora-backup-${new Date().toISOString().slice(0,10)}.json`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  await log('Downloaded a backup'); toast('Backup downloaded');
}
function restore(){
  const f = $('#fileIn'); f.value = ''; f.accept = '.json,application/json';
  f.onchange = async () => { f.accept = 'image/*'; try { const j = JSON.parse(await f.files[0].text()); if (!j.catalog) throw 0;
      confirmBox(`Restore the backup from ${new Date(j.date).toLocaleString()}? This replaces products, orders and the log on this device.`, 'Restore', async () => {
        for (const m of j.media || []){ const blob = await (await fetch('data:image/jpeg;base64,' + m.data)).blob(); delete m.data; await St.mediaPut({...m, blob}); }
        D.cat = j.catalog; D.orders = j.orders || []; D.log = j.log || []; await St.set('catalog', D.cat); await saveOrders(); await St.set('log', D.log);
        await load(); await log('Restored a backup'); render(); toast('Backup restored'); });
    } catch (e) { toast('That file is not a SITORA backup', 1); } };
  f.click();
}

/* ---------- global events ---------- */
document.addEventListener('click', async e => {
  const t = e.target;
  if (t.closest('[data-x]')) return closeD();
  if (t.closest('[data-mx]')) return closeM();
  const ed = t.closest('[data-edit]'); if (ed) return edit(ed.dataset.edit);
  const gt = t.closest('[data-goto]'); if (gt){ if (gt.dataset.st) pf.st = gt.dataset.st; location.hash = gt.dataset.goto; return; }
  const sk = t.closest('[data-stk]'); if (sk){ const p = byId(sk.dataset.stk); p.stock = Math.max(0, (+p.stock || 0) + +sk.dataset.d); p.updated = Date.now(); await saveCat(`Stock of “${p.name}” → ${p.stock}`); prows(); return; }
  const s = t.closest('[data-sel]'); if (s){ s.checked ? sel.add(s.dataset.sel) : sel.delete(s.dataset.sel); prows(); return; }
  const bk = t.closest('[data-bulk]'); if (bk){ const k = bk.dataset.bulk, ids = [...sel];
    if (k === 'none'){ sel.clear(); return prows(); }
    if (k === 'delete') return confirmBox(`Delete ${ids.length} product${ids.length>1?'s':''}?`, 'Delete', async () => { D.cat.products = D.cat.products.filter(p => !sel.has(p.id)); sel.clear(); await saveCat(`Deleted ${ids.length} products`); render(); });
    ids.forEach(id => { const p = byId(id); p.status = k; p.updated = Date.now(); }); sel.clear(); await saveCat(`Set ${ids.length} products to ${k === 'published' ? 'live' : k}`); return render(); }
  const am = t.closest('[data-assign]'); if (am){ const ref = 'idb:' + am.dataset.assign;
    modal(`<div class="m-pad"><h3>Add this photo to…</h3><div class="list">${D.cat.products.map(p => `<div><span class="th">${thumb(p)}</span><span>${esc(p.name)}</span><button class="b sm when" data-asg="${p.id}">Add</button></div>`).join('')}</div><div class="m-act"><button class="b" data-mx>Close</button></div></div>`, 1);
    $('#modalBox').onclick = async ev => { const b = ev.target.closest('[data-asg]'); if (!b) return; const p = byId(b.dataset.asg); if (!p.images.includes(ref)) p.images.push(ref); p.updated = Date.now(); await saveCat(`Added a photo to “${p.name}”`); closeM(); render(); toast('Photo added to ' + p.name); }; return; }
  const dm = t.closest('[data-delm]'); if (dm){ const id = dm.dataset.delm, ref = 'idb:' + id, users = D.cat.products.filter(p => p.images?.includes(ref));
    return confirmBox(users.length ? `This photo is used by ${users.map(p => p.name).join(', ')}. Delete it and remove it from them?` : 'Delete this photo?', 'Delete', async () => {
      users.forEach(p => { p.images = p.images.filter(r => r !== ref); p.updated = Date.now(); }); await St.mediaDel(id); D.media = D.media.filter(m => m.id !== id); await saveCat('Deleted a photo'); render(); }); }
  if (t.id === 'delUnused'){ const un = D.media.filter(m => !D.cat.products.some(p => p.images?.includes('idb:' + m.id)));
    return confirmBox(`Delete ${un.length} unused photo${un.length>1?'s':''}?`, 'Delete', async () => { for (const m of un) await St.mediaDel(m.id); D.media = D.media.filter(m => !un.includes(m)); await log(`Deleted ${un.length} unused photos`); render(); }); }
  const oe = t.closest('[data-oedit]'); if (oe) return orderForm(oe.dataset.oedit);
});
document.addEventListener('change', async e => {
  const t = e.target;
  if (t.dataset.stock){ const p = byId(t.dataset.stock); p.stock = t.value === '' ? '' : Math.max(0, Math.floor(+t.value)); p.updated = Date.now(); await saveCat(`Stock of “${p.name}” → ${p.stock === '' ? 'not tracked' : p.stock}`); prows(); }
  if (t.dataset.ost) setOrderStatus(t.dataset.ost, t.value);
});
addEventListener('keydown', e => { if (e.key === 'Escape'){ if ($('#modal').classList.contains('open')) closeM(); else if ($('#drawer').classList.contains('open')) closeD(); } });
addEventListener('beforeunload', e => { if (W) { e.preventDefault(); e.returnValue = ''; } });

/* ---------- start ---------- */
let started = false;
async function start(){
  $('#lock').hidden = true; $('#app').hidden = false; poke();
  if (!started){ started = true; try { await load(); } catch (e) { toast('This browser blocks local storage, so the admin cannot save. Try a normal (not private) window.', 1); return; } }
  go(location.hash.slice(1) || 'overview');
}
const s = +sessionStorage.getItem('sitora.adm');
s && localStorage.getItem('sitora.pin') ? start() : lockUI();
})();
