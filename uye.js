/* Üyelik ve kayıt (Ö, 2026-12-31, KURAL §4.6). Her sayfanın başında yüklenir: giriş yapılmadıysa giris/ sayfasına gönderir.
   Kayıt yeri öğretmenin Google E-Tablosu (kayit/Kod.gs). ADRES boşsa üyelik kapalıdır, site eskisi gibi açılır, ilerleme cihazda kalır.
   ha-uye = {no, ad, soyad, jeton, ogretmen}; ha-sahip = cihazdaki ilerlemenin sahibi (no); ha-kuyruk = gönderilmeyi bekleyen denemeler; ha-kirli = değişen ilerleme anahtarları;
   ha-cevap = gönderilmeyi bekleyen cevaplar [{i, z, b, d, e, q: [[kelime ya da soru, ilk denemede doğru mu, saniye, [yanlış seçtikleri]], …]}]; ha-otr = oturumlar
   Öğretmenin kayıtları og- önekiyle durur, tabloya hiç gitmez (ilerleme.js). */
window.UYE = (() => {
  const ADRES = 'https://script.google.com/macros/s/AKfycbzOqqaTp87iU5pSqgfwWUDB-53NIMW3qGdAWmG5lkO-Yzt3rXT3vmYMWWnQS8F1Btg/exec';   /* Apps Script web uygulamasının adresi: https://script.google.com/macros/s/…/exec */
  const KOK = new URL('./', document.currentScript.src).href, acik = !!ADRES, BENIM = /^(kt-\d+-\d+|kv-.+|ha-son|ha-yol|ha-puan|ha-kuyruk|ha-kirli|ha-cevap|ha-otr|ha-sahip|ha-irab|og-.+)$/;
  const al = (k, d = localStorage) => { try { return JSON.parse(d.getItem(k)); } catch (e) { return null; } };
  const koy = (k, v, d = localStorage) => { try { d.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } };
  const kod = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  const ben = () => { const u = al('ha-uye') || al('ha-uye', sessionStorage); return acik && u && u.jeton && (u.no > 0 || u.ogretmen) ? u : null; }, giriste = location.href.startsWith(KOK + 'giris/');
  const B = ben(), ogretmen = !!(B && B.ogretmen), ogrenci = !!B && !ogretmen;
  function temizle() { try { Object.keys(localStorage).filter(k => BENIM.test(k)).forEach(k => localStorage.removeItem(k)); Object.keys(sessionStorage).filter(k => /^og-/.test(k)).forEach(k => sessionStorage.removeItem(k)); } catch (e) {} }
  /* ortak bilgisayar: önceki öğrencinin tabloya gidememiş çalışması varsa silinmez, o öğrenci bu cihazda yeniden girince yerine konur */
  function emanet() { const n = al('ha-sahip'); if (!(n > 0) || !['ha-kirli', 'ha-kuyruk', 'ha-cevap'].some(k => dizi(k).length)) return; const E = {}; Object.keys(localStorage).filter(k => /^(kt-|kv-|ha-)/.test(k) && BENIM.test(k)).forEach(k => { E[k] = al(k); }); koy('emanet-' + n, E); }
  const unut = () => { try { localStorage.removeItem('ha-uye'); sessionStorage.removeItem('ha-uye'); localStorage.removeItem('ha-takip'); } catch (e) {} };
  const girise = () => location.replace(KOK + 'giris/?d=' + encodeURIComponent(location.href.slice(KOK.length)));
  /* cihaz bu arada başka birinin hesabına geçtiyse eski oturum sürmez, iki kişinin kaydı karışmaz */
  let kapali = false; if (B && al('ha-sahip') != null && al('ha-sahip') !== B.no) { try { sessionStorage.removeItem('ha-uye'); } catch (e) {} kapali = true; }
  if (acik) addEventListener('storage', e => { if (e.key === 'ha-sahip' && e.newValue !== e.oldValue) location.reload(); });
  if (acik && !giriste && (!B || kapali)) { document.documentElement.style.visibility = 'hidden'; const y = ben(); if (kapali && y && y.no === al('ha-sahip')) location.reload(); else { if (kapali) unut(); girise(); } }
  /* geri tuşuyla hafızadan gelen sayfa, çıkış yapılmışsa açık kalmaz */
  if (acik && !giriste) addEventListener('pageshow', e => { if (e.persisted && (!ben() || ben().no !== (B || {}).no)) location.reload(); });

  const bekle = sn => new Promise(r => setTimeout(r, sn * 1000));
  async function iste(o, tekrar = 2) {
    const body = JSON.stringify(o);
    for (let k = 0; ; k++) {
      const c = new AbortController(), t = setTimeout(() => c.abort(), 40000); let r;
      try { const y = await fetch(ADRES, {method: 'POST', headers: {'Content-Type': 'text/plain;charset=utf-8'}, body, signal: c.signal, keepalive: document.hidden && body.length < 2e4}); if (!y.ok) throw 0; r = await y.json(); }
      catch (e) { r = {hata: 'Bağlantı kurulamadı. İnternetini kontrol edip yeniden dene.', kod: 'ag'}; } finally { clearTimeout(t); }
      /* aynı anda çok kişi girince Google bekletebilir: kendiliğinden yeniden denenir. Üye olmada yalnız "yoğunluk" cevabında: bağlantı koptuysa üyelik yazılmış olabilir */
      if (!r.hata || k >= tekrar || !(r.kod === 'dolu' || r.kod === 'ag' && o.is !== 'uye' && navigator.onLine !== false)) return r;
      await bekle(1.5 * (k + 1) + Math.random() * 2);
    }
  }
  const dizi = k => { const x = al(k); return Array.isArray(x) ? x : []; };
  const birlestir = (P, Q) => [...new Map([...(P || []), ...(Q || [])].filter(x => x && x.i).map(x => [x.i, x])).values()].sort((a, b) => a.z - b.z).slice(-3000);
  /* giriş ve üyelik. is: uye, gir, sifre (izinle yeni şifre), degis. Cihazda başka birinin ya da üyelikten önceki denemelerin kaydı varsa silinir */
  async function gir(is, b, hatirla) {
    const r = await iste({is, ...b}); if (r.hata) return r;
    if (r.ogretmen) { emanet(); temizle(); unut(); koy('ha-sahip', 0); koy('ha-uye', r, hatirla ? localStorage : sessionStorage); return r; }
    const v = is === 'uye' ? null : await iste({is: 'oku', jeton: r.jeton}); if (v && v.hata) return v;
    if (al('ha-sahip') !== r.no) { emanet(); temizle(); const e = al('emanet-' + r.no); if (e) { Object.entries(e).forEach(([k, x]) => koy(k, x)); try { localStorage.removeItem('emanet-' + r.no); } catch (x) {} } } koy('ha-sahip', r.no); if (v) yerlestir(v);
    unut(); koy('ha-uye', {no: r.no, ad: r.ad, soyad: r.soyad, jeton: r.jeton}, hatirla ? localStorage : sessionStorage); koy('ha-cekildi', Date.now(), sessionStorage); return r;
  }
  async function degis(eski, sifre) { const u = ben(), r = await iste({is: 'degis', jeton: u.jeton, eski, sifre}); if (!r.hata) koy('ha-uye', {...u, jeton: r.jeton}, al('ha-uye') ? localStorage : sessionStorage); return r; }
  function yerlestir(v) { const K = new Set(dizi('ha-kirli'));
    /* cihazdaki ile hesaptaki birleşir; hesapta eksik kalan varsa gönderilir */
    Object.entries(v.I).forEach(([k, x]) => { const c = al(k), y = k === 'ha-son' ? (K.has(k) && c || x) : HA.bir(k, c, x); koy(k, y); if (!HA.ayni(y, x)) K.add(k); }); koy('ha-kirli', [...K]); koy('ha-puan', birlestir(dizi('ha-puan'), v.P.map(p => ({...p, g: 1})))); }

  /* ---------- gönderme: değişenleri tabloya yazar; bağlantı yoksa cihazda bekler, sonra gider */
  let is_ = null, zaman = 0, son_ = 0, ara = 0;
  function gonder(hepsi) { return is_ || (is_ = (async () => {
    const u = ben(); if (!u || u.ogretmen) return true;
    for (let tur = 0; tur < 20; tur++) {
      const P = dizi('ha-kuyruk').slice(0, 80), K = dizi('ha-kirli').slice(0, 60), cv = dizi('ha-cevap'), C = hepsi || P.length || cv.some(c => c.q.length >= 40) || cv.length > 3 || cv.some(c => Date.now() - c.z > 6e5) ? cv.slice(0, 20) : [], O = Object.values(al('ha-otr') || {}).filter(o => o.sn > (o.g || 0)).slice(0, 8), ot = O.some(o => hepsi || o.sn - (o.g || 0) >= 60) || P.length || K.length;
      if (!P.length && !K.length && !C.length && !(tur === 0 && ot && O.length)) return true;
      const I = {}, once = {}; K.forEach(k => { const x = al(k); if (x != null) { I[k] = k === 'ha-irab' ? HA.bir(k, x, x) : x; once[k] = JSON.stringify(x); } });
      /* k: yola çıktı. Yanıtı gelmeden sayfa kapanırsa tabloya yazılmış olabilir; yeni cevaplar ona eklenmez, yoksa tablo onları tekrar sanıp almaz */
      if (C.length) { const y = new Set(C.map(c => c.i)); koy('ha-cevap', dizi('ha-cevap').map(c => y.has(c.i) ? {...c, k: 1} : c)); }
      const r = await iste({is: 'yaz', jeton: u.jeton, P, I, C, O: O.map(({g, ...o}) => o)}, 1); son_ = Date.now();
      if (r.hata) { if (r.kod === 'oturum') oturumBitti(); else { ara = Math.min(300, (ara || 15) * 2); birazdan(ara); } return false; } ara = 0;
      const g = new Set(P.map(p => p.i)); koy('ha-kuyruk', dizi('ha-kuyruk').filter(p => !g.has(p.i))); koy('ha-puan', dizi('ha-puan').map(p => g.has(p.i) ? {...p, g: 1} : p));
      koy('ha-kirli', dizi('ha-kirli').filter(k => !K.includes(k) || once[k] != null && JSON.stringify(al(k)) !== once[k]));
      /* gönderilirken eklenen cevaplar kalır */
      const cg = new Map(C.map(c => [c.i, c.q.length])); koy('ha-cevap', dizi('ha-cevap').map(c => !cg.has(c.i) ? c : c.q.length > cg.get(c.i) ? {...c, i: kod(), q: c.q.slice(cg.get(c.i))} : null).filter(Boolean));
      const T = al('ha-otr') || {}; O.forEach(o => { if (T[o.i]) T[o.i].g = o.sn; }); Object.keys(T).forEach(i => { if (T[i].son < Date.now() - 36e5 && T[i].g >= T[i].sn) delete T[i]; }); koy('ha-otr', T);
    }
    return true;
  })().finally(() => { is_ = null; })); }
  function oturumBitti() { unut(); if (!giriste) girise(); }
  let vade = Infinity; const birazdan = sn => { const v = Date.now() + sn * 1000; if (!ogrenci || v >= vade) return; vade = v; clearTimeout(zaman); zaman = setTimeout(() => { vade = Infinity; gonder(); }, sn * 1000); };   /* daha erken bir gönderme varsa ertelenmez */
  /* ilerleme.js haber verir. Ara kayıtlar yaklaşık dakikada bir, biten etkinlik hemen, sayfa kapanırken hepsi gider: 90 kişi aynı anda çalışınca Google yetişsin */
  function kirli(k) { if (!ogrenci) return; const K = dizi('ha-kirli'); if (!K.includes(k)) { K.push(k); koy('ha-kirli', K); } birazdan(45 + Math.random() * 30); }
  function deneme(p) { const P = dizi('ha-puan'); P.push(p); if (!koy('ha-puan', P.slice(-3000))) koy('ha-puan', P.slice(-300)); if (!ogrenci) return; const Q = dizi('ha-kuyruk'); Q.push(p); koy('ha-kuyruk', Q); birazdan(1 + Math.random() * 3); }
  /* her cevap: s = [kelime ya da soru, 1 / 0, saniye, [yanlış seçtikleri]] */
  function cevap(b, d, e, s) { if (!ogrenci) return; const L = dizi('ha-cevap'), x = L[L.length - 1]; if (x && !x.k && x.b === b && x.d === d && x.e === e && x.q.length < 60) x.q.push(s); else L.push({i: kod(), z: Date.now(), b, d, e, q: [s]}); if (!koy('ha-cevap', L)) koy('ha-cevap', L.slice(-5)); otr(); }

  /* ---------- oturum: ne zaman girdi, hangi sayfada ne kadar kaldı. Yarım saat ara verilince yeni oturum. Ekrana bakılmayan süre sayılmaz */
  let canli = Date.now(), vid = false; const ARA = 18e5, ADIM = 5, cihaz = () => { const a = navigator.userAgent, m = /iPhone|iPad|Android|Windows|Macintosh|Linux/.exec(a); return (m ? m[0] : '?') + ' ' + ((/Edg|OPR|SamsungBrowser|Firefox|CriOS|Chrome|Safari/.exec(a) || ['?'])[0]) + ' ' + screen.width + 'x' + screen.height; };
  function otr(sn = 0, say) {
    if (!ogrenci) return; const T = al('ha-otr') || {}, z = Date.now(); let o = Object.values(T).sort((a, b) => b.son - a.son)[0]; if (!o || z - o.son > ARA) { o = {i: kod(), z, son: z, sn: 0, c: cihaz(), n: {}, s: []}; T[o.i] = o; }
    const y = (location.pathname.slice(new URL(KOK).pathname.length) || 'ana') + location.hash, s = o.s[o.s.length - 1]; if (!s || s[1] !== y) o.s.push([Math.round((z - o.z) / 1000), y, sn]); else s[2] += sn; if (o.s.length > 400) o.s.splice(0, o.s.length - 400);
    o.son = z; o.sn += sn; if (say) o.n[say] = (o.n[say] || 0) + 1; koy('ha-otr', T);
  }
  if (ogrenci && !kapali && !giriste) {
    ['pointerdown', 'keydown', 'scroll', 'touchmove'].forEach(k => addEventListener(k, () => { canli = Date.now(); }, {passive: true}));
    addEventListener('load', () => { otr(); birazdan(2 + Math.random() * 4); /* ders açıkken çekilmez: sayfa kendi kaydını bellekte tutar */ if (!/\/ders\d\d\/|\/tekrar\/|\/irab\//.test(location.pathname) && Date.now() - (al('ha-cekildi', sessionStorage) || 0) > 18e5) { const u = ben(); koy('ha-cekildi', Date.now(), sessionStorage); if (u) iste({is: 'oku', jeton: u.jeton}).then(v => { if (v.kod === 'oturum') oturumBitti(); else if (!v.hata) { yerlestir(v); dispatchEvent(new Event('ha-geldi')); } }); } });
    addEventListener('hashchange', () => otr()); setInterval(() => { if (!document.hidden && (vid || Date.now() - canli < 9e4)) { otr(ADIM); if (Date.now() - son_ > 3e5) birazdan(20 + Math.random() * 40); } }, ADIM * 1000);
    addEventListener('online', () => birazdan(1)); document.addEventListener('visibilitychange', () => { if (document.hidden) gonder(true); });
  }
  async function cik() { await gonder(true); const tamam = await gonder(true);   /* ilki o sırada süren ara kayıt olabilir, hepsini ikincisi gönderir */
    if (!tamam && !confirm('Son çalışmaların henüz kaydedilemedi. Yine de çıkılsın mı?')) return; temizle(); unut(); try { sessionStorage.clear(); } catch (e) {} location.replace(KOK + 'giris/'); }
  /* öğretmen: hepsi = bütün dersler bitmiş görünür; denemede = öğrenci gibi baştan dener */
  const denemede = ogretmen && !!al('og-dene');
  function dene(ac) { temizleOg(); if (ac) koy('og-dene', 1); location.reload(); }
  function temizleOg() { [localStorage, sessionStorage].forEach(d => { try { Object.keys(d).filter(k => /^og-/.test(k)).forEach(k => d.removeItem(k)); } catch (e) {} }); }
  return {acik, KOK, ben, ogretmen, hepsi: ogretmen && !denemede, denemede, dene, gir, degis, iste, gonder, kirli, deneme, cevap, say: k => otr(0, k), video: a => { vid = a; }, cik};
})();
