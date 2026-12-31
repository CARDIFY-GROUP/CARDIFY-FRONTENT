// =====================================================
// qr.js – បង្កើត QR code
// library "qrcode-generator" (ពី CDN) គណនាការ៉េខ្មៅស
// រួចយើងគូរការ៉េទាំងនោះលើ <canvas>
// =====================================================

const DEFAULT_QR = { enabled: false, source: "website", custom: "", color: "#0F172A" };
const QR_SOURCES = ["website", "social", "custom"];

// Regex សម្រាប់ពិនិត្យថាជា web address ឧ. site.com ឬ https://site.com/page
const WEB_ADDRESS = /^(https?:\/\/)?([a-z0-9-]+\.)+[a-z]{2,}(:\d+)?(\/\S*)?$/i;

// ការកំណត់ QR របស់ card (card ចាស់អាចគ្មាន qr ដូច្នេះយក default មកបំពេញ)
function getQrSettings(card) {
  return Object.assign({}, DEFAULT_QR, card.qr);
}

// តើ library ផ្ទុកបានហើយឬនៅ?
function isQrAvailable() {
  return typeof window.qrcode === "function";
}

// រក social link ដំបូងគេដែលជា web address (រំលង @name)
function findFirstWebLink(socials) {
  for (const item of socials || []) {
    if (WEB_ADDRESS.test(item)) return item;
  }
  return "";
}

// តើ QR គួរបើក link ណា? ត្រឡប់ "" បើគ្មាន
function resolveQrLink(card) {
  const qr = getQrSettings(card);
  let link = "";

  if (qr.source === "website") {
    link = card.website || "";
  } else if (qr.source === "social") {
    link = findFirstWebLink(card.socials);
  } else {
    link = qr.custom || "";
  }

  link = link.trim();
  if (!WEB_ADDRESS.test(link)) return "";
  return normalizeUrl(link);
}

// គូរ QR លើ canvas រួចត្រឡប់ជារូបភាព
function drawQrCode(link, color) {
  const code = window.qrcode(0, "M");   // 0 = ទំហំស្វ័យប្រវត្តិ, "M" = កែកំហុសកម្រិតមធ្យម
  code.addData(link);
  code.make();

  const count = code.getModuleCount();  // ចំនួនការ៉េក្នុងមួយជួរ
  const size = 8;                       // ការ៉េមួយ = 8 pixel
  const canvas = document.createElement("canvas");
  canvas.width = count * size;
  canvas.height = count * size;

  const context = canvas.getContext("2d");
  context.fillStyle = color;

  // loop ពីរជាន់៖ ជួរដេក និងជួរឈរ
  for (let row = 0; row < count; row++) {
    for (let column = 0; column < count; column++) {
      if (code.isDark(row, column)) {
        context.fillRect(column * size, row * size, size, size);
      }
    }
  }
  return canvas.toDataURL("image/png");
}

// ត្រឡប់រូប QR (data URL) ឬ "" បើបិទ / គ្មាន link
function getQrImage(card) {
  const qr = getQrSettings(card);
  if (!qr.enabled || !isQrAvailable()) return "";

  const link = resolveQrLink(card);
  if (!link) return "";

  let color = DEFAULT_QR.color;
  if (isHexColor(qr.color)) color = qr.color;

  try {
    return drawQrCode(link, color);
  } catch (error) {
    console.error("Could not create the QR code:", error);   // ឧ. link វែងពេក
    return "";
  }
}
