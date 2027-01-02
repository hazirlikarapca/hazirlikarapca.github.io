/* Öğrencinin görünüm ve ses ayarları (Ö, 2026-12-30, Hesabım). Her sayfanın başında yüklenir, sayfa doğru renkle açılsın.
   ha-ayar = {tema: 'koyu', yazi: 'buyuk', oku: false}; yazılmamışsa aydınlık, normal, açık. Yalnız bu cihazda kalır. */
window.AYAR = (() => {
  const K = document.documentElement, al = () => { try { return JSON.parse(localStorage.getItem('ha-ayar')) || {}; } catch (e) { return {}; } };
  const uygula = () => { const a = al(); K.dataset.tema = a.tema === 'koyu' ? 'koyu' : 'acik'; K.dataset.yazi = a.yazi === 'buyuk' ? 'buyuk' : 'normal'; const t = document.querySelector('meta[name=theme-color]'); if (t) t.content = a.tema === 'koyu' ? '#111827' : '#f1f4f8'; };
  const koy = (k, v) => { try { localStorage.setItem('ha-ayar', JSON.stringify({...al(), [k]: v})); } catch (e) {} uygula(); };
  if (navigator.userAgentData) document.head.insertAdjacentHTML('beforeend', '<style>@view-transition{navigation:auto}</style>');   /* yumuşak sayfa geçişi; Safari'de açılmaz (mobil.css) */
  uygula(); addEventListener('pageshow', uygula);   /* geri tuşuyla dönülen sayfa da yeni ayarı alır */
  return {al, koy};
})();
/* Kaldığın yer (Ö, 2026-12-30): her sayfa bırakıldığı yerden açılır; alt menüde Hesabım dışındaki düğmeler o bölümde en son açık olan sayfaya döner (Ö, 2027-01-02: Ana sayfa ve İ'râbmatik de).
   Açık bölümün düğmesine basınca bölümün ilk sayfası gelir. Sekme kapanınca unutulur (sessionStorage). */
window.YER = (() => {
  const al = k => { try { return JSON.parse(sessionStorage.getItem(k)); } catch (e) { return null; } }, koy = (k, v) => { try { sessionStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
  const an = () => 'yer:' + location.pathname + location.hash; let A = an(), hazir = false;
  history.scrollRestoration = 'manual';
  const yaz = () => { if (hazir) koy(A, Math.round(scrollY)); };
  /* sayfanın içeriği hazır olunca çağrılır; basta: baştan açılsın (soru ekranı) */
  const git = basta => { A = an(); hazir = false; scrollTo(0, basta ? 0 : al(A) || 0); requestAnimationFrame(() => { hazir = true; }); };
  addEventListener('scroll', yaz, {passive: true}); addEventListener('hashchange', () => { A = an(); });
  const sekme = () => { const L = [...document.querySelectorAll('.altm a')], i = L.findIndex(a => a.hasAttribute('aria-current')), hat = j => j >= 0 && j < L.length - 1;
    if (hat(i) && !document.body.classList.contains('soru') && !/#bitti-/.test(location.hash)) koy('sekme-' + L[i].textContent.trim(), location.href);
    L.forEach((a, j) => { a.dataset.kok = a.dataset.kok || a.getAttribute('href'); a.href = j !== i && hat(j) && al('sekme-' + a.textContent.trim()) || a.dataset.kok; }); };
  /* menüden gelindiğini ders sayfası bilsin (ders.js GEL); 2: Ana sayfa bölümünden */
  document.addEventListener('click', e => { const a = e.target.closest('.altm a'); if (a) koy('menu', /\/ders\d+\/(?!\?yol)/.test(a.href) ? a.matches(':first-child') ? 2 : 1 : 0); });
  addEventListener('hashchange', () => setTimeout(sekme, 0));   /* sayfa önce kendini çizer: soru ekranı kaydedilmez */
  /* soldaki geri: bir önceki sayfa zaten gidilecek yerse tarayıcının geri adımı kullanılır; telefonun geri tuşu aynı sayfaya geri dönmez */
  const duz = u => String(u).replace(/#ders$/, '');   /* dersin girişi adreste # olmadan da açılır */
  const not = () => { const o = al('son-adres'); try { if (!history.state) history.replaceState({o: o === location.href ? null : o}, ''); } catch (e) {} koy('son-adres', location.href); };
  not(); addEventListener('hashchange', not); addEventListener('pageshow', e => { if (e.persisted) not(); });
  document.addEventListener('click', e => { const g = e.target.closest('header .geri'); if (!g || e.ctrlKey || e.metaKey || e.shiftKey || e.button || !history.state || duz(history.state.o) !== duz(g.href) || history.length < 2) return; e.preventDefault(); history.back(); });
  document.addEventListener('DOMContentLoaded', () => { if (!document.body) return;/* giriş sayfasına yönlenirken Safari'de gövde yok */ sekme(); if (!window.DERS && !document.body.dataset.gec) git(); }); addEventListener('pageshow', e => { if (e.persisted) sekme(); });
  return {al, koy, git, sekme};
})();
/* Telefonda uygulama hissi (Ö, 2026-12-31, mobil.css): üst çubukta çizgi ve kayınca başlık; basınca karşılık; ana ekrana ekleme */
window.EKLE = (() => {
  const K = document.documentElement, acikMi = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  let olay = null, bek = false;
  const bak = () => { bek = false; const h = document.querySelector('header h1'), g = document.querySelector('header>.geri'); K.classList.toggle('kay', scrollY > 4);
    if (h && g && g.dataset.bas !== h.textContent) g.dataset.bas = h.textContent; K.classList.toggle('bsk', !!(h && g && h.getBoundingClientRect().bottom < 50)); };
  addEventListener('scroll', () => { if (!bek) { bek = true; requestAnimationFrame(bak); } }, {passive: true}); addEventListener('hashchange', () => setTimeout(bak, 60)); document.addEventListener('DOMContentLoaded', bak);
  document.addEventListener('touchstart', () => {}, {passive: true});   /* iPhone'da :active ancak böyle çalışır */
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); olay = e; dispatchEvent(new CustomEvent('ha-ekle')); });
  return {acikMi, hazir: () => !!olay, ios: () => /iPhone|iPad|iPod/.test(navigator.userAgent) || /Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1, async sor() { const o = olay; olay = null; if (o) { o.prompt(); await o.userChoice; } dispatchEvent(new CustomEvent('ha-ekle')); }};
})();
