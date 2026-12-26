interface Fees { card: number[]; bank: number[] | null; tiers: (number | null)[][] }

/** What a church pays in one month, or null when the service does not state that rate. */
export function monthly(s: Fees, by: 'card' | 'bank', gifts: number, size: number) {
  const rate = s[by];
  if (!rate) return null;
  // Tiers run from smallest to largest. A null limit means no limit.
  const plan = s.tiers.find(([limit]) => limit === null || gifts <= limit)![1]!;
  const fees = gifts * ((size * rate[0]) / 100 + rate[1]);
  return { plan, fees, total: plan + fees };
}
