/* Розыгрыш: решение принимает только сервер, у всех одинаковый победитель. */
export type Giveaway = { status?: string; participants?: unknown[]; limit?: number; endsAt?: number };

export function secureIndex(n: number) {
  const max = Math.floor(0x100000000 / n) * n, b = new Uint32Array(1);
  do crypto.getRandomValues(b); while (b[0] >= max);
  return b[0] % n;
}
/** null — подводить итог рано или уже подведён. */
export function decideDraw(g: Giveaway, now = Date.now(), pick = secureIndex) {
  if (g.status !== "active") return null;
  const list = [...new Set((g.participants || []).filter((x): x is string => typeof x === "string" && !!x))];
  const full = list.length >= (Number(g.limit) || 10), timeout = !!g.endsAt && now >= Number(g.endsAt);
  if (!full && !timeout) return null;
  return { status: "ended", winner: list.length ? list[pick(list.length)] : null, draw: "server", endedAt: now };
}
