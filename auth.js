const formButtons = document.querySelectorAll("[data-form]");
const authStatus = document.querySelector("#auth-status");

for (const button of formButtons) {
  const form = document.getElementById(button.dataset.form);

  button.addEventListener("click", () => {
    for (const option of formButtons) {
      const selected = option === button;
      option.setAttribute("aria-pressed", String(selected));
      document.getElementById(option.dataset.form).hidden = !selected;
    }

    authStatus.textContent = "";
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    form.reset();
    authStatus.textContent = "Accounts are unavailable in this preview. You can continue to the advisor.";
  });
}
