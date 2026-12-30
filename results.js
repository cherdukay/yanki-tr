import { CLAIM } from './data.js';
import { mean, median, sd, susScore, wilcoxon } from './engine.js';
export function results(sessions) {
  const S = sessions.filter((s) => s.done && !s.rehearsal), T = S.flatMap((s) => s.trials);
  const by = (c) => T.filter((t) => t.cond === c), sec = (a) => a.map((t) => t.ms / 1000);
  const cond = (c) => { const a = by(c), h = (k) => a.filter((t) => CLAIM[t.claim].kind === k).map((t) => mean(t.hgo)); return { n: a.length, acc: mean(a.map((t) => +t.correct)) * 100, time: mean(sec(a)), med: median(sec(a)), sd: sd(sec(a)), tek: mean(h('tek')), cok: mean(h('cok')) }; };
  const L = cond('liste'), H = cond('harita');
  const per = S.map((s) => { const g = (c, f) => mean(s.trials.filter((t) => t.cond === c).map(f)), gap = (c) => { const q = (k) => mean(s.trials.find((t) => t.cond === c && CLAIM[t.claim].kind === k).hgo); return q('cok') - q('tek'); };
    return { code: s.code, acc: g('harita', (t) => +t.correct) - g('liste', (t) => +t.correct), time: g('harita', (t) => t.ms) - g('liste', (t) => t.ms), gapL: gap('liste'), gapH: gap('harita'), sus: susScore(s.sus) }; });
  const tasks = S.flatMap((s) => s.tasks);
  const cut = ((L.time - H.time) / L.time) * 100;
  return { S, L, H, per, cut, gapL: L.cok - L.tek, gapH: H.cok - H.tek, task: mean(tasks.map((t) => +(t.ok && !t.help))) * 100, taskN: tasks.length, sus: mean(per.map((p) => p.sus)), susSd: sd(per.map((p) => p.sus)),
    wAcc: wilcoxon(per.map((p) => p.acc)), wTime: wilcoxon(per.map((p) => p.time)), wGap: wilcoxon(per.map((p) => p.gapH - p.gapL)) };
}
export function csv(sessions) {
  const S = sessions.filter((s) => !s.rehearsal), q = (x) => (x == null ? '' : typeof x === 'number' ? String(x).replace('.', ',') : `"${String(x).replace(/"/g, '""')}"`);
  const head = ['kod', 'grup', 'tarih', 'tamam', 'sira', 'iddia', 'kok_turu', 'kosul', 'karar', 'dogru', 'sure_sn', ...Array.from({ length: 9 }, (_, i) => 'hgo' + (i + 1)), 'hgo_ort', ...Array.from({ length: 5 }, (_, i) => 'gorev' + (i + 1)), ...Array.from({ length: 10 }, (_, i) => 'sus' + (i + 1)), 'sus_puan'];
  const rows = S.flatMap((s) => s.trials.map((t, i) => [s.code, s.group, s.date, s.done ? 1 : 0, i + 1, t.claim, CLAIM[t.claim].kind, t.cond, t.decision, t.decision ? +t.correct : null, t.ms ? Math.round(t.ms / 100) / 10 : null, ...Array.from({ length: 9 }, (_, j) => t.hgo[j] ?? null), t.hgo.filter(Boolean).length === 9 ? Math.round(mean(t.hgo) * 100) / 100 : null, ...Array.from({ length: 5 }, (_, j) => (s.tasks[j] ? (s.tasks[j].ok ? (s.tasks[j].help ? 'yardımla' : 'tamam') : 'yapamadı') : null)), ...Array.from({ length: 10 }, (_, j) => s.sus[j] ?? null), s.sus.filter(Boolean).length === 10 ? susScore(s.sus) : null]));
  return '\ufeff' + [head, ...rows].map((r) => r.map(q).join(';')).join('\r\n');
}
