const status = document.querySelector("#auth-status");
const accountPage = document.querySelector("#account-page");
const protectedContent = document.querySelectorAll("[data-protected]");
const logout = document.querySelector("#logout");

const errorMessages = {
  "auth/invalid-email": "Enter a valid email address.",
  "auth/invalid-credential": "The email or password is incorrect.",
  "auth/user-not-found": "The email or password is incorrect.",
  "auth/wrong-password": "The email or password is incorrect.",
  "auth/email-already-in-use": "This email is already registered. Try logging in.",
  "auth/weak-password": "Choose a password that meets the project's password policy.",
  "auth/password-does-not-meet-requirements": "Choose a password that meets the project's password policy.",
  "auth/user-disabled": "This account is disabled.",
  "auth/too-many-requests": "Too many attempts. Wait a moment and try again.",
  "auth/network-request-failed": "Check your internet connection and try again.",
  "auth/operation-not-allowed": "Email and password authentication is unavailable for this project.",
  "auth/invalid-api-key": "Authentication configuration is invalid. Check the local Firebase configuration.",
  "auth/api-key-not-valid.-please-pass-a-valid-api-key.": "Authentication configuration is invalid. Check the local Firebase configuration."
};

function setUpAccountForms(firebase) {
  const switches = [...accountPage.querySelectorAll("[data-form]")];
  const forms = switches.map(button => document.getElementById(button.dataset.form));
  const controls = accountPage.querySelectorAll("button, input");
  let busy = false;

  switches.forEach((button, index) => {
    button.addEventListener("click", () => {
      switches.forEach((option, optionIndex) => {
        const selected = index === optionIndex;
        option.setAttribute("aria-pressed", String(selected));
        forms[optionIndex].hidden = !selected;
      });
      status.textContent = "";
    });
  });

  for (const form of forms) {
    form.addEventListener("submit", async event => {
      event.preventDefault();
      if (busy || !form.reportValidity()) return;

      const email = form.querySelector('[type="email"]').value.trim();
      const password = form.querySelector('[type="password"]').value;
      const register = form.id === "register-form";
      if (password.length < 6) {
        status.textContent = "Enter a password with at least six characters.";
        return;
      }

      busy = true;
      for (const control of controls) control.disabled = true;
      status.textContent = register ? "Creating your account…" : "Logging in…";

      try {
        const authenticate = register
          ? firebase.createUserWithEmailAndPassword
          : firebase.signInWithEmailAndPassword;
        await authenticate(firebase.auth, email, password);
      } catch (error) {
        busy = false;
        for (const control of controls) control.disabled = false;
        status.textContent = errorMessages[error.code] ?? "Authentication failed. Try again.";
      }
    });
  }
}

function showStartupError() {
  if (accountPage) accountPage.hidden = true;
  for (const element of protectedContent) element.hidden = true;
  status.textContent = "Authentication could not start. Check your connection and local Firebase configuration, then reload.";
}

async function startAuthentication() {
  try {
    const firebase = await import("./firebase.js");
    let initialized = false;

    firebase.onAuthStateChanged(firebase.auth, user => {
      if (accountPage ? user : !user) {
        if (accountPage) accountPage.hidden = true;
        for (const element of protectedContent) element.hidden = true;
        window.location.replace(accountPage ? "main.html" : "index.html");
        return;
      }

      if (initialized) return;
      initialized = true;
      status.textContent = "";

      if (accountPage) {
        setUpAccountForms(firebase);
        accountPage.hidden = false;
        return;
      }

      for (const element of protectedContent) element.hidden = false;
      logout.addEventListener("click", async () => {
        if (logout.disabled) return;
        logout.disabled = true;
        status.textContent = "Logging out…";
        try {
          await firebase.signOut(firebase.auth);
        } catch (error) {
          logout.disabled = false;
          status.textContent = errorMessages[error.code] ?? "Logout failed. Try again.";
        }
      });
    }, showStartupError);
  } catch {
    showStartupError();
  }
}

startAuthentication();
