// create-page.js – the "Create Card" page: form + live preview + save.
// Also used for EDITING: pages/create-card.html?id=card_123 loads that card.

import { $, $$, showToast, readFileAsDataURL, resizeImage } from "./utils.js";
import { validateCard, validateField, validateImageFile, validateQr, hasRule } from "./validation.js";
import { DEFAULT_QR, resolveQrLink } from "./qr.js";
import { createEmptyCard, cardFromForm, getCardById, createCard, updateCard } from "./card.js";
import {
  TEMPLATES, FONTS, getTemplateById, getSavedTemplate, saveSelectedTemplate,
  renderTemplateChips, setSelectedChip,
} from "./templates.js";
import { updatePreview } from "./preview.js";
import { downloadCardPdf } from "./pdf.js";

// The card being edited right now. Every change updates this object.
let currentCard;
let editingId = null;       // null = new card, otherwise the id of the card we edit

/* ---------- small helpers ---------- */

const getElements = () => ({
  form: $("#cardForm"),
  preview: $("#livePreview"),
  chips: $("#templateChips"),
  saveButton: $("#saveBtn"),
  pdfButton: $("#pdfBtn"),
  photoInput: $("#photoInput"),
  photoThumb: $("#photoThumb"),
  photoError: $("#photoError"),
  removePhoto: $("#removePhoto"),
  title: $("#pageTitle"),
});

/** Read every form field into one object: { fullName: "...", email: "..." } */
const readForm = (form) => Object.fromEntries(new FormData(form));

/** Show (or clear) the error text under one field. */
const showFieldError = (form, fieldName, message) => {
  const errorElement = $(`[data-error-for="${fieldName}"]`, form);
  const input = form.elements[fieldName];
  if (errorElement) errorElement.textContent = message;
  if (input) {
    input.classList.toggle("invalid", Boolean(message));
    input.setAttribute("aria-invalid", String(Boolean(message)));
  }
};

/** Put a card's values into the form inputs. */
const fillForm = (form, card) => {
  const { fullName, jobTitle, company, email, phone, website, address, description } = card;   // destructuring
  Object.entries({ fullName, jobTitle, company, email, phone, website, address, description })
    .forEach(([name, value]) => { form.elements[name].value = value; });

  form.elements.socials.value = card.socials.join("\n");
  form.elements.bgColor.value = card.colors.background;
  form.elements.textColor.value = card.colors.text;
  form.elements.accentColor.value = card.colors.accent;
  form.elements.fontFamily.value = card.fontFamily;

  const qr = { ...DEFAULT_QR, ...card.qr };           // old cards have no "qr" yet -> defaults
  form.elements.qrEnabled.checked = qr.enabled;
  form.elements.qrSource.value = qr.source;
  form.elements.qrCustom.value = qr.custom;
  form.elements.qrColor.value = qr.color;
};

/** Show/hide the QR options and tell the user where the QR code will lead. */
const updateQrUi = (els) => {
  const qr = { ...DEFAULT_QR, ...currentCard.qr };
  $("#qrOptions").hidden = !qr.enabled;
  $("#qrCustomField").hidden = qr.source !== "custom";
  $("#qrLinkText").textContent = resolveQrLink(currentCard) || "No link yet";
  showFieldError(els.form, "qrLink", qr.enabled ? validateQr(currentCard) : "");
};

/** Show or hide the little photo thumbnail. */
const renderPhotoState = ({ photoThumb, removePhoto }) => {
  const hasPhoto = Boolean(currentCard.image);
  photoThumb.hidden = !hasPhoto;
  removePhoto.hidden = !hasPhoto;
  if (hasPhoto) photoThumb.src = currentCard.image;
};

/** Rebuild currentCard from the form and redraw the preview. */
const refreshPreview = (els) => {
  currentCard = cardFromForm(currentCard, readForm(els.form));
  updatePreview(els.preview, currentCard, { placeholders: true, flip: true });
  updateQrUi(els);
};

/* ---------- event handlers ---------- */

const handleTemplateSelect = (els, template) => {
  saveSelectedTemplate(template.id);
  currentCard.templateId = template.id;
  // A new template brings its own colours and font.
  currentCard.colors = { ...template.colors };
  currentCard.fontFamily = template.font;
  fillForm(els.form, currentCard);
  refreshPreview(els);
};

const handlePhotoChange = async (els, event) => {
  const [file] = event.target.files;       // destructuring: first selected file
  if (!file) return;

  const problem = validateImageFile(file);
  els.photoError.textContent = problem;
  if (problem) {
    event.target.value = "";
    return;
  }

  try {
    const dataUrl = await readFileAsDataURL(file);       // FileReader
    currentCard.image = await resizeImage(dataUrl);      // shrink so it fits in localStorage
    renderPhotoState(els);
    refreshPreview(els);
  } catch (error) {
    els.photoError.textContent = error.message;
  }
};

const handleRemovePhoto = (els) => {
  currentCard.image = "";
  els.photoInput.value = "";
  els.photoError.textContent = "";
  renderPhotoState(els);
  refreshPreview(els);
};

/** Check all fields; show the errors; return true when the form is OK. */
const checkForm = (els) => {
  const { isValid, errors } = validateCard(readForm(els.form));
  $$("[data-error-for]", els.form).forEach((element) => {
    showFieldError(els.form, element.dataset.errorFor, errors[element.dataset.errorFor] || "");
  });

  const qrError = validateQr(currentCard);
  showFieldError(els.form, "qrLink", qrError);

  if (!isValid || qrError) {
    const firstBadField = Object.keys(errors)[0] ?? "qrSource";
    els.form.elements[firstBadField].focus();
    showToast("Please fix the highlighted fields.", "error");
  }
  return isValid && !qrError;
};

const handleSubmit = async (els, event) => {
  event.preventDefault();                       // stop the browser from reloading the page
  if (!checkForm(els)) return;

  els.saveButton.disabled = true;
  try {
    if (editingId) {
      await updateCard(editingId, currentCard);
      showToast("Card updated!", "success");
    } else {
      await createCard(currentCard);
      showToast("Card saved!", "success");
    }
    setTimeout(() => { window.location.href = "my-cards.html"; }, 700);
  } catch (error) {
    showToast(error.message, "error");
    els.saveButton.disabled = false;
  }
};

const handleDownloadPdf = async (els) => {
  if (!checkForm(els)) return;
  els.pdfButton.disabled = true;
  els.pdfButton.textContent = "Creating PDF…";
  try {
    await downloadCardPdf(currentCard);
    showToast("PDF downloaded!", "success");
  } catch (error) {
    showToast(error.message, "error");
  } finally {
    els.pdfButton.disabled = false;
    els.pdfButton.textContent = "Download PDF";
  }
};

const handleReset = (els) => {
  if (!window.confirm("Clear the form and start again?")) return;
  currentCard = createEmptyCard(getTemplateById(currentCard.templateId) ?? TEMPLATES[0]);
  fillForm(els.form, currentCard);
  $$("[data-error-for]", els.form).forEach((el) => showFieldError(els.form, el.dataset.errorFor, ""));
  els.photoError.textContent = "";
  renderPhotoState(els);
  refreshPreview(els);
};

/* ---------- start ---------- */

export const initCreatePage = async () => {
  const els = getElements();
  if (!els.form) return;

  // Fill the font <select> from the FONTS array.
  els.form.elements.fontFamily.innerHTML = FONTS
    .map((font) => `<option value="${font}" style="font-family:'${font}'">${font}</option>`)
    .join("");

  // Edit mode? The address looks like create-card.html?id=card_abc
  const idFromUrl = new URLSearchParams(window.location.search).get("id");
  if (idFromUrl) {
    try {
      const savedCard = await getCardById(idFromUrl);
      if (savedCard) {
        currentCard = savedCard;
        editingId = savedCard.id;
        els.title.textContent = "Edit your card";
        els.saveButton.textContent = "Save changes";
      } else {
        showToast("That card was not found. Starting a new one.", "error");
      }
    } catch (error) {
      showToast(error.message, "error");
    }
  }
  currentCard ??= createEmptyCard(getSavedTemplate());     // "??=" : only if still empty

  fillForm(els.form, currentCard);
  renderTemplateChips(els.chips, currentCard.templateId, (template) => handleTemplateSelect(els, template));
  setSelectedChip(els.chips, currentCard.templateId);
  renderPhotoState(els);
  refreshPreview(els);

  // "input" fires on every keystroke / colour change -> live preview.
  els.form.addEventListener("input", (event) => {
    if (event.target.type === "file") return;
    refreshPreview(els);
    // Clear the old error as soon as the user starts fixing the field.
    if (hasRule(event.target.name) && event.target.classList.contains("invalid")) {
      showFieldError(els.form, event.target.name, validateField(event.target.name, event.target.value));
    }
  });

  // "focusout" fires when the user leaves a field -> validate that one field.
  els.form.addEventListener("focusout", (event) => {
    const { name, value } = event.target;
    if (hasRule(name)) showFieldError(els.form, name, validateField(name, value));
  });

  els.photoInput.addEventListener("change", (event) => handlePhotoChange(els, event));
  els.removePhoto.addEventListener("click", () => handleRemovePhoto(els));
  els.form.addEventListener("submit", (event) => handleSubmit(els, event));
  els.pdfButton.addEventListener("click", () => handleDownloadPdf(els));
  $("#resetBtn").addEventListener("click", () => handleReset(els));
};
