// =====================================================
// auth.js – គណនី user៖ register, login, logout
//
// Authentication uses the backend when enabled; local demo accounts stay in this browser.
//
// async / await៖ ប្រើជាមួយការងារដែលត្រូវចំណាយពេល
// await = "រង់ចាំអោយធ្វើរួចសិន ចាំបន្ត"
// =====================================================

const USERS_KEY = "cardify:users";
const SESSION_KEY = "cardify:session";   // email របស់អ្នកដែលកំពុង login
const BACKEND_SESSION_KEY = "cardify:backendUser";
const AUTH_ACCESS_TOKEN_KEY = "cardify:accessToken";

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

function isDemoAdminEmail(email) {
  return Boolean(window.CARDIFY_DEMO_ADMIN_EMAIL) &&
    email === window.CARDIFY_DEMO_ADMIN_EMAIL;
}

function bytesToHex(buffer) {
  return Array.from(new Uint8Array(buffer), function (byte) {
    return byte.toString(16).padStart(2, "0");
  }).join("");
}

async function hashLocalPassword(password, salt) {
  if (!window.crypto || !window.crypto.subtle) {
    throw new Error("Local demo sign-in requires HTTPS or localhost.");
  }

  const encoder = new TextEncoder();
  const key = await window.crypto.subtle.importKey(
    "raw",
    encoder.encode(password),
    "PBKDF2",
    false,
    ["deriveBits"]
  );
  const result = await window.crypto.subtle.deriveBits(
    { name: "PBKDF2", hash: "SHA-256", salt: encoder.encode(salt), iterations: 100000 },
    key,
    256
  );
  return bytesToHex(result);
}

function createLocalSalt() {
  return bytesToHex(window.crypto.getRandomValues(new Uint8Array(16)));
}

// ត្រឡប់ user ដែលកំពុង login ឬ null
function getCurrentUser() {
  if (window.USE_BACKEND) {
    const backendUser = readJSON(localStorage, BACKEND_SESSION_KEY, null);
    if (!backendUser || !backendUser.email) return null;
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
  return {
    name: user.name,
    email: user.email,
    role: isDemoAdminEmail(email) ? "admin" : (user.role || "user")
  };
}

function isAdmin() {
  const user = getCurrentUser();
  return user !== null && user.role === "admin";
}

// លុប user (admin ប្រើ)
function deleteUser(email) {
  const remaining = [];
  for (const user of getUsers()) {
    if (user.email !== email) remaining.push(user);
  }
  writeJSON(localStorage, USERS_KEY, remaining);
}

// បង្កើតគណនីថ្មី
async function registerUser(name, email, password) {
  const cleanEmail = email.trim().toLowerCase();
  if (window.USE_BACKEND) {
    const result = await apiAuth("register", {
      name: name.trim(),
      email: cleanEmail,
      password: password
    });
    writeJSON(localStorage, BACKEND_SESSION_KEY, result);
    localStorage.setItem(SESSION_KEY, result.email);
    return;
  }

  if (findUser(cleanEmail)) {
    throw new Error("This email already has an account. Please log in.");
  }

  const salt = createLocalSalt();
  const passwordHash = await hashLocalPassword(password, salt);
  const users = getUsers();
  users.push({
    name: name.trim(),
    email: cleanEmail,
    role: isDemoAdminEmail(cleanEmail) ? "admin" : "user",
    salt: salt,
    passwordHash: passwordHash
  });
  writeJSON(localStorage, USERS_KEY, users);
  localStorage.removeItem(BACKEND_SESSION_KEY);
  localStorage.removeItem(AUTH_ACCESS_TOKEN_KEY);
  localStorage.setItem(SESSION_KEY, cleanEmail);
}

async function loginUser(email, password)  {
  const cleanEmail = email.trim().toLowerCase();
  if (window.USE_BACKEND) {
    const result = await apiAuth("login", {
      email: cleanEmail,
      password: password
    });
    writeJSON(localStorage, BACKEND_SESSION_KEY, result);
    localStorage.setItem(SESSION_KEY, result.email);
    return;
  }

  const user = findUser(cleanEmail);
  if (!user || !user.salt || !user.passwordHash ||
      await hashLocalPassword(password, user.salt) !== user.passwordHash) {
    throw new Error("Wrong email or password.");
  }

  localStorage.removeItem(BACKEND_SESSION_KEY);
  localStorage.removeItem(AUTH_ACCESS_TOKEN_KEY);
  localStorage.setItem(SESSION_KEY, cleanEmail);
}

function logoutUser() {
  localStorage.removeItem(SESSION_KEY);
  localStorage.removeItem(BACKEND_SESSION_KEY);
  localStorage.removeItem(AUTH_ACCESS_TOKEN_KEY);
  sessionStorage.removeItem("cardify:draft");
}
