import { fileURLToPath } from "node:url";
import { parentPort } from "node:worker_threads";
import { env, pipeline } from "@huggingface/transformers";

const model = "Xenova/mobilebert-uncased-mnli";
const labels = [
  "gaming", "streaming", "video editing", "3D rendering", "programming",
  "office productivity", "AI workloads", "quiet operation", "compact size", "upgradeability"
];

env.cacheDir = fileURLToPath(new URL(".model-cache/", import.meta.url));
env.useFSCache = true;
let classifier;

parentPort.on("message", async ({ usage, requirements }) => {
  try {
    classifier ??= await pipeline("zero-shot-classification", model, { device: "cpu", dtype: "q8" });
  } catch {
    parentPort.postMessage({ error: "load" });
    return;
  }

  try {
    const text = `I need a PC primarily for ${usage.toLowerCase()}. ${requirements}`;
    const result = await classifier(text, labels, {
      multi_label: true,
      hypothesis_template: "This PC build prioritizes {}."
    });

    if (result.labels.length !== labels.length || result.scores.length !== labels.length
        || new Set(result.labels).size !== labels.length
        || result.labels.some(label => !labels.includes(label))
        || result.scores.some(score => !Number.isFinite(score) || score < 0 || score > 1)) {
      throw new Error("Unexpected classification result");
    }

    parentPort.postMessage({
      model,
      priorities: result.labels.map((label, index) => ({ label, score: result.scores[index] }))
    });
  } catch {
    parentPort.postMessage({ error: "classify" });
  }
});
