import React, { useEffect, useMemo, useRef, useState } from 'react';
import { CLAIM, GOLD, GROUPS, PAIRS } from './data.js';
import { analyse, VERDICT } from './engine.js';
import { Detail, Likert, Map, NewsList, NodeCard, Logo } from './ui.jsx';
import { useDb, saveSession } from './store.js';

export const TASKS = [
  { q: 'Haberin ilk çıktığı kaynağı haritada seçin.', hit: (e) => e.t === 'node' && e.v === 'ajans' },
  { q: '“Çıkarılması planlanıyor” ifadesini “çıkarıldı” diye değiştiren haberi bulup seçin.', hit: (e) => e.t === 'node' && e.v === 'c' },
  { q: 'Özetten çıkarılan cümleyi bulup seçin.', hit: (e) => e.t === 'sent' && e.v === false },
  { q: 'Haritada yalnızca bağımsız kökler kalsın: kopyaları gizleyin.', hit: (e) => e.t === 'copies' && e.v === false },
  { q: 'Haberleri klasik liste görünümünde açın.', hit: (e) => e.t === 'view' && e.v === 'liste' },
];
const COND = { liste: 'klasik haber listesi', harita: 'YANKI-TR kaynak haritası' };
const DEFS = { teyit: 'En az iki bağımsız kaynak aynı bilgiyi veriyor.', ek: 'Bilgi yeterli sayıda bağımsız kaynağa dayanmıyor.', celiski: 'Bağımsız bir kaynak iddiayı yalanlıyor.' };

// i: sıra numarası (K01 = 0). Grup 4'lü döner; ikinci dörtlükte çift içi sıra ters çevrilir.
export function plan(i) {
  const group = 'G' + (i % 4 + 1), flip = Math.floor(i / 4) % 2 === 1;
  const trials = GROUPS[group].flatMap(([p, cond]) => (flip ? [...PAIRS[p]].reverse() : PAIRS[p]).map((claim) => ({ claim, pair: p, cond, decision: null, ms: null, hgo: [] })));
  return { group, trials };
}
export const newSession = (code, i, rehearsal) => ({ id: Date.now().toString(36), code, ...plan(i), rehearsal, date: new Date().toLocaleDateString('sv'), step: 0, tasks: [], sus: [], done: false });
// Adımlar: 0 karşılama, 1 alıştırma, her iddia için [bölüm tanıtımı], inceleme, ölçek; sonra görevler, SUS, bilgilendirme
export const STEPS = ['hos', 'dene', ...[0, 1, 2, 3].flatMap((t) => [...(t % 2 ? [] : ['bolum' + t]), 'iddia' + t, 'olcek' + t]), 'gorevgiris', ...TASKS.map((_, i) => 'gorev' + i), 'sus', 'bilgi', 'son'];

function Stim({ claim, cond }) {
  const res = useMemo(() => analyse(claim.text, claim.news.map(({ gold, ...x }) => x)), [claim]), [sel, setSel] = useState(null);
  if (cond === 'liste') return <div className="col" style={{ gap: 12 }}><p className="med">{claim.news.length} haber bulundu</p><NewsList news={claim.news} /><p className="mut sm">Metni okumak için habere dokunun.</p></div>;
  return <div className="col" style={{ gap: 16 }}><p className="med">{claim.news.length} haber, {res.roots.length} bağımsız kök bulundu</p><Map res={res} sel={sel} onPick={setSel} /><p className="mut sm">Koyu kutu bağımsız kök, beyaz kutu kopya. Metni okumak için kutuya dokunun.</p>{sel && <NodeCard n={res.by[sel]} res={res} />}</div>;
}

export function TestSession({ id, onExit }) {
  const db = useDb(), s = db.sessions.find((x) => x.id === id), [ask, setAsk] = useState(false), [pick, setPick] = useState(null), [demo, setDemo] = useState('liste'), [task, setTask] = useState({ ok: false, help: false });
  const t0 = useRef(0), k = STEPS[s.step], num = Number(k.slice(-1));
  useEffect(() => { t0.current = performance.now(); setPick(null); if (!/^gorev\d/.test(k) || k === 'gorev0') window.scrollTo(0, 0); setTask({ ok: false, help: false }); }, [k]);
  const save = (p) => saveSession({ ...s, ...p }), next = (p = {}) => save({ ...p, step: s.step + 1 });
  const trial = s.trials[num], setTrial = (p, go) => { const trials = s.trials.map((t, i) => (i === num ? { ...t, ...p } : t)); go ? next({ trials }) : save({ trials }); };
  const Btn = ({ children = 'Devam', ...p }) => <button className="b big main" style={{ alignSelf: 'flex-start' }} onClick={() => next()} {...p}>{children}</button>;
  const finishTask = (r) => next({ tasks: [...s.tasks.slice(0, num), { ...r, ms: r.ms ?? Math.round(performance.now() - t0.current) }] });
  const top = <><header className="top"><span className="logo"><Logo />YANKI-TR</span><div className="row sm"><span>{s.rehearsal ? 'Deneme' : s.code}</span>
    {ask ? <><span>Oturum durdurulsun mu? Kayıt silinmez.</span><button className="b" onClick={onExit}>Durdur</button><button className="b" onClick={() => setAsk(false)}>Vazgeç</button></> : <button className="b" onClick={() => setAsk(true)}>Oturumu durdur</button>}</div></header>
    <div className="prog" role="progressbar" aria-label="Oturum ilerlemesi" aria-valuenow={Math.round((s.step / (STEPS.length - 1)) * 100)}><div style={{ width: (s.step / (STEPS.length - 1)) * 100 + '%' }} /></div></>;

  if (/^gorev\d/.test(k)) {
    const T = TASKS[num];
    return <div className="test">{top}<div className="task"><p style={{ flex: '1 1 340px', fontSize: 19 }}><span className="med">Görev {num + 1} / {TASKS.length}.</span> {T.q}</p>
      {task.ok ? <div className="row"><span className="ok">Tamamlandı</span><button className="b" onClick={() => finishTask({ ok: true, help: task.help, ms: task.ms })}>{num + 1 < TASKS.length ? 'Sonraki görev' : 'Görevleri bitir'}</button></div>
        : <div className="row"><label className="chk" style={{ padding: 0 }}><input type="checkbox" checked={task.help} onChange={(e) => setTask({ ...task, help: e.target.checked })} />Yardım aldım</label><button className="b" onClick={() => finishTask({ ok: false, help: task.help })}>Yapamadım, geç</button></div>}</div>
      <Detail claim={CLAIM.scooter} start="d" bare onEvent={(e) => { if (!task.ok && T.hit(e)) setTask({ ...task, ok: true, ms: Math.round(performance.now() - t0.current) }); }} /></div>;
  }
  let body;
  if (k === 'hos') body = <><h1>Hoş geldiniz</h1><div className="col" style={{ gap: 14, maxWidth: '42em' }}><p>Dört haber iddiası göreceksiniz. İkisini klasik haber listesiyle, ikisini YANKI-TR haritasıyla inceleyeceksiniz. Her iddia için bir karar verecek ve kısa bir ölçek dolduracaksınız. Ardından beş kısa görev ve son bir anket var.</p><p>Burada sizi değil, siteyi deniyoruz. İddiaların bir kısmı yanlış veya eksik teyitli olabilir. İstediğiniz an ara verebilir ya da bırakabilirsiniz.</p></div><Btn>Başla</Btn></>;
  else if (k === 'dene') body = <><h1>Önce iki görünümü tanıyın</h1><p style={{ maxWidth: '42em' }}>Bu alıştırma kaydedilmez. İki görünüme de bakın, haberlere dokunup metinlerini açın.</p>
    <div className="seg">{Object.keys(COND).map((c) => <button key={c} className={'b' + (demo === c ? ' on' : '')} aria-pressed={demo === c} onClick={() => setDemo(c)}>{c === 'liste' ? 'Klasik liste' : 'YANKI-TR haritası'}</button>)}</div>
    <h2>{CLAIM.kar.text}</h2><Stim key={demo} claim={CLAIM.kar} cond={demo} /><div className="col" style={{ gap: 10 }}><p className="med">Vereceğiniz kararlar şunlardır:</p>{Object.keys(DEFS).map((d) => <p key={d}><span className="med">{VERDICT[d]}:</span> {DEFS[d]}</p>)}</div><Btn>Hazırım</Btn></>;
  else if (k.startsWith('bolum')) body = <><h1>{num ? 'İkinci bölüm' : 'Birinci bölüm'}: {COND[trial.cond]}</h1><p style={{ maxWidth: '42em' }}>Bu bölümde iki iddia var. “İddiayı göster” düğmesine bastığınızda süre başlar. Acele etmeyin, kararınızdan emin olunca kaydedin. {num ? 'Gerekirse şimdi ara verin.' : ''}</p><Btn>İddiayı göster</Btn></>;
  else if (k.startsWith('iddia')) body = <><p className="mut">{num + 1}. iddia / 4</p><h1>{CLAIM[trial.claim].text}</h1><Stim key={k} claim={CLAIM[trial.claim]} cond={trial.cond} />
    <div className="col" style={{ gap: 14, paddingTop: 12 }}><h2>Kararınız nedir?</h2><div className="pick">{Object.keys(DEFS).map((d) => <button key={d} aria-pressed={pick === d} onClick={() => setPick(d)}><b>{VERDICT[d]}</b><span>{DEFS[d]}</span></button>)}</div>
      <Btn disabled={!pick} onClick={() => setTrial({ decision: pick, correct: pick === GOLD[CLAIM[trial.claim].kind], ms: Math.round(performance.now() - t0.current) }, true)}>Kararımı kaydet</Btn></div></>;
  else if (k.startsWith('olcek')) { const n = trial.hgo.filter(Boolean).length; body = <><p className="mut">Az önce incelediğiniz iddia: {CLAIM[trial.claim].text}</p><h1>Haberleri nasıl buldunuz?</h1><Likert items={db.items.hgo} value={trial.hgo} onChange={(hgo) => setTrial({ hgo })} lead="Bu iddiaya ilişkin haberler…" />
    <div className="row"><Btn disabled={n < 9} /><span className="mut">{n} / 9 madde</span></div></>; }
  else if (k === 'gorevgiris') body = <><h1>Şimdi siteyi kullanın</h1><p style={{ maxWidth: '42em' }}>Beş kısa görev var. Görev, ekranın üstündeki sarı şeritte yazar. Doğru yere dokunduğunuzda “Tamamlandı” yazısı çıkar. Yapamadığınız görevi geçebilirsiniz.</p><Btn>Görevlere geç</Btn></>;
  else if (k === 'sus') { const n = s.sus.filter(Boolean).length; body = <><h1>Site hakkında ne düşünüyorsunuz?</h1><Likert items={db.items.sus} value={s.sus} onChange={(sus) => save({ sus })} /><div className="row"><Btn disabled={n < 10} /><span className="mut">{n} / 10 madde</span></div></>; }
  else if (k === 'bilgi') body = <><h1>İddiaların doğru durumu</h1><p style={{ maxWidth: '42em' }}>Gördüğünüz iddialar, haberler ve kurumlar bu araştırma için yazılmış kurgulardır. Hiçbiri gerçek bir olayı anlatmaz.</p>
    <div className="list">{s.trials.map((t) => { const c = CLAIM[t.claim]; return <div key={t.claim} className="row" style={{ borderTop: '1px solid var(--line)', padding: '18px 0', alignItems: 'baseline', gap: '4px 32px' }}><p style={{ flex: '1 1 340px', fontSize: 20 }}>{c.text}</p><p style={{ flex: '1 1 300px' }}><span className="med">{VERDICT[GOLD[c.kind]]}</span><br />{c.news.length} haber, {c.news.filter((x) => !x.gold).length} bağımsız kaynak</p></div>; })}</div><Btn onClick={() => next({ done: true })}>Oturumu bitir</Btn></>;
  else body = <><h1>Teşekkürler</h1><p style={{ maxWidth: '42em' }}>Oturum tamamlandı ve kaydedildi. Verilerinizin silinmesini isterseniz 7 gün içinde araştırmacıya {s.code} kodunu söylemeniz yeterli.</p><Btn onClick={onExit}>Araştırmacı ekranına dön</Btn></>;
  return <div className="test">{top}<main className="in">{body}</main></div>;
}
