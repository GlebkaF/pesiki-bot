import assert from 'node:assert/strict';
import { mkdtempSync, rmSync, writeFileSync, readFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
const dir = mkdtempSync(path.join(os.tmpdir(), 'feed-source-'));
process.env.DATA_DIR = dir;
process.env.APM_DB_PATH = path.join(dir, 'stats.sqlite');
process.env.HTTP_PROXY = '';
process.env.HTTPS_PROXY = '';
const originalFetch = globalThis.fetch;
let hanging = true;
let response: unknown[] = [];
const urls: string[] = [];
globalThis.fetch = async input => {
  urls.push(String(input));
  if (hanging) return new Promise<Response>(() => {});
  return new Response(JSON.stringify(response));
};
const { fetchFeedPlayerMatches, feedRecoveryDays } = await import('./web/feed-source.js');
const { getApmStore } = await import('./apm-store.js');
const { PLAYERS } = await import('./config.js');
const store = getApmStore();
const now = Date.now();
const regular = { match_id: 1, start_time: Math.floor(now / 1000) - 8 * 86400, duration: 1200,
  hero_id: 25, player_slot: 0, radiant_win: true, kills: 5, deaths: 2, assists: 8, game_mode: 23, lobby_type: 0 };
try {
  store.saveResults(111, [regular, { ...regular, match_id: 2, game_mode: 19, lobby_type: 12 }]);
  assert.deepEqual((await fetchFeedPlayerMatches(111, undefined, 20)).map(m => m.match_id), [1], 'a hung request releases the feed and uses filtered saved data');
  hanging = false;
  response = [regular];
  assert.deepEqual((await fetchFeedPlayerMatches(222, undefined, 3000)).map(m => m.match_id), [1], 'next player can still be fetched after a hung request');
  assert.equal(feedRecoveryDays(now - 5 * 86400_000, now), 6);
  assert.equal(feedRecoveryDays(now - 600_000, now), undefined);
  assert.equal(feedRecoveryDays(now - 90 * 86400_000, now), 32);
  assert.equal(feedRecoveryDays(undefined, now), 8);

  // End-to-end recovery: retain old PvP history, remove cached events, recover >12 games.
  const old = { matchId: 1, startTime: regular.start_time, duration: 1200, win: true, ours: [] };
  writeFileSync(path.join(dir, 'feed.json'), JSON.stringify({ updatedAt: now - 5 * 86400_000,
    matches: [old, { ...old, matchId: 2 }] }));
  store.saveResults(PLAYERS[0].steamId, [{ ...regular, match_id: 2, game_mode: 19, lobby_type: 12 }]);
  response = Array.from({ length: 15 }, (_, i) => ({ ...regular, match_id: 100 + i }));
  const { rebuildFeed } = await import('./web/feed.js');
  const first = rebuildFeed();
  assert.equal(rebuildFeed(), first, 'concurrent refresh requests share one operation');
  const recovered = await first;
  assert.equal(recovered.length, 16, 'all catch-up matches survive the normal twelve-game display limit');
  assert.ok(!recovered.some(m => m.matchId === 2), 'old event cannot reappear from disk cache');
  assert.ok(urls.some(u => Number(new URL(u).searchParams.get('date')) >= 6), 'missed period is requested from API');
  assert.ok(JSON.parse(readFileSync(path.join(dir, 'feed.json'), 'utf8')).updatedAt >= now);
  assert.notEqual(rebuildFeed(), first, 'completed refresh releases the shared task');
  await rebuildFeed();
  console.log('Feed tests passed: hung request recovery, offline event filter, catch-up window, cache cleanup and repeat refresh');
} finally {
  store.close();
  globalThis.fetch = originalFetch;
  rmSync(dir, { recursive: true, force: true });
}
