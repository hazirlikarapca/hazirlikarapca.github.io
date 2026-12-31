/* Dersin Konu bölümündeki konu anlatım videoları (Ö, 2026-12-30). Liste DERS.vid: [{id, ad, ar, k, s, sn, v}] kur.py'den gelir.
   Video, konular/video/<id>.json içindeki çizim ve sestir; motor.js oynatır. Dosya ancak öğrenci videoyu açınca iner. */
window.KonuVideo = (() => {
  let O = null, acik = null, istek = 0, BIRAK = null;
  const KOK = '../../../konular/video/', M = window.DERS.vm;
  const mk = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
  const dk = sn => `${Math.max(1, Math.round(sn / 60))} dk`;
  const sr = t => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;
  const IZ = id => HA.al('kv-' + id) || {}, IZLENDI = 90;   /* kv-<id> = {t: kaldığı saniye, y: izlenen yüzde, g: izlenen saniyeler (hex), n: kaç kez bitti} */
  /* oynatma simgeleri (Ö, 2026-12-30): yazı yerine küçük simge; adı ekran okuyucuya söylenir */
  const OK = '<path d="M12 5a7.5 7.5 0 1 1-7.1 5.1"/><path d="M12.6 1.8 9.2 5l3.4 3.2"/>', BES = '<text x="12" y="15.9" text-anchor="middle">5</text>';
  const SMG = {geri: OK + BES, ileri: `<g transform="matrix(-1 0 0 1 24 0)">${OK}</g>${BES}`, oynat: '<path class="d" d="M8.5 5.6v12.8L19 12z"/>', dur: '<path class="d" d="M7.5 5.5h3v13h-3zM13.5 5.5h3v13h-3z"/>', bastan: OK};
  const simge = (b, s, ad) => { if (b.dataset.s === s) return; b.dataset.s = s; b.setAttribute('aria-label', ad); b.title = ad; b.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true">${SMG[s]}</svg>`; }, dug = (c, s, ad) => { const b = mk('button', c); simge(b, s, ad); return b; };
  let motor = null;
  const motorAl = () => motor || (motor = new Promise((c, h) => { const s = mk('script'); s.src = KOK + 'motor.js?v=' + M; s.onload = c; s.onerror = () => { motor = null; h(new Error('motor')); }; document.head.append(s); }));
  function kapat() { istek++; if (BIRAK) BIRAK(); BIRAK = null; if (O) O.kapat(); O = null; if (acik) { acik.kutu.remove(); acik.dugme.setAttribute('aria-expanded', 'false'); } acik = null; document.body.classList.remove('vid-oy'); }
  async function ac(v, dugme) {
    const ayni = acik && acik.id === v.id; kapat(); if (ayni) return;
    const n = istek, kutu = mk('div', 'vkutu'), oyn = mk('div', 'voyn'), yuk = mk('p', 'vyuk', 'Anlatım yükleniyor…'); yuk.setAttribute('role', 'status');
    kutu.append(oyn, yuk); dugme.after(kutu); dugme.setAttribute('aria-expanded', 'true'); acik = {id: v.id, kutu, dugme};
    try {
      const [k] = await Promise.all([fetch(`${KOK}${v.id}.json?v=${v.v}`).then(r => { if (!r.ok) throw new Error(r.status); return r.json(); }), motorAl()]);
      if (n !== istek) return;
      yuk.remove();
      const dgm = mk('div', 'vdgm'), once = dug('vk', 'geri', '5 saniye geri'), oy = dug('vk voyt', 'oynat', 'Oynat'), sonra = dug('vk', 'ileri', '5 saniye ileri'), ad = mk('div', 'vadim'); ad.setAttribute('aria-label', 'Bölümler');
      const cz = mk('div', 'vcz'), yer = mk('div', 'vyer'), im = mk('input'), su_ = mk('div', 'vsu'), gec = mk('span', '', '0:00'), top = mk('span'); im.type = 'range'; im.min = 0; im.step = 1; im.value = 0; im.setAttribute('aria-label', 'Anlatımda ilerle');
      once.type = oy.type = sonra.type = 'button'; dgm.append(once, oy, sonra);
      let oynuyor = false, cek = false, sayac = null; const iz = IZ(v.id); let S = null;
      O = KonuOynatici(oyn, k, {durum: s => { simge(oy, ...(s.oynuyor ? ['dur', 'Durdur'] : s.bitti ? ['bastan', 'Baştan oynat'] : ['oynat', 'Oynat'])); document.body.classList.toggle('vid-oy', s.oynuyor); if (oynuyor && !s.oynuyor && S) yaz(s.bitti); oynuyor = s.oynuyor;
        [...ad.children].forEach((b, i) => { const su = i === s.adim; if (su && b.getAttribute('aria-current') !== 'step') ad.scrollTo({left: b.offsetLeft - 40, behavior: 'smooth'}); su ? b.setAttribute('aria-current', 'step') : b.removeAttribute('aria-current'); }); }});
      /* izlenen saniyeler: yalnız gerçekten oynayan yer sayılır, ileri atlanan yer sayılmaz */
      const N = Math.ceil(O.sure); S = new Uint8Array(N); if (iz.g) for (let i = 0; i < N; i++) S[i] = parseInt(iz.g[i >> 2] || '0', 16) >> (i & 3) & 1;
      const yuzde = () => Math.round(S.reduce((a, b) => a + b, 0) / N * 100); let bildi = iz.y >= IZLENDI;
      function yaz(bitti) { let g = ''; for (let i = 0; i < N; i += 4) g += (S[i] | S[i + 1] << 1 | S[i + 2] << 2 | S[i + 3] << 3).toString(16); let y = yuzde(), n2 = iz.n || 0;
        if (y >= IZLENDI && !bildi || bitti && bildi && y >= IZLENDI) { n2++; bildi = true; HA.deneme({b: v.k, d: window.VERI.ders, m: v.ad, e: 'video', a: 'Konu anlatımı', y: `${location.pathname.slice(location.pathname.indexOf('kelime/'))}#konu-${v.id}`, o: 1, n: 1, s: N}); if (bitti) { S.fill(0); bildi = false; g = ''; } }
        Object.assign(iz, {t: bitti ? 0 : Math.floor(O.simdi()), y: Math.max(y, iz.y || 0), g, n: n2, z: Date.now()}); HA.koy('kv-' + v.id, iz); isaret(dugme, v); dispatchEvent(new CustomEvent('ha-video', {detail: v.id})); }
      const goster = () => { const t = O.simdi(); if (!cek) im.value = Math.round(t); im.style.setProperty('--y', im.value / im.max * 100 + '%'); gec.textContent = sr(cek ? +im.value : t); im.setAttribute('aria-valuetext', `${sr(+im.value)}, toplam ${sr(O.sure)}`); if (oynuyor && t < N) S[Math.floor(t)] = 1; };
      im.max = Math.floor(O.sure); top.textContent = sr(O.sure); O.bolumler.slice(1).forEach(b => { const i = mk('i'); i.style.left = b / O.sure * 100 + '%'; yer.append(i); }); cz.append(im, yer); su_.append(gec, top);
      im.oninput = () => { cek = true; goster(); }; im.onchange = () => { cek = false; O.gitSn(+im.value); goster(); };
      sayac = setInterval(() => { if (!kutu.isConnected) { clearInterval(sayac); return; } goster(); }, 200);
      BIRAK = () => { clearInterval(sayac); if (S && (oynuyor || O.simdi() > 1)) yaz(false); };
      k.adimlar.forEach((a, i) => { const b = mk('button', '', `${i + 1}. ${a.ad}`); b.type = 'button'; b.onclick = () => O.git(i); ad.append(b); });
      if (ad.firstChild) ad.firstChild.setAttribute('aria-current', 'step');
      once.onclick = () => { O.gitSn(O.simdi() - 5); goster(); }; oy.onclick = () => O.oynat(); sonra.onclick = () => { O.gitSn(O.simdi() + 5); goster(); };
      kutu.append(cz, su_, dgm, ad, mk('p', 'vyan', 'Telefonu yan çevirince görüntü büyür.'));
      if (iz.t > 5 && iz.t < O.sure - 5) { O.gitSn(iz.t); kutu.insertBefore(mk('p', 'vkal', `Kaldığın yerden sürüyor: ${sr(iz.t)}`), cz); } goster();
    } catch (e) { if (n === istek) yuk.textContent = 'Anlatım açılamadı. İnternet bağlantını kontrol edip yeniden dokun.'; }
  }
  /* satırın sağındaki durum: izlendi ya da izlenen yüzde */
  function isaret(b, v) { const z = IZ(v.id); let e = b.querySelector('.dr'); if (!z.y) return; if (!e) { e = mk('span', 'dr'); b.append(e); } const t = z.y >= IZLENDI; e.className = 'dr' + (t ? ' var' : ''); e.textContent = t ? '✓ izlendi' : `%${z.y}`; }
  addEventListener('pagehide', () => { if (BIRAK) BIRAK(); }); document.addEventListener('visibilitychange', () => { if (document.hidden && BIRAK && O) O.durdur(); });
  /* yer: Konu bölümünün başı; sec: doğrudan açılacak video */
  function kur(yer, L, sec) {
    kapat(); const s = mk('section', 'vlar'); s.setAttribute('aria-label', 'Konu anlatımı');
    L.forEach(v => {
      const b = mk('button', 'str vsat'), o = mk('span', 'or'); b.type = 'button'; b.setAttribute('aria-expanded', 'false');
      const u = mk('span', 'voy'); u.setAttribute('aria-hidden', 'true'); u.innerHTML = '<svg viewBox="0 0 24 24" width="22" height="22"><path d="M8 5.5v13l11-6.5z" fill="currentColor"/></svg>';
      o.append(mk('b', '', v.ad), mk('small', '', `${v.k}. kitap s.${v.s} · ${dk(v.sn)}`)); b.append(u, o); if (v.ar) b.append(mk('span', 'ar', v.ar)); isaret(b, v);
      b.onclick = () => ac(v, b); s.append(b); if (v.id === sec) setTimeout(() => { ac(v, b); b.scrollIntoView({block: 'start'}); }, 0);
    });
    yer.prepend(s);
  }
  /* telefon yan çevrilince görüntü ekrana otursun */
  matchMedia('(orientation:landscape) and (max-height:520px)').addEventListener('change', () => setTimeout(() => { if (O) document.querySelector('.voyn')?.scrollIntoView({block: 'start'}); }, 200));
  return {kur, kapat};
})();
