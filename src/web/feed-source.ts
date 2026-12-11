import { fetchRecentMatches, savedRecentMatches } from '../opendota.js';

/** Bound the entire operation (queue, headers, body and storage), not only fetch headers. */
export async function fetchFeedPlayerMatches(accountId: number, days?: number, timeoutMs = 45_000) {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([
      fetchRecentMatches(accountId, days),
      new Promise<never>((_, reject) => {
        timer = setTimeout(() => reject(new Error(`Feed player ${accountId} timed out after ${timeoutMs}ms`)), timeoutMs);
      }),
    ]);
  } catch (error) {
    console.warn('[FEED] источник недоступен, использую сохранённые матчи:', (error as Error).message);
    return savedRecentMatches(accountId, days);
  } finally {
    clearTimeout(timer);
  }
}

/** Catch up after downtime instead of permanently losing games outside recent20. */
export function feedRecoveryDays(updatedAt?: number, now = Date.now()): number | undefined {
  if (updatedAt !== undefined && now - updatedAt < 86400_000) return undefined;
  return Math.min(32, Math.max(2, Math.ceil((now - (updatedAt ?? now - 7 * 86400_000)) / 86400_000) + 1));
}
