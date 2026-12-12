/* SITORA shared data layer — used by the shop (app.js) and the Admin panel (admin.js).
   Drafts and photos live in this browser (IndexedDB). "Publish" writes them to GitHub so every visitor sees them. */
(() => {
'use strict';
const DB = 'sitora', VER = 1;
const DEFAULT_PRODUCTS = [
  {id:'p1',tr:{ru:{name:'Кольцо «Ситора»',desc:'Серебряное кольцо с восьмиконечной звездой и бирюзой.'},uz:{name:'«Sitora» uzugi',desc:'Sakkiz qirrali yulduz va feruza bilan bezatilgan kumush uzuk.'}},sku:'SIT-R01',name:'Sitora Star Ring',cat:'rings',type:'ring',price:85,stock:6,tone:'sand',gem:'turq',tag:'NEW',sizes:['15','16','17','18','19'],material:'925 sterling silver',stone:'Turquoise',desc:'Sterling silver band crowned with an eight-point star set with turquoise.'},
  {id:'p2',tr:{ru:{name:'Серьги «Ой» с полумесяцем',desc:'Полумесяцы из кованого серебра с подвеской-звездой из лазурита.'},uz:{name:'«Oy» hilol ziraklari',desc:'Lojuvard yulduzchali, bolg‘alangan kumushdan yasalgan hilol ziraklar.'}},sku:'SIT-E01',name:'Oy Crescent Earrings',cat:'earrings',type:'earrings',price:120,stock:4,tone:'ivory',gem:'lapis',tag:'BESTSELLER',material:'925 sterling silver',stone:'Lapis lazuli',desc:'Crescent moons in hammered silver with a lapis star drop.'},
  {id:'p3',tr:{ru:{name:'Кулон «Луна и звезда»',desc:'Эмблема дворца в миниатюре на тонкой цепочке 45 см.'},uz:{name:'«Oy va yulduz» kuloni',desc:'Saroy timsoli kichik shaklda, 45 sm li nozik zanjirda.'}},sku:'SIT-N01',name:'Moon & Star Pendant',cat:'necklaces',type:'pendant',price:140,stock:5,tone:'clay',gem:'lapis',tag:'NEW',material:'925 sterling silver',stone:'Lapis lazuli',desc:'The palace emblem in miniature, on a fine 45 cm chain.'},
  {id:'p4',tr:{ru:{name:'Браслет-манжета «Эмир»',desc:'Открытый браслет из филиграни ручной работы — по мотивам серебра двора эмира.'},uz:{name:'«Amir» filigran bilakuzugi',desc:'Amir saroyi kumush buyumlari uslubida qo‘lda to‘qilgan ochiq filigran bilakuzuk.'}},sku:'SIT-B01',name:'Emir Filigree Cuff',cat:'bracelets',type:'cuff',price:260,stock:2,tone:'sand',gem:'gold',tag:'HANDMADE',material:'925 sterling silver, gilded details',stone:'',desc:'An open cuff of hand-twisted filigree, after the silverwork of the Emir’s court.'},
  {id:'p5',tr:{ru:{name:'Бусы из лазурита',desc:'Бусины из лазурита с небольшими серебряными разделителями.'},uz:{name:'Lojuvard munchoqli marjon',desc:'Kichik kumush oraliqlar bilan terilgan lojuvard munchoqlar.'}},sku:'SIT-N02',name:'Lapis Bead Necklace',cat:'necklaces',type:'necklace',price:190,stock:3,tone:'ivory',gem:'lapis',material:'925 sterling silver',stone:'Lapis lazuli',desc:'Lapis lazuli beads strung between small silver spacers.'},
  {id:'p6',tr:{ru:{name:'Брошь «Павлиний сад»',desc:'В честь павлинов, что гуляют в садах дворца.'},uz:{name:'«Tovus bog‘i» broshi',desc:'Saroy bog‘larida yuradigan tovuslar sharafiga.'}},sku:'SIT-G01',name:'Peacock Garden Brooch',cat:'gifts',type:'brooch',price:95,stock:8,tone:'rose',gem:'turq',tag:'NEW',material:'925 sterling silver, enamel',stone:'Turquoise',desc:'For the peacocks that walk the palace gardens.'},
  {id:'p7',tr:{ru:{name:'Браслет «Ганч» с резьбой',desc:'Цельный браслет с гравировкой по мотивам резного ганча дворцовых залов.'},uz:{name:'«Ganch» o‘ymakor bilakuzugi',desc:'Saroy zallaridagi ganch o‘ymakorligi naqshlari o‘yilgan yaxlit bilakuzuk.'}},sku:'SIT-B02',name:'Ganch Carved Bangle',cat:'bracelets',type:'bangle',price:150,stock:0,tone:'clay',gem:'gold',material:'925 sterling silver',stone:'',desc:'A solid bangle engraved with the carved-plaster (ganch) motifs of the palace halls.'},
  {id:'p8',tr:{ru:{name:'Серьги-подвески «Сюзане»',desc:'Подвески с кораллом по мотивам цветов бухарского сюзане.'},uz:{name:'«So‘zana» osma ziraklari',desc:'Buxoro so‘zanasi gullaridan ilhomlangan korall osma ziraklar.'}},sku:'SIT-E02',name:'Suzani Drop Earrings',cat:'earrings',type:'earrings',price:110,stock:5,tone:'sand',gem:'coral',material:'925 sterling silver',stone:'Coral',desc:'Coral drops after the flowers of Bukhara suzani embroidery.'}
].map(p => ({status:'published',images:[],compare:0,featured:false,updated:0,...p}));
const DEFAULT_SHOP = {whatsapp:'',telegram:'',email:'',currency:'USD',lowStock:2};

let dbp;
const open = () => dbp ||= new Promise((res, rej) => {
  if (!('indexedDB' in self)) return rej(new Error('no idb'));
  const r = indexedDB.open(DB, VER);
  r.onupgradeneeded = () => { const d = r.result; d.createObjectStore('kv'); d.createObjectStore('media', {keyPath:'id'}); };
  r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error);
});
const tx = async (store, mode, fn) => { const d = await open(); return new Promise((res, rej) => { const t = d.transaction(store, mode), s = t.objectStore(store), out = fn(s); t.oncomplete = () => res(out && 'result' in out ? out.result : out); t.onerror = () => rej(t.error); }); };
const get = k => tx('kv','readonly',s=>s.get(k)).catch(()=>undefined);
const set = (k,v) => tx('kv','readwrite',s=>s.put(v,k));
const del = k => tx('kv','readwrite',s=>s.delete(k));
const mediaAll = () => tx('media','readonly',s=>s.getAll()).catch(()=>[]);
const mediaGet = id => tx('media','readonly',s=>s.get(id)).catch(()=>undefined);
const mediaPut = m => tx('media','readwrite',s=>s.put(m));
const mediaDel = id => tx('media','readwrite',s=>s.delete(id));

/* image refs: "idb:<id>" (only in this browser), "uploads/x.jpg" (published), or https:// links */
const urls = new Map();
async function url(ref){
  if (!ref) return '';
  if (!ref.startsWith('idb:')) return ref;
  if (urls.has(ref)) return urls.get(ref);
  const m = await mediaGet(ref.slice(4)); const u = m ? URL.createObjectURL(m.blob) : '';
  urls.set(ref, u); return u;
}
async function resolve(products){ for (const p of products) p._img = (await Promise.all((p.images||[]).map(url))).filter(Boolean); return products; }

/* resize + compress a photo before storing it */
function compress(file, max = 1600, q = .85){
  return new Promise((res, rej) => {
    const img = new Image(), u = URL.createObjectURL(file);
    img.onload = () => { const k = Math.min(1, max/Math.max(img.naturalWidth, img.naturalHeight)), c = document.createElement('canvas');
      c.width = Math.round(img.naturalWidth*k); c.height = Math.round(img.naturalHeight*k); c.getContext('2d').drawImage(img,0,0,c.width,c.height);
      URL.revokeObjectURL(u); c.toBlob(b => b ? res({blob:b, w:c.width, h:c.height}) : rej(new Error('encode')), 'image/jpeg', q); };
    img.onerror = () => { URL.revokeObjectURL(u); rej(new Error('Not an image')); };
    img.src = u;
  });
}
async function addPhoto(file){
  const {blob,w,h} = await compress(file);
  const m = {id: 'm' + Date.now().toString(36) + Math.random().toString(36).slice(2,6), name: file.name || 'photo.jpg', blob, w, h, size: blob.size, date: Date.now(), published: ''};
  await mediaPut(m); return m;
}

/* catalog: local draft (this browser) → published data/catalog.json → built-in demo */
async function published(){ try { const r = await fetch('data/catalog.json', {cache:'no-store'}); if (r.ok) return await r.json(); } catch (e) {} return null; }
async function catalog({live = false} = {}){
  const draft = live ? null : await get('catalog');
  if (draft) return {...draft, source:'draft'};
  const pub = await published();
  if (pub) return {...pub, source:'published'};
  return {products: structuredClone(DEFAULT_PRODUCTS), shop: {...DEFAULT_SHOP}, source:'demo'};
}

window.Store = {DEFAULT_PRODUCTS, DEFAULT_SHOP, get, set, del, mediaAll, mediaGet, mediaPut, mediaDel, url, resolve, compress, addPhoto, published, catalog};
})();
