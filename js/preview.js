// =====================================================
// preview.js – ប្ដូរ card object ទៅជា HTML
// ប្រើដូចគ្នាទាំង live preview, gallery, My Cards និង PDF
//
// អក្សរក្នុងសញ្ញា ` ` ហៅថា template string
// ${ ... } = ដាក់តម្លៃ JavaScript ចូលក្នុងអក្សរ
// =====================================================

const CARD_WIDTH = 560;   // card ត្រូវបានរចនាទំហំ 560 x 320 px

// រូប icon តូចៗ (SVG)
const ICONS = {
  email: '<path d="M3 6h18v12H3z"/><path d="M3 7l9 7 9-7"/>',
  phone: '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"/>',
  website: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>',
  address: '<path d="M12 21s7-6 7-11a7 7 0 0 0-14 0c0 5 7 11 7 11z"/><circle cx="12" cy="10" r="2.5"/>'
};

function iconSvg(name, color) {
  return '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="' + color +
    '" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + ICONS[name] + "</svg>";
}

// បើពណ៌ត្រឹមត្រូវ ប្រើវា បើមិនត្រឹមត្រូវ ប្រើពណ៌បម្រុង
function safeColor(color, fallback) {
  if (isHexColor(color)) return color;
  return fallback;
}

// យកតម្លៃរចនាបថរបស់ card ដោយពិនិត្យសុវត្ថិភាពសិន
function getCardStyle(card) {
  const colors = card.colors || {};

  // font ត្រូវមានតែអក្សរ លេខ ដកឃ្លា ឬ -
  let font = "Inter";
  if (/^[\w\s-]+$/.test(card.fontFamily || "")) font = card.fontFamily;

  let corner = "corners-rounded";
  if (card.corners === "square") corner = "corners-square";

  return {
    background: safeColor(colors.background, "#FFFFFF"),
    text: safeColor(colors.text, "#0F172A"),
    accent: safeColor(colors.accent, "#2563EB"),
    font: font,
    template: String(card.layout || card.templateId || "").replace(/[^a-z0-9-]/gi, ""),
    corner: corner
  };
}

// បង្កើត CSS variables សម្រាប់ដាក់ក្នុង style="..."
function cssVariables(background, text, accent, font) {
  return "--card-bg:" + background + ";--card-text:" + text + ";--card-accent:" + accent +
    ";--card-font:'" + font + "','Noto Sans Khmer',sans-serif";
}

/* ---------- បំណែកនីមួយៗរបស់ card ---------- */

function getNameHtml(card, placeholders) {
  if (card.fullName) return escapeHtml(card.fullName);
  if (placeholders) return '<span class="cf-placeholder">Your Name</span>';
  return "";
}

function getJobHtml(card, placeholders) {
  if (card.jobTitle) return '<div class="cf-job">' + escapeHtml(card.jobTitle) + "</div>";
  if (placeholders) return '<div class="cf-job"><span class="cf-placeholder">Job Title</span></div>';
  return "";
}

// រូបថត ឬអក្សរដើមនៃឈ្មោះ
function getAvatarHtml(card) {
  const hasPhoto = typeof card.image === "string" && card.image.startsWith("data:image/");

  if (!hasPhoto) {
    return '<div class="cf-avatar">' + escapeHtml(getInitials(card.fullName)) + "</div>";
  }

  let shape = "rounded";
  if (card.photoShape === "circle" || card.photoShape === "square") shape = card.photoShape;

  let fit = "whole";
  if (card.photoFit === "fill") fit = "fill";

  return '<div class="cf-avatar has-photo shape-' + shape + " fit-" + fit + '">' +
    '<img src="' + escapeHtml(card.image) + '" alt=""></div>';
}

// បន្ទាត់ទំនាក់ទំនង៖ បង្ហាញតែ field ដែលមានទិន្នន័យ
function getContactHtml(card, iconColor) {
  const contacts = [
    { icon: "email", value: card.email },
    { icon: "phone", value: card.phone },
    { icon: "website", value: displayUrl(card.website) },
    { icon: "address", value: card.address }
  ];
  let items = "";

  for (const contact of contacts) {
    if (contact.value) {
      items += "<li>" + iconSvg(contact.icon, iconColor) + "<span>" + escapeHtml(contact.value) + "</span></li>";
    }
  }

  if (items === "") return "";
  return '<ul class="cf-contact">' + items + "</ul>";
}

// social link (យ៉ាងច្រើន ៥)
function getSocialsHtml(card) {
  const links = (card.socials || []).slice(0, 5);
  let items = "";

  for (const link of links) {
    items += "<span>" + escapeHtml(displayUrl(link)) + "</span>";
  }

  if (items === "") return "";
  return '<div class="cf-socials">' + items + "</div>";
}

/* ---------- card ទាំងមូល ---------- */

// ផ្នែកខាងមុខ
// options.placeholders = បង្ហាញ "Your Name" ពេលទទេ
// options.forExport    = ទំហំពេញ សម្រាប់ PDF
function cardMarkup(card, options = {}) {
  const style = getCardStyle(card);

  let cardClass = "cf-card tpl-" + style.template + " " + style.corner;
  if (options.forExport) cardClass += " is-export";

  // បើពណ៌ accent មើលមិនច្បាស់លើ background ប្រើពណ៌អក្សរជំនួស
  let iconColor = style.text;
  if (getContrastRatio(style.accent, style.background) >= 2.2) iconColor = style.accent;

  // រូបគំនូរតុបតែង (មានតែ template "Cute")
  let decorationHtml = "";
  const decoration = getDecoration(style.template);
  if (decoration) decorationHtml = `<img class="cf-deco" src="${decoration}" alt="">`;

  // QR code
  let bodyClass = "cf-body";
  let qrHtml = "";
  const qrImage = getQrImage(card);
  if (qrImage) {
    bodyClass += " has-qr";
    qrHtml = `<div class="cf-qr"><img src="${qrImage}" alt="QR code"></div>`;
  }

  let companyHtml = "";
  if (card.company) companyHtml = `<div class="cf-company">${escapeHtml(card.company)}</div>`;

  let descriptionHtml = "";
  if (card.description) descriptionHtml = `<p class="cf-desc">${escapeHtml(card.description)}</p>`;

  // ផ្គុំបំណែកទាំងអស់ចូលគ្នា
  return `
    <div class="${cardClass}"
         style="${cssVariables(style.background, style.text, style.accent, style.font)}">
      ${decorationHtml}
      <div class="${bodyClass}">
        <div class="cf-head">
          ${getAvatarHtml(card)}
          <div class="cf-id">
            <div class="cf-name">${getNameHtml(card, options.placeholders)}</div>
            ${getJobHtml(card, options.placeholders)}
            ${companyHtml}
          </div>
        </div>
        ${descriptionHtml}
        ${getContactHtml(card, iconColor)}
        ${getSocialsHtml(card)}
      </div>
      ${qrHtml}
    </div>`;
}

// ផ្នែកខាងក្រោយ៖ ពណ៌ accent, ឈ្មោះ, QR និង link
function cardBackMarkup(card, options = {}) {
  const style = getCardStyle(card);

  let cardClass = "cf-card cf-back " + style.corner;
  if (options.forExport) cardClass += " is-export";

  // រើសអក្សរស ឬខ្មៅ ណាមួយដែលងាយអានជាង
  let textColor = "#0F172A";
  if (getContrastRatio("#FFFFFF", style.accent) >= getContrastRatio("#0F172A", style.accent)) {
    textColor = "#FFFFFF";
  }

  let qrHtml = "";
  const qrImage = getQrImage(card);
  if (qrImage) qrHtml = `<div class="cf-back-qr"><img src="${qrImage}" alt="QR code"></div>`;

  let companyHtml = "";
  if (card.company) companyHtml = `<div class="cf-back-company">${escapeHtml(card.company)}</div>`;

  // website + social ៣ ដំបូង
  const allLinks = [card.website].concat((card.socials || []).slice(0, 3));
  let linkItems = "";
  for (const link of allLinks) {
    if (displayUrl(link)) linkItems += "<li>" + escapeHtml(displayUrl(link)) + "</li>";
  }
  let linksHtml = "";
  if (linkItems) linksHtml = `<ul class="cf-back-links">${linkItems}</ul>`;

  const variables = cssVariables(style.background, textColor, style.accent, style.font);

  return `
    <div class="${cardClass}" data-template="${style.template}"
         style="${variables};background:${style.accent};color:${textColor}">
      <div class="cf-back-body">
        ${qrHtml}
        <div class="cf-back-name">${getNameHtml(card, options.placeholders)}</div>
        ${companyHtml}
        ${linksHtml}
      </div>
    </div>`;
}

// ដាក់ card ក្នុង "frame" ដែលអាចពង្រីក/បង្រួមបាន
// options.flip = មានផ្នែកខាងក្រោយ និងប៊ូតុង Flip
function renderCardHTML(card, options = {}) {
  const corner = getCardStyle(card).corner;

  if (!options.flip) {
    return `<div class="card-frame ${corner}">${cardMarkup(card, options)}</div>`;
  }

  return `
    <div class="card-frame is-flippable ${corner}">
      <div class="card-flipper">
        <div class="card-face card-face-front">${cardMarkup(card, options)}</div>
        <div class="card-face card-face-back" aria-hidden="true">${cardBackMarkup(card, options)}</div>
      </div>
      <button class="flip-btn" type="button" aria-label="Flip the card" title="Flip the card">
        <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 12a9 9 0 0 1 15.5-6.2L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-15.5 6.2L3 16"/><path d="M3 21v-5h5"/></svg>
        <span>Flip</span>
      </button>
    </div>`;
}

/* ---------- ត្រឡប់ card ---------- */

// listener តែមួយលើ document សម្រាប់ card ទាំងអស់ (ហៅថា event delegation)
document.addEventListener("click", function (event) {
  const frame = event.target.closest(".card-frame.is-flippable");
  if (!frame) return;   // មិនបានចុចលើ card

  const flipped = frame.classList.toggle("is-flipped");
  frame.querySelector(".card-face-front").setAttribute("aria-hidden", flipped);
  frame.querySelector(".card-face-back").setAttribute("aria-hidden", !flipped);
  frame.querySelector(".flip-btn").setAttribute("aria-pressed", flipped);
});

/* ---------- បង្រួម card អោយសមនឹង frame ---------- */

function applyScale(frame) {
  frame.style.setProperty("--scale", frame.clientWidth / CARD_WIDTH);
}

// ResizeObserver ហៅយើងរាល់ពេល frame ប្ដូរទំហំ (ឧ. បង្វិលទូរស័ព្ទ)
const resizeObserver = new ResizeObserver(function (entries) {
  for (const entry of entries) {
    applyScale(entry.target);
  }
});

// ត្រូវហៅ ក្រោយពេលដាក់ card ចូលក្នុងទំព័រ
function observeFrames(root) {
  const frames = root.querySelectorAll(".card-frame");

  for (const frame of frames) {
    applyScale(frame);
    fitCards(frame);
    document.fonts.ready.then(function () {
      fitCards(frame);   // ម្ដងទៀត ក្រោយ font ផ្ទុករួច
    });
    resizeObserver.observe(frame);
  }
}
