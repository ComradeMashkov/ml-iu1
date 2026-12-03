// L5 word game: guess the secret noun; each guess shows its place by cosine closeness (data in generated/nov20/word-game.js).

document.querySelectorAll(".word-game").forEach((game) => {
  const rounds = Object.keys(window.WORD_GAME);
  const form = game.querySelector("form");
  const input = form.elements.guess;
  const status = game.querySelector('[role="status"]');
  const list = game.querySelector(".word-game-list");
  let secret = game.dataset.secret;
  let place = new Map();
  let guesses = [];

  function start(word) {
    secret = word;
    place = new Map(window.WORD_GAME[word].map((w, i) => [w, i + 1]));
    guesses = [];
    list.replaceChildren();
    status.textContent = `Загадано одно из ${place.size.toLocaleString("ru-RU")} существительных. Место 1: загаданное слово.`;
  }

  function find(text) {
    const word = text.trim().toLowerCase();
    // Navec writes some words with ё and some without; try both spellings.
    return [word, word.replaceAll("ё", "е"), word.replaceAll("е", "ё")].find((w) => place.has(w));
  }

  function color(rank) {
    if (rank <= 50) return "rank-near";
    if (rank <= 500) return "rank-mid";
    return "rank-far";
  }

  function draw(last) {
    list.replaceChildren(...guesses.slice().sort((a, b) => a[1] - b[1]).slice(0, 6).map(([word, rank]) => {
      const item = document.createElement("li");
      item.className = `${color(rank)}${word === last ? " last" : ""}`;
      const width = Math.max(4, 100 * (1 - Math.log(rank) / Math.log(place.size)));
      item.innerHTML = `<span class="word"></span><span class="bar" style="width:${width}%"></span><span class="rank">${rank.toLocaleString("ru-RU")}</span>`;
      item.querySelector(".word").textContent = word;
      return item;
    }));
  }

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const word = find(input.value);
    input.value = "";
    if (!word) {
      status.textContent = "Такого слова нет в словаре игры. Нужна начальная форма: «кошка», не «кошки».";
      return;
    }
    if (!guesses.some(([w]) => w === word)) guesses.push([word, place.get(word)]);
    const rank = place.get(word);
    status.textContent = rank === 1
      ? `Угадано за ${guesses.length}: «${secret}».`
      : `«${word}»: место ${rank.toLocaleString("ru-RU")}. Попыток: ${guesses.length}.`;
    draw(word);
  });

  game.querySelector("[data-give-up]").addEventListener("click", () => {
    status.textContent = `Загадано «${secret}». Ближайшие: ${window.WORD_GAME[secret].slice(1, 6).join(", ")}.`;
  });

  game.querySelector("[data-next-round]").addEventListener("click", () => {
    start(rounds[(rounds.indexOf(secret) + 1) % rounds.length]);
    input.focus({ preventScroll: true });
  });

  start(secret);
});
