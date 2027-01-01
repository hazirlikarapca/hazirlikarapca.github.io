/* İ'râbmatik ipuçları (KURAL §5.7): her soru için iki ipucu, sorulan kelimenin kendi durumuna göre.
   İlki düşündüren sorudur, ikincisi kuralı söyler. Denetim: irab/ipucu_dene.py bütün kelimelerin ipuçlarını kuralla karşılaştırır. */
window.IRIPUCU = (() => {
const T = IRTAN, HR = /[\u064b-\u0652\u0670]/, duz = w => w.replace(/ـ/g, ''), siz = w => w.replace(/[\u064b-\u0652\u0670ـ.؟!]/g, ''), son = w => { const d = duz(w); return HR.test(d.slice(-1)) ? d.slice(-1) : ''; };
const G = ['merfû', 'mansûb', 'mecrûr', 'meczûm'], BH = {'الفتح': '\u064e', 'الضم': '\u064f', 'الكسر': '\u0650', 'السكون': '\u0652'}, BA = {'\u064e': ['fetha', 'feth'], '\u064f': ['damme', 'damm'], '\u0650': ['kesra', 'kesr'], '\u0652': ['sükûn', 'sükûn']};
const tur = q => q && q.t, onceki = (c, i, j) => j ? c.w[i][j - 1] : i ? c.w[i - 1][c.w[i - 1].length - 1] : null, sonraki = (c, i, j) => c.w[i][j + 1] || (c.w[i + 1] || [])[0] || null;
const bitisen = (c, i, j) => c.w[i][j + 1] && !c.w[i][j + 1].gz ? c.w[i][j + 1] : null, acik = w => w.filter(p => !p.gz).map(p => duz(p.w)).join('');
const vaslOnu = (c, i, j) => !bitisen(c, i, j) && c.w[i + 1] && /^ا/.test(c.w[i + 1][0].w);

/* cümlenin türü */
function ct(c) {
  const L = c.w.reduce((r, w) => r.concat(w), []), ilk = L[0], f = L.find(p => p.t === 1), soru = L[0].t !== 1 && [L[0], L[1]].find(p => p && p.c === 'اسم استفهام' && (p === ilk || ilk.t === 2));
  if (c.ct === 2) return ['Cümledeki ilk fiile bak: Tek başına anlamı tamam mı?', `${duz(f.w)} nâkıs fiildir. Fâil almaz, isim ve haber alır.`];
  if (c.ct === 0) {
    if (soru && ilk.k === 'مبتدأ') return ['Baştaki soru kelimesi bir isimdir. Cümlede hangi ögenin yerini tutuyor?', `${duz(ilk.w)} burada mübtedâdır. Mübtedâ ile başlayan cümle isim cümlesidir.`];
    if (soru) return ['Soru kelimesinden sonra isim mi geliyor, fiil mi?', 'Sonra isim geliyor. Soru kelimesi haberin yerini tutar, o isim mübtedâdır.'];
    if (ilk.c === 'حرف مشبه بالفعل') return ['Başta inne var. İnne hangi cümlenin başına gelir?', 'İnne ve benzerleri isim cümlesinin başına gelir.'];
    if (ilk.c === 'حرف استفهام') return ['Baştaki soru harfini sayma, ondan sonrasına bak.', 'Soru harfinden sonra fiil gelmiyor. Mübtedâ ve haber var.'];
    if (ilk.c === 'حرف نداء') return ['Seslenme kısmını geç, ondan sonra gelene bak: İsim mi, fiil mi?', 'Seslenmeden sonra isim geliyor. İsimle başlayan cümle isim cümlesidir.'];
    if (ilk.t === 2 && ilk.c !== 'حرف جر') return ['Baştaki harfi sayma, ondan sonra gelene bak: İsim mi, fiil mi?', `Baştaki ${duz(ilk.w)} harfinden sonra isim geliyor. Harf sayılmaz, bu bir isim cümlesidir.`];
    if (ilk.t === 2) return ['Baştaki harf-i cer mecrûruyla birlikte haberdir. Mübtedâ nerede?', 'Haber öne geçmiş, mübtedâ sona kalmış. Cümle yine isim cümlesidir.'];
    return ['Cümlenin ilk kelimesine bak: İsim mi, fiil mi?', `İlk kelime isimdir: ${acik(c.w[0])}` + (f ? '. İçinde fiil geçse de isimle başlayan cümle isim cümlesidir.' : '. İsimle başlayan cümle isim cümlesidir.')];
  }
  if (ilk.t === 0 && !soru) return [ilk.c === 'اسم شرط' ? 'Şart kelimesinden sonra ne geliyor?' : 'Baştaki isim mübtedâ mı? Sonraki fiille ilgisini düşün.', ilk.c === 'اسم شرط' ? `Şart kelimesinden sonra fiil var: ${duz(f.w)}` : `Baştaki isim mübtedâ değildir. Şu fiile bağlıdır, öne geçmiştir: ${duz(f.w)}`];
  if (ilk.t === 1) return ['Cümlenin ilk kelimesine bak: İsim mi, fiil mi?', `İlk kelime fiildir: ${acik(c.w[0])}. Fiille başlayan cümle fiil cümlesidir.`];
  if (ilk.c === 'حرف نداء') return ['Seslenme kısmını geç, ondan sonra gelene bak: İsim mi, fiil mi?', `Seslenmeden sonra fiil geliyor: ${duz(f.w)}`];
  if (soru) return ['Soru kelimesini geç, ondan sonra gelene bak: İsim mi, fiil mi?', `Soru kelimesi burada mübtedâ değildir. Şu fiile bağlıdır: ${duz(f.w)}`];
  return ['Baştaki harfi sayma, ondan sonra gelene bak: İsim mi, fiil mi?', `Baştaki harften sonra fiil geliyor: ${duz(f.w)}`];
}
function t(c, i, j) {
  const p = c.w[i][j], o = onceki(c, i, j), s = sonraki(c, i, j), w = siz(p.w);
  if (p.t === 1) return ['Bir iş ya da oluş bildiriyor mu? Zamanı var mı?', {'فعل ماض': 'Geçmişte olan bir işi bildiriyor. Zamanı olan kelime fiildir.', 'فعل مضارع': `Başındaki ${w[0]} muzâri harfidir. Bu harf fiilin başına gelir.`, 'فعل أمر': 'Karşıdakinden bir iş istiyor. İş bildiren kelime fiildir.', 'فعل ماض ناقص': 'Geçmiş zaman bildiriyor. Nâkıs olsa da fiildir.'}[p.c]];
  if (p.t === 2) return p.c === 'تاء التأنيث' ? ['Bu parça tek başına anlamlı mı, yoksa fiil hakkında bir şey mi gösteriyor?', 'Yalnız fâilin müennes olduğunu gösterir. Zamir değil, harftir.'] : p.c === 'نون الوقاية' ? ['Bu parça tek başına anlamlı mı?', 'Fiil ile yâ zamirinin arasına giren bir harftir. Tek başına anlamı yoktur.'] : ['Tek başına tam bir anlamı var mı?', 'Anlamı ancak yanındaki kelimeyle tamamlanır. Böyle kelimeler harftir.'];
  if (p.c === 'ضمير متصل' || p.c === 'ضمير منفصل') return ['Bir ismin yerini tutuyor mu?', 'Bu bir zamirdir. Zamirler de isimdir.'];
  if (p.c === 'اسم إشارة') return ['Bir varlığı ya da yeri gösteriyor mu?', 'Gösterme kelimeleri harf değil, isimdir.'];
  if (p.c === 'اسم موصول') return ['Bir ismin yerini tutuyor mu?', 'Kendisinden sonraki cümleyle anlamı tamamlanan bir isimdir.'];
  if (p.c === 'اسم شرط') return ['Bir kişinin, şeyin ya da zamanın yerini tutuyor mu?', 'Şart bildirir, ama aynı zamanda bir kişinin, şeyin ya da zamanın yerini tutar. Bu yüzden isimdir.'];
  if (p.c === 'ما التعجبية') return ['Yerine “bir şey” desen anlam bozulur mu?', '“Bir şey” anlamına gelir ve mübtedâ olur. Bu yüzden harf değil, isimdir.'];
  if (p.c === 'اسم استفهام') return ['Soruya cevap verirken bunun yerine ne koyarsın?', 'Cevapta yerine bir kelime gelir. Bu yüzden harf değil, isimdir.'];
  return ['Bir varlığın, kişinin, yerin ya da kavramın adı mı?', /^ال/.test(w) || o && /^لـ?$/.test(siz(o.w) || '') && /^ل/.test(w) ? 'Başında elif lâm var. Elif lâm yalnız isme gelir.' : /[\u064b-\u064d]/.test(p.w) ? 'Sonunda tenvin var. Tenvin yalnız isme gelir.' : o && o.c === 'حرف جر' ? 'Önünde harf-i cer var. Harf-i cer yalnız isme gelir.' : s && s.k === 'مضاف إليه' ? 'Sonraki kelimeyle tamlama kurmuş. Tamlamayı yalnız isimler kurar.' : 'Zamana bağlı bir iş bildirmiyor. Bir varlığın, niteliğin ya da vaktin adıdır.'];
}
const CI = {'اسم ظاهر': 'Zamir, işaret, mevsûl ya da soru kelimesi değil. Varlığın ya da kavramın kendi adıdır.', 'ضمير متصل': 'Kelimenin sonuna bitişen zamirdir.', 'ضمير منفصل': 'Tek başına yazılan zamirdir.', 'اسم إشارة': 'Bir varlığı ya da yeri gösterir.', 'اسم موصول': 'Anlamını sonraki sıla cümlesi tamamlar.', 'اسم استفهام': 'Soru sorar ve cümlede bir konumu vardır.', 'اسم شرط': 'Şart bildirir ve iki muzâriyi cezm eder.', 'ما التعجبية': 'Şaşma bildiren kalıbın başındadır.',
  'فعل ماض': 'Geçmişte olan işi bildirir.', 'فعل أمر': 'Muhataptan bir iş ister.', 'فعل ماض ناقص': 'Tek başına anlamı tamam değildir. İsim ve haber ister.',
  'حرف جر': 'Kendisinden sonraki ismi cer eder.', 'حرف عطف': 'Sonrasını öncesine bağlar.', 'حرف مشبه بالفعل': 'İsmini nasb, haberini ref’ eder.', 'حرف نصب': 'Kendisinden sonraki muzâriyi nasb eder.', 'حرف جزم': 'Kendisinden sonraki muzâriyi cezm eder.', 'حرف نفي': 'Olumsuzluk bildirir. Muzârinin i’râbını değiştirmez.', 'حرف نداء': 'Seslenmek için kullanılır.', 'حرف استفهام': 'Soru sorar ama cümlede bir konumu yoktur.', 'حرف استثناء': 'Sonrasını hükmün dışında bırakır.', 'حرف حصر': 'Olumsuzluktan sonra gelir, hükmü sonrasına özgü kılar.', 'لا النافية للجنس': 'Sonraki ismin cinsini bütünüyle olumsuz yapar.', 'واو المعية': '“İle, birlikte” anlamı verir. Sonraki ismi nasb eder.',
  'تاء التأنيث': 'Mâzî fiilin sonuna gelir. Fâilin müennes olduğunu gösterir.', 'نون الوقاية': 'Fiil ile yâ zamirinin arasına girer.', 'حرف توكيد': 'Anlamı pekiştirir.', 'حرف استقبال': 'Muzâriye gelecek zaman anlamı verir.', 'حرف تحقيق': 'Mâzîden önce gelir. İşin kesin olduğunu bildirir.', 'حرف تقليل': 'Muzâriden önce gelir. İşin olabileceğini bildirir.'};
function ces(c, i, j) {
  const p = c.w[i][j];
  return [p.t === 0 ? 'Bir varlığın adı mı, bir ismin yerini mi tutuyor, bir şeyi mi gösteriyor, soru mu soruyor?' : p.t === 1 ? 'İş ne zaman oluyor? Fiil tek başına anlamlı mı?' : /التأنيث|الوقاية/.test(p.c) ? 'Fiilin neresinde duruyor, ne işe yarıyor?' : 'Yanındaki kelimeye ne yapıyor, cümleye ne anlam katıyor?', p.c === 'فعل مضارع' ? `Başında muzâri harfi var: ${siz(p.w)[0]}` : CI[p.c]];
}
/* görünen son hareke binâyı söylemiyorsa sebebi yazılır */
function binaE(c, i, j) {
  const p = c.w[i][j], z = bitisen(c, i, j), zs = z ? siz(z.w) : '', h = son(p.w), w = siz(p.w), A = 'Son harfin hareke ya da sükûnuna bak.', gec = 'Sondaki hareke geçiş harekesidir. Sonraki kelime vasl elifiyle başladığı için gelmiştir, kelimenin aslı sükûnla biter.';
  if (p.t === 1 && /^فعل ماض/.test(p.c)) {
    const f = z && z.c === 'ضمير متصل' && (z.k === 'فاعل' || z.k === 'اسم كان' || z.k === 'نائب فاعل') ? z : null;
    if (f && /^و/.test(zs)) return h === '\u064f' || !h ? ['Fiile bitişen zamire bak: Hangi zamir?', 'Vâv zamiri bitişince mâzî damm üzere mebnî olur.'] : ['Burada görünen harekeye aldanma. Fiile hangi zamir bitişmiş?', 'Vâv zamiri bitişince mâzî damm üzere mebnî olur. Sondaki elif düştüğü için damm görünmez.'];
    if (p.b === 'السكون') return ['Fiile bitişen zamire bak: Hangi zamir?', 'Harekeli fâil zamiri bitişince mâzî sükûn üzere mebnî olur.'];
    if (f) return ['Fiile bitişen zamire bak: Hangi zamir?', 'Elif zamirinden önce mâzî feth üzere mebnîdir.'];
    if (p.b === 'الضم') return ['Fiilin sonundaki zamire bak: Hangi zamir?', 'Sonunda vâv zamiri var. Vâv zamiri bitişince mâzî damm üzere mebnî olur.'];
    if (z && z.c === 'تاء التأنيث') return ['Sondaki tâ zamir mi, harf mi?', 'Te’nîs tâ’sı harftir, zamir değildir. Fiil feth üzere mebnî kalır.'];
    if (h !== '\u064e') return ['Fiilin sonunda hareke görünmüyor. Sonundaki harf ne?', 'Sondaki elif hareke almaz. Fâil zamiri bitişmeyen mâzî feth üzere mebnîdir, feth takdir edilir.'];
    return [A, 'Fâil zamiri bitişmeyen mâzî feth üzere mebnîdir.'];
  }
  if (p.c === 'فعل أمر' && p.b === 'حذف النون') return ['Fiile bitişen zamire bak: Hangi zamir?', 'Fiile elif, vâv ya da yâ zamiri bitişmiş. Böyle emir fiillerde sondaki nûn düşer, emir nûnun düşmesi üzere mebnî olur.'];
  if (p.c === 'فعل أمر' && p.b === 'حذف حرف العلة') return ['Fiilin aslı hangi harfle biter?', 'Fiilin sonundaki illet harfi düşmüş. Emir, illet harfinin düşmesi üzere mebnîdir.'];
  if (p.c === 'فعل أمر' && z && /^نَ/.test(duz(z.w)) && z.k === 'فاعل') return ['Fiile bitişen zamire bak: Hangi zamir?', 'Nûn-i nisve bitişince emir sükûn üzere mebnî olur.'];
  if (p.t === 1) return p.c === 'فعل أمر' ? [A, (h !== '\u0652' ? 'Sondaki hareke geçiş harekesidir. ' : '') + 'Fâil zamiri bitişmeyen ve illet harfiyle bitmeyen emir sükûn üzere mebnîdir.'] : ['Fiile bitişen zamire bak: Hangi zamir?', 'Nûn-i nisve bitişince muzâri sükûn üzere mebnî olur.'];
  if (p.c === 'تاء التأنيث' && h !== '\u0652') return ['Burada görünen harekeye aldanma. Bu tâ’nın aslı nasıl okunur?', h === '\u064e' ? 'Te’nîs tâ’sı sâkindir. Elif zamiri bitiştiği için fetha almıştır.' : 'Te’nîs tâ’sı sâkindir. Sonraki kelimeye geçerken kesra almıştır.'];
  if (p.k === 'منادى') return ['Kendisine seslenilen isim tek kelime mi?', 'Tek kelimelik belirli münâdâ damm üzere mebnîdir.'];
  if (w === 'قبل' || w === 'بعد') return ['Muzâfun ileyhi söylenmiş mi?', 'Muzâfun ileyhi söylenmeyince damm üzere mebnî olur.'];
  if (p.b === 'السكون' && /[\u064e-\u0650]/.test(h)) return ['Burada görünen harekeye aldanma. Kelimenin aslı nasıl biter?', gec];
  if (p.b === 'السكون' && !h) return ['Kelime hangi harfle bitiyor?', /^وا?$/.test(w) ? 'Zamir vâvdır. Vâv burada sâkindir, zamir sükûn üzere mebnîdir.' : 'Sonundaki harf uzatma harfidir, hareke almaz. Kelime sükûn üzere mebnîdir.'];
  if (h && BH[p.b] !== h && z && zs === 'ي') return ['Burada görünen harekeye aldanma. Yâ zamiri önündeki harfe ne yapar?', `Yâ zamirinden önceki harf kesra alır. Kelimenin aslı ${BA[BH[p.b]][1]} üzere mebnîdir.`];
  return [A, h === '\u0652' ? 'Son harfte sükûn var. Kelime sükûn üzere mebnîdir.' : h ? `Son harfin harekesi ${BA[h][0]}. Kelime ${BA[h][1]} üzere mebnîdir.` : ''];
}
function kon(c, i, j) {
  const p = c.w[i][j], o = onceki(c, i, j), K = T.konum[p.k], na = siz(p.w) === 'نا';
  if (p.gz && p.c === 'ضمير مستتر') return p.k === 'اسم كان' ? ['Nâkıs fiil fâil almaz. Onun yerine ne alır?', 'Nâkıs fiilin içindeki gizli zamir onun ismidir.'] : p.k === 'نائب فاعل' ? ['Fiili yapan söylenmiş mi, yoksa fiil meçhul mü?', 'Fiil meçhuldür, yapan söylenmemiştir. İçindeki gizli zamir onun yerine geçmiştir.'] : ['Fiili yapan kim? Cümlede ayrıca yazılmış mı?', 'Fiili yapan ayrıca yazılmamış, fiilin içinde gizlidir. Fiili yapan fâildir.'];
  if (p.c === 'ضمير متصل') {
    const A = 'Zamir neye bitişmiş: Fiile mi, isme mi, harfe mi?';
    if (p.k === 'فاعل') return [A, na ? 'Fiile bitişmiş ve fiilin sonu sükûn. Öyleyse işi yapanı gösterir.' : 'Fiile bitişmiş. İşi yapanı gösterir.'];
    if (p.k === 'مفعول به') return [A, 'Fiile bitişmiş. İşi yapanı değil, işten etkileneni gösterir.'];
    if (p.k === 'مضاف إليه') return [A, 'İsme bitişen zamir muzâfun ileyh olur.'];
    if (p.k === 'اسم مجرور') return [A, 'Harf-i cere bitişen zamir ism-i mecrûr olur.'];
    if (p.k === 'اسم إنّ') return [A, 'İnne ya da benzerine bitişen zamir onun ismidir.'];
    if (p.k === 'اسم كان') return [A, 'Nâkıs fiile bitişen zamir onun ismidir.'];
  }
  if (p.c === 'اسم استفهام') return ['Soruya cevap ver. Cevapta bunun yerine gelen kelimenin konumu ne olur?', {'مبتدأ': 'Sonrası bu kelime hakkında bilgi veriyor.', 'خبر': 'Sonraki isim mübtedâdır. Bu kelime onun haberinin yerini tutar.', 'مفعول به': 'Fiilin neyi etkilediğini soruyor.', 'ظرف مكان': 'İşin yerini soruyor: Nerede?', 'ظرف زمان': 'İşin zamanını soruyor: Ne zaman?', 'حال': 'İşin nasıl olduğunu soruyor. Fâilin durumunu bildirir.', 'خبر كان': 'Nâkıs fiilin ismi hakkında bilgi istiyor. Haberin yerini tutar.', 'اسم مجرور': 'Önünde harf-i cer var.', 'مضاف إليه': 'Önündeki isimle tamlama kurmuş.'}[p.k] || K[4]];
  /* en yakın önceki fiil ya da mübtedâ söylenir */
  const L = c.w.reduce((r, w) => r.concat(w), []), once = L.slice(0, L.indexOf(p)).reverse(), f = once.find(x => x.t === 1), A = 'Bu kelime cümlede ne yapıyor? Fiili kim yapmış, iş kime yapılmış, önünde ne var?';
  if (siz(p.w) === 'مع') return [A, 'Birliktelik bildiren bir zarftır. Zarflar mansûbdur, sonrası muzâfun ileyhtir.'];
  if (p.k === 'نائب فاعل' && f) return [A, `Şu fiil meçhuldür: ${duz(f.w)}. Fâili söylenmemiş, bu kelime onun yerine geçmiştir.`];
  if (p.k === 'مبتدأ' && (c.w[0][0].c === 'حرف جر' || L[0].k === 'خبر') && i) return [A, 'Haber öne geçmiş. Hakkında bilgi verilen isim budur.'];
  if (p.k === 'خبر') { const y = []; once.slice().reverse().forEach(x => { if (x.k === 'مبتدأ') y.push(x); else if (x.k === 'خبر') y.pop(); }); const m = y.pop(); if (m) return [A, `Şu mübtedâ hakkında bilgi verir: ${duz(m.w)}`]; }
  if (p.k === 'اسم مجرور') return ['Hemen önünde ne var?', `Önünde harf-i cer var: ${duz(o.w)}`];
  if (p.k === 'مضاف إليه') return ['Hemen önündeki kelimeyle ilgisi ne?', `Tamlamanın ikinci ismidir. İlk isim şu: ${duz(o.w)}`];
  if (p.k === 'بدل') return ['Hemen önünde ne var?', 'İsm-i işaretten sonra gelen elif lâmlı isimdir. Gösterilen varlığın kendisini söyler.'];
  if (p.k === 'مستثنى' && /^(غير|سوى)$/.test(siz(p.w))) return [A, `${duz(p.w)} “dışında, başka” demektir. İstisnâ edilen ismin i’râbını kendisi alır, sonrası muzâfun ileyh olur.`];
  if (p.k === 'منادى') return ['Hemen önünde ne var?', K[4]];
  return [A, K[4]];
}
function bag(c, i, j) {
  const p = c.w[i][j];
  return p.k === 'صفة' ? ['Hangi isme “nasıl bir” diye sorunca bu kelime cevap olur?', 'Kendisinden önceki bir isimdir. Ma’rifelik ve i’râb bakımından bu kelimeye uyar.'] : p.k === 'معطوف' ? ['Atıf harfi bu kelimeyi neye bağlıyor?', 'Atıf harfinden önce gelen ve cümlede aynı işi gören kelimedir.'] : p.k === 'بدل' ? ['Hemen önündeki kelimeye bak.', 'Kendisinden önceki ism-i işarettir.'] : ['Hangi kelimeyi pekiştiriyor?', T.konum[p.k][4]];
}
function grp(c, i, j) {
  const p = c.w[i][j];
  if (p.t === 1) {
    const A = 'Önünde nasb ya da cezm eden bir edat var mı?', o = onceki(c, i, j), e = o && /نصب|جزم|نفي/.test(o.c) ? duz(o.w) : '', L = c.w.reduce((r, w) => r.concat(w), []), once = L.slice(0, L.indexOf(p)).reverse(), sr = once.find(x => x.c === 'اسم شرط' || x.c === 'حرف جزم' && /^[إا]ن$/.test(siz(x.w))), fo = once.find(x => x.t === 1);
    if (p.g === 1 && !e) return [A, o && o.c === 'حرف عطف' && fo ? `Atıf harfiyle şu fiile bağlanmış: ${duz(fo.w)}. Onun gibi mansûb olur.` : 'Fiil mansûbdur, önündeki harf onu nasb eder.'];
    if (p.g === 1) return [A, `Önünde ${e} var. Bu edat muzâriyi nasb eder.`];
    if (p.g === 3 && sr && sr !== o) return ['Cümlenin başında şart kelimesi var mı?', `Başta şart kelimesi var: ${duz(sr.w)}. ${once.some(x => x.t === 1) ? 'Şartın cevabı olan bu muzâri de meczûm olur.' : 'Ondan sonra gelen muzâri meczûm olur.'}`];
    if (p.g === 3 && o && o.c === 'اسم شرط') return [A, `Önünde şart kelimesi var: ${duz(o.w)}. Ondan sonra gelen muzâri meczûm olur.`];
    if (p.g === 3 && !e) return [A, o && o.c === 'حرف عطف' && fo ? `Atıf harfiyle şu fiile bağlanmış: ${duz(fo.w)}. Onun gibi meczûm olur.` : 'Bu muzâri, önceki emrin cevabıdır. Emrin cevabı meczûm olur.'];
    if (p.g === 3) return [A, `Önünde ${e} var. Bu edat muzâriyi cezm eder.`];
    return [A, e ? `Önündeki ${e} nefiy harfidir. Muzârinin i’râbını değiştirmez, fiil merfû kalır.` : 'Önünde nasb ya da cezm eden bir edat yok. Muzâri merfûdur.'];
  }
  if (p.m) { const b = c.w[p.mi][p.mj]; return ['Tâbi olan kelime, bağlı olduğu kelimenin i’râbını alır.', `${duz(b.w)} cümlede şu konumda: ${T.konum[b.k][2]}` + (b.m ? '. O da kendinden önceki kelimeye uyar.' : b.k === 'اسم مجرور' ? '. Harf-i cerden sonra geldiği için mecrûrdur.' : `. ${T.konum[b.k][2]} ${G[b.g]} olur.`)]; }
  return ['Fâil, mübtedâ ve haber merfûdur. Mef’ûller ve zarflar mansûbdur. Harf-i cerden sonrası ve muzâfun ileyh mecrûrdur.', /إنّ/.test(p.k) ? 'İnne ismini nasb, haberini ref’ eder.' : / كان$/.test(p.k) ? 'Kâne ismini ref’, haberini nasb eder.' : p.k === 'اسم مجرور' ? 'Harf-i cer, kendisinden sonraki ismi cer eder.' : / لا$/.test(p.k) ? 'Cinsini nefyeden lâ, ismini nasb, haberini ref’ eder.' : p.k === 'منادى' && !p.b ? 'Muzâf olan münâdâ mansûb olur.' : p.k === 'مستثنى' ? 'İstisnâ edilen isim burada mansûbdur.' : p.k === 'منادى' && p.b ? 'Münâdânın yeri nasbdır. Damm üzere mebnî olsa da mahallen mansûbdur.' : `${T.konum[p.k][2]} her zaman ${G[p.g]} olur.`];
}
const say_ = (c, i, j) => { const p = c.w[i][j]; return ['Bir varlık mı, iki mi, daha çok mu? Çoğulsa müfredine ek mi gelmiş, yapısı mı bozulmuş?', T.sayi[p.s][2]]; };
function ala(c, i, j) {
  const p = c.w[i][j], z = bitisen(c, i, j), w = siz(p.w), tk = /المقدرة/.test(p.a);
  if (p.t === 1) {
    const A = 'Fiilin sonuna bak: Hareke mi var, nûn mu, düşmüş bir harf mi?';
    if (/النون/.test(p.a)) return [A, p.g === 0 ? 'Fiile elif, vâv ya da yâ zamiri bitişmiş. Böyle fiiller merfûyken sondaki nûn kalır.' : 'Fiile elif, vâv ya da yâ zamiri bitişmiş. Böyle fiiller mansûb ve meczûmken sondaki nûn düşer.'];
    if (tk) return [A, /[اى]$/.test(w) || z && /ا$/.test(w) ? 'Fiil elifle bitiyor. Elif hareke almaz, hareke takdir edilir.' : 'Fiil illet harfiyle bitiyor. Damme bu harfe ağır gelir, takdir edilir.'];
    if (p.a === 'حذف حرف العلة') return [A, 'Meczûm olunca fiilin sonundaki illet harfi düşer.'];
    if (p.a === 'السكون' && son(p.w) !== '\u0652') return ['Burada görünen harekeye aldanma. Fiil hangi i’râbı almış?', 'Meczûm fiil sükûn alır. Buradaki kesra, sonraki kelimeye geçiş harekesidir.'];
    return [A, 'Sonu sahih harf olan muzâri merfûyken damme, mansûbken fetha, meczûmken sükûn alır.'];
  }
  const A = 'Kelimenin sonuna bak: İ’râbı hareke mi gösteriyor, harf mi? Hiçbiri görünmüyorsa takdirîdir.', gm = p.g === 2 && /الفتحة/.test(p.a) ? ' Bu isim gayr-i munsariftir, mecrûrken kesra yerine fetha alır.' : '';
  if (tk) return [A, (z && siz(z.w) === 'ي' ? 'Yâ zamirinden önceki harf hep kesralıdır. Asıl hareke görünmez, takdir edilir.' : /[اى]$/.test(w) ? 'Kelime elifle bitiyor. Elif hareke almaz, hareke takdir edilir.' : /ي$/.test(w) ? 'Kelime yâ ile bitiyor. Damme ve kesra yâya ağır gelir, takdir edilir.' : /\u064d/.test(p.w) ? 'Kelimenin aslı yâ ile biter. Tenvin gelince yâ düşmüştür, damme ve kesra takdir edilir.' : 'Kelimenin sonundaki harf hareke almıyor. Hareke takdir edilir.') + gm];
  if (gm) return [A, gm.trim()];
  if (p.s === 'مثنى') return [A, 'Müsennâ merfûyken elif, mansûb ve mecrûrken yâ alır.'];
  if (p.s === 'جمع مذكر سالم') return [A, 'Cemi müzekker sâlim merfûyken vâv, mansûb ve mecrûrken yâ alır.'];
  if (p.s === 'جمع مؤنث سالم') return [A, 'Cemi müennes sâlim hiç fetha almaz. Merfûyken damme, mansûb ve mecrûrken kesra alır.'];
  if (/^(الواو|الياء|الألف)$/.test(p.a)) return [A, p.s ? 'Bu isim esmâ-i hamsedendir. Merfûyken vâv, mansûbken elif, mecrûrken yâ alır.' : 'Bu kelime cemi müzekker sâlim gibi i’râb alır. Merfûyken vâv, mansûb ve mecrûrken yâ alır.'];
  return [A, `${p.s === 'جمع تكسير' ? 'Cemi teksîr' : p.s ? 'Müfred isim' : 'Bu isim'} merfûyken damme, mansûbken fetha, mecrûrken kesra alır.`];
}
/* adım adım i'râbın ek adımları: mu'reb mi mebnî mi, bağlı kelimenin konumu, fiilin sonu */
function dur(c, i, j) {
  const p = c.w[i][j], A = 'Kelimenin sonu, cümledeki yerine göre değişir mi?', sz = bitisen(c, i, j);
  if (p.t === 1) return [A, p.c !== 'فعل مضارع' ? 'Mâzî ve emir fiiller mebnîdir.' : !p.b ? 'Muzâri fiil mu’rebdir. Yalnız nûn-i nisve ya da te’kîd nûnu bitişirse mebnî olur.' : `Muzâri fiile ${sz && /نَ/.test(sz.w) ? 'nûn-i nisve' : 'te’kîd nûnu'} bitişmiş. Bu durumda fiil mebnî olur.`];
  if (/^ضمير/.test(p.c)) return [A, 'Zamirler mebnîdir.'];
  if (p.c === 'اسم إشارة' || p.c === 'اسم موصول') return [A, p.b ? `${p.c === 'اسم إشارة' ? 'İsm-i işaretler' : 'İsm-i mevsûller'} mebnîdir. Yalnız müsennâ olanları mu’rebdir.` : 'Bu kelime müsennâdır. Müsennâ olan ism-i işaret ve ism-i mevsûl mu’rebdir.'];
  if (p.c === 'اسم استفهام') return [A, p.b ? 'Soru isimleri mebnîdir. Yalnız أَيّ mu’rebdir.' : 'Soru isimlerinden yalnız bu kelime mu’rebdir, sonu konumuna göre değişir.'];
  if (p.c === 'اسم شرط') return [A, p.b ? 'Şart isimleri mebnîdir. Yalnız أَيّ mu’rebdir.' : 'Bu kelime mu’rebdir, sonu konumuna göre değişir.'];
  if (!p.b) return [A, 'Açık isimlerin çoğu mu’rebdir. Bu kelimenin de sonu konumuna göre değişir.'];
  return [A, p.k === 'منادى' ? 'Tek kelimelik belirli münâdâ mebnîdir.' : p.k === 'اسم لا' ? 'Cinsini nefyeden lâ’nın müfred ismi mebnîdir.' : 'Bu kelimenin sonu hiçbir konumda değişmez.'];
}
const bkon = (c, i, j) => { const p = c.w[i][j]; return kon(c, p.mi, p.mj); };
const fson = (c, i, j) => { const p = c.w[i][j], n = /النون/.test(p.a); return ['Fiilin son harfine bak: Sahih harf mi, illet harfi mi, yoksa bir zamir mi bitişmiş?', n ? 'Fiile elif, vâv ya da yâ zamiri bitişmiş. Bu fiile beş fiilden denir.' : p.a === 'حذف حرف العلة' ? 'Fiilin sonundaki illet harfi düşmüş. Aslını düşün.' : /[ىا][\u064b-\u0652]?$/.test(duz(p.w)) ? 'Fiil elif sesiyle bitiyor.' : /[وي][\u064b-\u0652]?$/.test(duz(p.w)) ? 'Fiil vâv ya da yâ ile bitiyor.' : 'Fiilin sonunda illet harfi yok, elif, vâv ya da yâ zamiri de bitişmemiş.']; };
return {ct, t, c: ces, b: binaE, k: kon, m: bag, g: grp, s: say_, a: ala, d: dur, mk: bkon, fy: fson};
})();
