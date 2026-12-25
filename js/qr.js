// qr.js – QR codes for the business card.
// The library "qrcode-generator" (loaded by a <script> tag) calculates the
// black/white squares. We draw them on a <canvas> and turn that into an image.

import { normalizeUrl, isHexColor } from "./utils.js";

export const DEFAULT_QR = { enabled: false, source: "website", custom: "", color: "#0F172A" };

export const QR_SOURCES = ["website", "social", "custom"];

// "does this text look like a web address?"  e.g. www.site.com/page
const LOOKS_LIKE_URL = /^(https?:\/\/)?([a-z0-9-]+\.)+[a-z]{2,}(:\d+)?(\/\S*)?$/i;

/** Did the QR library load? (It comes from a CDN, so it needs internet.) */
export const isQrAvailable = () => typeof window.qrcode === "function";

/**
 * Which web address should the QR code open?
 * Returns "" when there is no usable address yet.
 */
export const resolveQrLink = (card) => {
  const qr = { ...DEFAULT_QR, ...card.qr };      // spread: defaults first, card values win
  let rawLink = "";

  if (qr.source === "website") {
    rawLink = card.website || "";
  } else if (qr.source === "social") {
    // find() -> the first social entry that is a real address (skips "@name")
    rawLink = (card.socials || []).find((link) => LOOKS_LIKE_URL.test(link)) || "";
  } else {
    rawLink = qr.custom || "";
  }

  rawLink = rawLink.trim();
  return LOOKS_LIKE_URL.test(rawLink) ? normalizeUrl(rawLink) : "";
};

// Remember images we already made, so typing in the form stays fast.
const imageCache = new Map();

/** Draw a QR code for `text` and return it as a PNG data URL ("" on failure). */
const makeQrDataUrl = (text, color) => {
  const cacheKey = `${color}|${text}`;
  if (imageCache.has(cacheKey)) return imageCache.get(cacheKey);

  let dataUrl = "";
  try {
    const qr = window.qrcode(0, "M");       // 0 = pick the smallest size that fits, "M" = medium error correction
    qr.addData(text);
    qr.make();

    const moduleCount = qr.getModuleCount();  // squares per side
    const cellSize = 8;                       // pixels per square
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = moduleCount * cellSize;

    const context = canvas.getContext("2d");
    context.fillStyle = color;
    for (let row = 0; row < moduleCount; row += 1) {
      for (let column = 0; column < moduleCount; column += 1) {
        if (qr.isDark(row, column)) {
          context.fillRect(column * cellSize, row * cellSize, cellSize, cellSize);
        }
      }
    }
    dataUrl = canvas.toDataURL("image/png");
  } catch (error) {
    console.error("Could not create the QR code:", error);   // e.g. the text is too long
  }

  imageCache.set(cacheKey, dataUrl);
  return dataUrl;
};

/** The QR image for a card, or "" when QR is off / has no link / the library is missing. */
export const getQrImage = (card) => {
  const qr = { ...DEFAULT_QR, ...card.qr };
  if (!qr.enabled || !isQrAvailable()) return "";

  const link = resolveQrLink(card);
  if (!link) return "";

  return makeQrDataUrl(link, isHexColor(qr.color) ? qr.color : DEFAULT_QR.color);
};
