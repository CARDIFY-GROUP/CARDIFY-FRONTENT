// pdf.js – download a card as a PDF.
// Two libraries (loaded with <script> tags in the HTML) do the hard work:
//   html2canvas : takes a "photo" of the card HTML
//   jsPDF       : puts that photo into a PDF file

import { cardMarkup, cardBackMarkup } from "./preview.js";
import { slugify } from "./utils.js";

/** Wait until every <img> inside `element` has loaded. */
const waitForImages = (element) =>
  Promise.all([...element.querySelectorAll("img")].map((image) =>
    image.decode ? image.decode().catch(() => {}) : Promise.resolve()));

export const downloadCardPdf = async (card) => {
  if (!window.html2canvas || !window.jspdf) {
    throw new Error("The PDF tools could not load. Check your internet connection and refresh the page.");
  }

  // Draw the card at full size in a hidden box that is outside the screen.
  const stage = document.createElement("div");
  stage.className = "pdf-stage";
  stage.innerHTML = cardMarkup(card, { forExport: true }) + cardBackMarkup(card, { forExport: true });
  document.body.append(stage);

  try {
    await document.fonts.ready;               // wait for Google Fonts
    await waitForImages(stage);

    // Page 1 = front, page 2 = back.
    const snap = (element) => window.html2canvas(element, {
      scale: 3,                               // 3x sharper than the screen
      backgroundColor: "#FFFFFF",
      useCORS: true,
      logging: false,
    });
    const [front, back] = [...stage.children];
    const [frontCanvas, backCanvas] = [await snap(front), await snap(back)];

    // A business card is 3.5 x 2 inches.
    // JPEG keeps the PDF small (a PNG of this size would be several MB).
    const { jsPDF } = window.jspdf;
    const pdf = new jsPDF({ orientation: "landscape", unit: "in", format: [3.5, 2] });
    pdf.addImage(frontCanvas.toDataURL("image/jpeg", 0.95), "JPEG", 0, 0, 3.5, 2);
    pdf.addPage([3.5, 2], "landscape");
    pdf.addImage(backCanvas.toDataURL("image/jpeg", 0.95), "JPEG", 0, 0, 3.5, 2);
    pdf.save(`${slugify(card.fullName)}-business-card.pdf`);
  } finally {
    stage.remove();                           // always clean up, even after an error
  }
};
