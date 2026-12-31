// =====================================================
// api.js – ហៅទៅ Backend (Node.js + Express) ដោយប្រើ fetch()
//
// បច្ចុប្បន្នមិនទាន់ប្រើទេ។ ពេល Backend រួចរាល់ ប្ដូរ USE_BACKEND ទៅ true
//
// HTTP method៖  GET = អាន, POST = បង្កើត, PUT = កែ, DELETE = លុប
// =====================================================

const USE_BACKEND = true;
const API_BASE_URL = "http://localhost:4000/api";

// token = "សំបុត្រ" ដែល backend ផ្ដល់ពេល login ត្រូវផ្ញើទៅជាមួយគ្រប់ request
const TOKEN_KEY = "cardify:token";

// មុខងាររួមសម្រាប់គ្រប់ request
async function request(path, method, body) {
  const options = { method: method, headers: { "Content-Type": "application/json" } };
  const token = localStorage.getItem(TOKEN_KEY);
  if (token) options.headers.Authorization = "Bearer " + token;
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

// card របស់ frontend -> ឈ្មោះ field របស់ backend
function toApiCard(card) {
  return {
    template: card.templateId,
    fullname: card.fullName,
    job: card.jobTitle,
    company: card.company,
    email: card.email,
    phone_number: card.phone,
    website: card.website,
    address: card.address,
    short_description: card.description,
    social_media_link: (card.socials || []).join("\n"),
    profile: card.image,
    qr_code: JSON.stringify(card.qr)
  };
}

// ជួរទិន្នន័យពី backend -> card របស់ frontend
// ចំណាំ៖ backend មិនទាន់រក្សាពណ៌ font និងរាងទេ ដូច្នេះយកតាម template
function fromApiCard(row) {
  const card = createEmptyCard(getTemplateById(row.template) || getSavedTemplate());
  card.id = String(row.id);
  card.fullName = row.fullname || "";
  card.jobTitle = row.job || "";
  card.company = row.company || "";
  card.email = row.email || "";
  card.phone = row.phone_number || "";
  card.website = row.website || "";
  card.address = row.address || "";
  card.description = row.short_description || "";
  card.socials = parseSocials(row.social_media_link);
  card.image = row.profile || "";
  try {
    card.qr = Object.assign({}, card.qr, JSON.parse(row.qr_code));
  } catch (error) {
    console.error(error);
  }
  return card;
}

async function apiGetCards() {
  const result = await request("/cards", "GET");
  return result.data.map(fromApiCard);
}

async function apiGetCardById(id) {
  const result = await request("/cards/" + encodeURIComponent(id), "GET");
  return fromApiCard(result.data);
}

async function apiCreateCard(card) {
  const result = await request("/cards", "POST", toApiCard(card));
  return fromApiCard(result.data);
}

async function apiUpdateCard(id, card) {
  const result = await request("/cards/" + encodeURIComponent(id), "PUT", toApiCard(card));
  return fromApiCard(result.data);
}

function apiDeleteCard(id) {
  return request("/cards/" + encodeURIComponent(id), "DELETE");
}

// action = "register" ឬ "login"
async function apiAuth(action, body) {
  const result = await request("/auth/" + action, "POST", body);
  localStorage.setItem(TOKEN_KEY, result.accessToken);
  return result.data;
}
