// Home page: compress a visitor's photo to k colours with k-means. The photo stays in this browser tab: nothing is sent or stored.
(() => {
  const box = document.querySelector(".squeeze");
  if (!box) return;
  const input = box.querySelector("input[type=file]");
  const original = box.querySelector("canvas[data-original]");
  const squeezed = box.querySelector("canvas[data-squeezed]");
  const palette = box.querySelector(".squeeze-palette");
  const status = box.querySelector("[role=status]");
  const kButtons = [...box.querySelectorAll("[data-k]")];
  let k = 4, pixels = null;

  // k-means++ start, then the two L6 steps (nearest centre, mean) for at most 50 rounds.
  function kmeans(px, k) {
    const n = px.length / 3, d2 = new Float64Array(n).fill(Infinity), group = new Int32Array(n);
    const dist = (i, c) => (px[3 * i] - c[0]) ** 2 + (px[3 * i + 1] - c[1]) ** 2 + (px[3 * i + 2] - c[2]) ** 2;
    const pick = (i) => [px[3 * i], px[3 * i + 1], px[3 * i + 2]];
    let centers = [pick(Math.floor(Math.random() * n))];
    while (centers.length < k) {
      let total = 0;
      for (let i = 0; i < n; i++) { d2[i] = Math.min(d2[i], dist(i, centers.at(-1))); total += d2[i]; }
      let r = Math.random() * total, i = 0;
      while (i < n - 1 && (r -= d2[i]) > 0) i++;
      centers.push(pick(i));
    }
    let steps;
    for (steps = 1; steps <= 50; steps++) {
      const sum = centers.map(() => [0, 0, 0, 0]);
      for (let i = 0; i < n; i++) {
        let best = 0, bestD = Infinity;
        for (let j = 0; j < k; j++) { const d = dist(i, centers[j]); if (d < bestD) { bestD = d; best = j; } }
        group[i] = best;
        const s = sum[best]; s[0] += px[3 * i]; s[1] += px[3 * i + 1]; s[2] += px[3 * i + 2]; s[3]++;
      }
      const moved = sum.map((s, j) => (s[3] ? [s[0] / s[3], s[1] / s[3], s[2] / s[3]] : centers[j]));
      const still = moved.every((c, j) => c.every((v, m) => Math.abs(v - centers[j][m]) < 1e-6));
      centers = moved;
      if (still) break;
    }
    let miss = 0;
    for (let i = 0; i < n; i++) miss += dist(i, centers[group[i]]);
    return { centers, group, steps: Math.min(steps, 50), miss: Math.sqrt(miss / n) };
  }

  function draw() {
    kButtons.forEach((b) => b.setAttribute("aria-pressed", String(Number(b.dataset.k) === k)));
    if (!pixels) return;
    status.textContent = "Считаю…";
    setTimeout(() => {
      const { centers, group, steps, miss } = kmeans(pixels, k);
      const image = squeezed.getContext("2d").createImageData(squeezed.width, squeezed.height);
      group.forEach((g, i) => image.data.set([...centers[g], 255], 4 * i));
      squeezed.getContext("2d").putImageData(image, 0, 0);
      palette.replaceChildren(...centers.map((c) => {
        const chip = document.createElement("span");
        chip.style.background = `rgb(${c.map(Math.round).join(",")})`;
        return chip;
      }));
      status.textContent = `k = ${k}: средний промах ${miss.toFixed(1).replace(".", ",")}, шагов ${steps}. Нажмите ту же кнопку ещё раз, и k-means начнёт с другого старта.`;
    }, 30);
  }

  async function load(file) {
    try {
      const bitmap = await createImageBitmap(file);
      const scale = Math.min(1, 320 / Math.max(bitmap.width, bitmap.height));
      const w = Math.max(1, Math.round(bitmap.width * scale)), h = Math.max(1, Math.round(bitmap.height * scale));
      for (const c of [original, squeezed]) { c.width = w; c.height = h; }
      const ctx = original.getContext("2d");
      ctx.drawImage(bitmap, 0, 0, w, h);
      bitmap.close();
      const rgba = ctx.getImageData(0, 0, w, h).data;
      pixels = new Uint8Array(w * h * 3);
      for (let i = 0; i < w * h; i++) pixels.set(rgba.subarray(4 * i, 4 * i + 3), 3 * i);
      box.classList.add("has-photo");
      draw();
    } catch {
      status.textContent = "Не получилось открыть этот файл как картинку. Попробуйте JPG или PNG.";
    }
  }

  input.addEventListener("change", () => { if (input.files[0]) load(input.files[0]); });
  kButtons.forEach((b) => b.addEventListener("click", () => { k = Number(b.dataset.k); draw(); }));
  draw();
  // Until a visitor picks a photo, show the example from data-example (a site file, not a visitor photo).
  fetch(box.dataset.example).then((r) => r.blob()).then((blob) => { if (!input.files[0]) load(blob); });
})();
