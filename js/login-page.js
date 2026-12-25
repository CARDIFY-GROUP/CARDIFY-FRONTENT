// login-page.js – the Log in / Create account form (pages/login.html).

import { $, $$ } from "./utils.js";
import { getCurrentUser, registerUser, loginUser } from "./auth.js";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const MIN_PASSWORD = 6;

/** Only allow our own pages in ?next= (so a link cannot send users elsewhere). */
const getNextPage = () => {
  const next = new URLSearchParams(window.location.search).get("next") || "";
  return /^(create-card|my-cards)\.html(\?id=[\w-]+)?$/.test(next) ? next : "create-card.html";
};

export const initLoginPage = () => {
  const form = $("#authForm");
  if (!form) return;

  if (getCurrentUser()) {                       // already logged in
    window.location.replace(getNextPage());
    return;
  }

  let mode = "login";                           // "login" or "register"

  const showError = (field, message) => {
    $(`[data-error-for="${field}"]`, form).textContent = message;
    const input = form.elements[field];
    if (input) input.classList.toggle("invalid", Boolean(message));
  };

  const clearErrors = () => ["name", "email", "password", "confirm", "form"].forEach((f) => showError(f, ""));

  const setMode = (newMode) => {
    mode = newMode;
    const isRegister = mode === "register";
    $$("[data-register-only]", form).forEach((element) => { element.hidden = !isRegister; });
    $$("[data-mode]").forEach((button) => {
      button.classList.toggle("selected", button.dataset.mode === mode);
      button.setAttribute("aria-pressed", String(button.dataset.mode === mode));
    });
    $("#authTitle").textContent = isRegister ? "Create your account" : "Welcome back";
    $("#authSubmit").textContent = isRegister ? "Create account" : "Log in";
    form.elements.password.autocomplete = isRegister ? "new-password" : "current-password";
    clearErrors();
  };

  const validate = ({ name, email, password, confirm }) => {
    const isRegister = mode === "register";
    const errors = {
      name: isRegister && name.trim().length < 2 ? "Enter your name (at least 2 characters)." : "",
      email: EMAIL_PATTERN.test(email.trim()) ? "" : "Enter a valid email, e.g. name@company.com.",
      password: !password ? "Enter your password."
        : isRegister && password.length < MIN_PASSWORD ? `Password must be at least ${MIN_PASSWORD} characters.` : "",
      confirm: isRegister && confirm !== password ? "The passwords do not match." : "",
    };
    Object.entries(errors).forEach(([field, message]) => showError(field, message));
    const firstBad = Object.keys(errors).find((field) => errors[field]);
    if (firstBad) form.elements[firstBad].focus();
    return !firstBad;
  };

  $$("[data-mode]").forEach((button) => button.addEventListener("click", () => setMode(button.dataset.mode)));

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    clearErrors();
    const values = Object.fromEntries(new FormData(form));
    if (!validate(values)) return;

    const submit = $("#authSubmit");
    submit.disabled = true;
    try {
      await (mode === "register" ? registerUser(values) : loginUser(values));
      window.location.replace(getNextPage());
    } catch (error) {
      showError("form", error.message);
      submit.disabled = false;
    }
  });

  setMode("login");
};
