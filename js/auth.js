// =====================================================
// auth.js – គណនី user៖ register, login, logout
//
// ចំណាំ៖ នេះមិនមែនជាសុវត្ថិភាពពិតប្រាកដទេ ព្រោះដំណើរការតែក្នុង browser
// ពេលមាន Backend ការ login ត្រូវពិនិត្យនៅ server
//
// async / await៖ ប្រើជាមួយការងារដែលត្រូវចំណាយពេល
// await = "រង់ចាំអោយធ្វើរួចសិន ចាំបន្ត"
// =====================================================

const USERS_KEY = "cardify:users";
const SESSION_KEY = "cardify:session";   // email របស់អ្នកដែលកំពុង login
const BACKEND_SESSION_KEY = "cardify:backendUser";
const ACCESS_TOKEN_KEY = "cardify:accessToken";

// គណនី admin សម្រាប់ demo (ក្នុងប្រព័ន្ធពិត កុំសរសេរ password ក្នុងកូដ)
const ADMIN_NAME = "Admin";
const ADMIN_EMAIL = "sotheanyz02@gmail.com";
const ADMIN_PASSWORD = "1234abc$$$$";

function getUsers() {
  const users = readJSON(localStorage, USERS_KEY, []);
  if (Array.isArray(users)) return users;
  return [];
}

// រក user តាម email។ រកមិនឃើញ ត្រឡប់ null
function findUser(email) {
  const users = getUsers();

  for (const user of users) {
    if (user.email === email) return user;
  }
  return null;
}

// ប្ដូរ bytes ទៅជាអក្សរ hex ឧ. [255, 0] -> "ff00"
function toHex(buffer) {
  const bytes = new Uint8Array(buffer);
  let hex = "";

  for (let i = 0; i < bytes.length; i++) {
    hex += bytes[i].toString(16).padStart(2, "0");   // ឧ. 5 -> "05"
  }
  return hex;
}

// Hash password = ប្ដូរ password ទៅជាអក្សរវែងដែលបកត្រឡប់វិញមិនបាន
// ដូច្នេះយើងមិនរក្សាទុក password ពិតទេ
// salt = អក្សរ random ធ្វើអោយ password ដូចគ្នា បាន hash ខុសគ្នា
// កូដខាងក្រោមប្រើ Web Crypto ដែលមានស្រាប់ក្នុង browser (មិនចាំបាច់ទន្ទេញ)
async function hashPassword(password, salt) {
  if (!window.crypto || !window.crypto.subtle) {
    throw new Error("Please open the site with http://localhost or https://.");
  }

  const encoder = new TextEncoder();   // ប្ដូរអក្សរទៅជា bytes

  const key = await crypto.subtle.importKey("raw", encoder.encode(password), "PBKDF2", false, ["deriveBits"]);

  const settings = {
    name: "PBKDF2",
    hash: "SHA-256",
    salt: encoder.encode(salt),
    iterations: 100000     // គណនាច្រើនដង ដើម្បីអោយគេទាយពិបាក
  };
  const result = await crypto.subtle.deriveBits(settings, key, 256);

  return toHex(result);
}

// ត្រឡប់ user ដែលកំពុង login ឬ null
function getCurrentUser() {
  const backendUser = readJSON(localStorage, BACKEND_SESSION_KEY, null);
  if (backendUser && backendUser.email) {
    return {
      id: backendUser.id,
      name: backendUser.name || backendUser.email,
      email: backendUser.email,
      role: backendUser.role || "user"
    };
  }

  const email = localStorage.getItem(SESSION_KEY);
  const user = findUser(email);
  if (!user) return null;

  // ត្រឡប់តែ name, email, role (មិនផ្ដល់ password hash ទេ)
  return { name: user.name, email: user.email, role: user.role || "user" };
}

function isAdmin() {
  const user = getCurrentUser();
  return user !== null && user.role === "admin";
}

// បង្កើតគណនី admin (អនុញ្ញាតអោយមាន admin តែមួយ)
async function ensureAdminAccount() {
  const users = getUsers();
  const admins = users.filter(function (user) {
    return user.role === "admin";
  });
  if (admins.length === 1 && admins[0].email === ADMIN_EMAIL) return;

  const salt = toHex(crypto.getRandomValues(new Uint8Array(16)));
  const passwordHash = await hashPassword(ADMIN_PASSWORD, salt);

  // ដក admin ចាស់ទាំងអស់ចេញ រួចបន្ថែមថ្មីមួយ
  const others = users.filter(function (user) {
    return user.role !== "admin" && user.email !== ADMIN_EMAIL;
  });
  others.push({ name: ADMIN_NAME, email: ADMIN_EMAIL, role: "admin", salt: salt, passwordHash: passwordHash });
  writeJSON(localStorage, USERS_KEY, others);
}

// លុប user (admin ប្រើ)
function deleteUser(email) {
  const remaining = [];
  for (const user of getUsers()) {
    if (user.email !== email) remaining.push(user);
  }
  writeJSON(localStorage, USERS_KEY, remaining);
}

// រក្សាព័ត៌មាន user ដែល backend បានពិនិត្យរួច (មិនរក្សា password ទេ)
function startBackendSession(user) {
  const email = user.email.toLowerCase();
  const users = getUsers().filter(function (item) { return item.email !== email; });
  users.push({ name: user.name, email: email, role: "user" });
  writeJSON(localStorage, USERS_KEY, users);
  localStorage.setItem(SESSION_KEY, email);
}

// បង្កើតគណនីថ្មី
async function registerUser(name, email, password) {
  const response = await fetch("http://localhost:4000/api/auth/register", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      name: name.trim(),
      email: email.trim().toLowerCase(),
      password: password
    })
  });

  let result;
  try {
    result = await response.json();
  } catch (error) {
    throw new Error("The registration server returned an invalid response.");
  }

  if (!response.ok) {
    throw new Error(result.message || "Could not create the account.");
  }
  if (!result.accessToken) {
    throw new Error("The registration response did not contain an access token.");
  }
  if (!result.data || !result.data.email) {
    throw new Error("The registration response did not contain user data.");
  }

  localStorage.setItem(ACCESS_TOKEN_KEY, result.accessToken);
  writeJSON(localStorage, BACKEND_SESSION_KEY, result.data);
  localStorage.setItem(SESSION_KEY, result.data.email);
}

async function loginUser(email, password)  {
  const response = await fetch("http://localhost:4000/api/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: email.trim().toLowerCase(), password: password })
  });

  let result;
  try {
    result = await response.json();
  } catch (error) {
    throw new Error("The login server returned an invalid response.");
  }

  if (!response.ok) {
    throw new Error(result.message || "Wrong email or password.");
  }
  if (!result.accessToken) {
    throw new Error("The login response did not contain an access token.");
  }
  if (!result.data || !result.data.email) {
    throw new Error("The login response did not contain user data.");
  }

  localStorage.setItem(ACCESS_TOKEN_KEY, result.accessToken);
  writeJSON(localStorage, BACKEND_SESSION_KEY, result.data);
  localStorage.setItem(SESSION_KEY, result.data.email);
}

function logoutUser() {
  localStorage.removeItem(SESSION_KEY);
  localStorage.removeItem(BACKEND_SESSION_KEY);
  localStorage.removeItem(ACCESS_TOKEN_KEY);
  sessionStorage.removeItem("cardify:draft");
}
