// =====================================================
// auth.js – គណនី user៖ register, login, logout
//
// Authentication and password checks are handled by the backend.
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
  const result = await apiAuth("register", {
    name: name.trim(),
    email: email.trim().toLowerCase(),
    password: password
  });
  writeJSON(localStorage, BACKEND_SESSION_KEY, result);
  localStorage.setItem(SESSION_KEY, result.email);
}

async function loginUser(email, password)  {
  const result = await apiAuth("login", {
    email: email.trim().toLowerCase(),
    password: password
  });
  writeJSON(localStorage, BACKEND_SESSION_KEY, result);
  localStorage.setItem(SESSION_KEY, result.email);
}

function logoutUser() {
  localStorage.removeItem(SESSION_KEY);
  localStorage.removeItem(BACKEND_SESSION_KEY);
  localStorage.removeItem(AUTH_ACCESS_TOKEN_KEY);
  sessionStorage.removeItem("cardify:draft");
}
