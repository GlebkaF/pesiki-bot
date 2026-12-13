import { minGames, yearReview } from "../unwrapped.js";
import { dossiers } from "../unwrapped-dossier.js";
import { playerAvatarUrl } from "../player-avatars.js";
import type { PlayerProfile } from "../player-profile.js";
import { esc } from "./render.js";
import { yearStyle } from "./unwrapped-style.js";
import { yearScript } from "./unwrapped-script.js";

const remarks: Record<string,string> = {
  "Тащер года": "Проходит по делу о хищении чужого рейтинга.",
  "Фидер года": "Обвиняется в финансировании противника.",
  "Задрот года": "«Ещё одну» суд признал отягчающим обстоятельством.",
  "Ночной волк": "Алиби «я спал» опровергнуто журналом матчей.",
  "Соучастник": "Лично не добивал. Просто придерживал.",
  "Коллекционер побед": "Победы изъяты в особо крупном размере.",
  "Серийный победитель": "Почерк один и тот же. Каждый раз падает чужой трон.",
  "Главный пособник": "Список соучастников не поместился в протокол.",
  "На все лапы": "Следствие устало сверять фотороботы.",
  "Однолюб": "Свидетели опознали по пику.",
  "Последний автобус": "Срок отсидел прямо в матче.",
  "Без права на ответ": "Список потерпевших к делу подшит отдельным томом."
};

type Year = ReturnType<typeof yearReview>;
const months = "янв фев мар апр май июн июл авг сен окт ноя дек".split(" ");
const date = (time: number) => new Date(time * 1000).toLocaleDateString("ru-RU", {
  timeZone: "Europe/Moscow", day: "numeric", month: "long",
});

function evidence(text: string) {
  return esc(text).replace(/№(\d{8,})/g, '<a href="/match/$1">№$1</a>');
}

function sheet(p: Year["regulars"][number], index: number, file: ReturnType<typeof dossiers>[number]) {
  const avatar = playerAvatarUrl(p.account);
  const rate = p.known ? Math.round(100 * p.wins / p.known) + "%" : "—";
  return `<div class="sheet" id="p${p.account}" ${index ? "hidden" : ""}>
    <div class="identity">
      ${avatar ? `<img src="${esc(avatar)}" alt="" width="80" height="80">` : ""}
      <h2>${esc(p.name)}</h2>
    </div>
    ${p.favorite ? `<div class="tag red">Любимый герой · ${esc(p.favorite[0])} × ${p.favorite[1]}</div>` : ""}
    <div class="stats">
      <div><strong>${p.games}</strong>матчей</div>
      <div><strong>${rate}</strong>побед</div>
      <div><strong>${Math.round(p.seconds / 3600)}</strong>часов</div>
    </div>
    <p>Побед — ${p.wins}, поражений — ${p.losses}. Лучшая серия побед — ${p.bestStreak}.</p>
    ${p.scored ? `<p>У / С / А · ${p.kills} / ${p.deaths} / ${p.assists} по ${p.scored} табло</p>` : ""}
    <p><b>Обвинение.</b> ${esc(file.story)}</p>
    <p><b>Улика.</b> ${evidence(file.proof)}.</p>
    <p><b>В защиту.</b> ${evidence(file.defense)}.</p>
    <button class="sentence">Огласить приговор</button>
    <div hidden aria-live="polite"><span class="ruling">Виновен</span><p>${esc(file.end)}</p></div>
    <p>${p.record ? `<a href="/match/${p.record.id}">Рекорд убийств · ${p.record.kda![0]}</a> · ` : ""}
    ${p.longest ? `<a href="/match/${p.longest.id}">Самая долгая катка</a> · ` : ""}
    <a href="/player/${p.account}">Профиль</a></p>
  </div>`;
}

function prizes(year: Year) {
  if (!year.awards.length) return "";
  return `<section id="awards">
    <div class="tag red">Сводка за 2026 год</div>
    <h2>Особо отличились</h2>
    <p>Рассекреть имя в карточке, затем нажми на него, чтобы открыть дело.</p>
    <div class="grid">${year.awards.map(a => `<div class="prize">
      <button aria-expanded="false">
        <span class="title">${esc(a.title)}</span>
        <b>${esc(a.proof)}</b><small>${esc(remarks[a.title] ?? "")}</small>
        <span class="secret">ЗАСЕКРЕЧЕНО</span>
      </button>
      <div class="winners" hidden>${a.winners.map(p =>
        `<a class="winner" href="#p${p.account}">${esc(p.name)}</a>`).join("")}</div>
    </div>`).join("")}</div>
    <details><summary>Как выдаём титулы</summary>
      <p>В зачёте игроки от ${minGames} матчей. Для средних и долей нужно минимум ${minGames} матчей с известным показателем. При равенстве титул получают все лидеры.</p>
      <p>«Тащер» побеждает по винрейту, «Фидер» — по среднему числу смертей. Ночные катки стартуют с 00 до 06 по Москве. Неизвестный исход прерывает подтверждённую серию побед.</p>
    </details>
  </section>`;
}

function files(year: Year) {
  if (!year.regulars.length) return "";
  const cases = dossiers(year.regulars);
  return `<article id="file">
    <div class="bar"><div class="picker"><select id="player" aria-label="Игрок">
      ${year.regulars.map(p => `<option value="p${p.account}">${esc(p.name)}</option>`).join("")}
    </select></div>
    <button id="next" ${year.regulars.length === 1 ? "hidden" : ""}>Следующее дело</button></div>
    ${year.regulars.map((p, i) => sheet(p, i, cases[i])).join("")}
    <a href="#awards">Вернуться к уликам</a>
  </article>`;
}

export function renderUnwrapped(profiles: PlayerProfile[]) {
  const year = yearReview(profiles);
  const peak = Math.max(1, ...year.months);
  return `<!doctype html><html lang="ru"><head><meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Дело № 2026 · Пёсики Unwrapped</title>
    <style>${yearStyle}</style></head><body>
    <nav><a href="/">ПЁСИКИ / Матчи</a><a href="/players">Игроки</a></nav>
    <main><section id="folder"><div class="cover"><div>
      <div class="tag">Отдел по борьбе с недосыпом</div>
      <h1>ДЕЛО<br><span>№ 2026</span></h1>
      <p>${year.games ? "У всех одно и то же алиби — «Я только на одну»." : "В базе пока нет матчей за 2026 год."}</p>
      ${year.awards.length ? '<a class="cta" href="#awards">Изучить улики</a> <a class="cta" href="#file">Найти себя</a>' : ""}
    </div>
    <div class="photo"><canvas></canvas><div class="caption">СЛЕДОВАТЕЛЬ • ПЁС</div></div></div>
    <div class="stats"><div><strong>${year.games}</strong>матчей</div>
      <div><strong>${Math.round(year.seconds / 3600)}</strong>часов</div>
      <div><strong>${year.regulars.length + year.guests.length}</strong>игроков</div>
    </div></section>
    ${year.games ? `<section><div class="tag red">Хронология</div><h2>Когда мы вообще спали?</h2>
      <div class="months">${year.months.map((n,i) => `<div class="${n === peak ? "peak" : ""}">
        ${n || "—"}<i style="height:${Math.round(90*n/peak)}px"></i>${months[i]}</div>`).join("")}</div>
      Матчи в базе с ${date(year.first)} по ${date(year.last)} 2026 года, МСК. Общие катки считаем один раз.
      <p>Итоги по сохранённым матчам. История может быть неполной. Прочерк означает, что за месяц нет записей.</p>
    </section>` : ""}
    ${prizes(year)}${files(year)}
    ${year.guests.length ? `<footer><b>Они тоже бывали</b>
      <p>${year.guests.map(p => `${esc(p.name)} × ${p.games}`).join("　/　")}</p></footer>` : ""}
    </main><script>${yearScript}</script></body></html>`;
}
