// card.js – creating and managing business cards.
// Pages talk ONLY to this file. This file decides where data lives
// (localStorage today, backend later), so no page repeats that logic.

import * as storage from "./storage.js";
import * as api from "./api.js";
import { USE_BACKEND } from "./api.js";
import { isHexColor } from "./utils.js";
import { DEFAULT_QR, QR_SOURCES } from "./qr.js";

// "dataSource" is either the storage module or the api module.
// Both export the same function names, so the code below works with either.
const dataSource = USE_BACKEND ? api : storage;

/* ---------- building card objects ---------- */

/**
 * A blank card based on a template.
 * `template` comes from templates.js (id, colors, font).
 */
export const createEmptyCard = (template) => ({
  id: "",
  fullName: "",
  jobTitle: "",
  company: "",
  email: "",
  phone: "",
  website: "",
  address: "",
  description: "",
  socials: [],
  image: "",
  templateId: template.id,
  colors: { ...template.colors },       // copy, so editing the card never changes the template
  fontFamily: template.font,
  qr: { ...DEFAULT_QR },
});

/** "a.com\n\n@me" -> ["a.com", "@me"]  (textarea text -> array) */
export const parseSocials = (text = "") =>
  text.split("\n").map((line) => line.trim()).filter(Boolean);

/**
 * Combine the card we already have with the values from the form.
 * `values` comes from Object.fromEntries(new FormData(form)).
 */
export const cardFromForm = (baseCard, values) => {
  const text = (value) => String(value ?? "").trim();
  const color = (value, fallback) => (isHexColor(value) ? value : fallback);

  return {
    ...baseCard,                                  // keep id, image, templateId…
    fullName: text(values.fullName),
    jobTitle: text(values.jobTitle),
    company: text(values.company),
    email: text(values.email),
    phone: text(values.phone),
    website: text(values.website),
    address: text(values.address),
    description: text(values.description),
    socials: parseSocials(values.socials),
    colors: {
      background: color(values.bgColor, baseCard.colors.background),
      text: color(values.textColor, baseCard.colors.text),
      accent: color(values.accentColor, baseCard.colors.accent),
    },
    fontFamily: text(values.fontFamily) || baseCard.fontFamily,
    qr: {
      enabled: values.qrEnabled === "on",             // a checked checkbox sends "on"; unchecked sends nothing
      source: QR_SOURCES.includes(values.qrSource) ? values.qrSource : DEFAULT_QR.source,
      custom: text(values.qrCustom),
      color: color(values.qrColor, DEFAULT_QR.color),
    },
  };
};

/* ---------- reading cards ---------- */

/** All cards, newest first. */
export const getAllCards = async () => {
  const cards = await dataSource.getCards();
  return [...cards].sort((a, b) => String(b.updatedAt).localeCompare(String(a.updatedAt)));
};

export const getCardById = (id) => dataSource.getCardById(id);

/**
 * Keep only the cards that match the search text.
 * filter() builds a NEW array with the cards where our function returns true.
 */
export const searchCards = (cards, query) => {
  const searchText = query.trim().toLowerCase();
  if (!searchText) return cards;

  return cards.filter(({ fullName, jobTitle, company, email }) =>
    [fullName, jobTitle, company, email].some((field) => (field || "").toLowerCase().includes(searchText)),
  );
};

/* ---------- changing cards ---------- */

export const createCard = (cardData) => {
  const now = new Date().toISOString();
  return dataSource.createCard({ ...cardData, createdAt: now, updatedAt: now });
};

export const updateCard = (id, cardData) =>
  dataSource.updateCard(id, { ...cardData, updatedAt: new Date().toISOString() });

export const deleteCard = (id) => dataSource.deleteCard(id);
