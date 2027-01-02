// =====================================================
// admin-page.js – ទំព័រ Admin៖ មើលចំនួនសរុប, គ្រប់គ្រង template, user និង card
//
// ប្រើ Backend API ពេល CARDIFY_USE_BACKEND = true
// និងប្រើ localStorage ពេលដំណើរការជា Demo mode
// =====================================================

const adminUsesBackend = window.USE_BACKEND === true;
const userRows = document.getElementById("userRows");
const grid = document.getElementById("cardsGrid");
const searchInput = document.getElementById("searchInput");
const deleteDialog = document.getElementById("deleteDialog");
const templateForm = document.getElementById("templateForm");

let adminUsers = [];
let adminCards = [];

// រាប់ card របស់ user ម្នាក់
function countCardsOf(user, cards) {
  let total = 0;
  for (const card of cards) {
    if (adminUsesBackend && user.id !== undefined && card.ownerId !== undefined) {
      if (String(card.ownerId) === String(user.id)) total++;
    } else if (card.ownerEmail === user.email) {
      total++;
    }
  }
  return total;
}

// រក template ដែលគេប្រើច្រើនជាងគេ
function getMostUsedTemplate(cards) {
  const counts = {};
  let bestId = "";

  for (const card of cards) {
    counts[card.templateId] = (counts[card.templateId] || 0) + 1;
    if (bestId === "" || counts[card.templateId] > counts[bestId]) {
      bestId = card.templateId;
    }
  }

  const template = getTemplateById(bestId);
  if (template) return { name: template.name, count: counts[bestId] };
  return null;
}

function showStats(users, cards) {
  document.getElementById("statUsers").textContent = users.length;
  document.getElementById("statCards").textContent = cards.length;
  const mostUsed = getMostUsedTemplate(cards);
  document.getElementById("statTemplate").textContent = mostUsed ? mostUsed.name : "–";
  document.getElementById("statTemplateCount").textContent =
    mostUsed ? "Used by " + mostUsed.count + (mostUsed.count === 1 ? " card" : " cards") : "";
}

function showUsers(users, cards) {
  let html = "";

  for (const user of users) {
    const role = user.role || "user";
    const userKey = adminUsesBackend ? String(user.id) : user.email;

    // មិនអនុញ្ញាតអោយលុប admin
    let action = "–";
    if (role !== "admin") {
      action = `<button type="button" class="btn btn-outline btn-sm btn-danger-text" data-delete-user="${escapeHtml(userKey)}" data-user-email="${escapeHtml(user.email)}">Delete</button>`;
    }

    html += `
      <tr>
        <td>${escapeHtml(user.name || "–")}</td>
        <td>${escapeHtml(user.email)}</td>
        <td>${escapeHtml(role)}</td>
        <td>${countCardsOf(user, cards)}</td>
        <td>${action}</td>
      </tr>`;
  }
  if (users.length === 0) {
    html = '<tr><td colspan="5">No users found.</td></tr>';
  }
  userRows.innerHTML = html;
}

function showCards(cards) {
  const visible = searchCards(cards, searchInput.value);
  let html = "";

  for (const card of visible) {
    html += `
      <article class="saved-card">
        ${renderCardHTML(card, { flip: true })}
        <div class="saved-card-body">
          <div>
            <h3>${escapeHtml(card.fullName)}</h3>
            <p>Owner: ${escapeHtml(card.ownerEmail || "no owner")}</p>
            <small>Updated ${formatDate(card.updatedAt)}</small>
          </div>
          <div class="saved-actions">
            <button type="button" class="btn btn-outline btn-sm btn-danger-text" data-delete-card="${escapeHtml(card.id)}">Delete</button>
          </div>
        </div>
      </article>`;
  }
  if (visible.length === 0) html = "<p>No cards found.</p>";

  grid.innerHTML = html;
  document.getElementById("cardCount").textContent = visible.length + " of " + cards.length;
  observeFrames(grid);
}

// ផ្ទុកទិន្នន័យ (ពី Backend ឬ localStorage) ហើយគូរទំព័រឡើងវិញ
async function renderAdmin() {
  try {
    if (adminUsesBackend) {
      const [users, cards] = await Promise.all([
        apiAdminGetUsers(),
        apiAdminGetCards()
      ]);
      adminUsers = users;
      adminCards = cards;
    } else {
      adminUsers = getUsers();
      adminCards = storageGetCards();
    }

    showStats(adminUsers, adminCards);
    showUsers(adminUsers, adminCards);
    showCards(adminCards);
  } catch (error) {
    console.error(error);
    showToast(error.message || "Could not load admin data.", "error");
    userRows.innerHTML = '<tr><td colspan="5">Could not load users.</td></tr>';
    grid.innerHTML = "<p>Could not load cards.</p>";
  }
}

// បើកប្រអប់ "Are you sure?" ហើយហៅ onConfirm បើចុច Delete
function askToDelete(message, onConfirm) {
  document.getElementById("deleteText").textContent = message;
  deleteDialog.returnValue = "cancel";

  deleteDialog.addEventListener("close", async function () {
    if (deleteDialog.returnValue !== "confirm") return;
    try {
      await onConfirm();
      await renderAdmin();
      showToast("Deleted.", "success");
    } catch (error) {
      showToast(error.message || "Could not delete.", "error");
    }
  }, { once: true });

  deleteDialog.showModal();
}

// លុប user និង card របស់គាត់ (localStorage mode)
function removeUserAndCardsLocal(email) {
  for (const card of storageGetCards()) {
    if (card.ownerEmail === email) storageDeleteCard(card.id);
  }
  deleteUser(email);
}

function handleUserClick(event) {
  const button = event.target.closest("[data-delete-user]");
  if (!button) return;

  const targetKey = button.dataset.deleteUser;
  const email = button.dataset.userEmail || targetKey;
  askToDelete("Delete the user " + email + " and all their cards?", async function () {
    if (adminUsesBackend) {
      await apiAdminDeleteUser(targetKey);
    } else {
      removeUserAndCardsLocal(targetKey);
    }
  });
}

function handleCardClick(event) {
  const button = event.target.closest("[data-delete-card]");
  if (!button) return;

  const id = button.dataset.deleteCard;
  askToDelete("This card will be permanently deleted.", async function () {
    if (adminUsesBackend) {
      await apiAdminDeleteCard(id);
    } else {
      storageDeleteCard(id);
    }
  });
}

// បង្កើតជម្រើសក្នុង <select>
function fillSelect(select, items) {
  select.innerHTML = "";
  for (const item of items) {
    select.add(new Option(item.label, item.value));
  }
}

/* ---------- form បន្ថែម template ---------- */

function readTemplateForm() {
  const fields = templateForm.elements;
  return {
    id: "custom-" + generateId(),
    category: fields.tplCategory.value,
    name: fields.tplName.value.trim(),
    description: fields.tplDescription.value.trim(),
    colors: {
      background: fields.tplBackground.value,
      text: fields.tplText.value,
      accent: fields.tplAccent.value
    },
    font: fields.tplFont.value,
    layout: fields.tplLayout.value
  };
}

function previewTemplate() {
  const preview = document.getElementById("templatePreview");
  preview.innerHTML = renderCardHTML(sampleCardFor(readTemplateForm()));
  observeFrames(preview);
}

function showTemplateList() {
  let html = "";
  for (const template of getCustomTemplates()) {
    html += `
      <li>
        <span><strong>${escapeHtml(template.name)}</strong> · ${escapeHtml(template.category)}</span>
        <button type="button" class="btn btn-outline btn-sm btn-danger-text" data-delete-template="${escapeHtml(template.id)}">Delete</button>
      </li>`;
  }
  document.getElementById("templateList").innerHTML = html;
}

function handleTemplateSubmit(event) {
  event.preventDefault();
  const error = document.getElementById("templateError");
  const template = readTemplateForm();

  if (template.name.length < 2) {
    error.textContent = "Enter a template name (at least 2 characters).";
    return;
  }
  error.textContent = "";

  try {
    addCustomTemplate(template);
  } catch (problem) {
    showToast(problem.message, "error");
    return;
  }
  templateForm.reset();
  previewTemplate();
  showTemplateList();
  showToast("Template added!", "success");
}

function handleTemplateDelete(event) {
  const button = event.target.closest("[data-delete-template]");
  if (!button) return;

  askToDelete("Delete this template? Saved cards keep their design.", function () {
    deleteCustomTemplate(button.dataset.deleteTemplate);
    showTemplateList();
  });
}

function initForms() {
  const categories = CATEGORIES.filter(function (name) { return name !== "All"; });
  fillSelect(templateForm.elements.tplCategory, categories.map(function (name) {
    return { label: name, value: name };
  }));
  fillSelect(templateForm.elements.tplFont, FONTS.map(function (font) {
    return { label: font, value: font };
  }));
  fillSelect(templateForm.elements.tplLayout, TEMPLATES.slice(0, BUILT_IN_COUNT).map(function (template) {
    return { label: template.name, value: template.id };
  }));

  templateForm.addEventListener("input", previewTemplate);
  templateForm.addEventListener("submit", handleTemplateSubmit);
  document.getElementById("templateList").addEventListener("click", handleTemplateDelete);

  if (adminUsesBackend) {
    const note = document.createElement("p");
    note.className = "hint";
    note.textContent = "Custom templates are saved in this browser only and are not yet stored on the server.";
    templateForm.insertBefore(note, templateForm.firstChild);
  }

  previewTemplate();
  showTemplateList();
}

function initAdminPage() {
  const subtitle = document.getElementById("adminSubtitle");
  if (subtitle && !adminUsesBackend) {
    subtitle.textContent = "Demo mode: managing users and cards saved in this browser.";
  }

  userRows.addEventListener("click", handleUserClick);
  grid.addEventListener("click", handleCardClick);
  searchInput.addEventListener("input", function () {
    showCards(adminCards);
  });
  initForms();
  renderAdmin();
}

if (canOpenPage) initAdminPage();
