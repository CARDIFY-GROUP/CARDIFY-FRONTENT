// storage.js – TEMPORARY storage in the browser (localStorage).
//
// The card functions here have the SAME names and the SAME inputs/outputs as
// the ones in api.js, and they are all async. That lets card.js switch to the
// real backend later without changing any page.

import { generateId } from "./utils.js";

const CARDS_KEY = "cardify:cards";
const TEMPLATE_KEY = "cardify:selectedTemplate";

/* ---------- low-level helpers ---------- */

/** Read JSON from localStorage. If anything goes wrong, use the fallback. */
const readJSON = (key, fallback) => {
  try {
    const rawText = localStorage.getItem(key);
    return rawText ? JSON.parse(rawText) : fallback;
  } catch (error) {
    console.error(`Could not read "${key}" from localStorage:`, error);
    return fallback;
  }
};

/** Save any value as JSON text. Throws a friendly error when storage is full. */
const writeJSON = (key, value) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    console.error(`Could not write "${key}" to localStorage:`, error);
    throw new Error("Could not save. Your browser storage may be full – try a smaller image or delete old cards.");
  }
};

/** Always return an ARRAY of cards, even if the saved data is damaged. */
const readCards = () => {
  const cards = readJSON(CARDS_KEY, []);
  return Array.isArray(cards) ? cards : [];
};

/* ---------- cards (same API as api.js) ---------- */

export const getCards = async () => readCards();

export const getCardById = async (id) => {
  const card = readCards().find((item) => item.id === id);   // find() -> one card or undefined
  return card ?? null;
};

export const createCard = async (cardData) => {
  const newCard = { ...cardData, id: cardData.id || generateId() };
  writeJSON(CARDS_KEY, [...readCards(), newCard]);
  return newCard;
};

export const updateCard = async (id, updates) => {
  const cards = readCards();
  const index = cards.findIndex((card) => card.id === id);
  if (index === -1) throw new Error("Card not found.");

  // Spread: copy the old card, then overwrite with the new values.
  const updatedCard = { ...cards[index], ...updates, id };
  cards[index] = updatedCard;
  writeJSON(CARDS_KEY, cards);
  return updatedCard;
};

export const deleteCard = async (id) => {
  const remainingCards = readCards().filter((card) => card.id !== id);   // keep everything EXCEPT this id
  writeJSON(CARDS_KEY, remainingCards);
  return true;
};

/* ---------- selected template (kept only in the browser) ---------- */

export const getSelectedTemplateId = () => readJSON(TEMPLATE_KEY, null);
export const saveSelectedTemplateId = (templateId) => writeJSON(TEMPLATE_KEY, templateId);
