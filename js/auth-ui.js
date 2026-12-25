// auth-ui.js – protects pages and adds Log in / Log out to the menu.

import { getCurrentUser, logoutUser } from "./auth.js";
import { $ } from "./utils.js";

/** Pages that need an account (matches <body data-page="...">). */
const PROTECTED_PAGES = ["create-card", "my-cards"];

/** Links are different on the home page and inside /pages/. */
const pagePath = (file) => (document.body.dataset.page === "home" ? `pages/${file}` : file);

const loginUrl = () => {
  const page = document.body.dataset.page;
  // "next" remembers where the user wanted to go (keeps ?id=... when editing).
  return `${pagePath("login.html")}?next=${encodeURIComponent(`${page}.html${window.location.search}`)}`;
};

/** Returns false (and goes to the login page) when this page needs a login. */
export const guardPage = () => {
  if (!PROTECTED_PAGES.includes(document.body.dataset.page)) return true;
  if (!getCurrentUser()) {
    window.location.replace(loginUrl());
    return false;
  }
  document.body.classList.add("auth-ok");     // now show the page (see style.css)
  return true;
};

export const setupAuthMenu = () => {
  const menu = $("#navMenu");
  if (!menu) return;

  const user = getCurrentUser();
  const item = document.createElement("li");
  item.className = "nav-user";

  if (user) {
    const name = document.createElement("span");
    name.className = "nav-user-name";
    name.textContent = user.name;               // textContent is safe against XSS
    const button = document.createElement("button");
    button.type = "button";
    button.className = "btn btn-outline btn-sm";
    button.textContent = "Log out";
    button.addEventListener("click", () => {
      logoutUser();
      window.location.href = pagePath("login.html");
    });
    item.append(name, button);
  } else {
    const link = document.createElement("a");
    link.className = "btn btn-outline btn-sm";
    link.href = pagePath("login.html");
    link.textContent = "Log in";
    item.append(link);
  }
  menu.append(item);

  // Logged out in another tab, or "Back" button after logout -> check again.
  const recheck = () => { if (!getCurrentUser() && PROTECTED_PAGES.includes(document.body.dataset.page)) window.location.replace(loginUrl()); };
  window.addEventListener("storage", recheck);
  window.addEventListener("pageshow", recheck);
};
