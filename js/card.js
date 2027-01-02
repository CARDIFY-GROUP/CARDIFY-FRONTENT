// =====================================================
// card.js – បង្កើត និងគ្រប់គ្រង card
// ទំព័រហៅតែ file នេះ។ file នេះសម្រេចថាប្រើ localStorage ឬ Backend
// =====================================================

const useBackend = window.USE_BACKEND === true;

// បង្កើត card ទទេ ផ្អែកលើ template
function createEmptyCard(template) {
  return {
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
    layout: template.layout || "",   // មានតែ template ដែល admin បន្ថែម
    colors: Object.assign({}, template.colors),   // copy ដើម្បីកុំអោយប៉ះ template ដើម
    fontFamily: template.font,
    corners: "rounded",        // "rounded" | "square"
    photoShape: "rounded",     // "circle" | "rounded" | "square"
    photoFit: "whole",         // "whole" | "fill"
    qr: Object.assign({}, DEFAULT_QR)
  };
}

// កាត់អក្សរជាបន្ទាត់ៗ៖ "a.com\n\n@me" -> ["a.com", "@me"]
function parseSocials(text) {
  const lines = (text || "").split("\n");
  const result = [];

  for (const line of lines) {
    const clean = line.trim();
    if (clean !== "") result.push(clean);   // រំលងបន្ទាត់ទទេ
  }
  return result;
}

// យកតម្លៃពី form ដាក់ចូល card
function updateCardFromForm(card, form) {
  const fields = form.elements;   // input ទាំងអស់ក្នុង form (រកតាម name)

  card.fullName = fields.fullName.value.trim();
  card.jobTitle = fields.jobTitle.value.trim();
  card.company = fields.company.value.trim();
  card.email = fields.email.value.trim();
  card.phone = fields.phone.value.trim();
  card.website = fields.website.value.trim();
  card.address = fields.address.value.trim();
  card.description = fields.description.value.trim();
  card.socials = parseSocials(fields.socials.value);

  card.colors = {
    background: fields.bgColor.value,
    text: fields.textColor.value,
    accent: fields.accentColor.value
  };
  card.fontFamily = fields.fontFamily.value || card.fontFamily;
  card.corners = fields.corners.value;
  card.photoShape = fields.photoShape.value;
  card.photoFit = fields.photoFit.value;

  card.qr = {
    enabled: fields.qrEnabled.checked,
    source: fields.qrSource.value,
    custom: fields.qrCustom.value.trim(),
    color: fields.qrColor.value
  };
}

// ប្រៀបធៀប card ពីរ ដើម្បីតម្រៀប៖ card ថ្មីជាងគេនៅមុន
function compareByNewest(a, b) {
  return String(b.updatedAt).localeCompare(String(a.updatedAt));
}

// user ឃើញតែ card ខ្លួនឯង
// (card ចាស់ដែលគ្មានម្ចាស់ អ្នកគ្រប់គ្នាឃើញដូចមុន)
function isMyCard(card) {
  const user = getCurrentUser();
  return !card.ownerEmail || (user !== null && card.ownerEmail === user.email);
}

async function getAllCards() {
  let cards;
  if (useBackend) {
    cards = await apiGetCards();
  } else {
    cards = storageGetCards().filter(isMyCard);
  }
  return cards.sort(compareByNewest);
}

async function getCardById(id) {
  if (useBackend) return apiGetCardById(id);

  const card = storageGetCardById(id);
  if (card && !isMyCard(card)) return null;   // card របស់អ្នកផ្សេង
  return card;
}

async function createCard(card) {
  card.createdAt = new Date().toISOString();
  card.updatedAt = card.createdAt;

  const user = getCurrentUser();
  if (user) {
    card.ownerEmail = user.email;   // កត់ម្ចាស់ card
    card.user_id = user.id;
  }

  if (useBackend) return apiCreateCard(card);
  return storageCreateCard(card);
}

async function updateCard(id, card) {
  card.updatedAt = new Date().toISOString();

  if (useBackend) return apiUpdateCard(id, card);
  return storageUpdateCard(id, card);
}

async function deleteCard(id) {
  if (useBackend) return apiDeleteCard(id);
  return storageDeleteCard(id);
}

// ស្វែងរកតាមឈ្មោះ មុខតំណែង ក្រុមហ៊ុន ឬ email
function searchCards(cards, query) {
  const search = query.trim().toLowerCase();
  if (search === "") return cards;   // មិនបានវាយអ្វី -> បង្ហាញទាំងអស់

  const found = [];
  for (const card of cards) {
    // ភ្ជាប់ field ទាំង ៤ ជាអក្សរតែមួយ (\n ខណ្ឌពីគ្នា)
    const text = [card.fullName, card.jobTitle, card.company, card.email].join("\n").toLowerCase();
    if (text.includes(search)) found.push(card);
  }
  return found;
}
