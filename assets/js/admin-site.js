/* SITORA Admin — Website views: Design, Page text and Boutique, each beside a live preview of the shop. */
(() => {
'use strict';
const A = window.ADM; if (!A) return;
const {V, after, TITLES, D, $, $$, esc, toast} = A;
const LANGS = window.I18N.LANGS, L = window.I18N;
Object.assign(TITLES, {design:'Design', texts:'Page text', boutique:'Boutique'});

const SECTIONS = {hero:'Opening screen', marquee:'Welcome ribbons', newin:'New in — products', palace:'The palace story', categories:'Categories', visit:'Visit the boutique', newsletter:'Postcard (newsletter)', footer:'Footer', other:'Other'};
const DAYS = [[1,'Mon'],[2,'Tue'],[3,'Wed'],[4,'Thu'],[5,'Fri'],[6,'Sat'],[0,'Sun']];
let fw = null, AP = null, pvW = localStorage.getItem('sitora.pvw') || 'desk', ro = null;

/* ---------- live preview ---------- */
const preview = () => `<div class="pv ${pvW}" id="pv">
  <div class="pv-bar"><div class="seg" id="pvW"><button data-w="desk" class="${pvW==='desk'?'on':''}">Desktop</button><button data-w="phone" class="${pvW==='phone'?'on':''}">Phone</button></div>
    <div class="seg" id="pvL">${Object.entries(LANGS).map(([k]) => `<button data-pl="${k}">${k.toUpperCase()}</button>`).join('')}</div>
    <button class="b sm" id="pvR" title="Reload preview">↻</button></div>
  <div class="pv-box" id="pvBox"><iframe id="pvF" src="index.html?embed" title="Live preview of the shop"></iframe><div class="pv-load" id="pvLd">Loading preview…</div></div></div>`;

function fit(){
  const box = $('#pvBox'), f = $('#pvF'); if (!box || !f) return;
  const w = pvW === 'phone' ? 390 : 1280, sc = Math.min(1, (box.clientWidth - (pvW === 'phone' ? 24 : 0)) / w);
  f.style.width = w + 'px'; f.style.height = (box.clientHeight - (pvW === 'phone' ? 24 : 0)) / sc + 'px'; f.style.transform = `scale(${sc})`;
}
function bindPreview(onReady){
  AP = fw = null; const f = $('#pvF');
  ro?.disconnect(); ro = new ResizeObserver(fit); ro.observe($('#pvBox')); fit();
  f.onload = () => { const w = f.contentWindow; let n = 0;
    const wait = () => { if ($('#pvF') !== f) return; if (w.App?.renderAll){ fw = w; AP = w.App; hlStyle(); langBtns(); $('#pvLd').hidden = true; onReady(); } else if (n++ < 150) setTimeout(wait, 80); else $('#pvLd').textContent = 'The preview could not load.'; };
    wait(); };
  $('#pvW').onclick = e => { const b = e.target.closest('[data-w]'); if (!b) return; pvW = b.dataset.w; localStorage.setItem('sitora.pvw', pvW); $('#pv').className = 'pv ' + pvW; $$('#pvW button').forEach(x => x.classList.toggle('on', x === b)); fit(); };
  $('#pvL').onclick = e => { const b = e.target.closest('[data-pl]'); if (b && AP){ AP.setLang(b.dataset.pl); langBtns(); } };
  $('#pvR').onclick = () => { $('#pvLd').hidden = false; f.contentWindow.location.reload(); };
}
const langBtns = () => $$('#pvL button').forEach(b => b.classList.toggle('on', b.dataset.pl === AP?.lang));
function hlStyle(){ const s = fw.document.createElement('style'); s.textContent = '.adm-hl{outline:3px solid #e8a628!important;outline-offset:6px;border-radius:6px;transition:outline-color .3s}'; fw.document.head.append(s); }
function show(el, flash){ if (!el) return; el.scrollIntoView({block:'center', behavior:'smooth'}); if (flash){ $$('.adm-hl', fw.document).forEach(x => x.classList.remove('adm-hl')); el.classList.add('adm-hl'); clearTimeout(show.t); show.t = setTimeout(() => el.classList.remove('adm-hl'), 1600); } }
const section = id => fw?.document.querySelector(`[data-section="${id}"]`);

let mt = {}; function mark(msg){ clearTimeout(mt[msg]); mt[msg] = setTimeout(() => A.saveCat(msg), 900); }
function setS(patch, msg, light){ if (!AP) return; Object.assign(AP.S, patch); AP.save(); light ? light() : AP.renderAll(); mark(msg); }

/* ---------- Design ---------- */
const seg = (k, opts, cur) => `<div class="seg wrap" data-set="${k}">${opts.map(([v, n]) => `<button data-v="${esc(v)}" class="${String(cur) === String(v) ? 'on' : ''}">${n}</button>`).join('')}</div>`;
const row = (label, html, hint) => `<div class="ctl"><span>${label}${hint ? ` <em class="hint">${hint}</em>` : ''}</span>${html}</div>`;
V.design = () => `<div class="site">${'<div class="site-ctl" id="ctl"><div class="card">Loading…</div></div>'}${preview()}</div>`;
after.design = () => bindPreview(designUI);
function designUI(){
  const S = AP.S, P = AP.PALETTES, pal = P[S.palette] || P.pomegranate;
  $('#ctl').innerHTML = `
  <div class="card"><h2>Layout</h2>
    ${row('Opening screen', seg('template', [['A','Medallions'],['B','Sticker wall']], S.template))}
    ${row('Product cards', seg('card', [['stitched','Stitched'],['arch','Iwan arch'],['clean','Clean']], S.card))}
    ${row('Cards per row', seg('cols', [[2,'2'],[3,'3'],[4,'4']], S.cols), 'on a computer')}
    ${row('Welcome ribbons', seg('ribbons', [['crossed','Crossed'],['single','Single']], S.ribbons))}
    ${row('Motion', seg('motion', [['1','Lively'],['0','Still']], (S.motion ?? 1) ? '1' : '0'), 'still = no spinning or drifting')}</div>
  <div class="card"><h2>Colours</h2>
    <div class="pals">${Object.entries(P).map(([k, p]) => `<button class="pal ${S.palette === k ? 'on' : ''}" data-pal="${k}"><span style="background:${p.bg}"><i style="background:${p.a1}"></i><i style="background:${p.a2}"></i><i style="background:${p.a3}"></i></span>${esc(p.name)}</button>`).join('')}</div>
    <div class="own"><span>Your own colours</span>${['a1','a2','a3'].map((k, i) => `<label title="${['Main','Second','Third'][i]} colour"><input type="color" data-col="${k}" value="${S[k] || pal[k]}"><small>${['Main','Second','Third'][i]}</small></label>`).join('')}
      <button class="lnk" id="colReset" ${S.a1 || S.a2 || S.a3 ? '' : 'hidden'}>Back to palette colours</button></div></div>
  <div class="card"><h2>Lettering</h2>
    <div class="fonts">${Object.keys(AP.FONTW).map(f => `<button data-font="${esc(f)}" class="${S.display === f ? 'on' : ''}" style="font-family:'${esc(f)}',serif;font-weight:${AP.FONTW[f]}">Bukhara<small>${esc(f)}</small></button>`).join('')}</div>
    <div class="f" style="margin-top:14px"><label>Brand name<input id="dBrand" value="${esc(S.brand)}" maxlength="24"></label>
    <label>Logo letter spacing <output id="oLs">${S.logoLs}</output><input type="range" id="dLs" min="-8" max="10" value="${S.logoLs}"></label>
    <label>Corner roundness <output id="oR">${S.radius}px</output><input type="range" id="dR" min="0" max="40" value="${S.radius}"></label>
    <label>Prices shown in${seg('currency', Object.keys(AP.CUR).map(c => [c, c]), S.currency)}</label></div></div>
  <div class="card"><h2>Sections <small>drag order with the arrows · click a name to see it</small></h2><div class="secs" id="secs"></div></div>
  <div class="card"><h2>Start over</h2><p class="hint" style="margin-bottom:10px">Puts layout, colours and lettering back to the published design. Your texts, products and sections are kept.</p><button class="b red" id="dReset">Reset the design</button></div>`;
  secs();
  const c = $('#ctl');
  c.onclick = e => { const t = e.target;
    const sg = t.closest('[data-set] button'); if (sg){ const k = sg.parentElement.dataset.set; let v = sg.dataset.v; if (k === 'cols') v = +v; if (k === 'motion') v = v === '1';
      $$('button', sg.parentElement).forEach(b => b.classList.toggle('on', b === sg)); setS({[k]: v}, 'Changed site design: ' + k);
      if (['template','card','cols','ribbons'].includes(k)) show(section(k === 'template' ? 'hero' : k === 'ribbons' ? 'marquee' : 'newin')); return; }
    const pl = t.closest('[data-pal]'); if (pl){ setS({palette: pl.dataset.pal, a1:'', a2:'', a3:''}, 'Changed site colours'); return designUI(); }
    const fo = t.closest('[data-font]'); if (fo){ $$('[data-font]').forEach(b => b.classList.toggle('on', b === fo)); setS({display: fo.dataset.font}, 'Changed headline font'); show(section('hero')); return; }
    if (t.id === 'colReset'){ setS({a1:'', a2:'', a3:''}, 'Changed site colours'); return designUI(); }
    if (t.id === 'dReset') return A.confirmBox('Reset layout, colours and lettering to the published design?', 'Reset', () => {
      const keep = ['template','card','cols','ribbons','palette','a1','a2','a3','display','brand','logoLs','radius','motion','currency'], b = {...AP.D, ...AP.base};
      setS(Object.fromEntries(keep.map(k => [k, b[k]])), 'Reset the site design'); designUI(); toast('Design reset'); });
    const sb = t.closest('[data-mv]'); if (sb){ const o = [...AP.S.order], i = o.indexOf(sb.dataset.id), j = i + +sb.dataset.mv; if (j < 0 || j >= o.length) return; [o[i], o[j]] = [o[j], o[i]]; setS({order: o}, 'Reordered sections'); secs(); show(section(sb.dataset.id)); return; }
    const sn = t.closest('[data-see]'); if (sn) return show(section(sn.dataset.see), 1);
  };
  c.oninput = e => { const t = e.target;
    if (t.dataset.col){ setS({[t.dataset.col]: t.value}, 'Changed site colours', AP.applyStyle); $('#colReset').hidden = false; }
    if (t.id === 'dBrand') setS({brand: t.value.trim() || 'sitora'}, 'Changed brand name', AP.applyStyle);
    if (t.id === 'dLs'){ $('#oLs').textContent = t.value; setS({logoLs: +t.value}, 'Changed logo spacing', AP.applyStyle); }
    if (t.id === 'dR'){ $('#oR').textContent = t.value + 'px'; setS({radius: +t.value}, 'Changed corner roundness', AP.applyStyle); }
  };
  c.onchange = e => { const t = e.target;
    if (t.dataset.hide){ const h = new Set(AP.S.hidden); t.checked ? h.delete(t.dataset.hide) : h.add(t.dataset.hide); setS({hidden: [...h]}, (t.checked ? 'Showed' : 'Hid') + ' section ' + (SECTIONS[t.dataset.hide] || t.dataset.hide)); secs(); if (t.checked) show(section(t.dataset.hide), 1); }
  };
}
function secs(){
  const o = AP.S.order, h = AP.S.hidden;
  $('#secs').innerHTML = o.map((id, i) => `<div class="sec ${h.includes(id) ? 'off' : ''}"><b>${i + 1}</b><button class="lnk" data-see="${id}">${SECTIONS[id] || id}</button>
    <span class="sp"></span><button class="b sm ic" data-mv="-1" data-id="${id}" ${i ? '' : 'disabled'} aria-label="Move up">↑</button><button class="b sm ic" data-mv="1" data-id="${id}" ${i < o.length - 1 ? '' : 'disabled'} aria-label="Move down">↓</button>
    <label class="sw" title="Show on the website"><input type="checkbox" data-hide="${id}" ${h.includes(id) ? '' : 'checked'}><i></i></label></div>`).join('');
}

/* ---------- Page text ---------- */
let tq = '';
V.texts = () => `<div class="site"><div class="site-ctl" id="ctl"><div class="card">Loading…</div></div>${preview()}</div>`;
after.texts = () => bindPreview(textsUI);
function fields(){
  const seen = new Map();
  fw.document.querySelectorAll('[data-edit]').forEach(el => { const k = el.dataset.edit; if (seen.has(k)) return;
    const sec = el.closest('[data-section]')?.dataset.section || (el.closest('footer') ? 'footer' : 'other');
    seen.set(k, {k, sec, def: el.dataset.def ?? el.textContent}); });
  return [...seen.values()];
}
const deflt = (f, l) => l === 'en' ? f.def : (L[l]?.[f.k] ?? f.def);
const cur = (f, l) => AP.S.texts?.[l]?.[f.k] ?? deflt(f, l);
function textsUI(){
  const F = fields(), groups = {};
  F.forEach(f => (groups[f.sec] ||= []).push(f));
  const order = [...AP.S.order, 'footer', 'other'].filter(s => groups[s]);
  $('#ctl').innerHTML = `<div class="card tight"><input class="search" id="tq" placeholder="Search the page text…" value="${esc(tq)}" aria-label="Search text">
    <p class="hint" style="margin-top:8px">Type in English, Russian and Uzbek. A field turns <b class="chg">yellow</b> when it differs from the original; ↺ puts the original back. Click a field to find it on the page.</p></div>
  ${order.map(s => `<details class="card tx" open data-sec="${s}"><summary><h2>${SECTIONS[s] || s}${AP.S.hidden.includes(s) ? ' <small>hidden on the site</small>' : ''}</h2></summary>
    ${groups[s].map(f => `<div class="tf" data-f="${f.k}"><div class="tf-k">${esc(f.def.slice(0, 48))}${f.def.length > 48 ? '…' : ''}</div>
      ${Object.keys(LANGS).map(l => { const v = cur(f, l), long = f.def.length > 70, ch = AP.S.texts?.[l]?.[f.k] != null;
        return `<div class="tl ${ch ? 'chg' : ''}"><b>${l.toUpperCase()}</b>${long ? `<textarea rows="3" data-tk="${f.k}" data-l="${l}">${esc(v)}</textarea>` : `<input data-tk="${f.k}" data-l="${l}" value="${esc(v)}">`}<button class="lnk" data-rs="${f.k}" data-l="${l}" title="Back to the original" ${ch ? '' : 'hidden'}>↺</button></div>`; }).join('')}</div>`).join('')}</details>`).join('')}`;
  filter();
  const c = $('#ctl'), byK = k => F.find(f => f.k === k);
  const apply = l => { if (AP.lang !== l){ AP.setLang(l); langBtns(); } else AP.applyTexts(); };
  c.oninput = e => { const t = e.target;
    if (t.id === 'tq'){ tq = t.value; return filter(); }
    if (!t.dataset.tk) return; const f = byK(t.dataset.tk), l = t.dataset.l, tx = (AP.S.texts[l] ||= {});
    if (t.value === deflt(f, l) || t.value.trim() === '') delete tx[f.k]; else tx[f.k] = t.value;
    const box = t.closest('.tl'), ch = tx[f.k] != null; box.classList.toggle('chg', ch); $('[data-rs]', box).hidden = !ch;
    AP.save(); apply(l); mark('Edited page text'); };
  c.addEventListener('focusin', e => { const t = e.target; if (!t.dataset.tk) return; if (AP.lang !== t.dataset.l){ AP.setLang(t.dataset.l); langBtns(); } show(fw.document.querySelector(`[data-edit="${t.dataset.tk}"]`), 1); });
  c.onclick = e => { const b = e.target.closest('[data-rs]'); if (!b) return; const f = byK(b.dataset.rs), l = b.dataset.l;
    delete AP.S.texts[l]?.[f.k]; AP.save(); apply(l); mark('Reset page text');
    const box = b.closest('.tl'), inp = $('[data-tk]', box); inp.value = deflt(f, l); box.classList.remove('chg'); b.hidden = true; };
}
function filter(){ const q = tq.trim().toLowerCase();
  $$('#ctl .tf').forEach(el => el.hidden = !!q && !$$('[data-tk]', el).some(i => i.value.toLowerCase().includes(q)));
  $$('#ctl details.tx').forEach(d => d.hidden = !$$('.tf', d).some(x => !x.hidden)); }

/* ---------- Boutique ---------- */
V.boutique = () => { const s = D.cat.shop, cd = s.closedDays || [];
  return `<div class="site"><div class="site-ctl" id="ctl">
  <div class="card"><h2>Opening hours <small>drives the “Open now” badge, in Bukhara time</small></h2>
    <div class="f"><label>Opens at<input type="time" data-s="open" value="${esc(s.open || '09:00')}"></label><label>Closes at<input type="time" data-s="close" value="${esc(s.close || '19:00')}"></label></div>
    <div class="days" style="margin-top:12px"><span class="hint">Closed on</span>${DAYS.map(([d, n]) => `<label class="chip"><input type="checkbox" data-day="${d}" ${cd.includes(d) ? 'checked' : ''}><span>${n}</span></label>`).join('')}</div>
    <p class="hint" style="margin-top:10px">The hours <i>written</i> on the page are in <a href="#texts">Page text → Visit the boutique</a>.</p></div>
  <div class="card"><h2>Map</h2><div class="f">
    <label class="w">Place on Google Maps <span class="hint">an address, a place name or “lat,lng”</span><input data-s="map" value="${esc(s.map || '')}" placeholder="Sitorai Mohi-Khosa Palace, Bukhara"></label>
    <label>Zoom <output id="oZ">${s.zoom || 14}</output><input type="range" data-s="zoom" min="10" max="19" value="${s.zoom || 14}"></label>
    <label style="align-self:end"><a class="b" id="mapTest" target="_blank" rel="noopener" href="#">Check on Google Maps ↗</a></label></div></div>
  <div class="card"><h2>Orders &amp; social <small>where orders from the bag are sent</small></h2><div class="f">
    <label>WhatsApp number <span class="hint">with country code</span><input data-s="whatsapp" value="${esc(s.whatsapp)}" inputmode="tel" placeholder="+998 90 123 45 67"></label>
    <label>Telegram username<input data-s="telegram" value="${esc(s.telegram)}" placeholder="@sitora_bukhara"></label>
    <label>Instagram <span class="hint">username or link</span><input data-s="instagram" value="${esc(s.instagram || '')}" placeholder="@sitora.bukhara"></label>
    <label>Contact e-mail<input data-s="email" type="email" value="${esc(s.email)}"></label>
    <label>Low stock warning at <span class="hint">pieces left</span><input data-s="lowStock" type="number" min="0" value="${esc(s.lowStock)}"></label></div>
    <p class="hint" style="margin-top:10px">Filled-in links appear in the footer under “Follow us”; empty ones show “coming soon”.</p></div>
  </div>${preview()}</div>`; };
after.boutique = () => {
  const mapUrl = () => 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(D.cat.shop.map || 'Sitorai Mohi-Khosa Palace, Bukhara');
  $('#mapTest').href = mapUrl();
  bindPreview(() => show(section('visit')));
  const push = () => { if (AP){ AP.SHOP = {...D.cat.shop}; AP.renderAll(); AP.openNow(); } };
  $('#ctl').oninput = e => { const t = e.target, k = t.dataset.s; if (!k) return;
    D.cat.shop[k] = k === 'lowStock' ? Math.max(0, +t.value || 0) : k === 'zoom' ? +t.value : t.value.trim();
    if (k === 'zoom') $('#oZ').textContent = t.value; if (k === 'map') $('#mapTest').href = mapUrl();
    clearTimeout(push.t); push.t = setTimeout(push, 400); mark('Updated boutique details'); };
  $('#ctl').onchange = e => { const t = e.target; if (t.dataset.day == null) return;
    D.cat.shop.closedDays = $$('[data-day]:checked').map(x => +x.dataset.day); push(); mark('Updated closing days'); };
};
})();
