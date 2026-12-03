(() => {
  const workerURL = new URL("seminar-python-worker.mjs", document.currentScript.src);
  const completed = new Map();
  const forms = [...document.querySelectorAll(".seminar-python")];
  if (!forms.length) return;
  const originals = forms.map((form) => JSON.parse(form.querySelector("script").textContent));
  let worker;
  let active;

  function ready(message) {
    const { form, run, stop, status } = active;
    form.removeAttribute("aria-busy");
    run.disabled = false;
    stop.hidden = true;
    status.textContent = message;
    active = undefined;
    window.Reveal?.layout();
  }

  function discardWorker() {
    worker?.terminate();
    worker = undefined;
  }

  function startWorker() {
    const created = new Worker(workerURL, { type: "module" });
    created.addEventListener("message", ({ data }) => {
      if (!active || worker !== created) return;
      if (data.preparing === false) {
        active.status.textContent = "Выполняется код…";
        return;
      }
      if (data.error) {
        active.output.textContent = [data.output, data.error].filter(Boolean).join("\n");
        const label = data.cell ? "Ошибка в C" + String(data.cell).padStart(2, "0") : "Не удалось загрузить Python";
        if (!data.cell) discardWorker();
        ready(label);
        return;
      }
      completed.set(active.index, active.code);
      active.output.textContent = data.output;
      ready(data.output ? "Готово" : "Готово. Ячейка ничего не напечатала.");
    });
    created.addEventListener("error", () => {
      if (!active || worker !== created) return;
      discardWorker();
      ready("Не удалось запустить Python. Откройте слайды через open-latest.command.");
    });
    return created;
  }

  forms.forEach((form, index) => {
    const editor = form.querySelector("textarea");
    const run = form.querySelector("[data-run]");
    const stop = form.querySelector("[data-stop]");
    const original = form.querySelector("[data-original]");
    const status = form.querySelector("[role=status]");
    const output = form.querySelector("pre");
    const saved = form.querySelector("details");
    const fileProtocol = location.protocol === "file:";
    if (fileProtocol) {
      run.disabled = true;
      status.textContent = "Для запуска откройте слайды через open-latest.command.";
    }

    form.addEventListener("submit", (event) => {
      event.preventDefault();
      if (fileProtocol) return;
      if (active) {
        if (active.form !== form) status.textContent = "Сначала завершите запуск другой ячейки.";
        return;
      }
      if (!editor.value.trim()) {
        status.textContent = "Введите код.";
        editor.focus();
        return;
      }

      const code = editor.value;
      const previous = originals.slice(0, index).map((source, i) => completed.get(i) ?? source);
      const cold = !worker;
      active = { form, run, stop, status, output, index, code };
      run.disabled = true;
      stop.hidden = false;
      form.setAttribute("aria-busy", "true");
      saved.open = false;
      output.textContent = "";
      status.textContent = cold ? "Загружается Python…" : "Выполняется код…";
      window.Reveal?.layout();

      try {
        worker ??= startWorker();
        worker.postMessage({ lesson: form.dataset.lesson, previous, code });
      } catch {
        discardWorker();
        ready("Не удалось запустить Python. Откройте слайды через open-latest.command.");
      }
    });

    stop.addEventListener("click", () => {
      if (active?.form !== form) return;
      discardWorker();
      ready("Выполнение остановлено.");
    });

    original.addEventListener("click", () => {
      if (editor.value.trim() && !window.confirm("Заменить введённый код готовым?")) return;
      editor.value = originals[index];
      editor.focus();
    });

    saved.addEventListener("toggle", () => window.Reveal?.layout());

    editor.addEventListener("keydown", (event) => {
      event.stopPropagation();
      if (event.key === "Escape") editor.blur();
      if ((event.ctrlKey || event.metaKey) && event.key === "Enter") {
        event.preventDefault();
        form.requestSubmit();
      }
      if (event.key === "Tab" && !event.shiftKey && !event.ctrlKey && !event.altKey) {
        event.preventDefault();
        editor.setRangeText("    ", editor.selectionStart, editor.selectionEnd, "end");
      }
    });
  });
})();
