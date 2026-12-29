/* Dersin Konu bölümündeki konu anlatım videoları (Ö, 2026-12-30). Liste DERS.vid: [{id, ad, ar, k, s, sn, v}] kur.py'den gelir.
   Video, konular/video/<id>.json içindeki çizim ve sestir; motor.js oynatır. Dosya ancak öğrenci videoyu açınca iner. */
window.KonuVideo = (() => {
  let O = null, acik = null, istek = 0;
  const KOK = '../../../konular/video/', M = window.DERS.vm;
  const mk = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
  const dk = sn => `${Math.max(1, Math.round(sn / 60))} dk`;
  let motor = null;
  const motorAl = () => motor || (motor = new Promise((c, h) => { const s = mk('script'); s.src = KOK + 'motor.js?v=' + M; s.onload = c; s.onerror = () => { motor = null; h(new Error('motor')); }; document.head.append(s); }));
  function kapat() { istek++; if (O) O.kapat(); O = null; if (acik) { acik.kutu.remove(); acik.dugme.setAttribute('aria-expanded', 'false'); } acik = null; document.body.classList.remove('vid-oy'); }
  async function ac(v, dugme) {
    const ayni = acik && acik.id === v.id; kapat(); if (ayni) return;
    const n = istek, kutu = mk('div', 'vkutu'), oyn = mk('div', 'voyn'), yuk = mk('p', 'vyuk', 'Anlatım yükleniyor…'); yuk.setAttribute('role', 'status');
    kutu.append(oyn, yuk); dugme.after(kutu); dugme.setAttribute('aria-expanded', 'true'); acik = {id: v.id, kutu, dugme};
    try {
      const [k] = await Promise.all([fetch(`${KOK}${v.id}.json?v=${v.v}`).then(r => { if (!r.ok) throw new Error(r.status); return r.json(); }), motorAl()]);
      if (n !== istek) return;
      yuk.remove();
      const dgm = mk('div', 'vdgm'), once = mk('button', 'btn', 'Geri'), oy = mk('button', 'btn pri', 'Oynat'), sonra = mk('button', 'btn', 'İleri'), ad = mk('div', 'vadim'); ad.setAttribute('aria-label', 'Bölümler');
      once.type = oy.type = sonra.type = 'button'; once.setAttribute('aria-label', 'Önceki bölüm'); sonra.setAttribute('aria-label', 'Sonraki bölüm'); dgm.append(once, oy, sonra);
      O = KonuOynatici(oyn, k, {durum: s => { oy.textContent = s.oynuyor ? 'Durdur' : s.bitti ? 'Baştan' : 'Oynat'; document.body.classList.toggle('vid-oy', s.oynuyor);
        [...ad.children].forEach((b, i) => { const su = i === s.adim; if (su && b.getAttribute('aria-current') !== 'step') ad.scrollTo({left: b.offsetLeft - 40, behavior: 'smooth'}); su ? b.setAttribute('aria-current', 'step') : b.removeAttribute('aria-current'); }); }});
      k.adimlar.forEach((a, i) => { const b = mk('button', '', `${i + 1}. ${a.ad}`); b.type = 'button'; b.onclick = () => O.git(i); ad.append(b); });
      if (ad.firstChild) ad.firstChild.setAttribute('aria-current', 'step');
      once.onclick = () => O.geri(); oy.onclick = () => O.oynat(); sonra.onclick = () => O.ileri();
      kutu.append(dgm, ad, mk('p', 'vyan', 'Telefonu yan çevirince görüntü büyür.'));
    } catch (e) { if (n === istek) yuk.textContent = 'Anlatım açılamadı. İnternet bağlantını kontrol edip yeniden dokun.'; }
  }
  /* yer: Konu bölümünün başı; sec: doğrudan açılacak video */
  function kur(yer, L, sec) {
    kapat(); const s = mk('section', 'gk vlar'), h = mk('h3', '', 'Konu anlatımı'); s.append(h);
    L.forEach(v => {
      const b = mk('button', 'str vsat'), o = mk('span', 'or'); b.type = 'button'; b.setAttribute('aria-expanded', 'false');
      const u = mk('span', 'voy'); u.setAttribute('aria-hidden', 'true'); u.innerHTML = '<svg viewBox="0 0 24 24" width="22" height="22"><path d="M8 5.5v13l11-6.5z" fill="currentColor"/></svg>';
      o.append(mk('b', '', v.ad), mk('small', '', `${v.k}. kitap s.${v.s} · ${dk(v.sn)}`)); b.append(u, o); if (v.ar) b.append(mk('span', 'ar', v.ar));
      b.onclick = () => ac(v, b); s.append(b); if (v.id === sec) setTimeout(() => { ac(v, b); b.scrollIntoView({block: 'start'}); }, 0);
    });
    yer.prepend(s);
  }
  /* telefon yan çevrilince görüntü ekrana otursun */
  matchMedia('(orientation:landscape) and (max-height:520px)').addEventListener('change', () => setTimeout(() => { if (O) document.querySelector('.voyn')?.scrollIntoView({block: 'start'}); }, 200));
  return {kur, kapat};
})();
