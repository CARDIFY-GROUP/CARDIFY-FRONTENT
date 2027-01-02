// =====================================================
// templates-page.js – ទំព័រ Templates៖ filter និងរើស template
// =====================================================

const gallery = document.getElementById("templateGallery");
const filters = document.getElementById("templateFilters");
const selectedName = document.getElementById("selectedName");
const countText = document.getElementById("templateCount");

let selectedId = getSavedTemplate().id;

// ដាក់ class "selected" លើប៊ូតុង
function setSelected(button, isSelected) {
  button.classList.toggle("selected", isSelected);
  button.setAttribute("aria-pressed", isSelected);
}

// បង្ហាញថា template ណាត្រូវបានរើស
function highlightSelected() {
  for (const button of gallery.querySelectorAll("[data-template-id]")) {
    setSelected(button, button.dataset.templateId === selectedId);
  }
}

// យក template តាមប្រភេទ
function getTemplatesByCategory(category) {
  if (category === "All") return TEMPLATES;

  const result = [];
  for (const template of TEMPLATES) {
    if (template.category === category) result.push(template);
  }
  return result;
}

// បង្ហាញ template តាមប្រភេទ
function showCategory(category) {
  const visible = getTemplatesByCategory(category);

  let html = "";
  for (const template of visible) {
    html += `
      <button type="button" class="tpl-card" data-template-id="${template.id}">
        ${renderCardHTML(sampleCardFor(template))}
        <span class="tpl-info">
          <strong>${escapeHtml(template.name)}</strong> <em class="tpl-tag">${escapeHtml(template.category)}</em>
          <small>${escapeHtml(template.description)}</small>
        </span>
        <span class="tpl-check">✓ Selected</span>
      </button>`;
  }
  gallery.innerHTML = html;
  observeFrames(gallery);
  highlightSelected();

  let word = "templates";
  if (visible.length === 1) word = "template";
  countText.textContent = visible.length + " " + word;

  // ដាក់ពណ៌លើប៊ូតុង filter ដែលបានចុច
  for (const button of filters.querySelectorAll("[data-category]")) {
    setSelected(button, button.dataset.category === category);
  }
}

// ចុចប៊ូតុង filter
function handleFilterClick(event) {
  const button = event.target.closest("[data-category]");
  if (button) showCategory(button.dataset.category);
}

// ចុចរើស template
function handleGalleryClick(event) {
  if (isAdmin()) return;

  const button = event.target.closest("[data-template-id]");
  if (!button) return;

  selectedId = button.dataset.templateId;
  const template = getTemplateById(selectedId);
  if (!template) return;
  saveSelectedTemplateId(selectedId);
  selectedName.textContent = template.name;
  highlightSelected();
}

function initTemplatesPage() {
  // បើកំពុង edit card ចាស់ ត្រូវត្រឡប់ទៅ card នោះវិញ
  const draft = peekDraft();
  if (draft && draft.editingId) {
    document.querySelector(".select-bar a").href = "create-card.html?id=" + encodeURIComponent(draft.editingId);
  }

  selectedName.textContent = getSavedTemplate().name;

  // admin មើលបានតែប៉ុណ្ណោះ (គ្មានការបង្កើត card)
  if (isAdmin()) {
    document.querySelector(".select-bar").hidden = true;
  }

  // បង្កើតប៊ូតុង filter
  for (const category of CATEGORIES) {
    filters.innerHTML += `<button type="button" class="chip-btn" data-category="${category}">${category}</button>`;
  }

  // Event delegation៖ listener តែមួយ សម្រាប់ប៊ូតុងទាំងអស់ខាងក្នុង
  filters.addEventListener("click", handleFilterClick);
  gallery.addEventListener("click", handleGalleryClick);

  showCategory("All");
}

if (canOpenPage) initTemplatesPage();
