// =====================================================
// api.js – ហៅទៅ Backend (Node.js + Express) ដោយប្រើ fetch()
//
// HTTP method៖  GET = អាន, POST = បង្កើត, PUT = កែ, DELETE = លុប
// =====================================================

window.USE_BACKEND = true;
const API_BASE_URL = "http://localhost:4000/api";
const ACCESS_TOKEN_KEY = "cardify:accessToken";

function toFrontendCard(card) {
  const template = getTemplateById(card.template) || TEMPLATES[0];
  const user = getCurrentUser();

  return {
    id: String(card.id),
    fullName: card.fullname || "",
    jobTitle: card.job || "",
    company: card.company || "",
    email: card.email || "",
    phone: card.phone_number || "",
    website: card.website || "",
    address: card.address || "",
    description: card.short_description || "",
    socials: card.social_media_link ? [card.social_media_link] : [],
    image: card.profile || "",
    templateId: card.template || "",
    layout: template.layout || "",
    colors: Object.assign({}, template.colors),
    fontFamily: template.font,
    corners: "rounded",
    photoShape: "rounded",
    photoFit: "whole",
    qr: Object.assign({}, DEFAULT_QR, {
      custom: card.qr_code || ""
    }),
    createdAt: card.created_at || "",
    updatedAt: card.updated_at || "",
    ownerEmail: user ? user.email : "",
    ownerId: card.user_id,
    user_id: card.user_id
  };
}

function toBackendCard(card, includeUserId) {
  const result = {
    template: card.templateId || card.template || "",
    fullname: card.fullName || "",
    job: card.jobTitle || "",
    company: card.company || "",
    email: card.email || "",
    phone_number: card.phone || "",
    website: card.website || "",
    address: card.address || "",
    short_description: card.description || "",
    social_media_link: (card.socials || []).join("\n"),
    profile: card.image || "",
    qr_code: card.qr && card.qr.custom ? card.qr.custom : ""
  };
  if (includeUserId) result.user_id = card.user_id;
  return result;
}

// មុខងាររួមសម្រាប់គ្រប់ request ដើម្បីកុំសរសេរកូដពិនិត្យ error ច្រើនដង
async function request(path, method, body) {
  const options = {
    method: method,
    headers: { "Content-Type": "application/json" }
  };
  const accessToken = localStorage.getItem(ACCESS_TOKEN_KEY);
  if (accessToken) options.headers.Authorization = "Bearer " + accessToken;
  if (body) options.body = JSON.stringify(body);

  try {
    const response = await fetch(API_BASE_URL + path, options);

    // fetch() មិន throw error ពេល server ឆ្លើយ 404 ឬ 500 ទេ ត្រូវពិនិត្យខ្លួនឯង
    if (!response.ok) {
      throw new Error("Server answered with status " + response.status);
    }
    if (response.status === 204) return null;   // 204 = ជោគជ័យ តែគ្មានទិន្នន័យ
    return await response.json();
  } catch (error) {
    console.error("API request failed: " + method + " " + path, error);
    throw new Error("Could not reach the server. Please try again.");
  }
}

function apiGetCards() {
  return request("/cards", "GET").then(function (result) {
    let cards;
    if (Array.isArray(result)) cards = result;
    else if (Array.isArray(result.data)) cards = result.data;
    else if (Array.isArray(result.cards)) cards = result.cards;
    else cards = null;

    if (cards) return cards.map(toFrontendCard);
    throw new Error("The cards response has an unexpected format.");
  });
}

function apiGetCardById(id) {
  return request("/cards/" + encodeURIComponent(id), "GET").then(function (result) {
    return toFrontendCard(result.data || result.card || result);
  });
}

function apiCreateCard(card) {
  return request("/cards", "POST", toBackendCard(card, true)).then(function (result) {
    return toFrontendCard(result.data || result.card || result);
  });
}

function apiUpdateCard(id, card) {
  return request("/cards/" + encodeURIComponent(id), "PUT", toBackendCard(card, false)).then(function (result) {
    return toFrontendCard(result.data || result.card || result);
  });
}

function apiDeleteCard(id) {
  return request("/cards/" + encodeURIComponent(id), "DELETE");
}
