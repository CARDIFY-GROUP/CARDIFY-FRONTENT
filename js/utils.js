// =====================================================
// utils.js – មុខងារជំនួយតូចៗ ដែល file ច្រើនប្រើរួមគ្នា
// =====================================================

// ប្ដូរសញ្ញាពិសេស មុនពេលដាក់អក្សរដែល user វាយ ចូលក្នុង HTML
// ហេតុអ្វី? បើ user វាយ <script> វានឹងបង្ហាញជាអក្សរធម្មតា មិនដំណើរការជាកូដ (ការពារ XSS)
function escapeHtml(value) {
  let text = String(value || "");
  text = text.replace(/&/g, "&amp;");   // ត្រូវប្ដូរ & មុនគេ
  text = text.replace(/</g, "&lt;");
  text = text.replace(/>/g, "&gt;");
  text = text.replace(/"/g, "&quot;");
  text = text.replace(/'/g, "&#39;");
  return text;
}

// យកអក្សរដើមនៃឈ្មោះ៖ "Dara Sok" -> "DS" (ប្រើពេល card គ្មានរូបថត)
function getInitials(name) {
  const words = (name || "").trim().split(/\s+/);   // កាត់ឈ្មោះជាពាក្យៗ
  let initials = "";

  // យកត្រឹមតែ ២ ពាក្យដំបូង
  for (let i = 0; i < words.length && i < 2; i++) {
    if (words[i] !== "") {
      const firstLetter = Array.from(words[i])[0];
      initials += firstLetter.toUpperCase();
    }
  }

  if (initials === "") return "?";
  return initials;
}

// "Dara Sok!" -> "dara-sok" (ប្រើដាក់ឈ្មោះ file PDF)
function slugify(text) {
  let slug = (text || "").toLowerCase();
  slug = slug.replace(/[^a-z0-9]+/g, "-");   // អ្វីដែលមិនមែនអក្សរ/លេខ ប្ដូរជា -
  slug = slug.replace(/^-+|-+$/g, "");       // លុប - នៅដើម និងចុង

  if (slug === "") return "business-card";
  return slug;
}

// ធ្វើអោយ link ខ្លីស្អាត៖ "https://www.site.com/" -> "site.com"
function displayUrl(url) {
  let text = (url || "").trim();
  text = text.replace(/^https?:\/\//i, "");   // លុប http:// ឬ https://
  text = text.replace(/^www\./i, "");         // លុប www.
  text = text.replace(/\/$/, "");             // លុប / នៅចុង
  return text;
}

// បន្ថែម https:// បើ link មិនទាន់មាន
function normalizeUrl(url) {
  const text = (url || "").trim();
  if (text === "") return "";
  if (/^https?:\/\//i.test(text)) return text;   // មានរួចហើយ
  return "https://" + text;
}

// បង្កើត id មិនជាន់គ្នា (ពេលវេលាឥឡូវ + អក្សរ random)
function generateId() {
  const time = Date.now().toString(36);                    // 36 = ប្រើលេខ 0-9 និងអក្សរ a-z
  const random = Math.random().toString(36).slice(2, 8);   // slice(2, 8) = យក ៦ តួ
  return "card_" + time + random;
}

// "2026-12-15T10:00:00.000Z" -> "15 Dec 2026"
function formatDate(isoString) {
  const date = new Date(isoString);
  if (isNaN(date.getTime())) return "";   // ថ្ងៃខែមិនត្រឹមត្រូវ
  return date.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}

// ពិនិត្យថាជាពណ៌ទម្រង់ #RRGGBB ឬអត់
function isHexColor(value) {
  return /^#[0-9a-f]{6}$/i.test(value || "");
}

// គណនាពន្លឺរបស់ពណ៌ (0 = ខ្មៅ, 1 = ស)
// នេះជារូបមន្តស្ដង់ដាររបស់ WCAG មិនចាំបាច់ទន្ទេញទេ
function getBrightness(hex) {
  const weights = [0.2126, 0.7152, 0.0722];   // ទម្ងន់នៃពណ៌ ក្រហម បៃតង ខៀវ
  let total = 0;

  for (let i = 0; i < 3; i++) {
    // hex "#FF8800" មានបី ផ្នែក៖ FF (ក្រហម), 88 (បៃតង), 00 (ខៀវ)
    const part = hex.slice(1 + i * 2, 3 + i * 2);
    let value = parseInt(part, 16) / 255;   // ប្ដូរទៅលេខចន្លោះ 0 ដល់ 1

    if (value <= 0.03928) {
      value = value / 12.92;
    } else {
      value = Math.pow((value + 0.055) / 1.055, 2.4);
    }
    total += value * weights[i];
  }
  return total;
}

// ភាពខុសគ្នានៃពណ៌ពីរ៖ 1 (ដូចគ្នាទាំងស្រុង) ដល់ 21 (ខ្មៅលើស)
// លេខកាន់តែធំ អក្សរកាន់តែងាយអាន
function getContrastRatio(colorA, colorB) {
  const a = getBrightness(colorA);
  const b = getBrightness(colorB);
  const lighter = Math.max(a, b);
  const darker = Math.min(a, b);
  return (lighter + 0.05) / (darker + 0.05);
}

// បង្ហាញសារតូចនៅខាងក្រោមអេក្រង់ (toast)
// type: "info", "success" ឬ "error"
let toastTimer;

function showToast(message, type) {
  let toast = document.getElementById("toast");

  // បើមិនទាន់មានប្រអប់ toast ទេ បង្កើតថ្មី
  if (!toast) {
    toast = document.createElement("div");
    toast.id = "toast";
    toast.className = "toast";
    toast.setAttribute("role", "status");
    document.body.appendChild(toast);
  }

  toast.textContent = message;
  toast.dataset.type = type || "info";
  toast.classList.add("show");

  // លាក់វិញក្រោយ 3.2 វិនាទី
  clearTimeout(toastTimer);
  toastTimer = setTimeout(function () {
    toast.classList.remove("show");
  }, 3200);
}

// បង្រួមរូបធំ អោយសមនឹង localStorage (ផ្ទុកបានប្រហែល 5 MB)
// Promise = "សន្យាថានឹងមានលទ្ធផលពេលក្រោយ"
//   resolve() = ជោគជ័យ, reject() = បរាជ័យ
function resizeImage(dataUrl) {
  return new Promise(function (resolve, reject) {
    const image = new Image();

    image.onload = function () {
      const maxSize = 360;
      const width = image.width || maxSize;     // SVG ខ្លះគ្មានទំហំ
      const height = image.height || maxSize;
      const scale = Math.min(1, maxSize / Math.max(width, height));   // 1 = មិនពង្រីក

      const canvas = document.createElement("canvas");
      canvas.width = Math.max(1, Math.round(width * scale));
      canvas.height = Math.max(1, Math.round(height * scale));
      canvas.getContext("2d").drawImage(image, 0, 0, canvas.width, canvas.height);

      // PNG រក្សាផ្ទៃថ្លា (ល្អសម្រាប់ logo)
      let type = "image/png";
      if (dataUrl.startsWith("data:image/jpeg")) type = "image/jpeg";
      resolve(canvas.toDataURL(type, 0.85));
    };

    image.onerror = function () {
      reject(new Error("This file is not a valid image."));
    };

    image.src = dataUrl;   // ចាប់ផ្ដើមផ្ទុករូប
  });
}
