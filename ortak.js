/* Etkinlik bildirimi (.fb) her konu sayfasında aynı düzende: başlık üstte, her bilgi kendi satırında (Ö, 2026-12-15).
   Sayfa fb'ye eskisi gibi yazar; burada satırlara ayrılıp .fbk kutusuna konur. Biçim: ortak.css 11. madde */
(() => {
  const BAS = /^\s*(Doğru!|Harika!|Tekrar dene\.|İpucu:|Cevap:)\s*/;
  const AYIR = /([.!?…]["”]?)\s+(?=[A-ZÇĞİÖŞÜ“"؀-ۿ]|$)| · | — /;
  function duzenle(f) {
    if (!f.firstChild || f.querySelector(':scope > .fbk')) return;
    const kutu = document.createElement('div'); kutu.className = 'fbk';
    const satirlar = []; let s = null;
    const yeni = () => { s = null; };
    const ipucu = () => { const b = document.createElement('b'); b.className = 'fbi'; b.textContent = 'İpucu'; satirlar.push(b); s = null; };
    const ekle = n => { if (!s) { s = document.createElement('div'); satirlar.push(s); } s.append(n); };
    const ilk = f.firstChild, m = ilk.nodeType === 3 && ilk.data.match(BAS);
    if (m) {
      const b = document.createElement('b'); b.className = 'fbb'; b.textContent = m[1].replace(/:$/, ''); kutu.append(b);
      ilk.data = ilk.data.slice(m[0].length);
    }
    [...f.childNodes].forEach(n => {
      if (n.nodeName === 'BR') { yeni(); return; }
      if (n.nodeType !== 3) { ekle(n); return; }
      let t = n.data.replace(/-(i|ı|ü) /g, '\u2011$1 '), x;   /* cümle-i, ism-i satır sonunda bölünmesin */
      if (!s && /^\s*İpucu:\s*/.test(t)) { ipucu(); t = t.replace(/^\s*İpucu:\s*/, ''); }
      while ((x = t.match(AYIR)) && (t.length > x.index + x[0].length || n.nextSibling)) {
        const bas = t.slice(0, x.index) + (x[1] || '');
        if (bas.trim()) ekle(document.createTextNode(bas));
        yeni(); t = t.slice(x.index + x[0].length);
      }
      if (t && (s || t.trim())) ekle(document.createTextNode(s ? t : t.trimStart()));
    });
    satirlar.forEach(d => kutu.append(d));
    f.replaceChildren(kutu);
  }
  new MutationObserver(L => L.forEach(k => { const f = k.target; if (f.nodeType === 1 && f.classList.contains('fb')) duzenle(f); }))
    .observe(document.documentElement, {childList: true, subtree: true});
})();
