// =====================================================
// api.js – ហៅទៅ Backend (Node.js + Express) ដោយប្រើ fetch()
//
// HTTP method៖  GET = អាន, POST = បង្កើត, PUT = កែ, DELETE = លុប
// =====================================================

window.USE_BACKEND = window.CARDIFY_USE_BACKEND === true;
const API_BASE_URL =
  (window.CARDIFY_API_URL || "http://localhost:4000").replace(/\/$/, "") + "/api";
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
    socials: (card.social_media_link || "")
      .split(/\r?\n/)
      .map(function (link) { return link.trim(); })
      .filter(Boolean),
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

// មុខងាររួមសម្រាប់គ្រប់ request
async function request(path, method, body) {
  const options = {
    method: method,
    headers: { "Content-Type": "application/json" }
  };
  const accessToken = localStorage.getItem(ACCESS_TOKEN_KEY);
  if (accessToken) options.headers.Authorization = "Bearer " + accessToken;
  if (body) options.body = JSON.stringify(body);

  let response;
  try {
    response = await fetch(API_BASE_URL + path, options);
  } catch (error) {
    console.error("API request failed: " + method + " " + path, error);
    throw new Error("Could not reach the server. Please try again.");
  }

  const data = await response.json().catch(function () { return {}; });
  if (!response.ok) {
    if (response.status === 401 && path.indexOf("/auth/") !== 0) {
      throw new Error("Please log out and log in again.");
    }
    throw new Error(data.message || "Server answered with status " + response.status);
  }
  return data;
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

// action = "register" ឬ "login"
async function apiAuth(action, body) {
  const result = await request("/auth/" + action, "POST", body);
  localStorage.setItem(ACCESS_TOKEN_KEY, result.accessToken);
  return result.data;
}
