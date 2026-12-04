import express from "express";
import { rateLimit } from "express-rate-limit";
import { initializeApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { fileURLToPath } from "node:url";
import { BuildError, defaultModel, generateBuild, validateInput, validateWorkloadInput } from "./build.js";
import { analyzeRequirements } from "./workload.js";

let localConfig;
try {
  localConfig = await import("./firebase-config.local.js");
} catch {
  console.error("Firebase configuration could not be loaded. See the README for local setup.");
  process.exit(1);
}

const config = localConfig.firebaseConfig ?? localConfig.default;
const publicFields = ["apiKey", "authDomain", "projectId", "storageBucket", "messagingSenderId", "appId", "measurementId"];
const webConfig = Object.fromEntries(publicFields
  .filter(field => typeof config?.[field] === "string")
  .map(field => [field, config[field]]));

if (!webConfig.projectId || !webConfig.apiKey) {
  console.error("Set the Firebase web app projectId and apiKey in firebase-config.local.js.");
  process.exit(1);
}

const auth = getAuth(initializeApp({ projectId: webConfig.projectId }));
const app = express();
const root = fileURLToPath(new URL(".", import.meta.url));
app.disable("x-powered-by");
app.use((req, res, next) => {
  res.set("X-Content-Type-Options", "nosniff");
  next();
});

const publicFiles = ["index.html", "main.html", "contact.html", "style.css", "auth.js", "firebase.js", "main.js", "assets/logo.png"];
app.get("/", (req, res) => res.sendFile("index.html", { root }));
for (const file of publicFiles) {
  app.get(`/${file}`, (req, res) => res.sendFile(file, { root }));
}

// This module exposes only the browser SDK settings, never the local file itself.
app.get("/firebase-config.local.js", (req, res) => {
  res.set("Cache-Control", "no-store");
  res.type("text/javascript").send(`export const firebaseConfig = ${JSON.stringify(webConfig)};`);
});

function limiter(limit, message, keyGenerator) {
  return rateLimit({
    windowMs: 60000,
    limit,
    ...(keyGenerator && { keyGenerator }),
    standardHeaders: "draft-8",
    legacyHeaders: false,
    handler: (req, res) => res.status(429).json({ error: message })
  });
}

const ipLimit = limiter(20, "Too many requests from this connection. Try again in a minute.");
const userLimit = limiter(5, "You can make up to five AI requests per minute. Try again shortly.", req => req.uid);

async function verifyUser(req, res, next) {
  const match = req.get("Authorization")?.match(/^Bearer ([\w.-]+)$/i);
  if (!match || match[1].length > 8192) {
    throw new BuildError(401, "Sign in to use the local AI features.");
  }

  let timeoutId;
  try {
    const deadline = new Promise((resolve, reject) => {
      timeoutId = setTimeout(() => reject(new BuildError(503, "Sign-in verification timed out. Try again.")), 5000);
    });
    const claims = await Promise.race([auth.verifyIdToken(match[1]), deadline]);
    req.uid = claims.uid;
  } catch (error) {
    if (error instanceof BuildError) throw error;
    if (["auth/internal-error", "app/network-error", "app/network-timeout"].includes(error.code)) {
      throw new BuildError(503, "Sign-in verification is temporarily unavailable. Try again.");
    }
    throw new BuildError(401, "Your sign-in token could not be verified. Sign in again.");
  } finally {
    clearTimeout(timeoutId);
  }
  next();
}

const protectedAI = [
  (req, res, next) => {
    res.set("Cache-Control", "no-store");
    next();
  },
  ipLimit, verifyUser, userLimit, express.json({ limit: "8kb" })
];
const recentAnalyses = new Map();
const analysisLifetime = 30 * 60 * 1000;
let aiBusy = false;

async function runLocalAI(res, task) {
  if (res.destroyed) return;
  if (aiBusy) throw new BuildError(429, "Local AI is already processing a request. Try again when it finishes.");

  const controller = new AbortController();
  const abort = () => controller.abort();
  res.once("close", abort);
  aiBusy = true;
  try {
    const result = await task(controller.signal);
    if (!res.destroyed) res.json(result);
  } finally {
    aiBusy = false;
    res.off("close", abort);
  }
}

app.post("/api/analyze-requirements", ...protectedAI, async (req, res) => {
  const input = validateWorkloadInput(req.body);
  await runLocalAI(res, async () => {
    const result = await analyzeRequirements(input);
    recentAnalyses.delete(req.uid);
    recentAnalyses.set(req.uid, { ...input, priorities: result.priorities, expiresAt: Date.now() + analysisLifetime });
    if (recentAnalyses.size > 100) recentAnalyses.delete(recentAnalyses.keys().next().value);
    return result;
  });
});

app.post("/api/generate-build", ...protectedAI, async (req, res) => {
  const input = validateInput(req.body);
  const previous = recentAnalyses.get(req.uid);
  const workload = previous?.expiresAt > Date.now()
    && previous.usage === input.usage && previous.requirements === input.requirements
    ? previous.priorities : undefined;
  const model = process.env.OLLAMA_MODEL?.trim() || defaultModel;
  await runLocalAI(res, signal => generateBuild(input, { model, signal, workload }));
});

app.use((req, res) => res.status(404).json({ error: "Not found." }));
app.use((error, req, res, next) => {
  if (res.headersSent) return next(error);
  if (res.destroyed) return;
  if (error instanceof BuildError) return res.status(error.status).json({ error: error.message });
  if (error.type === "entity.parse.failed") return res.status(400).json({ error: "Malformed JSON request." });
  if (error.type === "entity.too.large") return res.status(413).json({ error: "The build request is too large." });
  if (error.status === 404) return res.status(404).json({ error: "Not found." });
  res.status(500).json({ error: "The server could not complete the request." });
});

const server = app.listen(3000, "127.0.0.1", () => {
  console.log("BuildWise AI is available at http://localhost:3000");
});
server.requestTimeout = 15000;
server.headersTimeout = 10000;
