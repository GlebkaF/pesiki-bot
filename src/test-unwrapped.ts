import assert from "node:assert/strict";
import type { ProfileMatch } from "./player-profile.js";
import { yearReview } from "./unwrapped.js";

const january = Date.parse("2025-12-31T21:00:00Z") / 1000;
const february = Date.parse("2026-01-31T21:00:00Z") / 1000;
const nextYear = Date.parse("2026-12-31T21:00:00Z") / 1000;

function match(id: number, start: number | null): ProfileMatch {
  return { id, start, duration: 1800, hero: "Lion", win: null, teammates: [] };
}

const outside = [match(1, january - 1), match(2, nextYear), match(3, null)];
const empty = yearReview([{ account: 1, matches: outside }, { account: 2, matches: [] }]);
assert.equal(empty.games, 0);
assert.equal(empty.seconds, 0);
assert.deepEqual(empty.months, Array(12).fill(0));
assert.deepEqual(empty.regulars, []);
assert.deepEqual(empty.guests, []);
assert.deepEqual(empty.awards, []);

const shared = match(4, february);
const calendar = yearReview([
  { account: 1, matches: [...outside, { ...shared, win: true }, match(5, january)] },
  { account: 2, matches: [match(6, nextYear - 1), { ...shared, win: false }, match(7, february - 1)] },
]);
assert.equal(calendar.games, 4);
assert.equal(calendar.seconds, 4 * 1800);
assert.equal(calendar.first, january);
assert.equal(calendar.last, nextYear - 1);
assert.deepEqual(calendar.months, [2, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1]);
assert.deepEqual(calendar.guests.map(p => p.games).sort(), [2, 3]);
assert.deepEqual(calendar.awards, []);

function profile(account: number, games: number, known: number, wins: number, deaths: number) {
  const matches = Array.from({ length: games }, (_, i) => {
    const id = 100 * account + i;
    const row = match(id, january + id * 3600);
    if (i < known) {
      row.win = i < wins;
      row.kda = [1, deaths, 4];
    }
    return row;
  });
  return { account, matches };
}

// 29 complete games cannot win a rate award, even with extra unscored matches.
// A missing scoreboard must not dilute the averages for an eligible player.
const year = yearReview([
  profile(1, 29, 29, 29, 22),
  profile(2, 30, 29, 29, 21),
  profile(3, 30, 30, 20, 7),
  profile(4, 33, 30, 20, 7),
  profile(5, 33, 33, 19, 5),
]);
assert.deepEqual(year.guests.map(p => p.account), [1]);
assert.deepEqual(year.regulars.map(p => p.account).sort(), [2, 3, 4, 5]);

function winners(title: string) {
  const award = year.awards.find(a => a.title === title);
  assert.ok(award, title);
  return award.winners.map(p => p.account).sort();
}

assert.deepEqual(winners("Фидер года"), [3, 4]);
assert.deepEqual(winners("Тащер года"), [3, 4]);
assert.deepEqual(winners("Задрот года"), [4, 5]);
assert.ok(year.awards.every(a => a.winners.every(p => p.games >= 30)));

const unscored = yearReview([profile(6, 30, 0, 0, 0)]);
assert.equal(unscored.regulars.length, 1);
assert.ok(!unscored.awards.some(a => ["Фидер года", "Тащер года"].includes(a.title)));
console.log("Unwrapped 2026: Moscow dates, shared games, eligibility, missing data and ties passed.");
