const buildForm = document.querySelector("#build-form");
const buildStatus = document.querySelector("#build-status");

buildForm.addEventListener("submit", (event) => {
  event.preventDefault();
  buildStatus.textContent = "Build generation is unavailable in this preview.";
});

buildForm.addEventListener("input", () => {
  buildStatus.textContent = "";
});
