// Local simulation: Kanzler vs 4 deterministic reference bots.
// Each duel = same 30-order sequence played twice with seats swapped
// (seat 0 wins ties). Run: node simulate.mjs [duelsPerOpponent]
import { kanzlerBid } from './strategy.mjs';

function rng(seed) { // mulberry32, deterministic
  let a = seed >>> 0;
  return () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
function genOrders(seed) {
  const r = rng(seed); const orders = [];
  for (let i = 0; i < 30; i++) orders.push({ size: 1 + Math.floor(r() * 5), ceiling: 8 + Math.floor(r() * 21) });
  return orders;
}
const clampBid = (bid, s) => {
  const cost = 3 * s.size;
  if (bid == null || s.capacityLeft < s.size || s.ceiling <= cost) return null;
  bid = Math.round(bid);
  return bid > cost && bid <= s.ceiling ? bid : null;
};
// Reference bots per brief examples
const bots = {
  Sprint: s => clampBid(3 * s.size + 1, s),                                   // win volume
  Marge: s => clampBid(Math.floor(s.ceiling * 0.92), s),                       // margin
  Taktik: s => { const c = 3 * s.size; if (s.capacityLeft < s.size) return null;
    const frac = s.ordersLeft <= 5 ? 0.55 : 0.78; return clampBid(Math.max(c + 1, Math.floor(s.ceiling * frac)), s); },
  'Zufall-fix': s => { const r = rng(s.seed * 7919 + s.orderIndex * 104729 + s.seat * 31);
    const c = 3 * s.size; if (s.ceiling <= c) return null;
    return clampBid(c + 1 + Math.floor(r() * (s.ceiling - c)), s); },
  Kanzler: s => kanzlerBid(s),
};

function playHalf(orders, botA, botB, seed) { // A = seat 0 (tie priority)
  let capA = 24, capB = 24, scoreA = 0, scoreB = 0; const log = [];
  orders.forEach((o, i) => {
    const base = { orderIndex: i, ordersLeft: 30 - i, size: o.size, ceiling: o.ceiling, seed };
    const bidA = clampBid(botA({ ...base, capacityLeft: capA, opponentCapacityLeft: capB, seat: 0 }), { ...o, capacityLeft: capA });
    const bidB = clampBid(botB({ ...base, capacityLeft: capB, opponentCapacityLeft: capA, seat: 1 }), { ...o, capacityLeft: capB });
    let winner = null;
    if (bidA != null && (bidB == null || bidA <= bidB)) winner = 'A';
    else if (bidB != null) winner = 'B';
    if (winner === 'A') { capA -= o.size; scoreA += bidA - 3 * o.size; }
    if (winner === 'B') { capB -= o.size; scoreB += bidB - 3 * o.size; }
    log.push({ i, ...o, bidA, bidB, winner, capA, capB, scoreA, scoreB });
  });
  return { scoreA, scoreB, log };
}
function duel(seed, nameA, nameB) {
  const orders = genOrders(seed);
  const h1 = playHalf(orders, bots[nameA], bots[nameB], seed);
  const h2 = playHalf(orders, bots[nameB], bots[nameA], seed); // seats swapped
  const totalA = h1.scoreA + h2.scoreB, totalB = h1.scoreB + h2.scoreA;
  return { totalA, totalB };
}

const N = Number(process.argv[2] || 2000);
let grandW = 0, grandD = 0, grandL = 0;
console.log(`BotArena simulation: Kanzler vs reference bots, ${N} duels each (each duel = 60 orders, seats swapped)`);
for (const opp of ['Sprint', 'Marge', 'Taktik', 'Zufall-fix']) {
  let w = 0, d = 0, l = 0, sumA = 0, sumB = 0;
  for (let seed = 1; seed <= N; seed++) {
    const { totalA, totalB } = duel(seed, 'Kanzler', opp);
    sumA += totalA; sumB += totalB;
    if (totalA > totalB) w++; else if (totalA === totalB) d++; else l++;
  }
  grandW += w; grandD += d; grandL += l;
  console.log(`vs ${opp.padEnd(11)} W ${w}  D ${d}  L ${l}  win ${(100 * w / N).toFixed(1)}%  avg score Kanzler ${(sumA / N).toFixed(1)} : ${(sumB / N).toFixed(1)}`);
}
// Mirror match sanity (should be ~all draws: identical bots, seats swapped)
let mw = 0, md = 0, ml = 0;
for (let seed = 1; seed <= 200; seed++) { const { totalA, totalB } = duel(seed, 'Kanzler', 'Kanzler'); if (totalA > totalB) mw++; else if (totalA === totalB) md++; else ml++; }
console.log(`mirror Kanzler vs Kanzler (200 duels): W ${mw} D ${md} L ${ml}`);
const total = grandW + grandD + grandL;
console.log(`TOTAL vs field: W ${grandW} D ${grandD} L ${grandL}  win ${(100 * grandW / total).toFixed(1)}%  unbeaten ${(100 * (grandW + grandD) / total).toFixed(1)}%`);
