// main.js – the entry point. Every page loads this file with:
//   <script type="module" src="js/main.js"></script>
// It starts what every page shares, then the code of the page we are on.

import { setCurrentYear, highlightActiveLink } from "./utils.js";
import { initHomePage } from "./home-page.js";
import { initCreatePage } from "./create-page.js";
import { initTemplatesPage } from "./templates-page.js";
import { initMyCardsPage } from "./my-cards-page.js";
import { initLoginPage } from "./login-page.js";
import { guardPage, setupAuthMenu } from "./auth-ui.js";

/** Open and close the menu on small screens (hamburger button). */
const setupMobileMenu = () => {
  const toggleButton = document.querySelector("#navToggle");
  const menu = document.querySelector("#navMenu");
  if (!toggleButton || !menu) return;      // guard clause: this page has no menu

  toggleButton.addEventListener("click", () => {
    const isOpen = menu.classList.toggle("open");
    toggleButton.setAttribute("aria-expanded", String(isOpen));
    toggleButton.setAttribute("aria-label", isOpen ? "Close menu" : "Open menu");
  });

  // Clicking a link closes the menu again.
  menu.addEventListener("click", (event) => {
    if (event.target.closest("a")) {
      menu.classList.remove("open");
      toggleButton.setAttribute("aria-expanded", "false");
    }
  });
};

// Which function belongs to which page? (matches <body data-page="...">)
const pageInitializers = {
  home: initHomePage,
  "create-card": initCreatePage,
  templates: initTemplatesPage,
  "my-cards": initMyCardsPage,
  login: initLoginPage,
};

const init = () => {
  if (!guardPage()) return;     // not logged in: we are going to the login page

  setCurrentYear();
  highlightActiveLink();
  setupAuthMenu();
  setupMobileMenu();

  const startPage = pageInitializers[document.body.dataset.page];
  if (startPage) {
    // try/catch so one broken page never stops the rest of the site.
    Promise.resolve(startPage()).catch((error) => console.error("Page failed to start:", error));
  }
};

document.addEventListener("DOMContentLoaded", init);
