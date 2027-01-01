/* Konu anlatım videoları (Ö, 2026-12-30; yeni oynatıcı 2026-12-31). Liste DERS.vid: [{id, ad, ar, k, s, sn, v}] kur.py'den gelir.
   Video, konular/video/<id>.json içindeki çizim ve sestir; motor.js oynatır. Dosya ancak öğrenci videoyu açınca iner.
   İlk izlemede yalnız izlenmiş yere kadar gidilir; anlatım bir kez bitince ileri sarma açılır. */
window.KonuVideo = (() => {
  let O = null, acik = null, istek = 0, BIRAK = null, SON = null, HIZ = 1;   /* HIZ: sayfa açık kaldıkça bütün videolarda geçerli */
  const KOK = '../../../konular/video/', M = window.DERS.vm;
  const mk = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; if (t === 'button') e.type = 'button'; return e; };
  const dk = sn => `${Math.max(1, Math.round(sn / 60))} dk`;
  const sr = t => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;
  const IZ = id => HA.al('kv-' + id) || {}, IZLENDI = 90;   /* kv-<id> = {t: kaldığı saniye, y: izlenen yüzde, g: izlenen saniyeler (hex), e: ilk izlemede vardığı saniye, n: kaç kez bitti} */
  const OK = '<path d="M12 5a7.5 7.5 0 1 1-7.1 5.1"/><path d="M12.6 1.8 9.2 5l3.4 3.2"/>', BES = '<text x="12" y="15.9" text-anchor="middle">5</text>';
  const SMG = {geri: OK + BES, ileri: `<g transform="matrix(-1 0 0 1 24 0)">${OK}</g>${BES}`, oynat: '<path class="d" d="M8.5 5.6v12.8L19 12z"/>', dur: '<path class="d" d="M7.5 5.5h3v13h-3zM13.5 5.5h3v13h-3z"/>', bastan: OK,
    buyut: '<path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5"/>', kucult: '<path d="M9 4v5H4M20 9h-5V4M15 20v-5h5M4 15h5v5"/>', kilit: '<path d="M7 11V8a5 5 0 0 1 10 0v3"/><path class="d" d="M5.5 11h13v9h-13z"/>', kapat: '<path d="M6 6l12 12M18 6 6 18"/>', tik: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
    yaz1: '<rect x="3" y="5" width="18" height="14" rx="2.6"/><path d="M6.8 11.6h4M13.4 11.6h3.8M6.8 15.2h6.6M16 15.2h1.2"/>', yaz0: '<rect x="3" y="5" width="18" height="14" rx="2.6"/><path d="M6.8 15.2h6.6M16 15.2h1.2M4 21 20 3"/>'};
  const svg = s => `<svg viewBox="0 0 24 24" aria-hidden="true">${SMG[s]}</svg>`;
  const simge = (b, s, ad) => { if (b.dataset.s === s) return; b.dataset.s = s; b.setAttribute('aria-label', ad); b.title = ad; b.innerHTML = svg(s); }, dug = (c, s, ad, f) => { const b = mk('button', c); simge(b, s, ad); b.onclick = f; return b; };
  let motor = null;
  const motorAl = () => motor || (motor = new Promise((c, h) => { const s = mk('script'); s.src = KOK + 'motor.js?v=' + M; s.onload = c; s.onerror = () => { motor = null; h(new Error('motor')); }; document.head.append(s); }));

  /* ---------- tam ekran: destekleyen tarayıcıda gerçek tam ekran, iPhone'da sayfayı kaplayan görünüm. Telefon yan çevrilince kendiliğinden açılır. */
  const YAN = matchMedia('(orientation:landscape) and (max-height:520px)');
  let tamda = false, oto = false;
  const TE = () => document.fullscreenElement || document.webkitFullscreenElement;
  /* telefon dik tutuluyorsa ve ekran dönmüyorsa görüntü kendisi yan döner */
  const olcu = () => { const o = acik && acik.oyn; if (!o) return; const g = innerWidth, y = innerHeight, d = tamda && y > g && g < 700 && !TE(); o.classList.toggle('vdon', d); o.style.setProperty('--g', (d ? y : g) + 'px'); o.style.setProperty('--b', (d ? g : y) + 'px');
    const w = d ? y : g, h = d ? g : y; o.style.setProperty('--ay', Math.max(0, 80 - (h - Math.min(h, w * 9 / 16)) / 2) + 'px'); };   /* --ay: tam ekranda düğmeler görünürken alt yazı onların üstüne çıkar */
  function tam(ac, kendi) {
    const o = acik && acik.oyn; if (!o || ac === tamda) return; tamda = ac; oto = ac && !!kendi;
    o.classList.toggle('vtam', ac); document.documentElement.classList.toggle('vkilit', ac); if (acik.tamD) simge(acik.tamD, ac ? 'kucult' : 'buyut', ac ? 'Küçült' : 'Tam ekran'); olcu(); if (ac && acik.uyan) acik.uyan();
    try {
      if (ac && !kendi) { const f = o.requestFullscreen || o.webkitRequestFullscreen, s = f && f.call(o); if (s && s.then) s.then(() => screen.orientation && screen.orientation.lock && screen.orientation.lock('landscape')).catch(() => {}); }
      if (!ac && TE()) { const s = (document.exitFullscreen || document.webkitExitFullscreen).call(document); if (s && s.catch) s.catch(() => {}); }
    } catch (e) {}
    if (!ac) requestAnimationFrame(() => requestAnimationFrame(() => { if (!acik) return; const r = acik.oyn.getBoundingClientRect(); if (r.top < 0 || r.bottom > innerHeight) acik.dugme.scrollIntoView({block: 'start'}); }));
  }
  ['fullscreenchange', 'webkitfullscreenchange'].forEach(n => document.addEventListener(n, () => { if (!TE() && tamda && !oto) tam(false); olcu(); }));
  addEventListener('resize', olcu);
  YAN.addEventListener('change', e => { if (!O) return; if (e.matches) { if (!tamda) tam(true, true); else if (!TE()) oto = true; } else if (tamda && oto) tam(false); });

  /* oynarken ekran kendiliğinden kararmasın */
  let uyanik = null;
  async function ekran(ac) { try { if (!ac) { const u = uyanik; uyanik = null; if (u) await u.release(); } else if (!uyanik && navigator.wakeLock) { const u = await navigator.wakeLock.request('screen'); if (O && acik && acik.oynuyor()) uyanik = u; else u.release(); } } catch (e) {} }

  function kapat() { istek++; if (BIRAK) BIRAK(); BIRAK = null; if (tamda) tam(false); if (O) O.kapat(); O = null; ekran(false); if (acik) { acik.kutu.remove(); acik.dugme.setAttribute('aria-expanded', 'false'); } acik = null; }
  async function ac(v, dugme) {
    const ayni = acik && acik.id === v.id; kapat(); if (ayni) return;
    const n = istek, kutu = mk('div', 'vkutu'), oyn = mk('div', 'vpl'), yuk = mk('p', 'vyuk', 'Anlatım yükleniyor…'); yuk.setAttribute('role', 'status');
    kutu.append(oyn, yuk); dugme.after(kutu); dugme.setAttribute('aria-expanded', 'true'); acik = {id: v.id, kutu, oyn, dugme, oynuyor: () => false};
    try {
      const [k] = await Promise.all([fetch(`${KOK}${v.id}.json?v=${v.v}`).then(r => { if (!r.ok) throw new Error(r.status); return r.json(); }), motorAl()]);
      if (n !== istek) return;
      yuk.remove(); kurOynatici(v, k, kutu, oyn, dugme); gorun();
    } catch (e) { if (n === istek) { yuk.textContent = 'Anlatım açılamadı. İnternet bağlantını kontrol edip yeniden dokun.'; if (!yuk.isConnected) kutu.append(yuk); } }
  }

  /* açılan oynatıcı alt menünün altında yarım kalmaz: sığmıyorsa videonun satırı üste gelir */
  function gorun() { if (!acik || tamda) return; const m = document.querySelector('.altm'), alt = m && m.getBoundingClientRect().top || innerHeight, /* bilgisayarda menü solda, altta yer tutmaz */ b = document.querySelector('header>.geri'), ust = b && /sticky|fixed/.test(getComputedStyle(b).position) ? b.offsetHeight : 0, p = acik.oyn.getBoundingClientRect(), s = acik.dugme.getBoundingClientRect(); if (p.bottom <= alt && p.top >= ust) return; scrollBy(0, (p.bottom - s.top <= alt - ust - 6 ? s.top : p.top) - ust - 6); }

  function kurOynatici(v, k, kutu, oyn, dugme) {
    const iz = IZ(v.id); let kilit = !(iz.y >= IZLENDI || iz.n || UYE.ogretmen)/* öğretmen serbestçe sarar */, oynuyor = false, cek = false, adim = 0, S = null, e = 0, uyku = null, basla = true;
    const tahta = mk('div', 'vtah'), dok = mk('div', 'vdok'), orta = mk('div', 'vort'), not = mk('p', 'vnot'), son = mk('div', 'vson'), alt = mk('div', 'valt'), bol = mk('div', 'vbol'); not.setAttribute('role', 'status'); son.hidden = bol.hidden = true;
    const git = sn => { const h = Math.max(0, Math.min(sn, O.sure)), y = kilit ? Math.min(h, e) : h; if (h > y + 1) uyar('İlk izlemede ileri sarılmaz.'); O.gitSn(y); goster(); };
    const oy = () => { bolum(false); son.hidden = true; basla = false; O.oynat(); };
    const o1 = dug('vk vby', 'oynat', 'Oynat', () => { oy(); uyan(); }), g1 = dug('vk', 'geri', '5 saniye geri', () => { git(O.simdi() - 5); uyan(); }), i1 = dug('vk vil', 'ileri', '5 saniye ileri', () => { git(O.simdi() + 5); uyan(); });
    const o2 = dug('vk voyt', 'oynat', 'Oynat', oy), g2 = dug('vk', 'geri', '5 saniye geri', () => git(O.simdi() - 5)), i2 = dug('vk vil', 'ileri', '5 saniye ileri', () => git(O.simdi() + 5)), tD = dug('vk vtd', 'buyut', 'Tam ekran', () => tam(!tamda));
    const cz = mk('div', 'vcz'), yer = mk('div', 'vyer'), im = mk('input'), sat = mk('div', 'vsr'), sure = mk('span', 'vsu'), sG = mk('span'), sT = mk('span', 'vst'), hD = mk('button', 'vk vhz'), bD = mk('button', 'vbd'), bA = mk('span');
    im.type = 'range'; im.min = 0; im.step = 1; im.value = 0; im.setAttribute('aria-label', 'Anlatımda ilerle'); bD.setAttribute('aria-expanded', 'false'); bD.append(bA); bD.insertAdjacentHTML('beforeend', '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>'); bD.onclick = () => bolum(bol.hidden);
    orta.append(g1, o1, i1); cz.append(im, yer); hD.onclick = () => { const L = kilit ? [1, .75] : [1, 1.25, .75]; hiz(L[(L.indexOf(HIZ) + 1) % L.length]); uyar(`Hız: ${hz(HIZ)}`); uyan(); }; sure.append(sG, sT); sat.append(o2, g2, i2, sure, bD, hD, tD); alt.append(cz, sat); oyn.append(tahta);
    O = KonuOynatici(tahta, k, {durum: s => {
      const d = s.oynuyor ? ['dur', 'Durdur'] : s.bitti ? ['bastan', 'Baştan oynat'] : ['oynat', 'Oynat']; simge(o1, ...d); simge(o2, ...d); adim = Math.min(s.adim, k.adimlar.length - 1); bA.textContent = k.adimlar[adim].ad; bD.setAttribute('aria-label', 'Bölümler: ' + bA.textContent);
      const dur = oynuyor && !s.oynuyor, degisti = oynuyor !== s.oynuyor; oynuyor = s.oynuyor; UYE.video(oynuyor); oyn.classList.toggle('voy1', oynuyor); if (dur && S) yaz(s.bitti); if (s.bitti && dur) bitti(); if (degisti) ekran(oynuyor); if (S && degisti) uyan(!dur || tamda);
    }});
    acik.tamD = tD; acik.oy = oy; acik.uyan = () => uyan(); acik.oynuyor = () => oynuyor;
    const yazi = tahta.querySelector('.ka-alt'); tahta.append(dok, orta, not, son); oyn.append(alt, bol);
    /* alt yazı (Ö, 2026-12-31): videonun içinde, altta. Sağ üstteki düğme açıp kapatır; seçim bu cihazda kalır */
    const aD = mk('button', 'vk vcc'), altyazi = () => AYAR.al().altyazi !== false, altKur = () => { const a = altyazi(); oyn.classList.toggle('vay', a); simge(aD, a ? 'yaz1' : 'yaz0', a ? 'Alt yazıyı kapat' : 'Alt yazıyı aç'); };
    const altGec = () => { AYAR.koy('altyazi', !altyazi()); altKur(); uyar(altyazi() ? 'Alt yazı açık' : 'Alt yazı kapalı'); uyan(); }; aD.onclick = altGec; altKur(); tahta.append(aD);
    const boy = new ResizeObserver(() => { yazi.style.fontSize = Math.max(13.5, Math.min(34, 8 + tahta.clientWidth * .0155)) + 'px'; }); boy.observe(tahta);

    /* izlenen saniyeler: yalnız gerçekten oynayan yer sayılır. e: ilk izlemede varılan yer; eskiden ileri atlamış öğrencide ilk izlenmemiş yer */
    const N = Math.ceil(O.sure); S = new Uint8Array(N); if (iz.g) for (let i = 0; i < N; i++) S[i] = parseInt(iz.g[i >> 2] || '0', 16) >> (i & 3) & 1;
    while (e < N && (S[e] || S[e + 1] || S[e + 2])) e++; e = Math.min(N, Math.max(e, iz.e || 0));
    const yuzde = () => Math.round(S.reduce((a, b) => a + b, 0) / N * 100); let bildi = iz.y >= IZLENDI;
    function yaz(bt) { if (bt && (kilit || UYE.ogretmen)) S.fill(1); let g = ''; for (let i = 0; i < N; i += 4) g += (S[i] | S[i + 1] << 1 | S[i + 2] << 2 | S[i + 3] << 3).toString(16); const y = yuzde(); let n2 = iz.n || 0;
      if (y >= IZLENDI && !bildi || bt && bildi && y >= IZLENDI) { n2++; bildi = true; HA.deneme({b: v.k, d: window.VERI.ders, m: v.ad, e: 'video', a: 'Konu anlatımı', y: `${location.pathname.slice(location.pathname.indexOf('kelime/'))}#konu-${v.id}`, o: 1, n: 1, s: N}); if (bt) { S.fill(0); bildi = false; g = ''; } }
      Object.assign(iz, {t: bt ? 0 : Math.floor(O.simdi()), y: Math.max(y, iz.y || 0), g, e: Math.floor(e), n: n2, z: Date.now()}); if (iz.y >= IZLENDI) kilitAc(); HA.koy('kv-' + v.id, iz); isaret(dugme, v); dispatchEvent(new CustomEvent('ha-video', {detail: v.id})); }
    function kilitAc() { kilit = false; oyn.classList.remove('vklt'); }
    function goster() { const t = O.simdi(), g = cek ? +im.value : t; if (oynuyor && t < N) { S[Math.floor(t)] = 1; e = Math.max(e, t); } if (!cek) im.value = Math.round(t);
      im.style.setProperty('--y', g / O.sure * 100 + '%'); im.style.setProperty('--e', (kilit ? Math.max(e, g) / O.sure * 100 : 100) + '%'); sG.textContent = sr(g); sT.textContent = ` / ${sr(O.sure)}`; im.setAttribute('aria-valuetext', `${sr(g)}, toplam ${sr(O.sure)}`); if (cek) bA.textContent = k.adimlar[Math.max(0, O.bolumler.filter(b => b <= g + .5).length - 1)].ad; }

    /* hız: ilk izlemede yalnız yavaşlatılır, sonra hızlandırılır da */
    const hz = h => String(h).replace('.', ','); function hiz(h) { HIZ = h; O.hiz(h); hD.textContent = hz(h) + '×'; hD.setAttribute('aria-label', `Oynatma hızı: ${hz(h)}`); hD.title = 'Oynatma hızı'; }
    hiz(kilit ? Math.min(HIZ, 1) : HIZ);

    /* düğmeler: dokununca görünür, oynarken kendiliğinden çekilir */
    function uyan(ac = true) { clearTimeout(uyku); oyn.classList.toggle('vuy', ac !== false || basla); if (oynuyor && ac !== false) uyku = setTimeout(() => { if (oynuyor && !cek && bol.hidden) oyn.classList.remove('vuy'); }, 2600); }
    let notS = null; function uyar(t) { not.textContent = t; not.classList.add('on'); clearTimeout(notS); notS = setTimeout(() => not.classList.remove('on'), 2200); }
    /* tahta: dokunmak durdurmaz, düğmeleri açar; iki kez dokunmak 5 sn geri ya da ileri. Fareyle tıklamak oynatır ya da durdurur. */
    let tur = '', once = 0, yan = 0; dok.addEventListener('pointerdown', x => { tur = x.pointerType; });
    dok.onclick = x => {
      if (!bol.hidden) { bolum(false); return; } if (tur === 'mouse') { oy(); return; }
      const r = dok.getBoundingClientRect(), p = oyn.classList.contains('vdon') ? (x.clientY - r.top) / r.height : (x.clientX - r.left) / r.width, yn = p < .36 ? -1 : p > .64 ? 1 : 0, z = Date.now();
      if (yn && yn === yan && z - once < 320) { once = z; const s0 = O.simdi(); git(s0 + yn * 5); if (O.simdi() !== s0 && (yn < 0 || !kilit)) uyar(yn < 0 ? '5 saniye geri' : '5 saniye ileri'); uyan(!oynuyor); return; }
      once = z; yan = yn; uyan(!oyn.classList.contains('vuy'));
    };
    oyn.addEventListener('pointermove', x => { if (x.pointerType === 'mouse' && tamda) uyan(); });
    oyn.addEventListener('touchmove', x => { if (tamda && x.cancelable && !x.target.closest('.vbol,input')) x.preventDefault(); }, {passive: false});

    /* çubuk ve bölümler */
    im.max = Math.floor(O.sure); O.bolumler.slice(1).forEach(b => { const i = mk('i'); i.style.left = b / O.sure * 100 + '%'; yer.append(i); });
    im.oninput = () => { cek = true; if (kilit && +im.value > e + 1) { im.value = Math.floor(e); uyar('İlk izlemede ileri sarılmaz.'); } goster(); uyan(); }; im.onchange = () => { cek = false; son.hidden = true; basla = false; git(+im.value); uyan(); };
    function bolum(ac) { bol.hidden = !ac; bD.setAttribute('aria-expanded', ac); if (!ac) { if (oynuyor) uyan(); return; } uyan(); bol.textContent = ''; const u = mk('div', 'vbu'), l = mk('div', 'vbl'); u.append(mk('b', '', 'Bölümler'), dug('vk', 'kapat', 'Bölümleri kapat', () => bolum(false))); bol.append(u, l);
      k.adimlar.forEach((a, i) => { const b = mk('button'), kl = kilit && O.bolumler[i] > e + 1; b.append(mk('i', '', sr(O.bolumler[i])), mk('span', '', a.ad)); if (kl) { b.setAttribute('aria-disabled', 'true'); b.insertAdjacentHTML('beforeend', svg('kilit')); } if (i === adim) b.setAttribute('aria-current', 'step');
        b.onclick = () => { if (kl) { uyar('Bu bölüme sırayla gelince açılır.'); return; } bolum(false); son.hidden = true; basla = false; git(O.bolumler[i] + .01); if (!oynuyor) O.oynat(); }; l.append(b); });
      const s = l.querySelector('[aria-current]'); if (s) l.scrollTop = s.offsetTop - l.offsetTop - 50; }

    /* bitince: sıradaki adım tahtanın üstünde de çıkar, tam ekrandan çıkmadan devam edilir */
    function bitti() { bolum(false); son.innerHTML = `<p>${svg('tik')} Anlatım bitti</p>${SON ? SON(v.id) : ''}`; const b = mk('button', 'vbs', 'Baştan izle'); b.onclick = oy; son.append(b); son.hidden = false; if (tamda) uyan(); }

    const tus = x => { if (!kutu.isConnected || x.ctrlKey || x.metaKey || x.altKey || /^(INPUT|TEXTAREA|SELECT)$/.test(x.target.tagName) && x.key !== 'Escape') return; const d = x.target.closest('button,a');
      if (x.key === 'Escape') { if (!bol.hidden) bolum(false); else if (tamda) tam(false); } else if (x.key === 'ArrowLeft') git(O.simdi() - 5); else if (x.key === 'ArrowRight') git(O.simdi() + 5); else if (x.key === ' ' && !d || x.key === 'k') oy(); else if (x.key === 'f') tam(!tamda); else if (x.key === 'c') altGec(); else return; x.preventDefault(); uyan(); };
    document.addEventListener('keydown', tus); const sayac = setInterval(goster, 200);
    BIRAK = () => { boy.disconnect(); clearInterval(sayac); clearTimeout(uyku); document.removeEventListener('keydown', tus); if (S && (oynuyor || O.simdi() > 1)) yaz(false); };
    acik.sakla = () => { if (S && (oynuyor || O.simdi() > 1)) yaz(false); };
    oyn.classList.toggle('vklt', kilit); { const t = kilit ? Math.min(iz.t || e, e, O.sure - 1) : iz.t; if (t > 5 && (kilit || t < O.sure - 5)) { O.gitSn(t); uyar(`Kaldığın yerden sürüyor: ${sr(t)}`); } }
    goster(); uyan(); if (YAN.matches) tam(true, true);
  }
  /* satırın sağındaki durum: izlendi ya da izlenen yüzde. Yeri baştan ayrılır, yazı çıkınca satır oynamaz */
  function isaret(b, v) { const z = IZ(v.id); let e = b.querySelector('.dr'); if (!e) { e = mk('span', 'dr'); b.append(e); } if (!z.y) return; const t = z.y >= IZLENDI; e.className = 'dr' + (t ? ' var' : ''); e.textContent = t ? '✓ izlendi' : `%${z.y}`; }
  addEventListener('pagehide', () => { if (O && acik && acik.sakla) acik.sakla(); }); document.addEventListener('visibilitychange', () => { if (document.hidden && O) O.durdur(); });
  /* yer: Konu bölümünün başı; sec: doğrudan açılacak video; bit: bitince çıkacak düğme (ders.js) */
  function kur(yer, L, sec, bit) {
    kapat(); SON = bit; const s = mk('section', 'vlar'); s.setAttribute('aria-label', 'Konu anlatımı');
    L.forEach(v => {
      const b = mk('button', 'str vsat'), o = mk('span', 'or'); b.setAttribute('aria-expanded', 'false');
      const u = mk('span', 'voy'); u.setAttribute('aria-hidden', 'true'); u.innerHTML = '<svg viewBox="0 0 24 24" width="22" height="22"><path d="M8 5.5v13l11-6.5z" fill="currentColor"/></svg>';
      o.append(mk('b', '', v.ad), mk('small', '', `${v.k}. kitap s.${v.s} · ${dk(v.sn)}`)); b.append(u, o); if (v.ar) b.append(mk('span', 'ar', v.ar)); isaret(b, v);
      b.onclick = () => L.length === 1 && acik && acik.id === v.id && acik.oy ? acik.oy() : ac(v, b); s.append(b); if (v.id === sec) setTimeout(() => { ac(v, b); b.scrollIntoView({block: 'start'}); }, 0);
    });
    yer.prepend(s);
  }
  return {kur, kapat};
})();
