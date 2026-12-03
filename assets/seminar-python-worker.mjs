import { loadPyodide } from "./vendor/pyodide/pyodide.mjs";

const dataFiles = {
  S11: ["moscow-rent.csv"],
  S12: ["movies-mini.csv", "movie-clues.csv", "movie-vectors.npz"],
  S13: ["moscow-districts.csv"],
  S14: ["cathedral.npz"],
};

let runtime;

async function prepare(lesson) {
  const python = await loadPyodide({
    indexURL: new URL("./vendor/pyodide/", import.meta.url).href,
  });
  await python.loadPackage("scikit-learn");
  // Pyodide-only deprecation noise from threadpoolctl when KMeans starts; not part of the lesson output.
  python.runPython('import warnings; warnings.filterwarnings("ignore", message="JsProxy.as_object_map")');
  python.FS.mkdirTree("/starter/data");
  const dataRoot = new URL("../starter/data/", import.meta.url);
  await Promise.all(dataFiles[lesson].map(async (name) => {
    const response = await fetch(new URL(name, dataRoot));
    if (!response.ok) throw new Error("Не удалось прочитать " + name);
    python.FS.writeFile("/starter/data/" + name, new Uint8Array(await response.arrayBuffer()));
  }));
  python.FS.chdir("/starter");
  return python;
}

self.addEventListener("message", async ({ data: { lesson, previous, code } }) => {
  let globals;
  const output = [];
  let length = 0;
  let cell = 0;
  try {
    if (!runtime) runtime = prepare(lesson);
    const python = await runtime;
    self.postMessage({ preparing: false });

    // Start each run with the same inputs, including any successful edits
    // to earlier cells. The result does not depend on how often Run was pressed.
    globals = python.toPy({ __name__: "__main__" });
    python.FS.chdir("/starter");
    const silent = { batched() {} };
    python.setStdout(silent);
    python.setStderr(silent);
    for (const source of previous) {
      cell += 1;
      const value = await python.runPythonAsync(source, { globals });
      value?.destroy?.();
    }

    cell = previous.length + 1;
    const capture = {
      batched(line) {
        if (length < 20000) {
          const text = line.slice(0, 20000 - length);
          length += text.length + 1;
          output.push(text);
        }
      },
    };
    python.setStdout(capture);
    python.setStderr(capture);
    const value = await python.runPythonAsync(code, { globals });
    if (value != null) {
      capture.batched(String(value));
      value?.destroy?.();
    }
    if (length >= 20000) output.push("… вывод сокращён");
    self.postMessage({ output: output.join("\n") });
  } catch (error) {
    if (cell === 0) runtime = undefined;
    self.postMessage({ error: String(error.message || error), cell, output: output.join("\n") });
  } finally {
    globals?.destroy();
  }
});
