/* Fiil anlamları (Ö, 2026-12-25, KURAL §8.1). Tabloda ve veri.js'te fiilin anlamı hep mastar yazılır; sayfa kitaba göre gösterir:
   1. ve 2. kitap: mastar (anlatmak). 3. kitaptan sonra: mâzi geçmiş zaman, muzâri şimdiki zaman (anlattı – anlatıyor). */
window.FIIL = (() => {
  const UNLU = /[aeıioöuüâîû]/g, DAR = {a: 'ı', 'ı': 'ı', 'â': 'i', e: 'i', i: 'i', 'î': 'i', o: 'u', u: 'u', 'û': 'u', 'ö': 'ü', 'ü': 'ü'};
  const YUM = /^(et|git|güt|tat|affet|hisset|bahset|kaybet|keşfet|emret|hapset|seyret|naklet|reddet|sabret|zannet|terket|hallet|şükret|kaydet|fethet|azmet|cezbet|mahvet|hükmet|addet|bahşet|methet|zikret|hazmet|vadet|defet|küfret|nakşet|sarfet|farket)$/;
  const son = s => DAR[(s.match(UNLU) || ['e']).pop()];
  const gecmis = k => k + (/[fstkçşhp]$/.test(k) ? 't' : 'd') + son(k);
  const simdi = k => { if (k === 'de' || k === 'ye') return k[0] + 'iyor';
    if (/[ae]$/.test(k)) { const b = k.slice(0, -1); return b + son(/[aeıioöuüâîû]/.test(b) ? b : k) + 'yor'; }
    if (/[ıiuü]$/.test(k)) return k + 'yor';
    return (YUM.test(k) ? k.slice(0, -1) + 'd' : k) + son(k) + 'yor'; };
  /* parantez dışındaki virgülden ayrılır; her parçanın sonundaki mastar çekilir */
  const parca = a => a.split(/,\s*(?![^()]*\))/);
  const M = /([a-zçğıöşüâîû]+)m[ae]k(?=\s*(?:\)|\([^)]*\)?\s*$|$))/g;
  const cek = (a, f) => parca(a).filter(p => /m[ae]k\b/.test(p)).map(p => p.replace(M, (_, k) => f(k))).join(', ');
  /* çekimli yazılmış tek anlamlar → mastar */
  const MASTAR = {'uyandı – uyanır': 'uyanmak', 'yüzdü – yüzer': 'yüzmek', 'duydu – duyar': 'duymak', 'hoş geldin demek, selamlama': 'hoş geldin demek, selamlamak'};
  /* mastar isimler "yüzme, dalma" biçiminde (Ö, 2026-12-25); aynı anlamı taşıyan fiile (تَسَوَّقَ – يَتَسَوَّقُ) uygulanmaz */
  const ISIM = {
    'misvak, (diş) fırçalamak': 'misvak, (diş) fırçalama', 'dalış, dalmak': 'dalış, dalma', 'itaat, uymak': 'itaat, uyma', 'yokluk, olmamak': 'yokluk, olmama', 'harcama, sarf etmek': 'harcama, sarf etme',
    'alışveriş yapmak': 'alışveriş yapma', 'mezuniyet, mezun olmak': 'mezuniyet, mezun olma'};
  /* tek hâliyle verilen muzâri (3. kitaptan sonra) */
  const TEK = {'يَجِبُ': 'gerekiyor', 'يَعْقِدُ الصَّفَقَاتِ': 'anlaşmalar, bağlantılar yapıyor'};
  /* kitaptaki eş / zıt anlam etkinliklerinin muzâri fiilleri: [yazılı, mastar]; üçüncü kitaptan sonra şimdiki zaman */
  const GENIS = {'başlar': 'başlamak', 'biter': 'bitmek', 'sever': 'sevmek', 'sona erer': 'sona ermek', 'çok sever': 'çok sevmek', 'uyur': 'uyumak', 'uyanır': 'uyanmak',
    'konuşur': 'konuşmak', 'konuşur, bahseder': 'konuşmak, bahsetmek', 'yürür, ilerler': 'yürümek, ilerlemek', 'yürür': 'yürümek', 'bilir, tanır': 'bilmek, tanımak', 'bilir': 'bilmek',
    'kullanır': 'kullanmak', 'gücü yeter': 'gücü yetmek', 'yapabilir, gücü yeter': 'yapabilmek, gücü yetmek', 'oturur': 'oturmak', 'bakar': 'bakmak', 'seyreder, izler': 'seyretmek, izlemek',
    'iner': 'inmek', 'havalanır, kalkar': 'havalanmak, kalkmak', 'kazanır': 'kazanmak', 'kazanır, galip gelir': 'kazanmak, galip gelmek', 'tercih eder': 'tercih etmek',
    'buluşur': 'buluşmak', 'görüşür': 'görüşmek', 'zarar verir': 'zarar vermek', 'fayda verir': 'fayda vermek',
    'görünür, ortaya çıkar': 'görünmek, ortaya çıkmak', 'görünür': 'görünmek', 'yağar': 'yağmak', 'düşer, yağar': 'düşmek, yağmak', 'uçar': 'uçmak', 'havada süzülür, uçar': 'havada süzülmek, uçmak', 'hayal eder': 'hayal etmek', 'tasavvur eder': 'tasavvur etmek'};
  return {gecmis: a => cek(a, gecmis), simdi: a => cek(a, simdi),
    mastar: a => MASTAR[a] || a,
    /* kelimenin gösterilecek anlamı */
    anlam(k, a, kitap) { a = MASTAR[a] || a; if (!String(k).includes(' – ') && ISIM[a]) return ISIM[a]; if (kitap < 3) return a; if (TEK[k]) return TEK[k];
      if (!String(k).includes(' – ') || !/m[ae]k\b/.test(a)) return a; const g = cek(a, gecmis); return g ? g + ' – ' + cek(a, simdi) : a; },
    es(k, a, kitap) { const m = /^[يتنأ]/.test(k) && GENIS[a]; return !m ? a : kitap < 3 ? m : cek(m, simdi); }};
})();
