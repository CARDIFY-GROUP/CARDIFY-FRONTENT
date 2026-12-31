// =====================================================
// login-page.js – form Log in / Create account
// form តែមួយ ប្រើទាំងពីរ (ប្ដូរតាម mode)
// =====================================================

let mode = "login";   // "login" ឬ "register"
const EMAIL_CHECK = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;   // ទម្រង់ a@b.com

// បង្ហាញ error ក្រោម field (message = "" គឺលុប)
function showError(field, message) {
  const form = document.getElementById("authForm");
  form.querySelector('[data-error-for="' + field + '"]').textContent = message;

  const input = form.elements[field];
  if (input) input.classList.toggle("invalid", message !== "");
}

function clearErrors() {
  const fields = ["name", "email", "password", "confirm", "form"];
  for (const field of fields) {
    showError(field, "");
  }
}

// ប្ដូររវាង Log in និង Create account
function setMode(newMode) {
  mode = newMode;
  const isRegister = mode === "register";
  const form = document.getElementById("authForm");

  // field "name" និង "confirm" បង្ហាញតែពេល register
  for (const element of form.querySelectorAll("[data-register-only]")) {
    element.hidden = !isRegister;
  }

  // ជម្រើស User / Admin បង្ហាញតែពេល login (register បានតែ User)
  for (const element of form.querySelectorAll("[data-login-only]")) {
    element.hidden = isRegister;
  }

  // ដាក់ពណ៌លើប៊ូតុងដែលបានរើស
  for (const button of document.querySelectorAll("[data-mode]")) {
    const isSelected = button.dataset.mode === mode;
    button.classList.toggle("selected", isSelected);
    button.setAttribute("aria-pressed", isSelected);
  }

  const title = document.getElementById("authTitle");
  const submitButton = document.getElementById("authSubmit");

  if (isRegister) {
    title.textContent = "Create your account";
    submitButton.textContent = "Create account";
    form.elements.password.autocomplete = "new-password";
  } else {
    title.textContent = "Welcome back";
    submitButton.textContent = "Log in";
    form.elements.password.autocomplete = "current-password";
  }

  clearErrors();
}

// ពិនិត្យ form។ ត្រឡប់ true បើត្រឹមត្រូវទាំងអស់
function validateAuthForm(name, email, password, confirm) {
  const errors = {};   // ឧ. { email: "..." }

  if (mode === "register" && name.trim().length < 2) {
    errors.name = "Enter your name (at least 2 characters).";
  }
  if (!EMAIL_CHECK.test(email.trim())) {
    errors.email = "Enter a valid email, e.g. name@company.com.";
  }
  if (password === "") {
    errors.password = "Enter your password.";
  } else if (mode === "register" && password.length < 6) {
    errors.password = "Password must be at least 6 characters.";
  }
  if (mode === "register" && confirm !== password) {
    errors.confirm = "The passwords do not match.";
  }

  const badFields = Object.keys(errors);   // ឈ្មោះ field ដែលខុស
  for (const field of badFields) {
    showError(field, errors[field]);
  }

  if (badFields.length > 0) {
    document.getElementById("authForm").elements[badFields[0]].focus();
    return false;
  }
  return true;
}

async function handleAuthSubmit(event) {
  event.preventDefault();   // កុំអោយទំព័រ reload
  clearErrors();

  const form = document.getElementById("authForm");
  const submitButton = document.getElementById("authSubmit");

  // សរសេរ form.elements["name"] ព្រោះ form.name មានន័យផ្សេង
  const name = form.elements["name"].value;
  const email = form.elements["email"].value;
  const password = form.elements["password"].value;
  const confirm = form.elements["confirm"].value;
  const role = form.elements["role"].value;   // "user" ឬ "admin"

  if (!validateAuthForm(name, email, password, confirm)) return;

  submitButton.disabled = true;
  try {
    await adminReady;   // រង់ចាំអោយគណនី admin បង្កើតរួច
    if (mode === "register") {
      await registerUser(name, email, password);
    } else {
      await loginUser(email, password, role);
    }
    window.location.replace("templates.html");   // login រួច -> Templates
  } catch (error) {
    showError("form", error.message);
    submitButton.disabled = false;
  }
}

function initLoginPage() {
  for (const button of document.querySelectorAll("[data-mode]")) {
    button.addEventListener("click", function () {
      setMode(button.dataset.mode);
    });
  }

  document.getElementById("authForm").addEventListener("submit", handleAuthSubmit);
  setMode("login");
}

// បង្កើតគណនី admin (បើបរាជ័យ user ធម្មតានៅតែប្រើបាន)
const adminReady = ensureAdminAccount().catch(function (error) {
  console.error(error);
});

if (canOpenPage) initLoginPage();
