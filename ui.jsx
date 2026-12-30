import React, { useState, useMemo } from 'react';
import { analyse, summary, VERDICT, mean } from './engine.js';
import { GOLD, goldRoots } from './data.js';

export const hm = (t) => (t ? t.slice(11, 16) : 'saat yok');
export const tr = (x, d = 1) => (Number.isFinite(x) ? x.toFixed(d).replace('.', ',') : '–');
export const Mark = ({ text, range }) => (range ? <>{text.slice(0, range[0])}<mark>{text.slice(...range)}</mark>{text.slice(range[1])}</> : text);
const REL = {
  destek: ['İddiayı destekliyor', 'Metin iddiayı kesin bir bilgi olarak veriyor.'],
  kismi: ['İddiayı tam desteklemiyor', 'Metin plan veya olasılıktan söz ediyor, gerçekleştiğini söylemiyor.'],
  karsi: ['İddiayla çelişiyor', 'Metin iddiayı yalanlıyor.'],
  ilgisiz: ['İddiayı doğrudan anlatmıyor', 'Metinde iddiayı karşılayan bir cümle bulunamadı.'] };

export function Logo() {
  return <svg width="34" height="34" viewBox="0 0 34 34" aria-hidden="true"><g stroke="#1b1c28" strokeWidth="1.6"><rect x="13" y="1" width="20" height="20" fill="#fff" /><rect x="7" y="7" width="20" height="20" fill="#fff" /><rect x="1" y="13" width="20" height="20" fill="#1b1c28" /></g></svg>;
}

// Kaynak haritası: kökler üstte, türeyen haberler altta.
export function Map({ res, sel, onPick, copies = true }) {
  const g = useMemo(() => {
    const kids = (id) => (copies ? res.nodes.filter((n) => n.parent === id) : []);
    const pos = {}; let col = 0, deep = 0;
    const walk = (n, y) => { deep = Math.max(deep, y); const k = kids(n.id); k.forEach((c) => walk(c, y + 1)); pos[n.id] = { y, x: k.length ? mean([pos[k[0].id].x, pos[k[k.length - 1].id].x]) : col++ }; };
    res.roots.forEach((r) => walk(r, 0));
    return { pos, cols: Math.max(col, 1), deep };
  }, [res, copies]);
  const H = 84, V = 158, T = 24, w = 100 / g.cols, X = (id) => (g.pos[id].x + 0.5) * w, Y = (id) => T + g.pos[id].y * V;
  const vis = res.nodes.filter((n) => g.pos[n.id]);
  return (
    <div className="map" tabIndex={-1}><div style={{ height: T * 2 + g.deep * V + H, minWidth: g.cols > 1 ? g.cols * 158 : 0 }}>
      {vis.filter((n) => n.parent).map((n) => {
        const a = X(n.parent), b = X(n.id), y0 = Y(n.parent) + H, y1 = Y(n.id), m = (y0 + y1) / 2 - 12, same = Math.abs(a - b) < 0.01;
        return <React.Fragment key={n.id}>
          <i style={{ left: a + '%', top: y0, height: (same ? y1 : m) - y0, borderLeftWidth: 1.5 }} />
          {!same && <><i style={{ left: Math.min(a, b) + '%', top: m, width: Math.abs(a - b) + '%', borderTopWidth: 1.5 }} /><i style={{ left: b + '%', top: m, height: y1 - m, borderLeftWidth: 1.5 }} /></>}
          <em style={{ left: b + '%', top: m + (same ? 6 : 24) }}>{n.how}</em>
        </React.Fragment>;
      })}
      {vis.map((n) => <button key={n.id} className={'node' + (n.parent ? '' : n.kind === 'karsi' ? ' con' : ' root')} aria-pressed={sel === n.id} onClick={() => onPick(n.id)}
        style={{ left: X(n.id) + '%', top: Y(n.id), width: `min(${w * 0.86}%, 300px)` }}><b>{n.src}</b><span className="sm num">{hm(n.time)}{!n.parent && n.kind === 'karsi' ? ', yalanlıyor' : ''}</span></button>)}
    </div></div>);
}

export function NodeCard({ n, res }) {
  const p = n.parent && res.by[n.parent], at = n.text.indexOf(n.evidence), r = n.mark && at >= 0 ? [at + n.mark[0], at + n.mark[1]] : null;
  const drift = res.drift.includes(n.id);
  return <div className="card" aria-live="polite">
    <div><h3 style={{ fontSize: 28 }}>{n.src}</h3><span>{hm(n.time)}{p ? `, kaynağı: ${p.src}` : ', bağımsız kök'}</span></div>
    <p style={{ fontSize: 19 }}>“<Mark text={n.text} range={r} />”</p><hr />
    <div><p className="med">{drift ? 'Anlam burada değişmiş' : p && n.kind === 'destek' ? 'Yeni kanıt yok' : REL[n.kind][0]}</p>
      <p>{drift ? `${p.src} plandan söz ediyor, bu haber kesinleşmiş gibi yazıyor.` : p && n.kind === 'destek' ? 'Bu haber başka bir haberden türemiş, ayrı kaynak sayılmaz.' : REL[n.kind][1]}</p></div>
    <div><p className="med">{p ? `Neden ${n.how}?` : 'Neden kök?'}</p><p>{n.why}</p></div>
  </div>;
}

export function NewsList({ news }) {
  const [open, setOpen] = useState(null);
  return <div className="list">{news.map((n) => <div className="item" key={n.id}>
    <button aria-expanded={open === n.id} onClick={() => setOpen(open === n.id ? null : n.id)}><span>{n.src}</span><span className="num">{hm(n.time)}</span></button>
    {open === n.id && <p>{n.text}</p>}</div>)}</div>;
}

export function Likert({ items, value, onChange, low = 'Kesinlikle katılmıyorum', high = 'Kesinlikle katılıyorum', lead }) {
  return <div className="col" style={{ gap: 12 }}>
    <div className="row sp" style={{ gap: '4px 24px' }}>{lead && <span className="med" style={{ fontSize: 20 }}>{lead}</span>}<span className="sm mut">1: {low}, 5: {high}</span></div>
    <div className="list">{items.map((t, i) => <div className="lik" role="group" aria-label={t} key={i}><span>{t}</span>
      <div>{[1, 2, 3, 4, 5].map((v) => <button key={v} aria-pressed={value[i] === v} aria-label={`${t}, ${v} puan`} onClick={() => { const c = [...value]; c[i] = v; onChange(c); }}>{v}</button>)}</div></div>)}</div>
  </div>;
}

export function Detail({ claim, onEvent = () => {}, start, bare, children }) {
  const res = useMemo(() => analyse(claim.text, claim.news.map(({ gold, ...x }) => x)), [claim]);
  const sum = useMemo(() => summary(claim.text, res), [claim, res]);
  const [node, setNode] = useState(start || res.roots[0].id), [copies, setCopies] = useState(true), [view, setView] = useState('harita'), [sent, setSent] = useState(start ? -1 : 0);
  const copyN = res.nodes.length - res.roots.length;
  const pick = (id) => { setNode(id); setSent(sum.findIndex((s) => s.node === id && s.ok)); onEvent({ t: 'node', v: id }); };
  const gold = claim.kind && GOLD[claim.kind], wrong = gold && (gold !== res.verdict || res.roots.length !== goldRoots(claim));
  const classicWrong = res.classic !== res.verdict;
  return <main>
    <div style={{ padding: 'clamp(16px,2.4vw,36px) var(--pad) clamp(28px,3.4vw,48px)' }}><h1>{claim.text}</h1></div>
    <section className="two" aria-label="Klasik sistem ve YANKI-TR karşılaştırması">
      <div className="old"><h2 style={{ fontSize: 20, fontWeight: 500 }}>Klasik sistem</h2>
        <div className="huge"><b>{claim.news.length}</b><span>haber sayıldı</span></div>
        <div><p className="res">{VERDICT[res.classic]}</p><p>{classicWrong ? 'Yanıltıcı teyit. Aynı kaynaktan türeyen ya da yalanlayan haberler de sayıldı.' : copyN ? 'Sonuç aynı, ama kopyalar da kaynak olarak sayıldı.' : 'Bu iddiada kopya haber yok.'}</p></div></div>
      <div className="new"><h2 style={{ fontSize: 20, fontWeight: 500 }}>YANKI-TR</h2>
        <div className="huge"><b>{res.roots.length}</b><span>bağımsız kök bulundu</span></div>
        <div><p className="res">{VERDICT[res.verdict]}</p><p>{res.why}</p></div></div>
    </section>
    {wrong && !bare && <div style={{ padding: '24px var(--pad) 0' }}><p className="note"><span className="med">Çözümleyici bu örnekte yanılıyor.</span> Elle etiketlemede {goldRoots(claim)} kök var, sonuç “{VERDICT[gold]}”. Kaynak göstermeden baştan yazılan kopyaları metin benzerliğiyle yakalamak zordur.</p></div>}
    <section className="sec cols">
      <div className="l">
        <div className="col" style={{ gap: 20 }}>
          <div className="row sp"><h2>Haberler nereden geldi?</h2><div className="row">
            <div className="seg">{[['harita', 'Harita'], ['liste', 'Klasik liste']].map(([k, t]) => <button key={k} className={'b' + (view === k ? ' on' : '')} aria-pressed={view === k} onClick={() => { setView(k); onEvent({ t: 'view', v: k }); }}>{t}</button>)}</div>
            {view === 'harita' && copyN > 0 && <button className="b" onClick={() => { const v = !copies; setCopies(v); if (!v && res.by[node].parent) setNode(res.by[node].root); onEvent({ t: 'copies', v }); }}>{copies ? 'Kopyaları gizle' : 'Kopyaları göster'}</button>}</div></div>
          {view === 'harita' ? <><Map res={res} sel={node} onPick={pick} copies={copies} />
            <p className="mut">{copies ? 'Koyu kutu bağımsız kök, beyaz kutu kopya. Ayrıntı için bir kutu seçin.' : `${copyN} kopya gizlendi, geriye bağımsız kökler kaldı.`}</p><div className="narrow"><NodeCard n={res.by[node]} res={res} /></div></>
            : <><NewsList news={claim.news} /><p className="mut">Klasik listede her haber eşit görünür. Hangisinin kopya olduğu anlaşılmaz.</p></>}
        </div>
        <div className="col" style={{ gap: 14 }}><h2>Özet ve dayandığı kaynaklar</h2><p className="mut">Bir cümle seçin, kanıtı kaynakta işaretlensin.</p>
          <div className="list">{sum.map((s, i) => <button key={i} className="sent" aria-pressed={sent === i} onClick={() => { setNode(s.node); setCopies(true); setSent(i); onEvent({ t: 'sent', v: s.ok }); }}>
            <span><span style={{ background: sent === i ? 'var(--hi)' : 'none', textDecoration: s.ok ? 'none' : 'line-through', padding: '2px 0', WebkitBoxDecorationBreak: 'clone', boxDecorationBreak: 'clone' }}>{s.text}</span></span>
            <span><span className="med">{s.ok ? 'Kaynakta var' : 'Özetten çıkarıldı'}</span><span className="sm mut">{s.src}</span></span></button>)}</div></div>
      </div>
      <aside className="r wide"><NodeCard n={res.by[node]} res={res} /></aside>
    </section>
    {children}
  </main>;
}
