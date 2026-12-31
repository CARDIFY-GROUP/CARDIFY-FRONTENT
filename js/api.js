// =====================================================
// api.js – ហៅទៅ Backend (Node.js + Express) ដោយប្រើ fetch()
//
// បច្ចុប្បន្នមិនទាន់ប្រើទេ។ ពេល Backend រួចរាល់ ប្ដូរ USE_BACKEND ទៅ true
//
// HTTP method៖  GET = អាន, POST = បង្កើត, PUT = កែ, DELETE = លុប
// =====================================================

const USE_BACKEND = false;
const API_BASE_URL = "http://localhost:3000/api";

// មុខងាររួមសម្រាប់គ្រប់ request ដើម្បីកុំសរសេរកូដពិនិត្យ error ច្រើនដង
async function request(path, method, body) {
  const options = {
    method: method,
    headers: { "Content-Type": "application/json" }
  };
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
  return request("/cards", "GET");
}

function apiGetCardById(id) {
  return request("/cards/" + encodeURIComponent(id), "GET");
}

function apiCreateCard(card) {
  return request("/cards", "POST", card);
}

function apiUpdateCard(id, card) {
  return request("/cards/" + encodeURIComponent(id), "PUT", card);
}

function apiDeleteCard(id) {
  return request("/cards/" + encodeURIComponent(id), "DELETE");
}
