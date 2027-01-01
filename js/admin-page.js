// =====================================================
// admin-page.js – ទំព័រ Admin៖ មើលចំនួនសរុប, គ្រប់គ្រង template, user និង card
//
// ចំណាំ៖ ទំព័រនេះអានពី localStorage ដូច្នេះឃើញតែទិន្នន័យក្នុង browser នេះ
// ពេលមាន Backend ត្រូវប្ដូរទៅហៅ API ហើយ server ត្រូវពិនិត្យសិទ្ធិ admin
// =====================================================

const userRows = document.getElementById("userRows");
const grid = document.getElementById("cardsGrid");
const searchInput = document.getElementById("searchInput");
const deleteDialog = document.getElementById("deleteDialog");

// រាប់ card របស់ user ម្នាក់
function countCardsOf(email, cards) {
  let total = 0;
  for (const card of cards) {
    if (card.ownerEmail === email) total++;
  }
  return total;
}

// រក template ដែលគេប្រើច្រើនជាងគេ
function getMostUsedTemplate(cards) {
  const counts = {};   // ឧ. { "cute-bear": 2 }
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

    // មិនអនុញ្ញាតអោយលុប admin
    let action = "–";
    if (role !== "admin") {
      action = `<button type="button" class="btn btn-outline btn-sm btn-danger-text" data-delete-user="${escapeHtml(user.email)}">Delete</button>`;
    }

    html += `
      <tr>
        <td>${escapeHtml(user.name)}</td>
        <td>${escapeHtml(user.email)}</td>
        <td>${escapeHtml(role)}</td>
        <td>${countCardsOf(user.email, cards)}</td>
        <td>${action}</td>
      </tr>`;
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

// គូរទំព័រទាំងមូលឡើងវិញ
function renderAdmin() {
  const users = getUsers();
  const cards = storageGetCards();   // card របស់គ្រប់គ្នា

  showStats(users, cards);
  showUsers(users, cards);
  showCards(cards);
}

// បើកប្រអប់ "Are you sure?" ហើយហៅ onConfirm បើចុច Delete
function askToDelete(message, onConfirm) {
  document.getElementById("deleteText").textContent = message;
  deleteDialog.returnValue = "cancel";

  deleteDialog.addEventListener("close", function () {
    if (deleteDialog.returnValue === "confirm") {
      onConfirm();
      renderAdmin();
      showToast("Deleted.", "success");
    }
  }, { once: true });

  deleteDialog.showModal();
}

// លុប user និង card របស់គាត់
function removeUserAndCards(email) {
  for (const card of storageGetCards()) {
    if (card.ownerEmail === email) storageDeleteCard(card.id);
  }
  deleteUser(email);
}

function handleUserClick(event) {
  const button = event.target.closest("[data-delete-user]");
  if (!button) return;

  const email = button.dataset.deleteUser;
  askToDelete("Delete the user " + email + " and all their cards?", function () {
    removeUserAndCards(email);
  });
}

function handleCardClick(event) {
  const button = event.target.closest("[data-delete-card]");
  if (!button) return;

  const id = button.dataset.deleteCard;
  askToDelete("This card will be permanently deleted.", function () {
    storageDeleteCard(id);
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

const templateForm = document.getElementById("templateForm");

// អាន form ទៅជា object template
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

// បញ្ជី template ដែល admin បានបន្ថែម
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

  previewTemplate();
  showTemplateList();
}

function initAdminPage() {
  userRows.addEventListener("click", handleUserClick);
  grid.addEventListener("click", handleCardClick);
  searchInput.addEventListener("input", function () {
    showCards(storageGetCards());
  });
  initForms();
  renderAdmin();
}

if (canOpenPage) initAdminPage();
