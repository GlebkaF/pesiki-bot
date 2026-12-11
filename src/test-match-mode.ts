import assert from 'node:assert/strict';
import { mkdtempSync, rmSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import Database from 'better-sqlite3';
import { isStatsMatch } from './match-mode.js';
import { calculateStats } from './stats.js';
import type { RecentMatch } from './opendota.js';
import type { ParsedMatch } from './replay.js';

const dir = mkdtempSync(path.join(os.tmpdir(), 'match-mode-'));
process.env.APM_DB_PATH = path.join(dir, 'stats.sqlite');
process.env.HTTP_PROXY = '';
process.env.HTTPS_PROXY = '';
const originalFetch = globalThis.fetch;
const now = Math.floor(Date.now() / 1000);
const regular: RecentMatch = { match_id: 1, start_time: now, duration: 1800,
  hero_id: 25, player_slot: 0, radiant_win: false, kills: 5, deaths: 3, assists: 10,
  game_mode: 23, lobby_type: 0 };
// Actual event identifiers observed in match 9124370163; a win exposes WR farming.
const event: RecentMatch = { ...regular, match_id: 9124370163, game_mode: 19,
  lobby_type: 12, radiant_win: true, kills: 0, deaths: 5, assists: 0 };
let response: RecentMatch[] = [event, regular];
let offline = false;
let calls = 0;
globalThis.fetch = async () => {
  calls++;
  if (offline) throw new Error('offline mock');
  return new Response(JSON.stringify(response));
};
const { getApmStore } = await import('./apm-store.js');
const { fetchRecentMatches, savedRecentMatches } = await import('./opendota.js');
const { buildProfile } = await import('./player-profile.js');
const store = getApmStore();
try {
  assert.equal(isStatsMatch({ game_mode: 19 }), false);
  assert.equal(isStatsMatch({ lobby_type: 12 }), false);
  for (const game_mode of [1, 4, 18, 22, 23, undefined]) assert.equal(isStatsMatch({ game_mode }), true);
  const stats = calculateStats(111, 'Player', [event, regular]);
  assert.deepEqual([stats.totalMatches, stats.wins, stats.losses, stats.winRate, stats.totalKills], [1, 0, 1, 0, 5]);
  assert.equal(stats.heroes.length, 1);
  assert.deepEqual((await fetchRecentMatches(111)).map(m => m.match_id), [1]);
  const beforeCache = calls;
  assert.deepEqual((await fetchRecentMatches(111)).map(m => m.match_id), [1]);
  assert.equal(calls, beforeCache);
  assert.equal(store.results(111).length, 2, 'raw event data remains stored');
  assert.deepEqual(buildProfile(store, 111, 'all').matches.map(m => m.id), [1]);
  assert.deepEqual((await fetchRecentMatches(111, 8)).map(m => m.match_id), [1], 'weekly endpoint also filtered');

  // An event completed in a replay must not be appended to a cached API list.
  store.saveResults(111, [{ ...event, match_id: 3, start_time: now + 1 }], 'replay-scoreboard');
  assert.deepEqual((await fetchRecentMatches(111)).map(m => m.match_id), [1]);
  // Metadata learned after caching still filters a thin response.
  response = [{ ...regular, match_id: 4, game_mode: undefined, lobby_type: undefined }];
  assert.equal((await fetchRecentMatches(222)).length, 1);
  store.saveResults(222, [{ ...event, match_id: 4 }]);
  assert.deepEqual(await fetchRecentMatches(222), []);

  // Older compact rows recover mode from a saved API snapshot.
  store.saveResults(333, [{ ...regular, match_id: 5, game_mode: undefined, lobby_type: undefined }]);
  store.saveMatchApi({ match_id: 5, start_time: now, duration: 1800, radiant_win: true,
    radiant_score: 0, dire_score: 0, game_mode: 19, lobby_type: 12,
    players: [{ account_id: 333, player_slot: 0, hero_id: 25, kills: 0, deaths: 5, assists: 0 }] });
  assert.deepEqual(savedRecentMatches(333), []);

  const replay = { match_id: 6, start_time: now, duration_min: 30, winner: 'radiant', game_mode: 'mode_19',
    players: [{ steam_id: String(76561197960265728n + 555n), hero: 'lina', team: 'radiant',
      replay_scoreboard: { version: 'player-resource-v1', source: 'CDOTA_PlayerResource',
        resource_slot: 0, team_slot: 0, hero_id: 25, kills: 0, deaths: 5, assists: 0,
        complete: true, end_state_observed: true } }] } as ParsedMatch;
  store.saveReplay(replay);
  assert.equal(store.results(555)[0].game_mode, 19, 'new replay projections retain mode');
  const legacyDb = new Database(process.env.APM_DB_PATH!);
  legacyDb.prepare("UPDATE player_match_results SET payload_json=json_remove(payload_json,'$.game_mode') WHERE match_id=6").run();
  legacyDb.close();
  assert.equal(store.results(555)[0].game_mode, 19, 'legacy compact rows recover mode from replay');
  assert.deepEqual(savedRecentMatches(555), []);
  assert.equal(buildProfile(store, 555, 'all').known, 0);

  // Filter before applying the local twenty-match limit.
  store.saveResults(444, Array.from({ length: 25 }, (_, i) => ({ ...event, match_id: 100 + i, start_time: now + i })));
  store.saveResults(444, [regular]);
  assert.deepEqual(savedRecentMatches(444).map(m => m.match_id), [1]);
  offline = true;
  assert.deepEqual((await fetchRecentMatches(444)).map(m => m.match_id), [1]);
  assert.deepEqual(await fetchRecentMatches(333), [], 'event-only offline history is empty, not an API error');
  assert.deepEqual((await fetchRecentMatches(111, undefined, true)).map(m => m.match_id), [1]);
  console.log('Event exclusion passed: stats, API, cache, replay merge, saved metadata, profile, offline fallback');
} finally {
  store.close();
  globalThis.fetch = originalFetch;
  rmSync(dir, { recursive: true, force: true });
}
