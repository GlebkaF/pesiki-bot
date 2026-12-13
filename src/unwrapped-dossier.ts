import { minGames, type yearReview } from "./unwrapped.js";

type Player = ReturnType<typeof yearReview>["regulars"][number];
type Charge = { story: string; proof: string; end: string };

function defenseFor(p: Player): string {
  const evidence: string[] = [];
  if (p.bestStreak >= 3) {
    evidence.push(`Адвокат предъявил серию побед. Побед подряд — ${p.bestStreak}`);
  }
  if (p.known >= minGames && p.wins > p.losses) {
    evidence.push(`Баланс в пользу защиты. Побед — ${p.wins}, поражений — ${p.losses}`);
  }
  const support = p.assistRecord;
  if (support?.kda && support.kda[2] >= 10) {
    evidence.push(`Команда просит о снисхождении. В матче №${support.id} ассистов — ${support.kda[2]}`);
  }
  if (p.record?.win && p.record.kda && p.record.kda[0] >= 5) {
    evidence.push(`Матч №${p.record.id} приобщён к делу. Победа, счёт У/С/А — ${p.record.kda.join("/")}`);
  }
  if (evidence.length) return evidence[p.account % evidence.length];
  if (p.wins > 0) return `Защита просит зачесть все подтверждённые победы. Их в деле — ${p.wins}`;
  if (p.assists > 0) return `Факты помощи союзникам всё-таки есть. Ассистов по табло — ${p.assists}`;
  return "Адвокат напоминает, что за участие в пабликах пока не судят";
}

// Match the joke to a documented hero pick, without claiming an ability was actually used.
const heroCases = new Map<string, [string, string]>([
  ["Invoker", ["Хранение трёх неоднократно перемешанных сфер. Эксперт пытался повторить комбинацию и вызвал метеор.",
    "Сдать две сферы в камеру хранения. На оставшейся полировать скилл."]],
  ["Zeus", ["Незаконная прослушка карты. Адвокат просил отключить свет, в зале раздался гром.",
    "Поставить счётчик на ульт. Электроэнергию оплачивать по тарифу для юридических лиц."]],
  ["Sniper", ["Уклонение от личной явки в драку. Даже показания даёт с соседнего экрана.",
    "Сократить дистанцию до свидетелей. Для начала познакомиться с собственным фронтлейном."]],
  ["Spirit Breaker", ["Нарушение скоростного режима. На схеме ДТП линия тормозного пути начинается за вражеской башней.",
    "Пересдать на права. На экзамене остановиться до пересечения реки."]],
  ["Axe", ["Принуждение к драке. На вопрос, кто начал, все пятеро хором ответили «Он позвал».",
    "Перевести на тихий режим. Следующий вызов направить заказным письмом."]],
  ["Medusa", ["В зале суда обнаружена группа каменных свидетелей. Последнее, что они слышали — «Смотрите сюда».",
    "Выдать тёмные очки. Очные ставки проводить спиной друг к другу."]],
  ["Earthshaker", ["Самовольная установка шлагбаума поперёк линии. На объезд ушёл весь телепорт.",
    "Согласовывать каждую фиссуру с дорожной службой. Оставлять проход для саппортов."]],
  ["Ogre Magi", ["Одна учётная запись на две головы. Показания расходятся, отпечатки пальцев совпадают.",
    "Штраф выписать один раз. При срабатывании мультикаста квитанции считать действительными."]],
]);

function chargesFor(p: Player): Charge[] {
  const charges: Charge[] = [];
  if (p.favorite && p.favorite[1] >= 5) {
    const [hero, picks] = p.favorite;
    const proof = `Любимый герой — ${hero}. Пиков за год — ${picks} из ${p.games}`;
    const script = heroCases.get(hero);
    if (script) charges.push({ story: script[0], proof, end: script[1] });
    if (hero === "Invoker") charges.push({
      story: "Нарушение воздушного пространства. На допросе выяснилось, что Sun Strike разрешения на посадку не запрашивал.",
      proof, end: "На месяц перевести в диспетчеры. Перед каждым прокастом объявлять прогноз погоды.",
    });
    if (hero === "Sniper") charges.push({
      story: "Незаконное занятие высоты. При осмотре хайграунда найдены тапки, термос и прописка.",
      proof, end: "Выселить с хайграунда. Участок под фонтаном в собственность не оформлять.",
    });
  }
  if (p.favorite && p.favorite[1] >= p.games / 5) {
    const [hero, picks] = p.favorite;
    charges.push({
      story: `На стадии выбора героя обнаружен сговор с ${hero}. Остальные портреты служили для отвода глаз.`,
      proof: `Пиков ${hero} — ${picks}. Всего матчей — ${p.games}`,
      end: `Обязать предъявить суду второго героя. Второй стиль арканы на ${hero} не считается.`,
    });
  }
  if (p.variety >= 25) {
    charges.push({
      story: "Систематическая смена личности. На опознание пришлось вызвать половину таверны.",
      proof: `В деле фигурирует один аккаунт. Разных героев — ${p.variety}`,
      end: "Явиться на повторное опознание дважды подряд на одном герое.",
    });
  }
  if (p.nightGames >= 5 && p.nightGames >= p.games / 10) {
    charges.push({
      story: "Незаконная перепланировка суток. На месте сна обнаружена ещё одна катка.",
      proof: `Ночных матчей — ${p.nightGames} из ${p.games}`,
      end: "После полуночи разрешить только один предмет — подушку. Блинк до кровати за счёт суда.",
    });
  }
  if (p.longest && p.longest.duration >= 3600) {
    const minutes = Math.floor(p.longest.duration / 60);
    const seconds = Math.floor(p.longest.duration % 60).toString().padStart(2, "0");
    charges.push({
      story: "Незаконное затягивание судебного процесса. Трон проходил по делу как неприкосновенный.",
      proof: `Матч №${p.longest.id} длился ${minutes} мин ${seconds} с`,
      end: "Зачесть время в матче в срок наказания. Отпустить прямо с хайграунда.",
    });
  }
  if (p.scored >= minGames && p.deaths >= p.scored * 8) {
    charges.push({
      story: "Оказание материальной помощи противнику путём регулярной доставки себя на точку оплаты.",
      proof: `Смертей — ${p.deaths}. Матчей с табло — ${p.scored}`,
      end: "Отпустить под подписку о невыходе на чужой хайграунд без обзора.",
    });
  }
  if (p.scored >= minGames && p.assists >= p.scored * 14) {
    charges.push({
      story: "Соучастие в особо крупных размерах. В графе «пособник» от частого упоминания ника протёрлась бумага.",
      proof: `Ассистов — ${p.assists}. Матчей с табло — ${p.scored}`,
      end: "Назначить общественные работы. Обязать керри хотя бы раз сказать спасибо.",
    });
  }
  if (p.record?.kda && p.record.kda[0] >= 20) {
    charges.push({
      story: "Организация платных экскурсий на фонтан. Обратный билет продавался за байбек.",
      proof: `Матч №${p.record.id}, герой ${p.record.hero}. Убийств — ${p.record.kda[0]}`,
      end: "Передать кассу экскурсионного бюро саппортам. Выручку пустить на сентри.",
    });
  }
  if (!charges.length || p.games >= 365) {
    charges.push({
      story: "Многократное продление «последней катки». Следствие так и не установило, какая из них последняя.",
      proof: `Матчей за год — ${p.games}`,
      end: "Впредь указывать дату и время последней катки. Подпись двух свидетелей обязательна.",
    });
  }
  return charges;
}

export function dossier(p: Player) {
  return { ...chargesFor(p)[0], defense: defenseFor(p) };
}

export function dossiers(players: Player[]) {
  const options = players.map(chargesFor);
  const frequency = new Map<string, number>();
  const results = new Array<ReturnType<typeof dossier>>(players.length);
  // Give players with fewer eligible stories first choice, retaining the original display order.
  const order = players.map((_, index) => index).sort((a, b) => options[a].length - options[b].length);
  const used = (charge: Charge) => frequency.get(charge.story) ?? 0;
  for (const index of order) {
    const choice = options[index].reduce((best, candidate) => used(candidate) < used(best) ? candidate : best);
    frequency.set(choice.story, used(choice) + 1);
    results[index] = { ...choice, defense: defenseFor(players[index]) };
  }
  return results;
}
