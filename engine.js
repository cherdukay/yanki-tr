// YANKI-TR köken çözümleyicisi. Kural tabanlıdır, çevrimdışı çalışır.
// 1) Haberler zamana göre sıralanır. 2) Her haber için daha önceki haberlerle
// bağlantı, atıf ve metin benzerliği aranır. 3) Kaynağı bulunamayan haber
// "bağımsız kök" sayılır. 4) Karar, iddiayı destekleyen kök sayısından üretilir.

export const VERDICT = { teyit: 'Teyit edildi', ek: 'Ek teyit gerekli', celiski: 'Çelişkili' };
export const LIMITS = { copy: 0.5, trace: 0.24, sentence: 0.45 };

const low = (s) => (s || '').toLocaleLowerCase('tr').replace(/[’‘`´]/g, "'");
const STOP = new Set('ve ile bir bu da de için olarak göre daha çok en ki o şu ise gibi kadar sonra önce her ama ancak veya ya'.split(' '));

// Türkçe ekleri kabaca atmak için kelimenin ilk 5 harfi kullanılır (F5 yöntemi).
export const stems = (s) =>
  low(s).replace(/'[a-zçğıöşü]+/g, '').split(/[^a-z0-9çğıöşüâîû]+/).filter((w) => w && !STOP.has(w)).map((w) => w.slice(0, 5));

export const sentences = (t) => (t || '').split(/(?<=[.!?…])\s+(?=[“"A-ZÇĞİÖŞÜ0-9])/).map((x) => x.trim()).filter(Boolean);

const grams = (a, n) => new Set(a.slice(0, Math.max(0, a.length - n + 1)).map((_, i) => a.slice(i, i + n).join(' ')));
const share = (small, big) => (small.size ? [...small].filter((x) => big.has(x)).length / small.size : 0);

// Kısa metnin ne kadarının uzun metinde aynı sırayla geçtiği (0–1).
// İddianın kendi sözcükleri sayılmaz: aynı olayı anlatan bağımsız haberler de onları kullanır.
export function similarity(a, b, claim = '') {
  const C = grams(stems(claim), 3), cut = (t) => new Set([...grams(stems(t), 3)].filter((g) => !C.has(g)));
  const A = cut(a), B = cut(b);
  return A.size <= B.size ? share(A, B) : share(B, A);
}

const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const SRC_WORD = '(?:haber|açıklama|duyuru|bülten|paylaşım|yazı|bilgi|aktar)';

// "Ajansın haberine göre", "Belediyenin duyurusuna dayandırılan" gibi atıfları bulur.
export function citation(text, name) {
  const first = low(name).split(/[\s/]+/).filter(Boolean);
  const names = [low(name)];
  if (/^(haber sitesi|blog|sosyal)/.test(low(name)) === false) names.push(first[0]);
  for (const n of names) {
    const re = new RegExp(`(?:^|[^a-zçğıöşü])(${esc(n)}[a-zçğıöşü']*(?:\\s+[^\\s.]+){0,3}?\\s+${SRC_WORD}[a-zçğıöşü']*(?:\\s+[^\\s.]+){0,2}?\\s+(?:göre|dayan|kaynak|alın)[a-zçğıöşü]*)`);
    const m = low(text).match(re);
    if (m) return m[1];
  }
  return null;
}

const DENY = /(yalanla\S*|doğru değil\S*|asılsız\S*|gerçeği yansıtm\S*|kararı? (?:yok|bulunmuyor|alınmadı|alınmamış)\S*|söz konusu değil\S*|yapılmayacak\S*|iptal edilmedi\S*)/;
const WEAK_DENY = /(\S+ yok(?:tur)?(?![a-zçğıöşü])|yapılmadı\S*|yapılmamış\S*|edilmedi\S*)/;
const HEDGE = /(\S+[ae]bil(?:ir|ece|diğ)\S*|\S*\s?planlan\S*|\S*\s?öngörül\S*|\S*\s?öngörüyor|\S*\s?beklen\S*|\S*\s?hedeflen\S*|değerlendiriliyor\S*|iddia edil\S*|öne sürül\S*|taslağ\S*|taslak\S*|teklif\S*|öneri\S*|ihtimal\S*|gündemde\S*|olabil\S*)/;

export function bestSentence(claim, text) {
  const c = [...new Set(stems(claim))];
  const near = (w, set) => set.some((x) => x === w || (Math.min(x.length, w.length) >= 3 && (x.startsWith(w) || w.startsWith(x))));
  let best = { s: '', score: 0, i: 0 };
  sentences(text).forEach((s, i) => {
    const set = stems(s), score = c.filter((w) => near(w, set)).length / (c.length || 1);
    if (score > best.score) best = { s, score, i };
  });
  return best.s ? best : { s: sentences(text)[0] || '', score: 0, i: 0 };
}

// Haberin iddiayla ilişkisi: destek, kismi (yalnızca plan/olasılık), karsi, ilgisiz.
export function stance(claim, text) {
  const ev = bestSentence(claim, text), all = sentences(text);
  const cut = (s, re, own = true) => { const m = own ? low(s).match(re) : [...low(s).matchAll(new RegExp(re, 'g'))].pop(); if (!m || own && low(claim).includes(m[0].split(' ').pop().slice(0, 8))) return null; const i = m.index; return [i, i + m[0].length]; };
  for (const s of [ev.s, ...all]) {
    const d = cut(s, DENY);
    if (d) return { kind: 'karsi', evidence: s, mark: d };
  }
  const weak = ev.score >= 0.4 && cut(ev.s, WEAK_DENY);
  if (weak) return { kind: 'karsi', evidence: ev.s, mark: weak };
  if (ev.score < LIMITS.sentence) return { kind: 'ilgisiz', evidence: ev.s, mark: null };
  const h = HEDGE.test(low(claim)) ? null : cut(ev.s, HEDGE, false);
  if (h) return { kind: 'kismi', evidence: ev.s, mark: h };
  return { kind: 'destek', evidence: ev.s, mark: [0, ev.s.length] };
}

export function analyse(claim, news) {
  const list = news.map((n, i) => ({ ...n, ts: n.time ? Date.parse(n.time) : NaN, i }))
    .sort((a, b) => (isNaN(a.ts) - isNaN(b.ts)) || a.ts - b.ts || a.i - b.i);
  const nodes = list.map((n, k) => {
    const cand = list.slice(0, k).map((p) => {
      if (n.link && p.url && n.link === p.url) return { p, how: 'bağlantı', w: 3, why: `${p.src} haberine bağlantı veriyor.` };
      const c = citation(n.text, p.src), s = similarity(n.text, p.text, claim);
      if (c) return { p, how: 'atıf', w: 2 + s, s, why: `Metinde atıf var: “${c}”.` };
      if (s >= LIMITS.copy) return { p, how: 'kopya', w: 1 + s, s, why: `${p.src} metniyle sözcük dizisi örtüşmesi %${Math.round(s * 100)}.` };
      if (s >= LIMITS.trace) return { p, how: 'uyarlama', w: s, s, why: `${p.src} metniyle kısmi örtüşme var (%${Math.round(s * 100)}).` };
      return null;
    }).filter(Boolean).sort((a, b) => b.w - a.w);
    // Neredeyse eşit adaylarda zamanca en yakın haber seçilir (kopya zinciri).
    const best = cand.filter((c) => cand[0].w - c.w < 0.05).sort((a, b) => b.p.ts - a.p.ts)[0];
    return { ...n, parent: best ? best.p.id : null, how: best?.how || null, why: best?.why || (isNaN(n.ts) ? 'Yayın saati bilinmiyor, daha önceki bir metinle örtüşme bulunmadı.' : k ? 'Daha önceki haberlerle metin örtüşmesi veya atıf bulunmadı.' : 'Bu konudaki ilk haber.'), ...stance(claim, n.text) };
  });
  const by = Object.fromEntries(nodes.map((n) => [n.id, n]));
  nodes.forEach((n) => { let r = n; while (r.parent) r = by[r.parent]; n.root = r.id; });
  const roots = nodes.filter((n) => !n.parent);
  const pro = roots.filter((r) => r.kind === 'destek').length, con = roots.filter((r) => r.kind === 'karsi').length;
  const verdict = con ? 'celiski' : pro >= 2 ? 'teyit' : 'ek';
  const why = con
    ? `${con} bağımsız kök iddiayı yalanlıyor. Karşıt kök varsa teyit verilmez.`
    : pro >= 2 ? `${pro} bağımsız kök aynı bilgiyi veriyor. Teyit için en az iki kök gerekir.`
    : pro === 1 ? (roots.length > 1 ? 'Yalnızca bir bağımsız kök iddiayı tam destekliyor.' : 'İddiayı destekleyen tek bağımsız kök var. Teyit için en az iki kök gerekir.')
    : 'Hiçbir bağımsız kök iddiayı tam desteklemiyor.';
  const drift = nodes.filter((n) => n.parent && n.kind === 'destek' && by[n.parent].kind === 'kismi');
  return { nodes, by, roots, pro, con, verdict, why, drift: drift.map((n) => n.id), classic: news.length >= 2 ? 'teyit' : 'ek' };
}

// Özet: her kökün kanıt cümlesi + iddianın kendisi. İddia köklerde tam karşılık bulmuyorsa özetten çıkarılır.
export function summary(claim, res) {
  const out = res.roots.filter((r) => r.kind !== 'ilgisiz').map((r) => {
    const ok = !(res.con && r.kind === 'destek');
    return { text: r.evidence, node: r.id, ok, src: ok ? r.src : `${r.src}. Bağımsız bir kök bunu yalanlıyor` };
  });
  if (!res.con && res.pro === 0) {
    const at = res.nodes.find((n) => res.drift.includes(n.id)) || res.nodes.find((n) => n.kind === 'destek') || res.nodes[0];
    out.push({ text: claim, node: at.id, ok: false, src: 'Köklerde yalnızca plan veya olasılık olarak geçiyor' });
  }
  return out;
}

/* ---------- İstatistik ---------- */
export const mean = (a) => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : NaN);
export const median = (a) => { if (!a.length) return NaN; const s = [...a].sort((x, y) => x - y), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
export const sd = (a) => (a.length > 1 ? Math.sqrt(a.reduce((t, x) => t + (x - mean(a)) ** 2, 0) / (a.length - 1)) : NaN);
export const susScore = (r) => r.reduce((t, v, i) => t + (i % 2 ? 5 - v : v - 1), 0) * 2.5;

// Wilcoxon işaretli sıralar, iki yönlü tam p değeri (sıfır farklar atılır, eşit değerlere ortalama sıra).
export function wilcoxon(diffs) {
  const d = diffs.map((x) => Math.round(x * 1e9) / 1e9).filter((x) => x !== 0), n = d.length;
  if (n < 1 || n > 20) return { n, w: NaN, p: NaN };
  const idx = d.map((x, i) => [Math.abs(x), i]).sort((a, b) => a[0] - b[0]), r = Array(n);
  for (let i = 0; i < n;) { let j = i; while (j < n && idx[j][0] === idx[i][0]) j++; for (let k = i; k < j; k++) r[idx[k][1]] = (i + 1 + j) / 2; i = j; }
  const total = r.reduce((a, b) => a + b, 0), plus = r.reduce((t, v, i) => t + (d[i] > 0 ? v : 0), 0), w = Math.min(plus, total - plus);
  let hit = 0;
  for (let m = 0; m < 2 ** n; m++) { let s = 0; for (let i = 0; i < n; i++) if (m >> i & 1) s += r[i]; if (s <= w + 1e-9) hit++; }
  return { n, w, p: Math.min(1, 2 * hit / 2 ** n) };
}

export function kappa(a, b) {
  const n = a.length, cats = [...new Set([...a, ...b])];
  if (!n) return { po: NaN, k: NaN };
  const po = a.filter((x, i) => x === b[i]).length / n;
  const pe = cats.reduce((t, c) => t + (a.filter((x) => x === c).length / n) * (b.filter((x) => x === c).length / n), 0);
  return { po, k: pe === 1 ? 1 : (po - pe) / (1 - pe) };
}
