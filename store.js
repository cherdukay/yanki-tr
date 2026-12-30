import { useSyncExternalStore } from 'react';
import { HGO, SUS } from './data.js';
// Bütün kayıtlar yalnızca bu tarayıcıda (localStorage) tutulur, hiçbir yere gönderilmez.
const KEY = 'yanki-tr-v1';
const blank = { sessions: [], own: [], ratings: {}, draft: null, coder: { name: '', labels: {} }, items: { hgo: HGO, sus: SUS, official: false } };
let ok = true, db = blank;
try { const raw = localStorage.getItem(KEY); if (raw) db = { ...blank, ...JSON.parse(raw) }; localStorage.setItem(KEY + '-t', '1'); localStorage.removeItem(KEY + '-t'); } catch { ok = false; }
const subs = new Set();
export const persistent = () => ok;
export const get = () => db;
export function set(patch) {
  db = { ...db, ...(typeof patch === 'function' ? patch(db) : patch) };
  try { localStorage.setItem(KEY, JSON.stringify(db)); } catch { ok = false; }
  subs.forEach((f) => f());
}
export const useDb = () => useSyncExternalStore((f) => (subs.add(f), () => subs.delete(f)), get);
export const saveSession = (s) => set((d) => ({ sessions: d.sessions.some((x) => x.id === s.id) ? d.sessions.map((x) => (x.id === s.id ? s : x)) : [...d.sessions, s] }));
