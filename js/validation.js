// validation.js – checks what the user typed in the Create Card form.
// Every rule is a small function: it gets the text and returns an error
// message, or "" (empty text) when the value is fine.

import { DEFAULT_QR, resolveQrLink, isQrAvailable } from "./qr.js";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_PATTERN = /^\+?[\d\s\-().]{6,20}$/;
const URL_PATTERN = /^(https?:\/\/)?([a-z0-9-]+\.)+[a-z]{2,}(:\d+)?(\/\S*)?$/i;
const HANDLE_PATTERN = /^@?[\w.-]{2,}$/;           // @username

export const MAX_IMAGE_SIZE_MB = 3;
export const MAX_SOCIAL_LINKS = 5;

/** Reusable rule builder: "optional text with a maximum length". */
const maxLength = (limit, label) => (value) =>
  value.length > limit ? `${label} must be ${limit} characters or fewer.` : "";

// One rule per form field. The key is the field's name="" in the HTML.
const rules = {
  fullName: (value) => {
    if (!value) return "Full name is required.";
    if (value.length < 2) return "Full name must be at least 2 characters.";
    if (value.length > 50) return "Full name must be 50 characters or fewer.";
    return "";
  },
  jobTitle: maxLength(60, "Job title"),
  company: maxLength(60, "Company"),
  email: (value) => (value && !EMAIL_PATTERN.test(value) ? "Enter a valid email, e.g. name@company.com." : ""),
  phone: (value) => (value && !PHONE_PATTERN.test(value) ? "Enter a valid phone number, e.g. +855 12 345 678." : ""),
  website: (value) => (value && !URL_PATTERN.test(value) ? "Enter a valid website, e.g. www.company.com." : ""),
  address: maxLength(80, "Address"),
  description: maxLength(120, "Description"),
  socials: (value) => {
    const lines = value.split("\n").map((line) => line.trim()).filter(Boolean);
    if (lines.length > MAX_SOCIAL_LINKS) return `Add at most ${MAX_SOCIAL_LINKS} social links.`;
    // find() returns the FIRST invalid line (or undefined if all are fine)
    const badLine = lines.find((line) => !URL_PATTERN.test(line) && !HANDLE_PATTERN.test(line));
    return badLine ? `"${badLine}" is not a valid link or @username.` : "";
  },
};

/** Check ONE field. Returns an error message or "". */
export const validateField = (fieldName, value) => {
  const rule = rules[fieldName];
  return rule ? rule(String(value ?? "").trim()) : "";
};

/**
 * Check the WHOLE form.
 * Returns { isValid: true/false, errors: { fieldName: "message" } }
 */
export const validateCard = (values) => {
  const errors = {};
  Object.keys(rules).forEach((fieldName) => {
    const message = validateField(fieldName, values[fieldName]);
    if (message) errors[fieldName] = message;
  });
  return { isValid: Object.keys(errors).length === 0, errors };
};

/** Check an uploaded picture. Returns an error message or "". */
export const validateImageFile = (file) => {
  if (!file.type.startsWith("image/")) return "Please choose an image file (PNG, JPG, SVG…).";
  if (file.size > MAX_IMAGE_SIZE_MB * 1024 * 1024) return `The image must be smaller than ${MAX_IMAGE_SIZE_MB} MB.`;
  return "";
};

export const hasRule = (fieldName) => fieldName in rules;

/**
 * Check the QR settings of a card. Returns an error message or "".
 * (It needs the whole card because the link comes from website / social / custom.)
 */
export const validateQr = (card) => {
  const qr = { ...DEFAULT_QR, ...card.qr };
  if (!qr.enabled) return "";
  if (!isQrAvailable()) return "The QR code tool could not load. Check your internet connection and refresh.";
  if (resolveQrLink(card)) return "";

  if (qr.source === "website") return "Add your website above, or choose another QR link.";
  if (qr.source === "social") return "Add a social link that is a web address (e.g. linkedin.com/in/you).";
  return "Enter a valid web address for the QR code, e.g. www.company.com.";
};
