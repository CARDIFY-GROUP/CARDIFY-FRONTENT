// my-cards-page.js – the dashboard: view, search, edit, delete, download.

import { $, escapeHtml, formatDate, debounce, showToast } from "./utils.js";
import { getAllCards, searchCards, deleteCard } from "./card.js";
import { renderCardHTML, observeFrames } from "./preview.js";
import { downloadCardPdf } from "./pdf.js";

let allCards = [];         // every saved card (loaded once)

const els = {};            // filled in by initMyCardsPage()

/* ---------- drawing ---------- */

/** HTML for one card + its buttons. */
const cardItemMarkup = (card) => `
  <article class="saved-card" data-id="${escapeHtml(card.id)}">
    ${renderCardHTML(card, { flip: true })}
    <div class="saved-card-body">
      <div>
        <h3>${escapeHtml(card.fullName)}</h3>
        <p>${escapeHtml([card.jobTitle, card.company].filter(Boolean).join(" · ") || "No job title yet")}</p>
        <small>Updated ${formatDate(card.updatedAt)}</small>
      </div>
      <div class="saved-actions">
        <a class="btn btn-outline btn-sm" href="create-card.html?id=${encodeURIComponent(card.id)}">Edit</a>
        <button class="btn btn-outline btn-sm" type="button" data-action="pdf">PDF</button>
        <button class="btn btn-outline btn-sm btn-danger-text" type="button" data-action="delete">Delete</button>
      </div>
    </div>
  </article>`;

/** Decide what to show: the cards, an empty state, or "no results". */
const render = () => {
  const visibleCards = searchCards(allCards, els.search.value);

  els.empty.hidden = allCards.length > 0;
  els.toolbar.hidden = allCards.length === 0;
  els.noResults.hidden = !(allCards.length > 0 && visibleCards.length === 0);
  els.count.textContent = `${visibleCards.length} of ${allCards.length} card${allCards.length === 1 ? "" : "s"}`;

  // map() turns every card object into HTML; join("") glues the pieces together.
  els.grid.innerHTML = visibleCards.map(cardItemMarkup).join("");
  observeFrames(els.grid);
};

/* ---------- delete confirmation ---------- */

/** Ask "Are you sure?" with a dialog. Returns a Promise<true|false>. */
const confirmDelete = (card) =>
  new Promise((resolve) => {
    if (typeof els.dialog.showModal !== "function") {      // very old browser
      resolve(window.confirm(`Delete the card for ${card.fullName}?`));
      return;
    }
    els.dialogText.textContent = `The card for "${card.fullName}" will be permanently deleted.`;
    els.dialog.returnValue = "cancel";
    els.dialog.addEventListener("close", () => resolve(els.dialog.returnValue === "confirm"), { once: true });
    els.dialog.showModal();
  });

/* ---------- button clicks (event delegation) ---------- */

// ONE listener on the grid handles every button inside it.
// event.target is the exact thing that was clicked.
const handleGridClick = async (event) => {
  const button = event.target.closest("[data-action]");
  if (!button) return;

  const cardId = button.closest("[data-id]").dataset.id;
  const card = allCards.find((item) => item.id === cardId);       // find() the card by id
  if (!card) return;

  if (button.dataset.action === "delete") {
    if (!(await confirmDelete(card))) return;
    try {
      await deleteCard(card.id);
      allCards = allCards.filter((item) => item.id !== card.id);   // remove it from our list too
      render();
      showToast("Card deleted.", "success");
    } catch (error) {
      showToast(error.message, "error");
    }
  }

  if (button.dataset.action === "pdf") {
    button.disabled = true;
    try {
      await downloadCardPdf(card);
      showToast("PDF downloaded!", "success");
    } catch (error) {
      showToast(error.message, "error");
    } finally {
      button.disabled = false;
    }
  }
};

/* ---------- start ---------- */

export const initMyCardsPage = async () => {
  Object.assign(els, {
    grid: $("#cardsGrid"), search: $("#searchInput"), count: $("#cardCount"),
    toolbar: $("#toolbar"), empty: $("#emptyState"), noResults: $("#noResults"),
    loading: $("#loadingState"), error: $("#errorState"),
    dialog: $("#deleteDialog"), dialogText: $("#deleteText"),
  });
  if (!els.grid) return;

  const load = async () => {
    els.loading.hidden = false;
    els.error.hidden = true;
    try {
      allCards = await getAllCards();
      render();
    } catch (error) {
      console.error(error);
      els.error.hidden = false;
      els.toolbar.hidden = true;
      els.empty.hidden = true;
    } finally {
      els.loading.hidden = true;
    }
  };

  els.grid.addEventListener("click", handleGridClick);
  els.search.addEventListener("input", debounce(render, 150));
  $("#retryBtn").addEventListener("click", load);
  $("#clearSearch").addEventListener("click", () => { els.search.value = ""; render(); els.search.focus(); });

  await load();
};
