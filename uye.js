/* Üyelik ve kayıt (Ö, 2026-12-30, KURAL §4.6). Her sayfanın başında yüklenir: giriş yapılmadıysa giris/ sayfasına gönderir.
   Kayıt yeri öğretmenin Google E-Tablosu (uretim/kayit/Kod.gs). ADRES boşsa üyelik kapalıdır, site eskisi gibi açılır, ilerleme cihazda kalır.
   ha-uye = {kadi, uni, jeton}; ha-sahip = cihazdaki ilerlemenin sahibi; ha-kuyruk = gönderilmeyi bekleyen denemeler; ha-kirli = değişen ilerleme anahtarları */
window.UYE = (() => {
  const ADRES = '';   /* Apps Script web uygulamasının adresi: https://script.google.com/macros/s/…/exec */
  const KOK = new URL('./', document.currentScript.src).href, acik = !!ADRES, BENIM = /^(kt-\d+-\d+|kv-.+|ha-son|ha-yol|ha-puan|ha-kuyruk|ha-kirli|ha-sahip|ha-irab)$/;
  const al = (k, d = localStorage) => { try { return JSON.parse(d.getItem(k)); } catch (e) { return null; } };
  const koy = (k, v, d = localStorage) => { try { d.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } };
  const ben = () => al('ha-uye') || al('ha-uye', sessionStorage), giriste = location.href.startsWith(KOK + 'giris/');
  function temizle() { try { Object.keys(localStorage).filter(k => BENIM.test(k)).forEach(k => localStorage.removeItem(k)); } catch (e) {} }
  const girise = () => location.replace(KOK + 'giris/?d=' + encodeURIComponent(location.href.slice(KOK.length)));
  /* cihaz bu arada başka birinin hesabına geçtiyse eski oturum sürmez, iki kişinin kaydı karışmaz */
  if (acik && ben() && al('ha-sahip') && al('ha-sahip') !== ben().kadi) { try { sessionStorage.removeItem('ha-uye'); } catch (e) {} }
  if (acik) addEventListener('storage', e => { if (e.key === 'ha-sahip' && e.newValue !== e.oldValue) location.reload(); });
  if (acik && !giriste && !ben()) { document.documentElement.style.visibility = 'hidden'; girise(); }

  async function iste(o) {
    const c = new AbortController(), t = setTimeout(() => c.abort(), 30000);
    try { const r = await fetch(ADRES, {method: 'POST', headers: {'Content-Type': 'text/plain;charset=utf-8'}, body: JSON.stringify(o), signal: c.signal}); if (!r.ok) throw 0; return await r.json(); }
    catch (e) { return {hata: 'Bağlantı kurulamadı. İnternetini kontrol edip yeniden dene.', kod: 'ag'}; } finally { clearTimeout(t); }
  }
  const dizi = k => { const x = al(k); return Array.isArray(x) ? x : []; };
  const birlestir = (P, Q) => [...new Map([...(P || []), ...(Q || [])].filter(x => x && x.i).map(x => [x.i, x])).values()].sort((a, b) => a.z - b.z).slice(-3000);
  /* giriş ve üyelik: başka birinin cihazda kalan kaydı silinir; hesapsız çalışılmış kayıt yeni hesaba geçer */
  async function gir(is, b, hatirla) {
    const r = await iste({is, ...b}); if (r.hata) return r;
    const sahip = al('ha-sahip'); if (sahip && sahip !== r.kadi) temizle();
    const u = {kadi: r.kadi, uni: r.uni, jeton: r.jeton}; try { localStorage.removeItem('ha-uye'); sessionStorage.removeItem('ha-uye'); } catch (e) {}
    const ilk = al('ha-sahip') !== r.kadi;
    if (is !== 'uye') { const v = await iste({is: 'oku', jeton: r.jeton}); if (v.hata) return v; yerlestir(v); }
    if (ilk) { koy('ha-kirli', Object.keys(localStorage).filter(k => /^(kt-|kv-)/.test(k) || k === 'ha-son' || k === 'ha-yol')); koy('ha-kuyruk', birlestir(dizi('ha-kuyruk'), dizi('ha-puan').filter(p => !p.g))); }
    koy('ha-sahip', r.kadi); koy('ha-uye', u, hatirla ? localStorage : sessionStorage); koy('ha-cekildi', Date.now(), sessionStorage); await gonder(); return r;
  }
  function yerlestir(v) { const K = new Set(dizi('ha-kirli'));
    /* cihazdaki ile hesaptaki birleşir; hesapta eksik kalan varsa gönderilir */
    Object.entries(v.I).forEach(([k, x]) => { const c = al(k), y = k === 'ha-son' ? (K.has(k) && c || x) : HA.bir(k, c, x); koy(k, y); if (!HA.ayni(y, x)) K.add(k); }); koy('ha-kirli', [...K]); koy('ha-puan', birlestir(dizi('ha-puan'), v.P.map(p => ({...p, g: 1})))); }
  /* değişenleri tabloya yazar; bağlantı yoksa kuyrukta bekler */
  let is_ = null, zaman = 0;
  function gonder() { return is_ || (is_ = (async () => {
    const u = ben(); if (!acik || !u) return false;
    for (let tur = 0; tur < 20; tur++) {
      const P = dizi('ha-kuyruk').slice(0, 80), K = dizi('ha-kirli').slice(0, 60); if (!P.length && !K.length) return true;
      const I = {}, once = {}; K.forEach(k => { const x = al(k); if (x != null) { I[k] = x; once[k] = JSON.stringify(x); } });
      const r = await iste({is: 'yaz', jeton: u.jeton, P, I}); if (r.hata) { if (r.kod === 'oturum') { oturumBitti(); } return false; }
      const g = new Set(P.map(p => p.i)); koy('ha-kuyruk', dizi('ha-kuyruk').filter(p => !g.has(p.i))); koy('ha-puan', dizi('ha-puan').map(p => g.has(p.i) ? {...p, g: 1} : p));
      koy('ha-kirli', dizi('ha-kirli').filter(k => !K.includes(k) || once[k] != null && JSON.stringify(al(k)) !== once[k]));
    }
    return true;
  })().finally(() => { is_ = null; })); }
  function oturumBitti() { try { localStorage.removeItem('ha-uye'); sessionStorage.removeItem('ha-uye'); } catch (e) {} if (!giriste) girise(); }
  let vade = Infinity; const birazdan = sn => { const v = Date.now() + sn * 1000; if (!acik || v >= vade) return; vade = v; clearTimeout(zaman); zaman = setTimeout(() => { vade = Infinity; gonder(); }, sn * 1000); };   /* daha erken bir gönderme varsa ertelenmez */
  /* ilerleme.js haber verir */
  function kirli(k) { if (!acik) return; const K = dizi('ha-kirli'); if (!K.includes(k)) { K.push(k); koy('ha-kirli', K); } birazdan(20); }
  function deneme(p) { const P = dizi('ha-puan'); P.push(p); if (!koy('ha-puan', P.slice(-3000))) koy('ha-puan', P.slice(-300)); if (!acik) return; const Q = dizi('ha-kuyruk'); Q.push(p); koy('ha-kuyruk', Q); birazdan(1); }
  async function cik() { const tamam = await gonder(); if (!tamam && !confirm('Son çalışmaların henüz kaydedilemedi. Yine de çıkılsın mı?')) return; temizle(); try { localStorage.removeItem('ha-uye'); sessionStorage.clear(); } catch (e) {} location.replace(KOK + 'giris/'); }
  if (acik && ben() && !giriste) {
    addEventListener('load', () => { birazdan(2); /* ders açıkken çekilmez: sayfa kendi kaydını bellekte tutar */ if (!/\/ders\d\d\/|\/tekrar\//.test(location.pathname) && Date.now() - (al('ha-cekildi', sessionStorage) || 0) > 18e5) { const u = ben(); koy('ha-cekildi', Date.now(), sessionStorage); iste({is: 'oku', jeton: u.jeton}).then(v => { if (v.kod === 'oturum') oturumBitti(); else if (!v.hata) { yerlestir(v); dispatchEvent(new Event('ha-geldi')); } }); } });
    addEventListener('online', () => birazdan(1)); document.addEventListener('visibilitychange', () => { if (document.hidden) gonder(); });
  }
  return {acik, KOK, ben, gir, gonder, kirli, deneme, cik};
})();
