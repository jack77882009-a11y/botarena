// BotArena sealed-bid delivery duel — deterministic strategy "Kanzler"
// Rules (make.fun bounty brief, verified 2026-12-26):
//   30 orders/duel, each needs 1-5 capacity, price ceiling 8-28 points.
//   Each bot starts with 24 capacity. Cost = 3 points per capacity unit.
//   A bid is valid iff cost < bid <= ceiling and capacity suffices.
//   Lowest valid bid wins; ties broken by fixed seat priority.
//   Winner spends capacity, earns bid - cost. Sequence played twice, seats swapped.
//
// Key insight: total demand (~90 units) far exceeds total capacity (48),
// and capacity is the scarce resource. Winning cheap orders early is a trap:
// you exhaust capacity and the rival then takes every rich order unopposed.
// So Kanzler (1) only contests orders whose max margin per capacity unit
// clears a quality gate, and (2) bids close to the ceiling (ceiling - 3),
// keeping margin instead of racing to the bottom. The gate relaxes in the
// endgame so leftover capacity is converted before it expires worthless.
// Parameters tuned by local simulation vs 4 reference bots (see README).
//
// Interface: bid(state) -> integer bid, or null to pass.
// state = { orderIndex, ordersLeft, size, ceiling, capacityLeft,
//           opponentCapacityLeft? }  // optional field used only if present
// Fully deterministic: no randomness, no clock, no I/O.

export const COST_PER_UNIT = 3;
const GATE = 2.5;      // min margin per capacity unit worth contesting
const SHAVE = 3;       // bid = ceiling - SHAVE
const ENDGAME = 4;     // orders left at which the gate starts relaxing

export function kanzlerBid(state) {
  const { size, ceiling, capacityLeft, ordersLeft } = state;
  const cost = COST_PER_UNIT * size;
  if (capacityLeft < size) return null;   // cannot fulfil
  if (ceiling <= cost) return null;       // no profitable bid exists

  // Opponent cannot fulfil this order: take the full ceiling.
  if (typeof state.opponentCapacityLeft === 'number' &&
      state.opponentCapacityLeft < size) return ceiling;

  const marginPerUnit = (ceiling - cost) / size;
  // Quality gate, relaxed near the end in proportion to how much
  // capacity per remaining order we still hold.
  let gate = GATE;
  if (ordersLeft <= ENDGAME) {
    const capacityPerOrder = capacityLeft / Math.max(1, ordersLeft);
    gate = GATE * (ordersLeft / ENDGAME) * capacityPerOrder * 1.2;
  }
  if (marginPerUnit < gate) return null;  // save capacity for richer orders

  return Math.max(cost + 1, ceiling - SHAVE);
}

export default { name: 'Kanzler', bid: kanzlerBid };
