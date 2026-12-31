/* Öğrencinin görünüm ve ses ayarları (Ö, 2026-12-30, Hesabım). Her sayfanın başında yüklenir, sayfa doğru renkle açılsın.
   ha-ayar = {tema: 'koyu', yazi: 'buyuk', oku: false}; yazılmamışsa aydınlık, normal, açık. Yalnız bu cihazda kalır. */
window.AYAR = (() => {
  const K = document.documentElement, al = () => { try { return JSON.parse(localStorage.getItem('ha-ayar')) || {}; } catch (e) { return {}; } };
  const uygula = () => { const a = al(); K.dataset.tema = a.tema === 'koyu' ? 'koyu' : 'acik'; K.dataset.yazi = a.yazi === 'buyuk' ? 'buyuk' : 'normal'; };
  const koy = (k, v) => { try { localStorage.setItem('ha-ayar', JSON.stringify({...al(), [k]: v})); } catch (e) {} uygula(); };
  uygula(); addEventListener('pageshow', uygula);   /* geri tuşuyla dönülen sayfa da yeni ayarı alır */
  return {al, koy};
})();
/* Kaldığın yer (Ö, 2026-12-30): her sayfa bırakıldığı yerden açılır; Kelimeler ve Konular düğmeleri o bölümde en son açık olan sayfaya döner.
   Açık bölümün düğmesine basınca bölümün ilk sayfası gelir. Sekme kapanınca unutulur (sessionStorage). */
window.YER = (() => {
  const al = k => { try { return JSON.parse(sessionStorage.getItem(k)); } catch (e) { return null; } }, koy = (k, v) => { try { sessionStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
  const an = () => 'yer:' + location.pathname + location.hash; let A = an(), hazir = false;
  history.scrollRestoration = 'manual';
  const yaz = () => { if (hazir) koy(A, Math.round(scrollY)); };
  /* sayfanın içeriği hazır olunca çağrılır; basta: baştan açılsın (soru ekranı) */
  const git = basta => { A = an(); hazir = false; scrollTo(0, basta ? 0 : al(A) || 0); requestAnimationFrame(() => { hazir = true; }); };
  addEventListener('scroll', yaz, {passive: true}); addEventListener('hashchange', () => { A = an(); });
  const sekme = () => { const L = [...document.querySelectorAll('.altm a')], i = L.findIndex(a => a.hasAttribute('aria-current')), hat = j => j === 1 || j === 2;
    if (hat(i) && !document.body.classList.contains('soru')) koy('sekme-' + i, location.href);
    L.forEach((a, j) => { a.dataset.kok = a.dataset.kok || a.getAttribute('href'); a.href = j !== i && hat(j) && al('sekme-' + j) || a.dataset.kok; }); };
  document.addEventListener('DOMContentLoaded', () => { sekme(); if (!window.DERS && !document.body.dataset.gec) git(); }); addEventListener('pageshow', e => { if (e.persisted) sekme(); });
  return {al, koy, git, sekme};
})();
