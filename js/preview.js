// preview.js – turns a card OBJECT into the HTML of a business card.
// The same function draws the live preview, the template gallery, the
// My Cards dashboard and the PDF, so a card looks identical everywhere.

import { getQrImage } from "./qr.js";
import { getDecoration } from "./decor.js";
import { $$, escapeHtml, getInitials, displayUrl, isHexColor, getContrastRatio } from "./utils.js";

export const CARD_WIDTH = 560;    // the card is designed at 560 x 320 px (3.5 x 2 inch)
export const CARD_HEIGHT = 320;

/* Small icons. The colour is written INTO the svg so it also works in the PDF. */
const ICONS = {
  email: '<path d="M3 6h18v12H3z"/><path d="M3 7l9 7 9-7"/>',
  phone: '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"/>',
  website: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>',
  address: '<path d="M12 21s7-6 7-11a7 7 0 0 0-14 0c0 5 7 11 7 11z"/><circle cx="12" cy="10" r="2.5"/>',
};

const iconSvg = (name, color) =>
  `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="${color}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name]}</svg>`;

/**
 * Build the HTML text of ONE card (template literals with ${ } holes).
 * options.placeholders  -> show grey "Your Name" when empty (live preview)
 * options.forExport     -> square corners, used for the PDF
 */
export const cardMarkup = (card, { placeholders = false, forExport = false } = {}) => {
  // --- 1. Safe values (never trust data that came from storage) ---
  const colors = card.colors || {};
  const background = isHexColor(colors.background) ? colors.background : "#FFFFFF";
  const textColor = isHexColor(colors.text) ? colors.text : "#0F172A";
  const accent = isHexColor(colors.accent) ? colors.accent : "#2563EB";
  const fontName = /^[\w\s-]+$/.test(card.fontFamily || "") ? card.fontFamily : "Inter";
  const templateClass = String(card.templateId || "").replace(/[^a-z0-9-]/gi, "");

  // Icons use the accent colour, unless it is hard to see on the background.
  const iconColor = getContrastRatio(accent, background) >= 2.2 ? accent : textColor;

  // --- 2. Pieces of the card ---
  const hasPhoto = typeof card.image === "string" && card.image.startsWith("data:image/");
  const avatar = hasPhoto
    ? `<div class="cf-avatar"><img src="${card.image}" alt=""></div>`
    : `<div class="cf-avatar">${escapeHtml(getInitials(card.fullName))}</div>`;

  const name = card.fullName
    ? escapeHtml(card.fullName)
    : placeholders ? '<span class="cf-placeholder">Your Name</span>' : "";
  const job = card.jobTitle
    ? escapeHtml(card.jobTitle)
    : placeholders ? '<span class="cf-placeholder">Job Title</span>' : "";

  // Contact lines: only the fields that are filled in.
  const contactFields = [
    ["email", card.email],
    ["phone", card.phone],
    ["website", displayUrl(card.website || "")],
    ["address", card.address],
  ];
  const contactItems = contactFields
    .filter(([, value]) => value)                                   // keep filled fields
    .map(([icon, value]) => `<li>${iconSvg(icon, iconColor)}<span>${escapeHtml(value)}</span></li>`)
    .join("");

  const socialItems = (card.socials || [])
    .slice(0, 5)
    .map((link) => `<span>${escapeHtml(displayUrl(link))}</span>`)
    .join("");

  const decoration = getDecoration(templateClass);   // cute picture, or "" for other templates
  const qrImage = getQrImage(card);      // "" when the card has no QR code

  // --- 3. Put everything together ---
  return `
    <div class="cf-card tpl-${templateClass}${forExport ? " is-export" : ""}"
         style="--card-bg:${background};--card-text:${textColor};--card-accent:${accent};--card-font:'${fontName}','Noto Sans Khmer',sans-serif">
      ${decoration ? `<img class="cf-deco" src="${decoration}" alt="">` : ""}
      <div class="cf-body${qrImage ? " has-qr" : ""}">
        <div class="cf-head">
          ${avatar}
          <div class="cf-id">
            <div class="cf-name">${name}</div>
            ${job ? `<div class="cf-job">${job}</div>` : ""}
            ${card.company ? `<div class="cf-company">${escapeHtml(card.company)}</div>` : ""}
          </div>
        </div>
        ${card.description ? `<p class="cf-desc">${escapeHtml(card.description)}</p>` : ""}
        ${contactItems ? `<ul class="cf-contact">${contactItems}</ul>` : ""}
        ${socialItems ? `<div class="cf-socials">${socialItems}</div>` : ""}
      </div>
      ${qrImage ? `<div class="cf-qr"><img src="${qrImage}" alt="QR code"></div>` : ""}
    </div>`;
};

/**
 * The BACK of the card: accent colour, name + company, QR code and links.
 * It always has something to show, even when the QR code is switched off.
 */
export const cardBackMarkup = (card, { placeholders = false, forExport = false } = {}) => {
  const colors = card.colors || {};
  const background = isHexColor(colors.background) ? colors.background : "#FFFFFF";
  const accent = isHexColor(colors.accent) ? colors.accent : "#2563EB";
  const fontName = /^[\w\s-]+$/.test(card.fontFamily || "") ? card.fontFamily : "Inter";
  const templateClass = String(card.templateId || "").replace(/[^a-z0-9-]/gi, "");

  // Light or dark text, whichever is easier to read on the accent colour.
  const onAccent = getContrastRatio("#FFFFFF", accent) >= getContrastRatio("#0F172A", accent) ? "#FFFFFF" : "#0F172A";

  const name = card.fullName
    ? escapeHtml(card.fullName)
    : placeholders ? '<span class="cf-placeholder">Your Name</span>' : "";
  const qrImage = getQrImage(card);
  const links = [displayUrl(card.website || ""), ...(card.socials || []).slice(0, 3).map(displayUrl)]
    .filter(Boolean)
    .map((link) => `<li>${escapeHtml(link)}</li>`)
    .join("");

  return `
    <div class="cf-card cf-back${forExport ? " is-export" : ""}" data-template="${templateClass}"
         style="--card-bg:${background};--card-text:${onAccent};--card-accent:${accent};--card-font:'${fontName}','Noto Sans Khmer',sans-serif;background:${accent};color:${onAccent}">
      <div class="cf-back-body">
        ${qrImage ? `<div class="cf-back-qr"><img src="${qrImage}" alt="QR code"></div>` : ""}
        <div class="cf-back-name">${name}</div>
        ${card.company ? `<div class="cf-back-company">${escapeHtml(card.company)}</div>` : ""}
        ${links ? `<ul class="cf-back-links">${links}</ul>` : ""}
      </div>
    </div>`;
};

/**
 * The card wrapped in a "frame" that can be any width (the card scales to fit).
 * options.flip -> the frame gets a second face (the back) and a Flip button.
 */
export const renderCardHTML = (card, options = {}) => {
  if (!options.flip) return `<div class="card-frame">${cardMarkup(card, options)}</div>`;
  return `
    <div class="card-frame is-flippable">
      <div class="card-flipper">
        <div class="card-face card-face-front">${cardMarkup(card, options)}</div>
        <div class="card-face card-face-back" aria-hidden="true">${cardBackMarkup(card, options)}</div>
      </div>
      <button class="flip-btn" type="button" aria-label="Flip the card" title="Flip the card">
        <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 12a9 9 0 0 1 15.5-6.2L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-15.5 6.2L3 16"/><path d="M3 21v-5h5"/></svg>
        <span>Flip</span>
      </button>
    </div>`;
};

/* ---------- flipping (one listener for every card on every page) ---------- */

const toggleFlip = (frame) => {
  const flipped = frame.classList.toggle("is-flipped");
  frame.querySelector(".card-face-front")?.setAttribute("aria-hidden", String(flipped));
  frame.querySelector(".card-face-back")?.setAttribute("aria-hidden", String(!flipped));
  frame.querySelector(".flip-btn")?.setAttribute("aria-pressed", String(flipped));
};

document.addEventListener("click", (event) => {
  const frame = event.target.closest(".card-frame.is-flippable");
  if (frame) toggleFlip(frame);
});

/* ---------- scaling the fixed-size card to its frame ---------- */

const applyScale = (frame) => {
  frame.style.setProperty("--scale", frame.clientWidth / CARD_WIDTH);   // every card inside inherits it
};

// ResizeObserver calls us again whenever a frame changes size (e.g. rotating a phone).
const resizeObserver = typeof ResizeObserver === "undefined"
  ? null
  : new ResizeObserver((entries) => entries.forEach(({ target }) => applyScale(target)));

/** Scale every card inside `root` to fit its frame. Call after inserting cards. */
export const observeFrames = (root = document) => {
  $$(".card-frame", root).forEach((frame) => {
    applyScale(frame);
    resizeObserver?.observe(frame);
  });
};

/** Draw a card inside `container`. This is the "live preview". */
export const updatePreview = (container, card, options) => {
  container.innerHTML = renderCardHTML(card, options);
  observeFrames(container);
};
