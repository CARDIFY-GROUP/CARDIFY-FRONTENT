// =====================================================
// common.js – អ្វីដែលគ្រប់ទំព័រត្រូវការ
// ការពារទំព័រ, menu, ឆ្នាំនៅ footer
// =====================================================

const currentPage = document.body.dataset.page;   // ពី <body data-page="...">
const PUBLIC_PAGES = ["home", "login"];           // ទំព័រដែលមិនបាច់ login

// ទំព័រ home នៅខាងក្រៅ folder pages/ ដូច្នេះផ្លូវ link ខុសគ្នា
function pagePath(file) {
  if (currentPage === "home") return "pages/" + file;
  return file;
}

function homePath() {
  if (currentPage === "home") return "index.html";
  return "../index.html";
}

// តើ user គួរត្រូវបាននាំទៅទំព័រណា? ត្រឡប់ "" បើអាចនៅទំព័រនេះបាន
//   មិនទាន់ login -> នៅបានតែ Home និង Login
//   User          -> បើកវេបសាយ ឬ login -> Templates (ចុច Home ក្នុង menu នៅតែមើលបាន)
//   Admin         -> គ្មាន Home, My Cards, Create Card (ធ្វើក្នុង Admin Dashboard)
function getRedirect() {
  const user = getCurrentUser();

  if (!user) {
    if (PUBLIC_PAGES.includes(currentPage)) return "";
    return homePath();
  }

  if (currentPage === "login") return pagePath("templates.html");

  if (isAdmin()) {
    if (currentPage === "home") return pagePath("templates.html");
    if (currentPage === "my-cards" || currentPage === "create-card") return pagePath("admin.html");
    return "";
  }

  if (currentPage === "admin") return pagePath("templates.html");

  // link Home ក្នុង menu មាន ?view=home។ បើគ្មាន មានន័យថាទើបបើកវេបសាយ
  const clickedHome = new URLSearchParams(window.location.search).get("view") === "home";
  if (currentPage === "home" && !clickedHome) return pagePath("templates.html");
  return "";
}

// ត្រឡប់ false បើកំពុងប្ដូរទៅទំព័រផ្សេង
function checkPageAccess() {
  const target = getRedirect();
  if (target !== "") {
    // replace = ចុច Back មិនត្រឡប់មកទំព័រនេះវិញ
    window.location.replace(target);
    return false;
  }
  document.body.classList.add("auth-ok");   // បង្ហាញទំព័រ (មើល style.css)
  return true;
}

// កែ menu តាមស្ថានភាព login
function setupPageLinks() {
  if (!getCurrentUser()) {
    // មិនទាន់ login៖ link ទៅទំព័រដែលត្រូវ login នាំទៅទំព័រ Login
    const links = document.querySelectorAll('a[href*="templates.html"], a[href*="create-card.html"], a[href*="my-cards.html"]');
    for (const link of links) {
      link.href = pagePath("login.html");
    }
    return;
  }

  if (isAdmin()) {
    // admin៖ លាក់ Home, About, My Cards, Create Card ហើយ logo នាំទៅ Templates
    const hiddenLinks = document.querySelectorAll('.nav-menu a[href*="index.html"], footer nav a[href*="index.html"], a[href*="my-cards.html"], .nav-menu a[href*="create-card.html"], footer a[href*="create-card.html"]');
    for (const link of hiddenLinks) {
      link.hidden = true;
    }
    for (const logo of document.querySelectorAll("a.logo")) {
      logo.href = pagePath("templates.html");
    }
  } else {
    // user៖ link ទៅ Home បន្ថែម ?view=home ដើម្បីកុំអោយត្រូវនាំទៅ Templates
    for (const link of document.querySelectorAll('a[href*="index.html"]')) {
      link.href = homePath() + "?view=home" + link.hash;   // hash = "#about"
    }
  }

  // បន្ថែម menu "Admin" សម្រាប់ admin ប៉ុណ្ណោះ
  const menu = document.getElementById("navMenu");
  if (menu && isAdmin()) {
    const item = document.createElement("li");
    item.innerHTML = '<a class="nav-link" data-link="admin" href="' + pagePath("admin.html") + '">Admin Dashboard</a>';
    menu.appendChild(item);
  }
}

// បន្ថែមប៊ូតុង Log in / Log out ក្នុង menu
function setupAuthMenu() {
  const menu = document.getElementById("navMenu");
  if (!menu) return;

  const user = getCurrentUser();
  const item = document.createElement("li");
  item.className = "nav-user";

  if (user) {
    // បាន login៖ បង្ហាញឈ្មោះ និងប៊ូតុង Log out
    item.innerHTML =
      '<span class="nav-user-name">' + escapeHtml(user.name) + "</span>" +
      '<button type="button" class="btn btn-outline btn-sm">Log out</button>';

    item.querySelector("button").addEventListener("click", function () {
      logoutUser();
      window.location.href = homePath();   // logout -> ទៅ Home
    });
  } else {
    // មិនទាន់ login៖ បង្ហាញ link Log in
    let classes = "btn btn-outline btn-sm";
    if (currentPage === "login") classes += " active";
    item.innerHTML = '<a class="' + classes + '" href="' + pagePath("login.html") + '">Log in</a>';
  }

  menu.appendChild(item);
}

// បើក ឬបិទ menu លើទូរស័ព្ទ
function setMobileMenu(isOpen) {
  const button = document.getElementById("navToggle");
  const menu = document.getElementById("navMenu");

  menu.classList.toggle("open", isOpen);
  button.setAttribute("aria-expanded", isOpen);
  if (isOpen) {
    button.setAttribute("aria-label", "Close menu");
  } else {
    button.setAttribute("aria-label", "Open menu");
  }
}

// ប៊ូតុង ☰ នៅលើទូរស័ព្ទ
function setupMobileMenu() {
  const button = document.getElementById("navToggle");
  const menu = document.getElementById("navMenu");
  if (!button || !menu) return;

  button.addEventListener("click", function () {
    const isOpen = menu.classList.contains("open");
    setMobileMenu(!isOpen);
  });

  // ចុច link ណាមួយ -> បិទ menu
  menu.addEventListener("click", function (event) {
    if (event.target.closest("a")) setMobileMenu(false);
  });
}

// ដាក់ពណ៌លើ menu នៃទំព័រដែលកំពុងបើក
function setActiveLink(name) {
  const links = document.querySelectorAll("[data-link]");

  for (const link of links) {
    const isActive = link.dataset.link === name;
    link.classList.toggle("active", isActive);

    if (isActive) {
      link.setAttribute("aria-current", "page");
    } else {
      link.removeAttribute("aria-current");
    }
  }
}

function highlightActiveLink() {
  setActiveLink(currentPage);

  // "About" ជាផ្នែកមួយនៃទំព័រ Home៖ ប្ដូរពណ៌ menu ពេល scroll ដល់
  const about = document.getElementById("about");
  if (currentPage !== "home" || !about) return;

  function updateOnScroll() {
    const top = about.getBoundingClientRect().top;   // ចម្ងាយពីលើអេក្រង់
    if (top < window.innerHeight * 0.45) {
      setActiveLink("about");
    } else {
      setActiveLink("home");
    }
  }
  window.addEventListener("scroll", updateOnScroll);
  updateOnScroll();
}

// ដាក់ឆ្នាំបច្ចុប្បន្ននៅ footer
function showYear() {
  const yearElement = document.getElementById("year");
  if (yearElement) yearElement.textContent = new Date().getFullYear();
}

// បើ login/logout ក្នុង tab ផ្សេង ឬចុច Back -> ពិនិត្យម្ដងទៀត
function recheckLogin() {
  if (getRedirect() !== "") checkPageAccess();
}

/* ---------- ចាប់ផ្ដើម ---------- */

// ទំព័រនីមួយៗពិនិត្យ canOpenPage មុនពេលដំណើរការ
const canOpenPage = checkPageAccess();

showYear();
setupPageLinks();
highlightActiveLink();
setupAuthMenu();
setupMobileMenu();

window.addEventListener("storage", recheckLogin);
window.addEventListener("pageshow", recheckLogin);
