import React, { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import './style.css';
import { CLAIMS, CLAIM } from './data.js';
import { analyse, VERDICT, mean } from './engine.js';
import { Logo, Detail, Likert, tr } from './ui.jsx';
import { useDb, set, get, persistent } from './store.js';
import { Research } from './research.jsx';
import { TestSession } from './session.jsx';

const RES = Object.fromEntries(CLAIMS.map((c) => [c.id, analyse(c.text, c.news.map(({ gold, ...x }) => x))]));
const go = (h) => { location.hash = h; };

function Row({ c, r, href }) {
  return <a className="claim" href={href}><b>{c.text}</b><span><span style={{ fontSize: 19, fontWeight: 500 }}>{VERDICT[r.verdict]}</span><span className="mut">{c.news.length} haber, {r.roots.length} bağımsız kök</span></span></a>;
}

function Home() {
  const db = useDb(), [q, setQ] = useState(''), [f, setF] = useState('hepsi');
  const L = (s) => s.toLocaleLowerCase('tr');
  const all = [...db.own.map((c) => ({ c, r: analyse(c.text, c.news), href: '#ozel-' + c.id, own: 1 })), ...CLAIMS.map((c) => ({ c, r: RES[c.id], href: '#iddia-' + c.id }))];
  const list = all.filter(({ c, r }) => (f === 'hepsi' || r.verdict === f) && L(c.text + ' ' + c.news.map((n) => n.src).join(' ')).includes(L(q.trim())));
  const st = [['Blog', '11:20'], ['Haber sitesi C', '10:31'], ['Haber sitesi B', '10:05'], ['Haber sitesi A', '09:40'], ['Ajans bülteni', '09:12']];
  return <main>
    <section className="sec hero"><div className="col" style={{ gap: 28 }}><h1>5 haber, tek kaynak.</h1>
      <p style={{ fontSize: 'clamp(18px,1.7vw,24px)', lineHeight: 1.4, maxWidth: '30em' }}>YANKI-TR, bir iddianın kaç sitede yayımlandığını değil, kaç bağımsız kaynağa dayandığını gösterir.</p>
      <div className="row"><a className="b big main" style={{ display: 'inline-flex', alignItems: 'center', textDecoration: 'none' }} href="#yeni">Kendi iddianı çözümle</a></div></div>
      <div className="stack" role="img" aria-label="Bir ajans bülteni ve ondan türeyen dört kopya haber">{st.map((x, i) => <div key={i} style={{ left: (4 - i) * 9 + '%', top: i * 13 + '%' }}><span>{x[0]}</span><span className="num">{x[1]}</span></div>)}</div></section>
    <section className="sec" style={{ paddingTop: 0 }}>
      <div className="row sp" style={{ paddingBottom: 26, alignItems: 'end' }}><h2>İncelenecek iddiayı seçin</h2><div style={{ flex: '0 1 380px', minWidth: 'min(260px,100%)' }}><label htmlFor="ara">İddialarda ara</label><input id="ara" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="scooter, vapur, kütüphane" /></div></div>
      <div className="row" style={{ paddingBottom: 22, gap: 8 }}>{[['hepsi', 'Tümü'], ...Object.entries(VERDICT)].map(([k, t]) => <button key={k} className={'b' + (f === k ? ' on' : '')} aria-pressed={f === k} onClick={() => setF(k)}>{t} {k === 'hepsi' ? all.length : all.filter((x) => x.r.verdict === k).length}</button>)}</div>
      <div className="list">{list.map((x) => <Row key={x.href} {...x} />)}{!list.length && <p style={{ padding: '28px 0', borderTop: '1px solid var(--line)' }}>Aramayla eşleşen iddia yok. “Tümü”nü seçin veya kendi iddianızı çözümleyin.</p>}</div>
    </section></main>;
}

function Rate({ id, res }) {
  const db = useDb(), v = db.ratings[id] || [], full = v.filter(Boolean).length === 9, m = full ? mean(v) : NaN;
  return <section className="sec rule cols" style={{ gap: '32px clamp(28px,4vw,64px)' }}>
    <div className="r col" style={{ gap: 16 }}><h2>Haberleri ne kadar güvenilir buldunuz?</h2>
      <div className="row" style={{ alignItems: 'baseline' }}><span style={{ fontSize: 'clamp(72px,8vw,112px)', lineHeight: 0.9, letterSpacing: '-.05em' }}>{tr(m)}</span><span className="mut">/ 5</span></div>
      <div className="bar" aria-hidden="true"><div style={{ width: full ? Math.max((m - 1) * 25, 1) + '%' : 0 }} /></div>
      <p role="status">{full ? 'Puan, dokuz yanıtınızın ortalamasıdır.' : `${v.filter(Boolean).length} / 9 madde yanıtlandı.`}</p>
      <p className="mut sm">Sistem kararı ayrıdır: {VERDICT[res.verdict]}. Puanınızdan etkilenmez.</p></div>
    <div className="l" style={{ gap: 14 }}><Likert items={db.items.hgo} value={v} onChange={(x) => set((d) => ({ ratings: { ...d.ratings, [id]: x } }))} lead="Bu iddiaya ilişkin haberler…" />
      <div className="row sp"><p className="sm mut" style={{ flex: '1 1 300px' }}>Haber Güvenilirliği Ölçeği, 9 madde (Yale ve ark., 2015; Türkçe uyarlama: Şimşek ve Korkmaz Karaoğlu, 2026).{db.items.official ? '' : ' Madde metinleri geçici çeviridir.'}</p>
        {v.some(Boolean) && <button className="b" onClick={() => set((d) => ({ ratings: { ...d.ratings, [id]: [] } }))}>Yanıtları temizle</button>}</div></div></section>;
}

const emptyNews = () => ({ src: '', time: '', text: '', url: '', link: '' });
function NewClaim() {
  const [d, setD] = useState(() => get().draft || { text: '', news: [emptyNews(), emptyNews()] }), [err, setErr] = useState('');
  const up = (x) => { setD(x); set({ draft: x }); };
  const edit = (i, k, v) => up({ ...d, news: d.news.map((n, j) => (j === i ? { ...n, [k]: v } : n)) });
  const run = (e) => { e.preventDefault();
    const news = d.news.filter((n) => n.text.trim()).map((n, i) => ({ ...n, id: 'n' + i, src: n.src.trim() || `Haber ${i + 1}`, text: n.text.trim(), time: n.time || null }));
    if (!d.text.trim()) return setErr('Önce iddiayı yazın.'); if (news.length < 2) return setErr('En az iki haberin metnini girin.');
    const id = Date.now().toString(36); set((x) => ({ own: [{ id, text: d.text.trim(), news }, ...x.own], draft: null })); go('ozel-' + id); };
  const sample = () => up({ text: CLAIM.zam.text, news: CLAIM.zam.news.map((n) => ({ ...emptyNews(), src: n.src, time: n.time.slice(0, 16), text: n.text })) });
  return <main className="sec"><form onSubmit={run} className="col" style={{ gap: 26, maxWidth: 1000 }}>
    <h1>Kendi iddianı çözümle</h1><p style={{ maxWidth: '42em' }}>İddiayı ve bulduğunuz haberlerin metnini yapıştırın. YANKI-TR hangi haberin hangisinden türediğini bulur ve bağımsız kökleri sayar. Metinler bu tarayıcıdan çıkmaz.</p>
    <div><label htmlFor="iddia">İddia</label><input id="iddia" type="text" value={d.text} onChange={(e) => up({ ...d, text: e.target.value })} placeholder="Köprü hafta sonu trafiğe kapatıldı." /></div>
    <div>{d.news.map((n, i) => <fieldset className="art" key={i} style={{ border: 0, borderTop: '1px solid var(--line)', margin: 0, padding: '20px 0' }}>
      <div className="w row sp"><h3>{i + 1}. haber</h3>{d.news.length > 2 && <button type="button" className="b" onClick={() => up({ ...d, news: d.news.filter((_, j) => j !== i) })}>Çıkar</button>}</div>
      <div><label htmlFor={'s' + i}>Kaynak adı</label><input id={'s' + i} type="text" value={n.src} onChange={(e) => edit(i, 'src', e.target.value)} /></div>
      <div><label htmlFor={'t' + i}>Yayın zamanı (bilinmiyorsa boş)</label><input id={'t' + i} type="datetime-local" value={n.time} onChange={(e) => edit(i, 'time', e.target.value)} /></div>
      <div className="w"><label htmlFor={'m' + i}>Haber metni</label><textarea id={'m' + i} rows={4} value={n.text} onChange={(e) => edit(i, 'text', e.target.value)} /></div>
      <div><label htmlFor={'u' + i}>Haberin adresi (isteğe bağlı)</label><input id={'u' + i} type="text" inputMode="url" value={n.url} onChange={(e) => edit(i, 'url', e.target.value.trim())} /></div>
      <div><label htmlFor={'l' + i}>Bağlantı verdiği haberin adresi (isteğe bağlı)</label><input id={'l' + i} type="text" inputMode="url" value={n.link} onChange={(e) => edit(i, 'link', e.target.value.trim())} /></div></fieldset>)}</div>
    {err && <p role="alert" className="note">{err}</p>}
    <div className="row"><button className="b big main">Çözümle</button><button type="button" className="b big" onClick={() => up({ ...d, news: [...d.news, emptyNews()] })}>Haber ekle</button><button type="button" className="b big" onClick={sample}>Örnekle doldur</button></div>
  </form></main>;
}

function Method() {
  const S = [['Sırala', 'Haberler yayın saatine göre dizilir. Saati bilinmeyen haber en sona konur ve benzer bir haber varsa ondan türemiş kabul edilir.'],
    ['Kökeni bul', 'Her haber, kendisinden önce yayımlananlarla karşılaştırılır. Önce verdiği bağlantıya, sonra “ajansın haberine göre” gibi atıflara, en son metin örtüşmesine bakılır. İddianın kendi sözcükleri örtüşme sayılmaz.'],
    ['Kökleri say', 'Hiçbir önceki habere bağlanmayan haber bağımsız köktür. Kopya, atıf ve uyarlama yeni kaynak sayılmaz.'],
    ['İddiayla karşılaştır', 'Her kökte iddiaya en yakın cümle bulunur. “Planlanıyor”, “öneri” gibi ifadeler iddiayı tam desteklemez. “Doğru değil”, “karar yok” gibi ifadeler karşıt sayılır.'],
    ['Karar ver', 'En az iki kök destekliyor ve karşı çıkan yoksa: Teyit edildi. Tek kök varsa ya da kök yalnızca plandan söz ediyorsa: Ek teyit gerekli. Bir kök yalanlıyorsa: Çelişkili.']];
  return <main className="sec col" style={{ gap: 36 }}><h1>Karar nasıl veriliyor?</h1>
    <div className="list" style={{ maxWidth: 1000 }}>{S.map(([a, b]) => <div key={a} className="row" style={{ borderTop: '1px solid var(--line)', padding: '20px 0', alignItems: 'baseline', gap: '6px 32px' }}><h3 style={{ flex: '0 0 220px' }}>{a}</h3><p style={{ flex: '1 1 340px', maxWidth: '40em' }}>{b}</p></div>)}</div>
    <div className="col" style={{ gap: 14, maxWidth: '44em' }}><h2>Neyi yapamaz?</h2><p>Çözümleyici kurallarla çalışır, dil modeli kullanmaz. Kaynak göstermeden baştan yazılmış kopyaları kaçırabilir. Haberleri internetten kendisi toplamaz, metni sizin yapıştırmanız gerekir. “Teyit edildi” sonucu iddianın doğru olduğunu değil, birden çok bağımsız kaynağa dayandığını gösterir.</p>
      <p>Örnek veri setindeki 20 iddia, haberler, saatler ve kurumlar kurgudur.</p></div></main>;
}

function App() {
  const db = useDb(), [h, setH] = useState(location.hash.slice(1)), [sess, setSess] = useState(null);
  useEffect(() => { const f = () => { setH(location.hash.slice(1)); window.scrollTo(0, 0); }; addEventListener('hashchange', f); return () => removeEventListener('hashchange', f); }, []);
  if (sess) return <TestSession id={sess} onExit={() => { setSess(null); go('arastirma'); window.scrollTo(0, 0); }} />;
  let page = <Home />, m;
  if (h === 'yeni') page = <NewClaim />; else if (h === 'yontem') page = <Method />;
  else if (/^(arastirma|t1|kodlayici|sonuclar|olcekler)$/.test(h)) page = <Research tab={h} onRun={(id) => { setSess(id); window.scrollTo(0, 0); }} />;
  else if ((m = h.match(/^iddia-(.+)/)) && CLAIM[m[1]]) { const c = CLAIM[m[1]], nx = CLAIMS[(CLAIMS.indexOf(c) + 1) % CLAIMS.length];
    page = <Detail key={c.id} claim={c}><Rate id={c.id} res={RES[c.id]} /><a className="claim" style={{ padding: '30px var(--pad)' }} href={'#iddia-' + nx.id}><span className="mut" style={{ flex: '1 1 100%' }}>Sonraki iddia</span><b>{nx.text}</b></a></Detail>; }
  else if ((m = h.match(/^ozel-(.+)/))) { const c = db.own.find((x) => x.id === m[1]);
    if (c) page = <Detail key={c.id} claim={c}><section className="sec rule row"><button className="b" onClick={() => { set({ draft: { text: c.text, news: c.news.map((n) => ({ ...emptyNews(), ...n, time: n.time || '' })) } }); go('yeni'); }}>Haberleri düzenle</button><button className="b" onClick={() => { set((d) => ({ own: d.own.filter((x) => x.id !== c.id) })); go(''); }}>Bu iddiayı sil</button></section></Detail>; }
  const cur = (x) => (h === x || (x === 'arastirma' && /^(t1|kodlayici|sonuclar|olcekler)$/.test(h)) ? 'page' : undefined);
  return <><header className="top"><button className="logo" onClick={() => go('')}><Logo />YANKI-TR</button>
    <nav aria-label="Ana menü"><a href="#" aria-current={!h ? 'page' : undefined}>İddialar</a><a href="#yeni" aria-current={cur('yeni')}>Yeni iddia</a><a href="#yontem" aria-current={cur('yontem')}>Yöntem</a><a href="#arastirma" aria-current={cur('arastirma')}>Araştırma</a></nav></header>
    {!persistent() && <p className="note" style={{ margin: '0 var(--pad)' }}>Bu tarayıcı kayıt tutmaya izin vermiyor. Sayfa kapanınca yanıtlar silinir.</p>}
    {page}<footer>Örnek iddialar, haberler, saatler ve kurumlar kurgudur.</footer></>;
}
createRoot(document.getElementById('root')).render(<App />);
