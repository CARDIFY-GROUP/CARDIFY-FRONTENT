// =====================================================
// storage.js – រក្សាទុកទិន្នន័យក្នុង browser
//
// localStorage   = នៅតែមាន ទោះបិទ browser
// sessionStorage = បាត់ពេលបិទ tab
// ទាំងពីររក្សាបានតែ "អក្សរ" ដូច្នេះត្រូវប្រើ JSON៖
//   JSON.stringify()  object -> អក្សរ
//   JSON.parse()      អក្សរ -> object
// =====================================================

const CARDS_KEY = "cardify:cards";
const TEMPLATE_KEY = "cardify:selectedTemplate";
const DRAFT_KEY = "cardify:draft";

// អានទិន្នន័យ។ បើគ្មាន ឬមានបញ្ហា ត្រឡប់ fallback (តម្លៃបម្រុង)
function readJSON(storage, key, fallback) {
  try {
    const text = storage.getItem(key);
    if (!text) return fallback;
    return JSON.parse(text);
  } catch (error) {
    console.error("Could not read " + key, error);
    return fallback;
  }
}

// សរសេរទិន្នន័យ
function writeJSON(storage, key, value) {
  try {
    storage.setItem(key, JSON.stringify(value));
  } catch (error) {
    console.error("Could not write " + key, error);
    throw new Error("Could not save. Your browser storage may be full – try a smaller image or delete old cards.");
  }
}

/* ---------- card: បង្កើត អាន កែ លុប (CRUD) ---------- */

// អាន card ទាំងអស់
function storageGetCards() {
  const cards = readJSON(localStorage, CARDS_KEY, []);
  if (Array.isArray(cards)) return cards;
  return [];
}

// អាន card មួយតាម id
function storageGetCardById(id) {
  const cards = storageGetCards();

  for (const card of cards) {
    if (card.id === id) return card;
  }
  return null;   // រកមិនឃើញ
}

// បន្ថែម card ថ្មី
function storageCreateCard(card) {
  const cards = storageGetCards();
  if (!card.id) card.id = generateId();
  cards.push(card);
  writeJSON(localStorage, CARDS_KEY, cards);
  return card;
}

// កែ card ចាស់
function storageUpdateCard(id, card) {
  const cards = storageGetCards();

  for (let i = 0; i < cards.length; i++) {
    if (cards[i].id === id) {
      card.id = id;
      cards[i] = card;   // ជំនួស card ចាស់ដោយ card ថ្មី
      writeJSON(localStorage, CARDS_KEY, cards);
      return card;
    }
  }
  throw new Error("Card not found.");
}

// លុប card
function storageDeleteCard(id) {
  const cards = storageGetCards();
  const remaining = [];

  // ទុកគ្រប់ card លើកលែង card ដែលមាន id នេះ
  for (const card of cards) {
    if (card.id !== id) remaining.push(card);
  }
  writeJSON(localStorage, CARDS_KEY, remaining);
}

/* ---------- template ដែលបានរើស ---------- */

function getSelectedTemplateId() {
  return readJSON(localStorage, TEMPLATE_KEY, null);
}

function saveSelectedTemplateId(templateId) {
  writeJSON(localStorage, TEMPLATE_KEY, templateId);
}

/* ---------- draft: អ្វីដែលវាយក្នុង form តែមិនទាន់ save ---------- */
// ប្រើពេល user ចុច "Change" ទៅប្ដូរ template រួចត្រឡប់មកវិញ

function saveDraft(draft) {
  try {
    writeJSON(sessionStorage, DRAFT_KEY, draft);
  } catch (error) {
    console.error(error);
  }
}

// មើល draft ដោយមិនលុប
function peekDraft() {
  return readJSON(sessionStorage, DRAFT_KEY, null);
}

// យក draft (បើវាជារបស់ card ដដែល) រួចលុបវាចោល
function takeDraft(id) {
  const draft = peekDraft();
  if (!draft || !draft.card) return null;

  const draftId = draft.editingId || null;
  const wantedId = id || null;
  if (draftId !== wantedId) return null;   // ជា draft របស់ card ផ្សេង

  sessionStorage.removeItem(DRAFT_KEY);
  return draft;
}
