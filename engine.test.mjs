import { CLAIMS, GOLD, goldRoots } from '../src/data.js';
import { analyse, summary, wilcoxon, kappa, susScore } from '../src/engine.js';
let v = 0, r = 0, e = 0, N = 0, mis = 0, cl = 0;
for (const c of CLAIMS) {
  const a = analyse(c.text, c.news.map(({ gold, ...x }) => x));
  const ok = a.verdict === GOLD[c.kind], ro = a.roots.length === goldRoots(c); v += ok; r += ro;
  if (c.kind !== 'cok') { mis += a.verdict === 'teyit'; cl += a.classic === 'teyit'; }
  const bad = c.news.filter((x) => { N++; const hit = a.by[x.id].parent === x.gold; e += hit; return !hit; });
  console.log(ok ? 'OK ' : 'XX ', ro ? 'ok ' : 'KÖK', c.id.padEnd(10), a.verdict, a.nodes.map((n) => `${n.id}${n.parent ? '<' + n.parent + ':' + n.how : ''}(${n.kind})`).join(' '), bad.length ? ' | gold: ' + bad.map((b) => b.id + '<' + b.gold).join(',') : '');
}
console.log(`karar ${v}/20, kök sayısı ${r}/20, köken bağı ${e}/${N}, yanıltıcı teyit YANKI ${mis}/12, klasik ${cl}/12`);
console.log(wilcoxon([1, 2, -3, 4, 5, 6, 0, 2.5]), kappa([1, 0, 1, 1], [1, 0, 0, 1]), susScore([5, 1, 5, 1, 5, 1, 5, 1, 5, 1]), susScore(Array(10).fill(3)));
