// L6: the photo quiz and k-means on the cathedral pixels (window.CATHEDRAL from generated/dec04/cathedral.js).
document.querySelectorAll(".photo-quiz").forEach((quiz) => {
  const tiles = [...quiz.querySelectorAll(".photo-tile")];
  const status = quiz.querySelector("[role=status]");
  tiles.forEach((tile, i) => tile.addEventListener("click", () => {
    tiles.forEach((t) => {
      t.setAttribute("aria-pressed", String(t === tile));
      t.querySelector("span").textContent = t.dataset.label;
      t.classList.toggle("is-original", t.dataset.label.startsWith("оригинал"));
    });
    status.textContent = tile.classList.contains("is-original")
      ? `№${i + 1} и есть оригинал.`
      : `Вы выбрали №${i + 1}: ${tile.dataset.label}.`;
  }));
});

(() => {
  const labs = document.querySelectorAll(".color-lab");
  if (!labs.length || !window.CATHEDRAL) return;
  const { w, h, data, starts } = window.CATHEDRAL;
  const bytes = Uint8Array.from(atob(data), (c) => c.charCodeAt(0));
  const n = w * h;

  // Same steps as S14 C04: start pixels of NumPy seed 0-9, nearest centre, mean, at most 50 steps.
  function kmeans(k, seed) {
    let centers = starts[k][seed].map((i) => [bytes[3 * i], bytes[3 * i + 1], bytes[3 * i + 2]]);
    const group = new Int32Array(n);
    let steps = 0;
    for (steps = 1; steps <= 50; steps++) {
      for (let i = 0; i < n; i++) {
        let best = 0, bestD = Infinity;
        for (let j = 0; j < k; j++) {
          const c = centers[j];
          const d = (bytes[3 * i] - c[0]) ** 2 + (bytes[3 * i + 1] - c[1]) ** 2 + (bytes[3 * i + 2] - c[2]) ** 2;
          if (d < bestD) { bestD = d; best = j; }
        }
        group[i] = best;
      }
      const sum = Array.from({ length: k }, () => [0, 0, 0, 0]);
      for (let i = 0; i < n; i++) {
        const s = sum[group[i]];
        s[0] += bytes[3 * i]; s[1] += bytes[3 * i + 1]; s[2] += bytes[3 * i + 2]; s[3] += 1;
      }
      const moved = sum.map((s, j) => (s[3] ? [s[0] / s[3], s[1] / s[3], s[2] / s[3]] : centers[j]));
      const still = moved.every((c, j) => c.every((v, m) => Math.abs(v - centers[j][m]) < 1e-6));
      centers = moved;
      if (still) break;
    }
    let total = 0;
    for (let i = 0; i < n; i++) {
      const c = centers[group[i]];
      total += (bytes[3 * i] - c[0]) ** 2 + (bytes[3 * i + 1] - c[1]) ** 2 + (bytes[3 * i + 2] - c[2]) ** 2;
    }
    return { centers, group, steps: Math.min(steps, 50), miss: Math.sqrt(total / n) };
  }

  labs.forEach((lab) => {
    const canvas = lab.querySelector("canvas");
    const context = canvas.getContext("2d");
    const status = lab.querySelector("[role=status]");
    const palette = lab.querySelector(".color-lab-palette");
    const kButtons = [...lab.querySelectorAll("[data-k]")].filter((b) => b.tagName === "BUTTON");
    let k = Number(lab.dataset.k);
    let start = 0;

    function draw() {
      const { centers, group, steps, miss } = kmeans(k, start);
      const image = context.createImageData(w, h);
      for (let i = 0; i < n; i++) {
        const c = centers[group[i]];
        image.data.set([c[0], c[1], c[2], 255], 4 * i);
      }
      context.putImageData(image, 0, 0);
      palette.replaceChildren(...centers.map((c) => {
        const chip = document.createElement("span");
        chip.style.background = `rgb(${c.map(Math.round).join(",")})`;
        return chip;
      }));
      kButtons.forEach((b) => b.setAttribute("aria-pressed", String(Number(b.dataset.k) === k)));
      status.textContent = `k = ${k}, старт ${start}: средний промах ${miss.toFixed(1).replace(".", ",")}, шагов ${steps}`;
    }

    kButtons.forEach((b) => b.addEventListener("click", () => { k = Number(b.dataset.k); start = 0; draw(); }));
    lab.querySelector("[data-restart]").addEventListener("click", () => { start = (start + 1) % 10; draw(); });
    draw();
  });
})();
