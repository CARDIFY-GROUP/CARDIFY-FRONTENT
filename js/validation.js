// =====================================================
// validation.js – ពិនិត្យអ្វីដែល user វាយក្នុង form
// មុខងារត្រឡប់សារ error ឬ "" បើត្រឹមត្រូវ
// =====================================================

// Regex = គំរូសម្រាប់ពិនិត្យអក្សរ
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;                        // a@b.com
const PHONE_PATTERN = /^\+?[\d\s\-().]{6,20}$/;                               // លេខ 6-20 តួ
const URL_PATTERN = /^(https?:\/\/)?([a-z0-9-]+\.)+[a-z]{2,}(:\d+)?(\/\S*)?$/i; // site.com
const HANDLE_PATTERN = /^@?[\w.-]{2,}$/;                                      // @username

const MAX_IMAGE_SIZE_MB = 3;
const MAX_SOCIAL_LINKS = 5;
const MAX_DESCRIPTION_WORDS = 50;

// field ដែលត្រូវពិនិត្យ
const CHECKED_FIELDS = ["fullName", "jobTitle", "company", "email", "phone", "website", "address", "description", "socials"];

// រាប់ពាក្យខ្មែរ
// ភាសាខ្មែរសរសេរជាប់គ្នា គ្មានដកឃ្លា ដូច្នេះត្រូវប្រើ Intl.Segmenter អោយជួយកាត់ពាក្យ
function countKhmerWords(text) {
  const splitter = new Intl.Segmenter("km", { granularity: "word" });
  let total = 0;

  for (const part of splitter.segment(text)) {
    if (part.isWordLike) total++;
  }
  return total;
}

// រាប់ពាក្យទាំងអស់
function countWords(text) {
  const chunks = (text || "").split(/[\s\u200B]+/);   // កាត់តាមដកឃ្លា
  let total = 0;

  for (const chunk of chunks) {
    if (chunk === "") continue;

    const hasKhmer = /[\u1780-\u17FF]/.test(chunk);   // មានអក្សរខ្មែរទេ?
    if (hasKhmer && window.Intl && Intl.Segmenter) {
      total += countKhmerWords(chunk);
    } else {
      total++;
    }
  }
  return total;
}

function checkLength(value, limit, label) {
  if (value.length > limit) return label + " must be " + limit + " characters or fewer.";
  return "";
}

function checkSocials(value) {
  const lines = parseSocials(value);
  if (lines.length > MAX_SOCIAL_LINKS) return "Add at most " + MAX_SOCIAL_LINKS + " social links.";

  for (const line of lines) {
    const isLink = URL_PATTERN.test(line);
    const isHandle = HANDLE_PATTERN.test(line);
    if (!isLink && !isHandle) {
      return '"' + line + '" is not a valid link or @username.';
    }
  }
  return "";
}

function checkDescription(text) {
  const words = countWords(text);
  if (words > MAX_DESCRIPTION_WORDS) {
    return "Description must be " + MAX_DESCRIPTION_WORDS + " words or fewer (now " + words + ").";
  }
  return "";
}

// ពិនិត្យ field មួយ
function validateField(fieldName, value) {
  const text = String(value || "").trim();

  switch (fieldName) {
    case "fullName":
      if (text === "") return "Full name is required.";
      if (text.length < 2) return "Full name must be at least 2 characters.";
      return checkLength(text, 50, "Full name");

    case "jobTitle":
      return checkLength(text, 60, "Job title");

    case "company":
      return checkLength(text, 60, "Company");

    case "address":
      return checkLength(text, 80, "Address");

    case "email":
      if (text && !EMAIL_PATTERN.test(text)) return "Enter a valid email, e.g. name@company.com.";
      return "";

    case "phone":
      if (text && !PHONE_PATTERN.test(text)) return "Enter a valid phone number, e.g. +855 12 345 678.";
      return "";

    case "website":
      if (text && !URL_PATTERN.test(text)) return "Enter a valid website, e.g. www.company.com.";
      return "";

    case "description":
      return checkDescription(text);

    case "socials":
      return checkSocials(text);

    default:
      return "";
  }
}

function validateImageFile(file) {
  if (!file.type.startsWith("image/")) return "Please choose an image file (PNG, JPG, SVG…).";

  const maxBytes = MAX_IMAGE_SIZE_MB * 1024 * 1024;   // ប្ដូរ MB ទៅ byte
  if (file.size > maxBytes) return "The image must be smaller than " + MAX_IMAGE_SIZE_MB + " MB.";
  return "";
}

// ពិនិត្យការកំណត់ QR (ត្រូវការ card ទាំងមូល)
function validateQr(card) {
  const qr = getQrSettings(card);
  if (!qr.enabled) return "";
  if (!isQrAvailable()) return "The QR code tool could not load. Check your internet connection and refresh.";
  if (resolveQrLink(card)) return "";   // មាន link ត្រឹមត្រូវ

  if (qr.source === "website") return "Add your website above, or choose another QR link.";
  if (qr.source === "social") return "Add a social link that is a web address (e.g. linkedin.com/in/you).";
  return "Enter a valid web address for the QR code, e.g. www.company.com.";
}
