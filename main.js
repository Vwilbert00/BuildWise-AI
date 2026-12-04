const buildForm = document.querySelector("#build-form");
const buildStatus = document.querySelector("#build-status");
const submitButton = buildForm.querySelector('[type="submit"]');
const analyzeButton = document.querySelector("#analyze-requirements");
const analysisStatus = document.querySelector("#analysis-status");
const analysisResults = document.querySelector("#analysis-results");
const controls = [...buildForm.querySelectorAll("input, select, textarea, button"), analyzeButton];
const componentRows = [...document.querySelectorAll("[data-component]")];
const total = document.querySelector("#build-total");
const explanation = document.querySelector("#build-explanation");
const details = document.querySelector("#build-details");
const compatibility = document.querySelector("#build-compatibility");
const warningSection = document.querySelector("#build-warning-section");
const warnings = document.querySelector("#build-warnings");
const currency = new Intl.NumberFormat("en-CA", { style: "currency", currency: "CAD" });
const percentage = new Intl.NumberFormat("en-CA", { style: "percent", maximumFractionDigits: 1 });
let busy = false;

function displayList(list, items) {
  list.replaceChildren(...items.map(text => {
    const item = document.createElement("li");
    item.textContent = text;
    return item;
  }));
}

function clearBuild() {
  for (const row of componentRows) row.textContent = "Pending";
  total.textContent = "Pending";
  explanation.textContent = "An explanation will appear when a build is available.";
  details.hidden = true;
}

function renderBuild(build) {
  for (const row of componentRows) {
    const part = build.components[row.dataset.component];
    row.textContent = `${part.name} · ${currency.format(part.priceCad)}`;
  }
  total.textContent = currency.format(build.totalCad);
  explanation.textContent = build.explanation;
  displayList(compatibility, build.compatibility);
  displayList(warnings, build.warnings);
  warningSection.hidden = build.warnings.length === 0;
  details.hidden = false;
}

async function requestAI(endpoint, input, timeout) {
  const { auth } = await import("./firebase.js");
  if (!auth.currentUser) throw new Error("Sign in again to use the local AI features.");
  const idToken = await auth.currentUser.getIdToken();
  const response = await fetch(endpoint, {
    method: "POST",
    headers: { Authorization: `Bearer ${idToken}`, "Content-Type": "application/json" },
    body: JSON.stringify(input),
    signal: AbortSignal.timeout(timeout)
  });
  const result = await response.json().catch(() => null);
  if (!response.ok) throw new Error(result?.error ?? "Local AI is unavailable. Try again.");
  if (!result) throw new Error("The server returned an invalid response. Try again.");
  return result;
}

async function runAI({ button, status, busyText, task }) {
  if (busy) return;
  busy = true;
  const buttonText = button.textContent;
  for (const control of controls) control.disabled = true;
  button.textContent = busyText;
  status.textContent = busyText;

  try {
    await task();
  } catch (error) {
    status.textContent = error.name === "TimeoutError"
      ? "The request timed out. Try again."
      : error instanceof TypeError
        ? "Could not load a result. Check the local server and try again."
        : error.message;
  } finally {
    busy = false;
    for (const control of controls) control.disabled = false;
    button.textContent = buttonText;
  }
}

buildForm.addEventListener("submit", event => {
  event.preventDefault();
  if (busy || !buildForm.reportValidity()) return;

  const input = Object.fromEntries(new FormData(buildForm));
  input.budget = Number(input.budget);
  clearBuild();
  runAI({
    button: submitButton,
    status: buildStatus,
    busyText: "Generating with Ollama…",
    async task() {
      const result = await requestAI("/api/generate-build", input, 190000);
      renderBuild(result);
      buildStatus.textContent = "Build generated.";
    }
  });
});

analyzeButton.addEventListener("click", () => {
  if (busy) return;
  const input = { usage: buildForm.elements.usage.value, requirements: buildForm.elements.requirements.value };
  analysisResults.hidden = true;
  runAI({
    button: analyzeButton,
    status: analysisStatus,
    busyText: "Analyzing with Hugging Face…",
    async task() {
      const result = await requestAI("/api/analyze-requirements", input, 130000);
      displayList(analysisResults, result.priorities.map(({ label, score }) => `${label} · ${percentage.format(score)}`));
      analysisResults.hidden = false;
      analysisStatus.textContent = "Analysis complete.";
    }
  });
});

buildForm.addEventListener("input", event => {
  buildStatus.textContent = "";
  if (event.target.name === "usage" || event.target.name === "requirements") {
    analysisResults.hidden = true;
    analysisStatus.textContent = "";
  }
});
