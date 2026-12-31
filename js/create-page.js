// =====================================================
// create-page.js – ទំព័រ Create Card៖ form + live preview + save
// ប្រើសម្រាប់ edit ផងដែរ៖ create-card.html?id=card_123
//
// លំដាប់ការងារ៖
//   1. initCreatePage() ចាប់ផ្ដើមទំព័រ
//   2. loadCard()       រក card (ថ្មី ឬចាស់)
//   3. fillForm()       ដាក់ទិន្នន័យចូល form
//   4. refreshPreview() គូរ card រាល់ពេលមានការប្ដូរ
//   5. handleSubmit()   save
// =====================================================

const form = document.getElementById("cardForm");
const preview = document.getElementById("livePreview");
const saveButton = document.getElementById("saveBtn");
const pdfButton = document.getElementById("pdfBtn");
const photoInput = document.getElementById("photoInput");
const photoThumb = document.getElementById("photoThumb");
const photoError = document.getElementById("photoError");
const removePhoto = document.getElementById("removePhoto");

let currentCard;         // card ដែលកំពុងធ្វើ
let editingId = null;    // null = card ថ្មី

/* ---------- សារ error ---------- */

// បង្ហាញសារ error ក្រោម field (message = "" គឺលុប error)
function showFieldError(fieldName, message) {
  const errorElement = form.querySelector('[data-error-for="' + fieldName + '"]');
  const input = form.elements[fieldName];
  const hasError = message !== "";

  if (errorElement) errorElement.textContent = message;
  if (input) {
    input.classList.toggle("invalid", hasError);
    input.setAttribute("aria-invalid", hasError);
  }
}

// ពិនិត្យ field មួយ ហើយបង្ហាញ error
function checkField(field) {
  const message = validateField(field.name, field.value);
  showFieldError(field.name, message);
}

function clearAllErrors() {
  const errorElements = form.querySelectorAll("[data-error-for]");
  for (const element of errorElements) {
    showFieldError(element.dataset.errorFor, "");
  }
}

/* ---------- form និង preview ---------- */

// ដាក់តម្លៃរបស់ card ចូលក្នុង form
function fillForm(card) {
  const fields = form.elements;
  const textFields = ["fullName", "jobTitle", "company", "email", "phone", "website", "address", "description"];

  for (const name of textFields) {
    fields[name].value = card[name] || "";
  }
  fields.socials.value = (card.socials || []).join("\n");   // មួយ link មួយបន្ទាត់
  fields.bgColor.value = card.colors.background;
  fields.textColor.value = card.colors.text;
  fields.accentColor.value = card.colors.accent;
  fields.fontFamily.value = card.fontFamily;
  fields.corners.value = card.corners || "rounded";
  fields.photoShape.value = card.photoShape || "rounded";
  fields.photoFit.value = card.photoFit || "whole";

  const qr = getQrSettings(card);
  fields.qrEnabled.checked = qr.enabled;
  fields.qrSource.value = qr.source;
  fields.qrCustom.value = qr.custom;
  fields.qrColor.value = qr.color;
}

// បង្ហាញ/លាក់ ជម្រើស QR
function updateQrOptions() {
  const qr = getQrSettings(currentCard);
  document.getElementById("qrOptions").hidden = !qr.enabled;
  document.getElementById("qrCustomField").hidden = qr.source !== "custom";
  document.getElementById("qrLinkText").textContent = resolveQrLink(currentCard) || "No link yet";
  showFieldError("qrLink", validateQr(currentCard));
}

// រូបថតតូចក្បែរប៊ូតុង upload
function updatePhotoThumb() {
  const hasPhoto = Boolean(currentCard.image);
  photoThumb.hidden = !hasPhoto;
  removePhoto.hidden = !hasPhoto;
  if (hasPhoto) photoThumb.src = currentCard.image;
  photoThumb.dataset.shape = currentCard.photoShape || "rounded";
  photoThumb.dataset.fit = currentCard.photoFit || "whole";
}

// អាន form រួចគូរ preview ឡើងវិញ
function refreshPreview() {
  updateCardFromForm(currentCard, form);
  preview.innerHTML = renderCardHTML(currentCard, { placeholders: true, flip: true });
  observeFrames(preview);
  updateQrOptions();
  updatePhotoThumb();

  const words = countWords(currentCard.description);
  document.getElementById("descCount").textContent = words + " / " + MAX_DESCRIPTION_WORDS + " words";
}

/* ---------- រូបថត ---------- */

function handlePhotoChange() {
  const file = photoInput.files[0];
  if (!file) return;

  const problem = validateImageFile(file);
  photoError.textContent = problem;
  if (problem) {
    photoInput.value = "";
    return;
  }

  // FileReader អាន file រូប ទៅជាអក្សរ (data URL)
  const reader = new FileReader();

  reader.onload = async function () {
    try {
      currentCard.image = await resizeImage(reader.result);
      refreshPreview();
    } catch (error) {
      photoError.textContent = error.message;
    }
  };

  reader.onerror = function () {
    photoError.textContent = "Could not read the image file.";
  };

  reader.readAsDataURL(file);
}

function handleRemovePhoto() {
  currentCard.image = "";
  photoInput.value = "";
  photoError.textContent = "";
  refreshPreview();
}

/* ---------- ប៊ូតុង Save, PDF, Clear ---------- */

// ពិនិត្យ field ទាំងអស់។ ត្រឡប់ true បើត្រឹមត្រូវ
function checkForm() {
  let firstBadField = "";

  for (const name of CHECKED_FIELDS) {
    const message = validateField(name, form.elements[name].value);
    showFieldError(name, message);
    if (message && !firstBadField) firstBadField = name;
  }

  const qrError = validateQr(currentCard);
  showFieldError("qrLink", qrError);
  if (qrError && !firstBadField) firstBadField = "qrSource";

  if (firstBadField) {
    form.elements[firstBadField].focus();   // នាំ cursor ទៅកន្លែងខុស
    showToast("Please fix the highlighted fields.", "error");
    return false;
  }
  return true;
}

async function handleSubmit(event) {
  event.preventDefault();   // កុំអោយទំព័រ reload
  if (!checkForm()) return;

  saveButton.disabled = true;   // ការពារចុចពីរដង
  try {
    if (editingId) {
      await updateCard(editingId, currentCard);
      showToast("Card updated!", "success");
    } else {
      await createCard(currentCard);
      showToast("Card saved!", "success");
    }
    setTimeout(function () {
      window.location.href = "my-cards.html";
    }, 700);
  } catch (error) {
    showToast(error.message, "error");
    saveButton.disabled = false;
  }
}

async function handleDownloadPdf() {
  if (!checkForm()) return;

  pdfButton.disabled = true;
  pdfButton.textContent = "Creating PDF…";
  try {
    await downloadCardPdf(currentCard);
    showToast("PDF downloaded!", "success");
  } catch (error) {
    showToast(error.message, "error");
  }
  pdfButton.disabled = false;
  pdfButton.textContent = "Download PDF";
}

function handleReset() {
  if (!window.confirm("Clear the form and start again?")) return;

  const template = getTemplateById(currentCard.templateId) || TEMPLATES[0];
  currentCard = createEmptyCard(template);
  fillForm(currentCard);
  clearAllErrors();
  photoInput.value = "";
  photoError.textContent = "";
  refreshPreview();
}

/* ---------- ផ្ទុក card ---------- */

function showEditTitle() {
  document.getElementById("pageTitle").textContent = "Edit your card";
  saveButton.textContent = "Save changes";
}

// ករណី 1៖ ទើបត្រឡប់ពីទំព័រ Templates
function loadFromDraft(draft) {
  currentCard = draft.card;
  editingId = draft.editingId;

  const chosen = getSavedTemplate();
  if (chosen.id !== currentCard.templateId) {
    // template ថ្មី = ពណ៌ និង font ថ្មី។ អក្សរដែលវាយរួចនៅដដែល
    currentCard.templateId = chosen.id;
    currentCard.layout = chosen.layout || "";
    currentCard.colors = Object.assign({}, chosen.colors);
    currentCard.fontFamily = chosen.font;
  }
}

// ករណី 2៖ កែ card ចាស់ (មាន ?id= ក្នុង URL)
async function loadSavedCard(id) {
  try {
    currentCard = await getCardById(id);
    if (currentCard) {
      editingId = currentCard.id;
    } else {
      showToast("That card was not found. Starting a new one.", "error");
    }
  } catch (error) {
    showToast(error.message, "error");
  }
}

async function loadCard() {
  const params = new URLSearchParams(window.location.search);   // អាន ?id=... ពី URL
  const id = params.get("id");
  const draft = takeDraft(id);

  if (draft) {
    loadFromDraft(draft);
  } else if (id) {
    await loadSavedCard(id);
  }

  // ករណី 3៖ card ថ្មី
  if (!currentCard) currentCard = createEmptyCard(getSavedTemplate());
  if (editingId) showEditTitle();
}

/* ---------- ចាប់ផ្ដើម ---------- */

// ដាក់ font ក្នុង <select>
function addFontOptions() {
  for (const font of FONTS) {
    form.elements.fontFamily.innerHTML += `<option value="${font}" style="font-family:'${font}'">${font}</option>`;
  }
}

// ភ្ជាប់ event ទាំងអស់
function addEventListeners() {
  // មុនទៅទំព័រ Templates រក្សាអ្វីដែលបានវាយ
  document.getElementById("changeTemplate").addEventListener("click", function () {
    saveSelectedTemplateId(currentCard.templateId);
    saveDraft({ editingId: editingId, card: currentCard });
  });

  // "input" = រាល់ពេលវាយអក្សរ ឬប្ដូរពណ៌
  form.addEventListener("input", function (event) {
    const field = event.target;
    if (field.type === "file") return;

    refreshPreview();

    // ពិនិត្យឡើងវិញ ពេល user កំពុងកែ field ដែលខុស
    const isChecked = CHECKED_FIELDS.includes(field.name);
    const isInvalid = field.classList.contains("invalid");
    if (isChecked && (isInvalid || field.name === "description")) {
      checkField(field);
    }
  });

  // "focusout" = ពេល user ចាកចេញពី field
  form.addEventListener("focusout", function (event) {
    const field = event.target;
    if (CHECKED_FIELDS.includes(field.name)) checkField(field);
  });

  photoInput.addEventListener("change", handlePhotoChange);
  removePhoto.addEventListener("click", handleRemovePhoto);
  form.addEventListener("submit", handleSubmit);
  pdfButton.addEventListener("click", handleDownloadPdf);
  document.getElementById("resetBtn").addEventListener("click", handleReset);
}

async function initCreatePage() {
  addFontOptions();
  await loadCard();
  fillForm(currentCard);

  const template = getTemplateById(currentCard.templateId) || TEMPLATES[0];
  document.getElementById("templateName").textContent = template.name;

  refreshPreview();
  addEventListeners();
}

if (canOpenPage) initCreatePage();
