// auth.js – TEMPORARY accounts stored in the browser (localStorage).
//
// NOTE: this runs only in the browser, so it is NOT real security: anyone can
// edit localStorage with DevTools. When the backend is ready, registerUser,
// loginUser and logoutUser must call the server, and the server must check
// every request.

const USERS_KEY = "cardify:users";
const SESSION_KEY = "cardify:session";

/* ---------- helpers ---------- */

const readUsers = () => {
  try {
    const users = JSON.parse(localStorage.getItem(USERS_KEY) || "[]");
    return Array.isArray(users) ? users : [];
  } catch (error) {
    console.error("Could not read users:", error);
    return [];
  }
};

const normalizeEmail = (email) => email.trim().toLowerCase();

const toHex = (bytes) => [...new Uint8Array(bytes)].map((b) => b.toString(16).padStart(2, "0")).join("");

/** Turn the password into a hash (PBKDF2), so the real password is never saved. */
const hashPassword = async (password, salt) => {
  if (!window.crypto?.subtle) {
    throw new Error("Please open the site with http://localhost or https://.");
  }
  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey("raw", encoder.encode(password), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits(
    { name: "PBKDF2", hash: "SHA-256", salt: encoder.encode(salt), iterations: 100000 }, key, 256,
  );
  return toHex(bits);
};

const startSession = (email) => localStorage.setItem(SESSION_KEY, email);

/* ---------- public functions ---------- */

/** The logged-in user { name, email }, or null. */
export const getCurrentUser = () => {
  const email = localStorage.getItem(SESSION_KEY);
  const user = readUsers().find((item) => item.email === email);
  return user ? { name: user.name, email: user.email } : null;
};

export const registerUser = async ({ name, email, password }) => {
  const cleanEmail = normalizeEmail(email);
  const salt = toHex(crypto.getRandomValues(new Uint8Array(16)));
  const passwordHash = await hashPassword(password, salt);

  const users = readUsers();
  if (users.some((user) => user.email === cleanEmail)) {
    throw new Error("This email already has an account. Please log in.");
  }
  localStorage.setItem(USERS_KEY, JSON.stringify([...users, { name: name.trim(), email: cleanEmail, salt, passwordHash }]));
  startSession(cleanEmail);
};

export const loginUser = async ({ email, password }) => {
  const user = readUsers().find((item) => item.email === normalizeEmail(email));
  // Same message for both cases, so nobody can test which emails exist.
  if (!user || (await hashPassword(password, user.salt)) !== user.passwordHash) {
    throw new Error("Wrong email or password.");
  }
  startSession(user.email);
};

export const logoutUser = () => localStorage.removeItem(SESSION_KEY);
