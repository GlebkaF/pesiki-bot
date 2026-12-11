/** Event PvE (including Midway of Madness) must not affect regular-game stats.
 * DOTA_GAMEMODE_EVENT = 19; observed event runs also have lobby_type = 12.
 * Keep legacy rows with missing metadata and existing PvP modes, including Turbo.
 */
export function isStatsMatch(match: { game_mode?: number | null; lobby_type?: number | null }): boolean {
  return match.game_mode !== 19 && match.lobby_type !== 12;
}
