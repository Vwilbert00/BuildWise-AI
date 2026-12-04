import { Worker } from "node:worker_threads";
import { BuildError } from "./build.js";

let worker;

function getWorker() {
  if (!worker) {
    const current = new Worker(new URL("./workload-worker.js", import.meta.url), { env: {}, execArgv: [] });
    worker = current;
    current.on("error", () => {
      if (worker === current) worker = undefined;
    });
    current.on("exit", () => {
      if (worker === current) worker = undefined;
    });
  }
  return worker;
}

export async function analyzeRequirements(input) {
  const current = getWorker();
  let timeoutId;
  let onMessage;
  let onExit;
  let replied = false;

  try {
    const result = await new Promise((resolve, reject) => {
      onMessage = resolve;
      onExit = () => reject(new BuildError(503, "The local classifier stopped. Retry the analysis and check that Transformers.js is installed."));
      current.once("message", onMessage);
      current.once("exit", onExit);
      timeoutId = setTimeout(() => reject(new BuildError(504, "Workload analysis timed out. The initial model download can take time. Check your connection and retry.")), 120000);
      current.postMessage(input);
    });

    replied = true;
    if (result.error === "load") {
      throw new BuildError(503, "Could not load the Hugging Face model. Check internet access and write access to the model cache, then retry.");
    }
    if (result.error === "classify") {
      throw new BuildError(502, "The local model could not classify these requirements. Try rephrasing them and retry.");
    }
    return result;
  } finally {
    clearTimeout(timeoutId);
    current.off("message", onMessage);
    current.off("exit", onExit);
    // A worker that has not replied may still be downloading or doing inference.
    // Stop it before admitting another AI request.
    if (!replied) await current.terminate();
  }
}
