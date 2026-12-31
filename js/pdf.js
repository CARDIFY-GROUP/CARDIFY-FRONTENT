// =====================================================
// pdf.js – ទាញយក card ជា PDF
//   modern-screenshot : ថតរូប HTML របស់ card
//   jsPDF             : ដាក់រូបនោះចូលក្នុង PDF
// =====================================================

// ថតរូប card មួយផ្នែក ត្រឡប់ជារូប JPEG
async function takePicture(element) {
  // scale: 3 = ច្បាស់ជាងអេក្រង់ ៣ ដង
  const shot = await window.modernScreenshot.domToCanvas(element, { width: 560, height: 320, scale: 3 });

  // JPEG គ្មានផ្ទៃថ្លា ដូច្នេះដាក់ពណ៌សនៅខាងក្រោយជ្រុងមូល
  const canvas = document.createElement("canvas");
  canvas.width = shot.width;
  canvas.height = shot.height;

  const context = canvas.getContext("2d");
  context.fillStyle = "#FFFFFF";
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.drawImage(shot, 0, 0);

  return canvas.toDataURL("image/jpeg", 0.95);   // 0.95 = គុណភាពរូប
}

// card ពណ៌សលើក្រដាសស មើលមិនឃើញគែម ដូច្នេះគូរបន្ទាត់ស្ដើងសម្រាប់កាត់
function addCutLine(pdf, card, faceColor) {
  if (card.corners === "square" || !isHexColor(faceColor)) return;
  if (getContrastRatio(faceColor, "#FFFFFF") >= 1.3) return;   // ពណ៌ច្បាស់ហើយ មិនបាច់គូរ

  const radius = (24 / 560) * 3.5;       // ប្ដូរ 24px ទៅជា inch
  pdf.setDrawColor(203, 213, 225);       // ពណ៌ប្រផេះ (RGB)
  pdf.setLineWidth(0.005);
  pdf.roundedRect(0.003, 0.003, 3.494, 1.994, radius, radius, "S");
}

// រង់ចាំ font និងរូបភាព ផ្ទុកអោយរួច
async function waitForFontsAndImages(stage) {
  await document.fonts.ready;

  const images = stage.querySelectorAll("img");
  for (const image of images) {
    try {
      await image.decode();
    } catch (error) {
      // រូបមួយមានបញ្ហា ក៏បន្តធ្វើ PDF ដដែល
    }
  }
}

async function downloadCardPdf(card) {
  if (!window.modernScreenshot || !window.jspdf) {
    throw new Error("The PDF tools could not load. Check your internet connection and refresh the page.");
  }

  // គូរ card ទំហំពេញ ក្នុងប្រអប់ដែលនៅក្រៅអេក្រង់
  const stage = document.createElement("div");
  stage.className = "pdf-stage";
  stage.innerHTML = cardMarkup(card, { forExport: true }) + cardBackMarkup(card, { forExport: true });
  document.body.appendChild(stage);

  try {
    await waitForFontsAndImages(stage);
    fitCards(stage);

    const front = stage.children[0];
    const back = stage.children[1];
    await takePicture(front);   // លើកទីមួយបោះចោល (Safari ពេលខ្លះខ្វះរូប)
    const frontPicture = await takePicture(front);
    const backPicture = await takePicture(back);

    // នាមប័ណ្ណទំហំ 3.5 x 2 inch។ ទំព័រ 1 = មុខ, ទំព័រ 2 = ក្រោយ
    const pdf = new window.jspdf.jsPDF({ orientation: "landscape", unit: "in", format: [3.5, 2] });
    const colors = card.colors || {};

    pdf.addImage(frontPicture, "JPEG", 0, 0, 3.5, 2);
    addCutLine(pdf, card, colors.background);

    pdf.addPage([3.5, 2], "landscape");
    pdf.addImage(backPicture, "JPEG", 0, 0, 3.5, 2);
    addCutLine(pdf, card, colors.accent);

    pdf.save(slugify(card.fullName) + "-business-card.pdf");
  } finally {
    stage.remove();   // finally = ដំណើរការជានិច្ច ទោះមាន error ក៏ដោយ
  }
}
