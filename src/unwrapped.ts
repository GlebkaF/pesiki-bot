import { ALL_PLAYERS } from "./config.js";
import type { PlayerProfile, ProfileMatch } from "./player-profile.js";

const yearStart = Date.parse("2026-01-01T00:00:00+03:00") / 1000;
const yearEnd = Date.parse("2027-01-01T00:00:00+03:00") / 1000;
export const minGames = 30;
const moscowTime = (seconds: number) => new Date((seconds + 3 * 3600) * 1000);

type DatedMatch = ProfileMatch & { start: number };

function summarize(account: number, matches: DatedMatch[]) {
  const heroes = new Map<string, number>();
  let wins = 0, losses = 0, seconds = 0, nightGames = 0;
  let streak = 0, bestStreak = 0, heroGames = 0;
  let kills = 0, deaths = 0, assists = 0, scored = 0;
  let longest: ProfileMatch | undefined;
  let record: ProfileMatch | undefined;
  let assistRecord: ProfileMatch | undefined;

  for (const match of matches) {
    if (match.duration > 0) {
      seconds += match.duration;
      if (!longest || match.duration > longest.duration) longest = match;
    }
    if (moscowTime(match.start).getUTCHours() < 6) nightGames++;
    if (match.win === true) wins++;
    if (match.win === false) losses++;
    // An unknown outcome breaks a confirmed winning streak.
    streak = match.win ? streak + 1 : 0;
    bestStreak = Math.max(streak, bestStreak);

    if (match.hero && match.hero !== "Неизвестный герой") {
      heroes.set(match.hero, (heroes.get(match.hero) ?? 0) + 1);
      heroGames++;
    }
    if (!match.kda?.every(Number.isFinite)) continue;
    scored++;
    kills += match.kda[0];
    deaths += match.kda[1];
    assists += match.kda[2];
    if (match.kda[0] > (record?.kda?.[0] ?? -1)) record = match;
    if (match.kda[2] > (assistRecord?.kda?.[2] ?? -1)) assistRecord = match;
  }
  const favorite = [...heroes].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).at(0);
  return {
    account, name: ALL_PLAYERS.find(p => p.steamId === account)?.dotaName ?? String(account),
    games: matches.length, wins, losses, known: wins + losses, seconds, bestStreak, nightGames,
    favorite, heroGames, variety: heroes.size, longest, record, assistRecord, scored, kills, deaths, assists,
  };
}

type Summary = ReturnType<typeof summarize>;
type Category = {
  title: string;
  score: (player: Summary) => number;
  proof: (value: number) => string;
};

const average = (sum: number, count: number) => count >= minGames ? sum / count : 0;
const decimal = (n: number) => n.toLocaleString("ru-RU", { maximumFractionDigits: 2 });
const categories: Category[] = [
  {
    title: "Тащер года", score: p => average(p.wins, p.known),
    proof: n => "Лучший винрейт · " + decimal(n * 100) + "%",
  },
  {
    title: "Фидер года", score: p => average(p.deaths, p.scored),
    proof: n => "Смертей за игру · " + decimal(n),
  },
  { title: "Задрот года", score: p => p.games, proof: n => "Матчей за год · " + n },
  { title: "Ночной волк", score: p => p.nightGames, proof: n => "Ночных каток · " + n },
  {
    title: "Соучастник", score: p => average(p.assists, p.scored),
    proof: n => "Ассистов за игру · " + decimal(n),
  },
  { title: "Коллекционер побед", score: p => p.wins, proof: n => "Побед за год · " + n },
  { title: "Серийный победитель", score: p => p.bestStreak, proof: n => "Побед подряд · " + n },
  {
    title: "Главный пособник", score: p => p.assistRecord?.kda?.[2] ?? 0,
    proof: n => "Рекорд ассистов за матч · " + n,
  },
  { title: "На все лапы", score: p => p.variety, proof: n => "Разных героев · " + n },
  {
    title: "Однолюб", score: p => average(p.favorite?.[1] ?? 0, p.heroGames),
    proof: n => decimal(n * 100) + "% игр на одном герое",
  },
  {
    title: "Последний автобус", score: p => p.longest?.duration ?? 0,
    proof: n => "Самый долгий матч · " + Math.floor(n / 60) + " мин " + Math.floor(n % 60) + " с",
  },
  {
    title: "Без права на ответ", score: p => p.record?.kda?.[0] ?? 0,
    proof: n => "Рекорд убийств за матч · " + n,
  },
];

export function yearReview(profiles: Pick<PlayerProfile, "account" | "matches">[]) {
  const unique = new Map<number, DatedMatch>();
  const players: Summary[] = [];
  for (const profile of profiles) {
    const matches = profile.matches.filter((m): m is DatedMatch =>
      m.start !== null && m.start >= yearStart && m.start < yearEnd
    ).sort((a, b) => a.start - b.start || a.id - b.id);
    if (!matches.length) continue;
    for (const match of matches) {
      const current = unique.get(match.id);
      if (!current || !current.duration) unique.set(match.id, match);
    }
    players.push(summarize(profile.account, matches));
  }
  players.sort((a, b) => b.games - a.games || a.account - b.account);
  const regulars = players.filter(p => p.games >= minGames);
  const guests = players.filter(p => p.games < minGames);
  const awards = categories.flatMap(({ title, score, proof }) => {
    const best = Math.max(0, ...regulars.map(score));
    if (best === 0) return [];
    return [{ title, proof: proof(best), winners: regulars.filter(p => score(p) === best) }];
  });

  const months = Array<number>(12).fill(0);
  let seconds = 0, first = 0, last = 0;
  for (const match of unique.values()) {
    if (match.duration > 0) seconds += match.duration;
    first = first ? Math.min(first, match.start) : match.start;
    last = Math.max(last, match.start);
    months[moscowTime(match.start).getUTCMonth()]++;
  }
  return { games: unique.size, seconds, first, last, months, regulars, guests, awards };
}
