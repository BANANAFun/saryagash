const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const store = {get(k,d){try{return JSON.parse(localStorage.getItem('sa_'+k)) ?? d}catch{return d}}, set(k,v){try{localStorage.setItem('sa_'+k,JSON.stringify(v))}catch{}}};
const money = n => String(n).replace(/\B(?=(\d{3})+$)/g, n > 9999 ? '\u202f' : '') + '\u00a0₸';
const RU = {}; $$('[data-i]').forEach(e => RU[e.dataset.i] ??= e.innerHTML);
$$('[data-ialt]').forEach(e => RU[e.dataset.ialt] = e.alt); $$('[data-iaria]').forEach(e => RU[e.dataset.iaria] = e.getAttribute('aria-label'));

let lang = new URLSearchParams(location.search).get('lang') || store.get('lang','ru'); if (!T[lang]) lang = 'ru';
let cart = store.get('cart',{}), ful = store.get('ful','d'), occ = 0, guests = 4, fishK = 'p', wi = 4;
const t = () => T[lang];

// Все позиции одним словарём: id -> {p, name()}
const ITEMS = {};
WINGS.forEach(([n,p]) => ITEMS['w'+n] = {p, name:() => t().w(n)});
[...PIZZA,...FISH,...SIDES].forEach(x => ITEMS[x.id] = {p:x.p, kg:x.k==='k', name:() => (x.id[0]==='p' ? (lang==='ru'?'Пицца ':'')+x[lang]+(lang==='kk'?' пиццасы':'') : x[lang]), sub:() => x.sub?.[lang]});
SETS.forEach(x => ITEMS[x.id] = {p:x.p, name:() => t().set(x.n), sub:() => x[lang].join(', ')});
for (const k in cart) if (!ITEMS[k] || !(cart[k] > 0)) delete cart[k];

// Астана: UTC+5 круглый год
const now5 = () => new Date(Date.now() + 5*36e5);
const isOpen = () => { const h = now5().getUTCHours(); return h >= 11 && h < 23; };
const today = () => now5().toISOString().slice(0,10);

const stepper = id => { const q = cart[id] || 0, n = ITEMS[id].name();
  return q ? `<div class="step"><button type="button" data-dec="${id}" aria-label="${t().minus}: ${n}">−</button><output>${q}</output><button type="button" data-inc="${id}" aria-label="${t().plus}: ${n}">+</button></div>`
           : `<button type="button" class="plus" data-inc="${id}" aria-label="${t().plus}: ${n}">+</button>`; };
const row = x => `<li>${x.img ? `<img src="img/${x.img}.webp" width="56" height="56" alt="" loading="lazy">` : ''}<div class="nm"><b>${x[lang]}</b>${x.sub ? `<small>${x.sub[lang]}</small>` : ''}</div><span class="pr">${money(x.p)}</span><span class="act" data-act="${x.id}">${stepper(x.id)}</span></li>`;

function drawMenu(){
  $('#pizzaList').innerHTML = PIZZA.map(row).join('');
  $('#fishList').innerHTML = FISH.filter(f => f.k === fishK).map(row).join('');
  $('#sideList').innerHTML = SIDES.map(row).join('');
  $('#setList').innerHTML = SETS.map(s => `<article class="set"><p class="no"><span>№</span>${s.n}</p><div class="in">${s.tag ? `<p class="tag">${s.tag[lang]}</p>` : ''}<ul>${s[lang].map(i => `<li>${i}</li>`).join('')}</ul></div><div class="ft"><b>${money(s.p)}</b><span class="act" data-act="${s.id}">${stepper(s.id)}</span></div></article>`).join('');
}
function drawWings(){
  const [n,p] = WINGS[wi];
  $('#wN').textContent = n; $('#wP').textContent = money(p); $('#wU').textContent = t().per(Math.round(p/n));
  $('#wR').value = wi; $('#wR').setAttribute('aria-valuetext', t().w(n)+', '+money(p)); $('#wR').style.setProperty('--f', wi/7*100+'%');
  $$('#ticks button').forEach((b,i) => b.classList.toggle('on', i===wi));
  $$('#flock svg').forEach((s,i) => s.classList.toggle('on', i<n));
}
function drawHot(){
  $('#reel').innerHTML = HOT.map(h => `<a href="${wa(t().mQ(h[lang]))}" target="_blank" rel="noopener"><img src="img/${h.img}.webp" alt="${h[lang]}" loading="lazy" width="400" height="480"><b>${h[lang]}</b><span>${t().ask}</span></a>`).join('');
}
function drawRevs(){
  const f = new Intl.DateTimeFormat(t().loc,{day:'numeric',month:'long',year:'numeric',timeZone:'UTC'});
  const m = ['қаңтар','ақпан','наурыз','сәуір','мамыр','маусым','шілде','тамыз','қыркүйек','қазан','қараша','желтоқсан'];
  const d = s => lang==='ru' ? f.format(new Date(s)).replace(' г.','') : `${+s.slice(8)} ${m[+s.slice(5,7)-1]} ${s.slice(0,4)}`;
  $('#revList').innerHTML = REVS.map(r => `<blockquote class="${r.big?'xl':''}"><p lang="${r.l||'ru'}">${r.t}</p><footer>${r.a}, ${d(r.d)}</footer></blockquote>`).join('');
}
function drawOpts(){
  $('#occ').innerHTML = t().occ.map((o,i) => `<label><input type="radio" name="occ" value="${i}" ${i===occ?'checked':''}><span>${o}</span></label>`).join('');
  $('#ful').innerHTML = Object.entries(t().ful).map(([k,v]) => `<label><input type="radio" name="ful" value="${k}" ${k===ful?'checked':''}><span>${v}</span></label>`).join('');
}
function drawTimes(){
  const sel = $('#bTm'), keep = sel.value, d = $('#bD').value, n = now5(), mins = d===today() ? n.getUTCHours()*60+n.getUTCMinutes()+20 : 0;
  const o = []; for (let m = 660; m <= 1320; m += 30) if (m > mins) o.push(`${m/60|0}:${m%60?'30':'00'}`);
  sel.innerHTML = o.length ? o.map(x => `<option>${x}</option>`).join('') : `<option value="">${t().nt}</option>`;
  sel.value = o.includes(keep) ? keep : o.includes('19:00') ? '19:00' : (o[0]||'');
}
function drawCart(){
  const ids = Object.keys(cart), sum = ids.reduce((s,i) => s + ITEMS[i].p*cart[i], 0), cnt = ids.reduce((s,i) => s + cart[i], 0);
  $$('[data-act]').forEach(e => e.innerHTML = stepper(e.dataset.act));
  $('#cN').textContent = cnt; $('#cS').textContent = money(sum); $('#cT').textContent = money(sum);
  $('#bar').classList.toggle('has', cnt>0);
  $('#cartList').innerHTML = ids.map(i => `<li><div class="nm"><b>${ITEMS[i].name()}</b>${ITEMS[i].sub?.() ? `<small>${ITEMS[i].sub()}</small>`:''}<span>${money(ITEMS[i].p*cart[i])}</span></div>${stepper(i)}</li>`).join('');
  $('#kgNote').hidden = !ids.some(i => ITEMS[i].kg);
  $('#adrL').hidden = $('#delN').hidden = ful!=='d';
  $('#cNow').textContent = isOpen() ? t().op : t().cl;
  store.set('cart',cart); if (!cnt && $('#cart').open) $('#cart').close();
}
function drawNow(){ const o = isOpen(); $('#now').textContent = o ? t().open : t().closed; $('.now').classList.toggle('off',!o); }

function setLang(l){
  lang = l; store.set('lang',l); document.documentElement.lang = l; document.title = t().title;
  const D = l==='kk' ? KK : RU;
  $$('[data-i]').forEach(e => { const v = D[e.dataset.i] ?? RU[e.dataset.i]; if (v!=null) e.innerHTML = v; });
  $$('[data-ialt]').forEach(e => e.alt = D[e.dataset.ialt]); $$('[data-iaria]').forEach(e => e.setAttribute('aria-label', D[e.dataset.iaria]));
  $$('[data-lang]').forEach(b => b.setAttribute('aria-pressed', b.dataset.lang===l));
  $('#waPlain').href = wa(t().hi);
  drawMenu(); drawWings(); drawHot(); drawRevs(); drawOpts(); drawTimes(); drawNow(); drawCart();
}
function wa(text){ return `https://wa.me/${PHONE}?text=${encodeURIComponent(text)}`; }
let tt; function toast(s){ const e = $('#toast'); e.textContent = s; e.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => e.classList.remove('on'),1600); }
function change(id,d){ const q = Math.min(50,(cart[id]||0)+d); q>0 ? cart[id]=q : delete cart[id]; drawCart(); if (d>0 && !$('#cart').open) toast(`${t().added}: ${ITEMS[id].name()}`); }

// Сборка экрана
$('#flock').innerHTML = Array.from({length:100},(_,i) => `<svg viewBox="0 0 32 32" style="--r:${(i*47)%50-25}deg;--d:${(i%25)*9}ms"><use href="#i-leg"/></svg>`).join('');
$('#ticks').innerHTML = WINGS.map((w,i) => `<button type="button" tabindex="-1" data-w="${i}">${w[0]}</button>`).join('');
$('#bD').min = today(); { const n = now5(); $('#bD').value = n.getUTCHours()*60+n.getUTCMinutes() > 1295 ? new Date(+n+864e5).toISOString().slice(0,10) : today(); }

document.addEventListener('click', e => {
  const b = e.target.closest('button,a'); if (!b) return; const d = b.dataset;
  if (d.inc || d.dec) { const id = d.inc||d.dec, box = b.closest('[data-act],li'), inCart = !!b.closest('#cart'); change(id, d.inc?1:-1);
    // вернуть фокус после перерисовки
    const root = inCart ? $('#cartList') : document.querySelector(`[data-act="${id}"]`); (root?.querySelector(`[data-${d.inc?'inc':'dec'}="${id}"]`) || root?.querySelector(`[data-inc="${id}"]`))?.focus({preventScroll:true}); }
  if (d.add) change(d.add,1);
  if (d.w) { wi = +d.w; drawWings(); }
  if (d.lang) setLang(d.lang);
  if (d.f) { fishK = d.f; $$('#fishSeg button').forEach(x => x.setAttribute('aria-pressed', x===b)); drawMenu(); }
});
$('#wR').addEventListener('input', e => { wi = +e.target.value; drawWings(); });
$('#wAdd').addEventListener('click', () => change('w'+WINGS[wi][0],1));
$('#gM').onclick = () => $('#gN').textContent = guests = Math.max(1,guests-1);
$('#gP').onclick = () => $('#gN').textContent = guests = Math.min(30,guests+1);
$('#bD').addEventListener('change', drawTimes);
$('#occ').addEventListener('change', e => occ = +e.target.value);
$('#ful').addEventListener('change', e => { ful = e.target.value; store.set('ful',ful); drawCart(); });
$('#cartOpen').onclick = () => { $('#cE').textContent=''; $('#cart').showModal(); };
$('#cartX').onclick = () => $('#cart').close();
$('#cart').addEventListener('click', e => { if (e.target === $('#cart')) $('#cart').close(); });

const fail = (box,msg,el) => { $(box).textContent = msg; el?.focus(); };
$('#cartForm').addEventListener('submit', e => { e.preventDefault(); $('#cE').textContent='';
  const A = $('#cA').value.trim(), N = $('#cNm').value.trim(), C = $('#cC').value.trim(), x = t();
  if (ful==='d' && !A) return fail('#cE',x.eA,$('#cA')); if (!N) return fail('#cE',x.eN,$('#cNm'));
  const L = [x.mO]; let s = 0;
  for (const i in cart) { const I = ITEMS[i]; s += I.p*cart[i]; L.push(`• ${I.name()}${I.sub?.()?` (${I.sub()})`:''} × ${cart[i]} = ${money(I.p*cart[i])}`); }
  L.push(`${x.mT}: ${money(s)}`,'',`${x.mF}: ${x.ful[ful]}`); if (ful==='d') L.push(`${x.mA}: ${A}`); L.push(`${x.mN}: ${N}`); if (C) L.push(`${x.mC}: ${C}`);
  window.open(wa(L.join('\n')),'_blank','noopener');
});
$('#bookForm').addEventListener('submit', e => { e.preventDefault(); $('#bE').textContent='';
  const D = $('#bD').value, H = $('#bTm').value, N = $('#bN').value.trim(), x = t();
  if (D && D < today()) return fail('#bE',x.eP,$('#bD')); if (!D || !H) return fail('#bE',x.eD,$('#bD')); if (!N) return fail('#bE',x.eN,$('#bN'));
  window.open(wa([x.mB,`${x.mD}: ${D.split('-').reverse().join('.')}`,`${x.mTm}: ${H}`,`${x.mG}: ${guests}`,`${x.mOc}: ${x.occ[occ]}`,`${x.mN}: ${N}`].join('\n')),'_blank','noopener');
});

// Пицца в шапке поворачивается вслед за прокруткой
if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const z = $('.f-pizza'); let q = 0;
  addEventListener('scroll', () => { if (!q) q = requestAnimationFrame(() => { q = 0; if (scrollY < innerHeight*1.5) z.style.rotate = scrollY*.09+'deg'; }); }, {passive:true});
}
new IntersectionObserver(([e]) => { $('.top').classList.toggle('hid',e.isIntersecting); $('.top .mark').tabIndex = e.isIntersecting ? -1 : 0; },{rootMargin:'-70px 0px 0px'}).observe($('.name'));
setInterval(() => { drawNow(); }, 60000);
setLang(lang);
