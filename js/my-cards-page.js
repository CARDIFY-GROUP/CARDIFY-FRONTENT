// =====================================================
// my-cards-page.js – ទំព័រ My Cards៖ មើល ស្វែងរក កែ លុប ទាញយក
// =====================================================

let allCards = [];   // card ទាំងអស់ដែលបានផ្ទុក

const grid = document.getElementById("cardsGrid");
const searchInput = document.getElementById("searchInput");
const toolbar = document.getElementById("toolbar");
const emptyState = document.getElementById("emptyState");
const loadingState = document.getElementById("loadingState");
const errorState = document.getElementById("errorState");
const deleteDialog = document.getElementById("deleteDialog");

// មុខតំណែង · ក្រុមហ៊ុន
function getSubtitle(card) {
  const parts = [];
  if (card.jobTitle) parts.push(card.jobTitle);
  if (card.company) parts.push(card.company);

  if (parts.length === 0) return "No job title yet";
  return parts.join(" · ");
}

// HTML របស់ card មួយ + ប៊ូតុង
function cardItemHtml(card) {
  return `
    <article class="saved-card" data-id="${escapeHtml(card.id)}">
      ${renderCardHTML(card, { flip: true })}
      <div class="saved-card-body">
        <div>
          <h3>${escapeHtml(card.fullName)}</h3>
          <p>${escapeHtml(getSubtitle(card))}</p>
          <small>Updated ${formatDate(card.updatedAt)}</small>
        </div>
        <div class="saved-actions">
          <a class="btn btn-outline btn-sm" href="create-card.html?id=${encodeURIComponent(card.id)}">Edit</a>
          <button class="btn btn-outline btn-sm" type="button" data-action="pdf">PDF</button>
          <button class="btn btn-outline btn-sm btn-danger-text" type="button" data-action="delete">Delete</button>
        </div>
      </div>
    </article>`;
}

// គូរបញ្ជី card ឡើងវិញ
function render() {
  const visible = searchCards(allCards, searchInput.value);
  const hasCards = allCards.length > 0;

  emptyState.hidden = hasCards;
  toolbar.hidden = !hasCards;
  // "គ្មានលទ្ធផល" = មាន card តែស្វែងរកមិនឃើញ
  document.getElementById("noResults").hidden = !(hasCards && visible.length === 0);

  let word = "cards";
  if (allCards.length === 1) word = "card";
  document.getElementById("cardCount").textContent = visible.length + " of " + allCards.length + " " + word;

  let html = "";
  for (const card of visible) {
    html += cardItemHtml(card);
  }
  grid.innerHTML = html;
  observeFrames(grid);
}

async function loadCards() {
  loadingState.hidden = false;
  errorState.hidden = true;
  try {
    allCards = await getAllCards();
    render();
  } catch (error) {
    console.error(error);
    errorState.hidden = false;
    toolbar.hidden = true;
    emptyState.hidden = true;
  }
  loadingState.hidden = true;
}

function findCard(id) {
  for (const card of allCards) {
    if (card.id === id) return card;
  }
  return null;
}

// បើកប្រអប់ "Are you sure?"។ ត្រឡប់ Promise: true ឬ false
function confirmDelete(card) {
  return new Promise(function (resolve) {
    document.getElementById("deleteText").textContent =
      'The card for "' + card.fullName + '" will be permanently deleted.';
    deleteDialog.returnValue = "cancel";

    // ពេលប្រអប់បិទ -> ផ្ដល់ចម្លើយ ({ once: true } = ដំណើរការតែម្ដង)
    deleteDialog.addEventListener("close", function () {
      resolve(deleteDialog.returnValue === "confirm");
    }, { once: true });

    deleteDialog.showModal();
  });
}

async function handleDelete(card) {
  const confirmed = await confirmDelete(card);
  if (!confirmed) return;

  try {
    await deleteCard(card.id);

    // លុបចេញពីបញ្ជីក្នុងទំព័រផងដែរ
    const index = allCards.indexOf(card);
    allCards.splice(index, 1);

    render();
    showToast("Card deleted.", "success");
  } catch (error) {
    showToast(error.message, "error");
  }
}

async function handlePdf(card, button) {
  button.disabled = true;
  try {
    await downloadCardPdf(card);
    showToast("PDF downloaded!", "success");
  } catch (error) {
    showToast(error.message, "error");
  }
  button.disabled = false;
}

// ចុចប៊ូតុង PDF ឬ Delete
// Event delegation៖ listener តែមួយលើ grid ជំនួសអោយ listener លើប៊ូតុងនីមួយៗ
function handleGridClick(event) {
  const button = event.target.closest("[data-action]");
  if (!button) return;

  const id = button.closest("[data-id]").dataset.id;
  const card = findCard(id);
  if (!card) return;

  if (button.dataset.action === "delete") handleDelete(card);
  if (button.dataset.action === "pdf") handlePdf(card, button);
}

function clearSearch() {
  searchInput.value = "";
  render();
  searchInput.focus();
}

function initMyCardsPage() {
  grid.addEventListener("click", handleGridClick);
  searchInput.addEventListener("input", render);
  document.getElementById("retryBtn").addEventListener("click", loadCards);
  document.getElementById("clearSearch").addEventListener("click", clearSearch);

  loadCards();
}

if (canOpenPage) initMyCardsPage();
