// api.js – talks to the BACKEND (Node.js + Express) using the Fetch API.
//
// Endpoints the backend team must provide:
//   GET    /api/cards        -> list of cards
//   GET    /api/cards/:id    -> one card
//   POST   /api/cards        -> create (body = card JSON) -> returns the new card
//   PUT    /api/cards/:id    -> update (body = card JSON) -> returns the card
//   DELETE /api/cards/:id    -> delete (204 No Content or JSON)
//
// HOW TO SWITCH FROM localStorage TO THE BACKEND:
//   1. Start the backend server.
//   2. Set API_BASE_URL below to its address.
//   3. Change USE_BACKEND to true.   (No other file needs to change!)

export const USE_BACKEND = false;
export const API_BASE_URL = "http://localhost:3000/api";

/**
 * One helper that every request goes through, so error handling is written once.
 * async/await: "await" pauses this function until the server answers.
 */
const request = async (path, options = {}) => {
  try {
    const response = await fetch(`${API_BASE_URL}${path}`, {
      headers: { "Content-Type": "application/json" },
      ...options,
    });

    // fetch() only fails on network problems. HTTP errors (404, 500) must be checked by us.
    if (!response.ok) {
      throw new Error(`Server answered with status ${response.status}`);
    }
    if (response.status === 204) return null;   // 204 = success, no body
    return await response.json();               // turn JSON text into a JavaScript value
  } catch (error) {
    console.error(`API request failed (${options.method || "GET"} ${path}):`, error);
    throw new Error("Could not reach the server. Please try again.");
  }
};

export const getCards = () => request("/cards");

export const getCardById = (id) => request(`/cards/${encodeURIComponent(id)}`);

export const createCard = (cardData) =>
  request("/cards", { method: "POST", body: JSON.stringify(cardData) });

export const updateCard = (id, updates) =>
  request(`/cards/${encodeURIComponent(id)}`, { method: "PUT", body: JSON.stringify(updates) });

export const deleteCard = (id) =>
  request(`/cards/${encodeURIComponent(id)}`, { method: "DELETE" });
