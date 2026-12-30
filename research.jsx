import React, { useMemo, useRef, useState } from 'react';
import { CLAIMS, CLAIM, GOLD, KIND, CODER_SET, HGO, SUS, goldRoots } from './data.js';
import { analyse, kappa, VERDICT } from './engine.js';
import { hm, tr } from './ui.jsx';
import { useDb, set, saveSession } from './store.js';
import { newSession, plan, STEPS } from './session.jsx';
import { results, csv } from './results.js';

const CODES = Array.from({ length: 12 }, (_, i) => 'K' + String(i + 1).padStart(2, '0'));
const inViewer = () => typeof window.claude !== 'undefined' || window.self !== window.top || /claude/.test(location.hostname); // claude.ai içinde indirme kapalıdır
const State = ({ v, children }) => <span className={'ok' + (v == null ? ' wait' : v ? '' : ' no')}>{children || (v == null ? 'Veri bekleniyor' : v ? 'Karşılandı' : 'Karşılanmadı')}</span>;

function Export({ name, text, label, type = 'text/plain' }) {
  const [m, setM] = useState('');
  const dl = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text()], { type })); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); };
  const cp = () => navigator.clipboard.writeText(text()).then(() => setM('Kopyalandı'), () => setM('Kopyalanamadı'));
  return <>{!inViewer() && <button className="b" onClick={dl}>{label} indir</button>}<button className="b" onClick={cp}>{m || label + ' kopyala'}</button></>;
}

function Sessions({ onRun }) {
  const db = useDb(), used = db.sessions.filter((s) => !s.rehearsal).map((s) => s.code), free = CODES.filter((c) => !used.includes(c));
  const [code, setCode] = useState(''), [c, setC] = useState([false, false, false]), [del, setDel] = useState(null), file = useRef(), [msg, setMsg] = useState('');
  const cur = free.includes(code) ? code : free[0], i = CODES.indexOf(cur);
  const start = (reh) => { const s = newSession(reh ? 'DENEME' : cur, reh ? 0 : i, reh); saveSession(s); setC([false, false, false]); onRun(s.id); };
  const imp = async (f) => { try { const j = JSON.parse(await f.text()); if (!Array.isArray(j.sessions)) throw 0; let n = 0; set((d) => { const add = j.sessions.filter((s) => s.id && s.trials && !d.sessions.some((x) => x.id === s.id || (!s.rehearsal && x.code === s.code))); n = add.length; return { sessions: [...d.sessions, ...add] }; }); setMsg(`${n} oturum eklendi.`); } catch { setMsg('Bu dosya YANKI-TR yedeği değil.'); } };
  return <><div className="cols"><div className="l" style={{ gap: 20 }}><h2>Yeni oturum</h2>
    {inViewer() && <p className="note"><span className="med">Burası önizleme.</span> Gerçek katılımcı oturumlarını indirdiğiniz HTML dosyasında, kendi bilgisayarınızda yapın. Kayıtlar orada kalır ve dışa aktarılabilir.</p>}
    {free.length ? <><div style={{ maxWidth: 320 }}><label htmlFor="kod">Katılımcı kodu</label><select id="kod" value={cur} onChange={(e) => setCode(e.target.value)}>{free.map((x) => <option key={x}>{x}</option>)}</select></div>
      <p>{cur} {plan(i).group} grubunda. Sıra: {plan(i).trials.filter((_, j) => j % 2 === 0).map((t) => `${t.pair} çifti ${t.cond === 'liste' ? 'klasik liste' : 'YANKI-TR'}`).join(', ardından ')}.</p>
      <div>{['Danışman, bu ders içi pilota izin verdi.', 'Katılımcı onam formunu imzaladı.', 'Katılımcı 18–65 yaşında, üniversite öğrencisi ve iddiaları daha önce görmedi.'].map((t, j) => <label className="chk" key={j}><input type="checkbox" checked={c[j]} onChange={(e) => setC(c.map((x, k) => (k === j ? e.target.checked : x)))} />{t}</label>)}</div></> : <p>12 katılımcının tamamı eklendi. Sonuçlar sekmesine geçebilirsiniz.</p>}
    {!db.items.official && <p className="note">Ölçeklerde geçici çeviri kullanılıyor. Sonuçları sunarken bunu belirtin. İzin gelirse, ilk oturumdan önce resmî metinleri <a href="#olcekler">Ölçekler</a> sekmesine girin.</p>}
    <div className="row">{free.length > 0 && <button className="b big main" disabled={!c.every(Boolean)} onClick={() => start(false)}>{cur} oturumunu başlat</button>}<button className="b big" onClick={() => start(true)}>Deneme oturumu</button></div>
    <p className="sm mut">Deneme oturumu aynı ekranları açar, sonuçlara katılmaz.</p></div></div>
  <div className="col" style={{ gap: 14 }}><div className="row sp"><h2>Oturumlar</h2><div className="row"><Export name="yanki-tr-veri.csv" label="CSV" type="text/csv" text={() => csv(db.sessions)} /><Export name="yanki-tr-yedek.json" label="Yedek" text={() => JSON.stringify({ sessions: db.sessions, coder: db.coder }, null, 1)} /><button className="b" onClick={() => file.current.click()}>Yedekten yükle</button><input ref={file} type="file" accept=".json,application/json" hidden onChange={(e) => { e.target.files[0] && imp(e.target.files[0]); e.target.value = ''; }} /></div></div>
    {msg && <p role="status">{msg}</p>}
    {db.sessions.length ? <div className="list">{db.sessions.map((s) => <div key={s.id} className="row sp" style={{ borderTop: '1px solid var(--line)', padding: '12px 0' }}><span style={{ flex: '1 1 280px' }}><span className="med">{s.rehearsal ? 'Deneme' : s.code}</span> {s.group}, {s.date.split('-').reverse().join('.')}, {s.done ? 'tamamlandı' : `yarım kaldı (%${Math.round((s.step / (STEPS.length - 1)) * 100)})`}</span>
      <span className="row">{!s.done && <button className="b" onClick={() => onRun(s.id)}>Sürdür</button>}{del === s.id ? <><button className="b main" onClick={() => { set((d) => ({ sessions: d.sessions.filter((x) => x.id !== s.id) })); setDel(null); }}>Kalıcı olarak sil</button><button className="b" onClick={() => setDel(null)}>Vazgeç</button></> : <button className="b" onClick={() => setDel(s.id)}>Sil</button>}</span></div>)}</div> : <p className="mut">Henüz oturum yok. Önce bir deneme oturumu yapın.</p>}</div></>;
}

function T1() {
  const rows = useMemo(() => CLAIMS.map((c) => { const r = analyse(c.text, c.news.map(({ gold, ...x }) => x)); return { c, r, root: r.roots.length === goldRoots(c), ver: r.verdict === GOLD[c.kind], edge: c.news.filter((n) => r.by[n.id].parent === n.gold).length }; }), []);
  const both = rows.filter((x) => x.root && x.ver).length, e = rows.reduce((t, x) => t + x.edge, 0), N = rows.reduce((t, x) => t + x.c.news.length, 0), risky = rows.filter((x) => x.c.kind !== 'cok'), mis = risky.filter((x) => x.r.verdict === 'teyit').length, mc = risky.filter((x) => x.r.classic === 'teyit').length;
  return <><div className="col" style={{ gap: 12 }}><h2>T1: çözümleyici, elle verilen etiketlerle aynı sonucu veriyor mu?</h2><p style={{ maxWidth: '46em' }}>Çözümleyici 20 iddianın metinlerini etiketleri görmeden işler. Sonuç bu sayfa açıldığında hesaplanır. Kural da veri de aynı kişi tarafından hazırlandığından oranlar gerçek haberlerdeki başarıyı göstermez.</p></div>
    <div className="kpi"><div><b>{both} / 20</b><span>Kök sayısı ve karar uyumu</span><State v={both >= 18}>{both >= 18 ? 'Karşılandı (en az 18)' : 'Karşılanmadı (en az 18)'}</State></div><div><b>{e} / {N}</b><span>Doğru bulunan köken bağı</span></div><div><b>{mis} / {risky.length}</b><span>YANKI-TR’nin yanıltıcı teyidi</span></div><div><b>{mc} / {risky.length}</b><span>Klasik sistemin yanıltıcı teyidi</span></div></div>
    <div className="scroll"><table><thead><tr><th>İddia</th><th>Tür</th><th className="num">Kök (etiket)</th><th className="num">Kök (sistem)</th><th>Karar</th><th>Uyum</th></tr></thead><tbody>{rows.map(({ c, r, root, ver }) => <tr key={c.id}><td><a href={'#iddia-' + c.id}>{c.text}</a></td><td>{KIND[c.kind]}</td><td className="num">{goldRoots(c)}</td><td className="num">{r.roots.length}</td><td>{VERDICT[r.verdict]}</td><td><State v={root && ver}>{root && ver ? 'Uyumlu' : 'Uyumsuz'}</State></td></tr>)}</tbody></table></div></>;
}

function Coder() {
  const db = useDb(), L = db.coder.labels, items = CODER_SET.flatMap((id) => CLAIM[id].news.map((n) => ({ id: id + '/' + n.id, n, c: CLAIM[id] })));
  const got = items.filter((x) => L[x.id]), full = got.length === items.length;
  const cat = (v) => (v === 'kok' ? 'kök' : 'türemiş'), k = kappa(got.map((x) => (x.n.gold ? 'türemiş' : 'kök')), got.map((x) => cat(L[x.id]))), same = got.filter((x) => (x.n.gold || 'kok') === L[x.id]).length;
  const put = (id, v) => set((d) => ({ coder: { ...d.coder, labels: { ...d.coder.labels, [id]: v } } }));
  return <><div className="col" style={{ gap: 12 }}><h2>İkinci kodlayıcı</h2><p style={{ maxWidth: '46em' }}>Bu bölümü siz değil, başka biri doldurmalı. Her haber için metni okuyup kökenini seçsin. İlk etiketler burada gösterilmez; uyum, bütün haberler etiketlenince hesaplanır.</p></div>
    {CODER_SET.map((id) => <div key={id} className="col" style={{ gap: 8 }}><h3>{CLAIM[id].text}</h3><div className="list">{CLAIM[id].news.map((n, i) => <div key={n.id} className="row" style={{ borderTop: '1px solid var(--line)', padding: '14px 0', alignItems: 'flex-start', gap: '10px 32px' }}><p style={{ flex: '2 1 360px' }}><span className="med">{n.src}, {hm(n.time)}</span><br />{n.text}</p>
      <div style={{ flex: '1 1 260px' }}><label htmlFor={id + n.id}>Bu haberin kökeni</label><select id={id + n.id} value={L[id + '/' + n.id] || ''} onChange={(e) => put(id + '/' + n.id, e.target.value)}><option value="" disabled>Seçin</option><option value="kok">Bağımsız kaynak</option>{CLAIM[id].news.slice(0, i).map((p) => <option key={p.id} value={p.id}>{p.src} haberinden türemiş</option>)}</select></div></div>)}</div></div>)}
    {full ? <div className="kpi"><div><b>{tr(k.k, 2)}</b><span>Cohen kappa (kök / türemiş)</span><State v={k.k >= 0.61}>{k.k >= 0.61 ? 'Karşılandı (en az 0,61)' : 'Karşılanmadı (en az 0,61)'}</State></div><div><b>%{tr(k.po * 100, 0)}</b><span>Kök / türemiş uyumu</span></div><div><b>{same} / {items.length}</b><span>Aynı kaynağı işaret eden etiket</span></div></div> : <p className="note">{got.length} / {items.length} haber etiketlendi.</p>}
    {got.length > 0 && <div><button className="b" onClick={() => set({ coder: { name: '', labels: {} } })}>Etiketleri sıfırla</button></div>}</>;
}

function Results() {
  const db = useDb(), r = useMemo(() => results(db.sessions), [db.sessions]), n = r.S.length, has = n > 0;
  const P = (w) => (has && Number.isFinite(w.p) ? `p = ${tr(w.p, 3)}` : '–'), hold = r.H.acc >= r.L.acc;
  const C = [
    ['Doğru karar oranı', `%${tr(r.L.acc, 0)}`, `%${tr(r.H.acc, 0)}`, 'YANKI-TR’de en az %80 ve listeden düşük değil', has ? r.H.acc >= 80 && hold : null, P(r.wAcc)],
    ['HGÖ farkı (çok − tek kökenli)', tr(r.gapL, 2), tr(r.gapH, 2), 'YANKI-TR’de listeden büyük', has ? r.gapH > r.gapL : null, P(r.wGap)],
    ['Ortalama karar süresi (sn)', tr(r.L.time), tr(r.H.time), 'En az %20 kısalma, doğruluk düşmeden', has ? r.cut >= 20 && hold : null, P(r.wTime)],
    ['Yardımsız tamamlanan görev', '', `%${tr(r.task, 0)}`, 'En az %85', has ? r.task >= 85 : null, ''],
    ['SUS puanı (0–100)', '', tr(r.sus), 'En az 68', has ? r.sus >= 68 : null, '']];
  return <><div className="col" style={{ gap: 12 }}><h2>T2 ve T3 sonuçları</h2><p>{has ? `${n} tamamlanmış oturumdan hesaplandı. Ders içi pilot için en az 5 oturum gerekir.` : 'Tamamlanmış oturum yok. Sayılar ilk oturum bitince görünür.'} {has && n < 5 ? 'Oturumlar bitmeden sonuç yorumlanmamalı.' : ''}</p></div>
    <div className="scroll"><table style={{ minWidth: 820 }}><thead><tr><th>Metrik</th><th className="num">Klasik liste</th><th className="num">YANKI-TR</th><th>Başarı kriteri</th><th>Durum</th><th className="num">Wilcoxon</th></tr></thead><tbody>{C.map((c) => <tr key={c[0]}><td className="med">{c[0]}</td><td className="num">{has ? c[1] : c[1] && '–'}</td><td className="num">{has ? c[2] : '–'}</td><td>{c[3]}</td><td><State v={c[4]} /></td><td className="num">{c[5]}</td></tr>)}</tbody></table></div>
    {has && <><p>Karar süresi YANKI-TR’de %{tr(Math.abs(r.cut))} {r.cut >= 0 ? 'kısaldı' : 'uzadı'}. Ortanca süre klasik listede {tr(r.L.med)} sn, YANKI-TR’de {tr(r.H.med)} sn. Standart sapma sırasıyla {tr(r.L.sd)} ve {tr(r.H.sd)}. HGÖ ortalamaları: klasik listede tek kökenli {tr(r.L.tek, 2)}, çok kökenli {tr(r.L.cok, 2)}; YANKI-TR’de tek kökenli {tr(r.H.tek, 2)}, çok kökenli {tr(r.H.cok, 2)}.</p>
      <p className="mut" style={{ maxWidth: '46em' }}>Wilcoxon değerleri iki yönlü ve tamdır. Örneklem küçük olduğundan yalnızca keşif amaçlıdır.</p>
      <div className="scroll"><table style={{ minWidth: 620 }}><thead><tr><th>Kod</th><th className="num">Doğru (liste)</th><th className="num">Doğru (harita)</th><th className="num">Süre farkı (sn)</th><th className="num">HGÖ farkı (liste)</th><th className="num">HGÖ farkı (harita)</th><th className="num">SUS</th></tr></thead><tbody>{r.per.map((p, i) => { const q = (c) => r.S[i].trials.filter((t) => t.cond === c && t.correct).length; return <tr key={p.code}><td>{p.code}</td><td className="num">{q('liste')} / 2</td><td className="num">{q('harita')} / 2</td><td className="num">{tr(p.time / 1000)}</td><td className="num">{tr(p.gapL, 2)}</td><td className="num">{tr(p.gapH, 2)}</td><td className="num">{tr(p.sus)}</td></tr>; })}</tbody></table></div></>}
    <div className="row"><Export name="yanki-tr-veri.csv" label="CSV" type="text/csv" text={() => csv(db.sessions)} /></div></>;
}

function Scales() {
  const db = useDb(), [h, setH] = useState(db.items.hgo.join('\n')), [s, setS] = useState(db.items.sus.join('\n')), [of, setOf] = useState(db.items.official), [m, setM] = useState('');
  const L = (x) => x.split('\n').map((y) => y.trim()).filter(Boolean);
  const save = () => { if (L(h).length !== 9) return setM(`HGÖ 9 satır olmalı, şu an ${L(h).length}.`); if (L(s).length !== 10) return setM(`SUS-TR 10 satır olmalı, şu an ${L(s).length}.`); set({ items: { hgo: L(h), sus: L(s), official: of } }); setM('Kaydedildi.'); };
  return <><div className="col" style={{ gap: 12 }}><h2>Ölçek maddeleri</h2><p style={{ maxWidth: '46em' }}>Şu anki ifadeler özgün İngilizce maddelerin geçici çevirisidir. Yazarlardan izinle aldığınız resmî Türkçe metni buraya yapıştırın. Her satıra bir madde yazın, sırayı değiştirmeyin: SUS puanı tek ve çift maddelere göre hesaplanır.</p></div>
    <div className="art" style={{ borderTop: 0, padding: 0 }}><div><label htmlFor="hg">Haber Güvenilirliği Ölçeği (9 madde)</label><textarea id="hg" rows={12} value={h} onChange={(e) => setH(e.target.value)} /></div><div><label htmlFor="su">SUS-TR (10 madde)</label><textarea id="su" rows={12} value={s} onChange={(e) => setS(e.target.value)} /></div></div>
    <label className="chk"><input type="checkbox" checked={of} onChange={(e) => setOf(e.target.checked)} />Bu metinler izinli resmî Türkçe sürümler.</label>
    <div className="row"><button className="b big main" onClick={save}>Kaydet</button><button className="b big" onClick={() => { setH(HGO.join('\n')); setS(SUS.join('\n')); setOf(false); }}>Geçici metne dön</button><span role="status">{m}</span></div></>;
}

export function Research({ tab, onRun }) {
  const T = [['arastirma', 'Oturumlar'], ['t1', 'T1 denetimi'], ['kodlayici', 'İkinci kodlayıcı'], ['sonuclar', 'Sonuçlar'], ['olcekler', 'Ölçekler']];
  return <main className="sec col" style={{ gap: 36, paddingTop: 20 }}><h1>Araştırma</h1><div className="row" style={{ gap: 8 }}>{T.map(([k, t]) => <a key={k} href={'#' + k} className={'b' + (tab === k ? ' on' : '')} aria-current={tab === k ? 'page' : undefined} style={{ textDecoration: 'none', display: 'inline-flex', alignItems: 'center' }}>{t}</a>)}</div>
    {tab === 't1' ? <T1 /> : tab === 'kodlayici' ? <Coder /> : tab === 'sonuclar' ? <Results /> : tab === 'olcekler' ? <Scales /> : <Sessions onRun={onRun} />}</main>;
}
