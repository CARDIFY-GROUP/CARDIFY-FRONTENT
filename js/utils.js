// utils.js – small reusable helper functions used by many modules.
// "export" makes a function available to other files that "import" it.

/* ---------- DOM shortcuts ---------- */

/** Find ONE element (or null). Example: $("#cardForm") */
export const $ = (selector, root = document) => root.querySelector(selector);

/** Find ALL elements and return a real array (so map/filter/forEach work). */
export const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

/* ---------- Text helpers ---------- */

/**
 * Make user text safe to put inside HTML.
 * Without this, a name like <script>…</script> could run code (XSS attack).
 */
export const escapeHtml = (value = "") =>
  String(value).replace(/[&<>"']/g, (char) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  }[char]));

/** "Dara Sok" -> "DS". Used when a card has no photo. */
export const getInitials = (name = "") =>
  name
    .trim()
    .split(/\s+/)
    .filter(Boolean)                 // remove empty pieces
    .slice(0, 2)                     // first two words only
    .map((word) => [...word][0].toUpperCase())
    .join("") || "?";

/** "Dara Sok!" -> "dara-sok" (used for file names). */
export const slugify = (text = "") =>
  text.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "") || "business-card";

/** "https://www.site.com/" -> "site.com" (shorter text for the card). */
export const displayUrl = (url = "") =>
  url.trim().replace(/^https?:\/\//i, "").replace(/^www\./i, "").replace(/\/$/, "");

/** Make sure a link starts with https:// so the browser can open it. */
export const normalizeUrl = (url = "") => {
  const trimmed = url.trim();
  if (!trimmed) return "";
  return /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
};

/* ---------- IDs, dates, timing ---------- */

/** Unique id like "card_lq3k9x2a7f". Time + random text. */
export const generateId = () =>
  `card_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;

/** "2026-12-15T10:00:00.000Z" -> "15 Dec 2026" */
export const formatDate = (isoString) => {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric" }).format(date);
};

/** Wait until the user stops typing for `delay` ms before running `callback`. */
export const debounce = (callback, delay = 250) => {
  let timerId;
  return (...args) => {
    clearTimeout(timerId);
    timerId = setTimeout(() => callback(...args), delay);
  };
};

/* ---------- Colours ---------- */

export const isHexColor = (value) => /^#[0-9a-f]{6}$/i.test(value || "");

/** Relative brightness of a #RRGGBB colour (0 = black, 1 = white). */
const getLuminance = (hex) => {
  const [red, green, blue] = [1, 3, 5]
    .map((start) => parseInt(hex.slice(start, start + 2), 16) / 255)
    .map((channel) => (channel <= 0.03928 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4));
  return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
};

/** Contrast between two colours: 1 (identical) … 21 (black on white). */
export const getContrastRatio = (colorA, colorB) => {
  const [lighter, darker] = [getLuminance(colorA), getLuminance(colorB)].sort((a, b) => b - a);
  return (lighter + 0.05) / (darker + 0.05);
};

/* ---------- Images ---------- */

/** Read a File and give back a data URL (text form of the image). */
export const readFileAsDataURL = (file) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.addEventListener("load", () => resolve(reader.result));
    reader.addEventListener("error", () => reject(new Error("Could not read the image file.")));
    reader.readAsDataURL(file);
  });

/**
 * Shrink a big image so it fits in localStorage (which is only ~5 MB).
 * Keeps PNG transparency for logos.
 */
export const resizeImage = (dataUrl, maxSize = 360) =>
  new Promise((resolve, reject) => {
    const image = new Image();
    image.addEventListener("load", () => {
      const scale = Math.min(1, maxSize / Math.max(image.width, image.height));
      const canvas = document.createElement("canvas");
      canvas.width = Math.round(image.width * scale);
      canvas.height = Math.round(image.height * scale);
      canvas.getContext("2d").drawImage(image, 0, 0, canvas.width, canvas.height);
      const isPng = dataUrl.startsWith("data:image/png");
      resolve(canvas.toDataURL(isPng ? "image/png" : "image/jpeg", 0.85));
    });
    image.addEventListener("error", () => reject(new Error("This file is not a valid image.")));
    image.src = dataUrl;
  });

/* ---------- Toast messages ---------- */

/** Small message at the bottom of the screen. type: "info" | "success" | "error" */
export const showToast = (message, type = "info") => {
  let toast = $("#toast");
  if (!toast) {
    toast = document.createElement("div");
    toast.id = "toast";
    toast.className = "toast";
    toast.setAttribute("role", "status");
    toast.setAttribute("aria-live", "polite");
    document.body.append(toast);
  }
  toast.textContent = message;
  toast.dataset.type = type;
  toast.classList.add("show");
  clearTimeout(showToast.timerId);
  showToast.timerId = setTimeout(() => toast.classList.remove("show"), 3200);
};

/* ---------- Shared page helpers ---------- */

/** Put the current year into <span id="year"> in the footer. */
export const setCurrentYear = () => {
  const yearElement = $("#year");
  if (yearElement) yearElement.textContent = new Date().getFullYear();
};

/**
 * Highlight the navigation link of the page we are on.
 * <body data-page="home"> and <a data-link="home"> must match.
 */
export const highlightActiveLink = () => {
  const currentPage = document.body.dataset.page;
  $$(".nav-link").forEach((link) => {
    const isActive = link.dataset.link === currentPage;
    link.classList.toggle("active", isActive);
    if (isActive) link.setAttribute("aria-current", "page");
  });
};
