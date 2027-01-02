// =====================================================
// api.js – ហៅទៅ Backend (Node.js + Express) ដោយប្រើ fetch()
//
// HTTP method៖  GET = អាន, POST = បង្កើត, PUT = កែ, DELETE = លុប
// =====================================================

window.USE_BACKEND = window.CARDIFY_USE_BACKEND === true;
const API_BASE_URL =
  (window.CARDIFY_API_URL || "http://localhost:4000").replace(/\/$/, "") + "/api";
const ACCESS_TOKEN_KEY = "cardify:accessToken";
const API_SESSION_KEY = "cardify:session";
const API_BACKEND_SESSION_KEY = "cardify:backendUser";

function parseCardStyle(rawStyle) {
  if (!rawStyle) return {};
  if (typeof rawStyle === "object" && !Array.isArray(rawStyle)) return rawStyle;
  if (typeof rawStyle !== "string") return {};
  try {
    const parsed = JSON.parse(rawStyle);
    return parsed && typeof parsed === "object" && !Array.isArray(parsed) ? parsed : {};
  } catch (error) {
    return {};
  }
}

function toFrontendCard(card) {
  const template = getTemplateById(card.template) || TEMPLATES[0];
  const user = getCurrentUser();
  const style = parseCardStyle(card.style_json);
  const colors = Object.assign(
    {},
    template.colors,
    style.colors && typeof style.colors === "object" ? style.colors : null
  );
  const qrSettings = Object.assign(
    {},
    DEFAULT_QR,
    style.qr && typeof style.qr === "object" ? style.qr : null
  );
  if (card.qr_code && !qrSettings.custom) {
    qrSettings.custom = card.qr_code;
  }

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
    layout: style.layout || template.layout || "",
    colors: colors,
    fontFamily: style.fontFamily || template.font,
    corners: style.corners === "square" ? "square" : "rounded",
    photoShape:
      style.photoShape === "circle" || style.photoShape === "square"
        ? style.photoShape
        : "rounded",
    photoFit: style.photoFit === "fill" ? "fill" : "whole",
    qr: qrSettings,
    createdAt: card.created_at || "",
    updatedAt: card.updated_at || "",
    ownerEmail: card.owner_email || (user ? user.email : ""),
    ownerId: card.user_id,
    user_id: card.user_id
  };
}

function toBackendCard(card) {
  const qr = card.qr && typeof card.qr === "object"
    ? {
        enabled: Boolean(card.qr.enabled),
        source: card.qr.source || "website",
        custom: card.qr.custom || "",
        color: card.qr.color || "#0F172A"
      }
    : null;
  const style = {
    layout: card.layout || "",
    colors: card.colors && typeof card.colors === "object"
      ? {
          background: card.colors.background || "",
          text: card.colors.text || "",
          accent: card.colors.accent || ""
        }
      : null,
    fontFamily: card.fontFamily || "",
    corners: card.corners === "square" ? "square" : "rounded",
    photoShape:
      card.photoShape === "circle" || card.photoShape === "square"
        ? card.photoShape
        : "rounded",
    photoFit: card.photoFit === "fill" ? "fill" : "whole",
    qr: qr
  };

  return {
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
    qr_code: qr && qr.custom ? qr.custom : "",
    style_json: JSON.stringify(style)
  };
}

function clearBackendAuthState() {
  localStorage.removeItem(ACCESS_TOKEN_KEY);
  localStorage.removeItem(API_BACKEND_SESSION_KEY);
  localStorage.removeItem(API_SESSION_KEY);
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
      clearBackendAuthState();
      throw new Error("Your session has expired. Please log in again.");
    }
    throw new Error(data.message || "Server answered with status " + response.status);
  }
  return data;
}

function parseCardsList(result) {
  let cards;
  if (Array.isArray(result)) cards = result;
  else if (Array.isArray(result.data)) cards = result.data;
  else if (Array.isArray(result.cards)) cards = result.cards;
  else cards = null;

  if (cards) return cards.map(toFrontendCard);
  throw new Error("The cards response has an unexpected format.");
}

function apiGetCards() {
  return request("/cards", "GET").then(parseCardsList);
}

function apiGetCardById(id) {
  return request("/cards/" + encodeURIComponent(id), "GET").then(function (result) {
    return toFrontendCard(result.data || result.card || result);
  });
}

function apiCreateCard(card) {
  return request("/cards", "POST", toBackendCard(card)).then(function (result) {
    return toFrontendCard(result.data || result.card || result);
  });
}

function apiUpdateCard(id, card) {
  return request("/cards/" + encodeURIComponent(id), "PUT", toBackendCard(card)).then(function (result) {
    return toFrontendCard(result.data || result.card || result);
  });
}

function apiDeleteCard(id) {
  return request("/cards/" + encodeURIComponent(id), "DELETE");
}

function apiAdminGetUsers() {
  return request("/admin/users", "GET").then(function (result) {
    if (Array.isArray(result)) return result;
    if (Array.isArray(result.data)) return result.data;
    throw new Error("The users response has an unexpected format.");
  });
}

function apiAdminDeleteUser(id) {
  return request("/admin/users/" + encodeURIComponent(id), "DELETE");
}

function apiAdminGetCards() {
  return request("/admin/cards", "GET").then(parseCardsList);
}

function apiAdminDeleteCard(id) {
  return request("/admin/cards/" + encodeURIComponent(id), "DELETE");
}

// action = "register" ឬ "login"
async function apiAuth(action, body) {
  const result = await request("/auth/" + action, "POST", body);
  if (!result || !result.accessToken || !result.data) {
    throw new Error("Unexpected authentication response from server.");
  }
  localStorage.setItem(ACCESS_TOKEN_KEY, result.accessToken);
  return result.data;
}
