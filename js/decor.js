// decor.js – cute cartoon pictures (SVG) that decorate the "Cute" templates.
//
// Each picture is drawn on a 560 x 320 canvas = exactly the size of the card,
// so every coordinate below is a position on the card (x from the left, y from the top).
// The characters live in the top-right area where the card has no text.
//
// SVG is "pictures written as text". We turn that text into a "data URL"
// so it can be used in an <img> tag (this also works inside the PDF).

/* ---------- small building blocks (functions that return SVG text) ---------- */

const heart = (x, y, size, color) =>
  `<path transform="translate(${x} ${y}) scale(${size / 24})" fill="${color}" d="M12 21s-7.5-4.6-9.6-9.2C.9 8.4 3 5 6.4 5c2 0 3.6 1.1 4.6 2.7h2C14 6.1 15.6 5 17.6 5 21 5 23.1 8.4 21.6 11.8 19.5 16.4 12 21 12 21z"/>`;

const sparkle = (x, y, size, color) =>
  `<path transform="translate(${x} ${y}) scale(${size / 24})" fill="${color}" d="M12 0C13 8 16 11 24 12 16 13 13 16 12 24 11 16 8 13 0 12 8 11 11 8 12 0z"/>`;

const dot = (x, y, r, color) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${color}"/>`;

const paw = (x, y, size, color) =>
  `<g transform="translate(${x} ${y}) scale(${size / 24})" fill="${color}"><ellipse cx="12" cy="16" rx="6.5" ry="5.5"/><circle cx="4.5" cy="9.5" r="2.8"/><circle cx="9.5" cy="4.5" r="2.8"/><circle cx="15.5" cy="4.5" r="2.8"/><circle cx="20.5" cy="9.5" r="2.8"/></g>`;

const cloud = (x, y, scale, color = "#FFFFFF") =>
  `<g transform="translate(${x} ${y}) scale(${scale})" fill="${color}"><ellipse cx="34" cy="34" rx="34" ry="19"/><circle cx="24" cy="22" r="16"/><circle cx="46" cy="19" r="19"/></g>`;

/** Two shiny eyes. */
const eyes = (gap, y = 0, radius = 5.5) =>
  [-gap, gap].map((dx) =>
    `<circle cx="${dx}" cy="${y}" r="${radius}" fill="#1F2937"/><circle cx="${dx + 1.8}" cy="${y - 2}" r="${radius * 0.34}" fill="#fff"/>`).join("");

/** Happy closed eyes (^ ^). */
const happyEyes = (gap, y = 0) =>
  [-gap, gap].map((dx) =>
    `<path d="M${dx - 7} ${y + 2} Q${dx} ${y - 8} ${dx + 7} ${y + 2}" fill="none" stroke="#1F2937" stroke-width="3.5" stroke-linecap="round"/>`).join("");

/** Pink cheeks. */
const blush = (gap, y) =>
  [-gap, gap].map((dx) => `<ellipse cx="${dx}" cy="${y}" rx="9" ry="5.5" fill="#FDA4AF" opacity=".75"/>`).join("");

/** Little smile "w". */
const smile = (y, color = "#7C2D12") =>
  `<path d="M0 ${y} Q-6 ${y + 8} -13 ${y + 2} M0 ${y} Q6 ${y + 8} 13 ${y + 2}" fill="none" stroke="${color}" stroke-width="2.6" stroke-linecap="round"/>`;

/* ---------- the characters (each one is centred on 0,0 and moved into place) ---------- */

const kitty = `
<g transform="translate(468 100)" stroke-linejoin="round">
  <path d="M-58-24-52-78-14-52z" fill="#FB923C" stroke="#9A3412" stroke-width="3"/>
  <path d="M58-24 52-78 14-52z" fill="#FB923C" stroke="#9A3412" stroke-width="3"/>
  <path d="M-48-40-46-62-29-51z" fill="#FDBA74"/><path d="M48-40 46-62 29-51z" fill="#FDBA74"/>
  <ellipse rx="66" ry="54" fill="#FB923C" stroke="#9A3412" stroke-width="3"/>
  <path d="M-10-52v14M0-54v17M10-52v14" stroke="#EA580C" stroke-width="4" stroke-linecap="round"/>
  <ellipse cy="22" rx="28" ry="19" fill="#FFEDD5"/>
  <g transform="translate(0 -2)">${eyes(27, 4, 6)}</g>
  <path d="M-6 12h12l-6 7z" fill="#9A3412"/>
  <g transform="translate(0 14)">${smile(8)}</g>
  <path d="M-44 14-72 8M-44 24-72 28M44 14 72 8M44 24 72 28" stroke="#9A3412" stroke-width="2.2" stroke-linecap="round"/>
  <g transform="translate(0 8)">${blush(44, 14)}</g>
</g>`;

const bear = `
<g transform="translate(468 100)">
  <circle cx="-50" cy="-40" r="24" fill="#FDBA74" stroke="#9A3412" stroke-width="3"/><circle cx="-50" cy="-40" r="12" fill="#FFEDD5"/>
  <circle cx="50" cy="-40" r="24" fill="#FDBA74" stroke="#9A3412" stroke-width="3"/><circle cx="50" cy="-40" r="12" fill="#FFEDD5"/>
  <ellipse rx="64" ry="56" fill="#FDBA74" stroke="#9A3412" stroke-width="3"/>
  <ellipse cy="20" rx="29" ry="22" fill="#FFEDD5"/>
  <g transform="translate(0 -6)">${eyes(28, 4, 6)}</g>
  <ellipse cy="12" rx="9" ry="6.5" fill="#7C2D12"/>
  <g transform="translate(0 14)">${smile(6)}</g>
  <g transform="translate(0 6)">${blush(46, 14)}</g>
  <!-- purple bow -->
  <g transform="translate(42 -56) rotate(18)"><path d="M0 0-20-13V13z" fill="#7C3AED"/><path d="M0 0 20-13V13z" fill="#7C3AED"/><circle r="5.5" fill="#A78BFA"/></g>
</g>`;

const bunny = `
<g transform="translate(468 130)">
  <g transform="rotate(-10 -26 -40)"><ellipse cx="-26" cy="-62" rx="17" ry="44" fill="#EDE9FE" stroke="#6D28D9" stroke-width="3"/><ellipse cx="-26" cy="-58" rx="8" ry="30" fill="#FBCFE8"/></g>
  <g transform="rotate(10 26 -40)"><ellipse cx="26" cy="-62" rx="17" ry="44" fill="#EDE9FE" stroke="#6D28D9" stroke-width="3"/><ellipse cx="26" cy="-58" rx="8" ry="30" fill="#FBCFE8"/></g>
  <ellipse rx="62" ry="50" fill="#F5F3FF" stroke="#6D28D9" stroke-width="3"/>
  <g transform="translate(0 -2)">${eyes(25, 2, 5.5)}</g>
  <path d="M-5 12h10l-5 6z" fill="#F472B6"/>
  <g transform="translate(0 14)">${smile(6, "#6D28D9")}</g>
  <g transform="translate(0 4)">${blush(41, 14)}</g>
</g>`;

const panda = `
<g transform="translate(468 100)">
  <circle cx="-48" cy="-38" r="22" fill="#1F2937"/><circle cx="48" cy="-38" r="22" fill="#1F2937"/>
  <ellipse rx="64" ry="54" fill="#FFFFFF" stroke="#1F2937" stroke-width="3"/>
  <ellipse cx="-26" cy="0" rx="14" ry="19" transform="rotate(20 -26 0)" fill="#1F2937"/>
  <ellipse cx="26" cy="0" rx="14" ry="19" transform="rotate(-20 26 0)" fill="#1F2937"/>
  <circle cx="-26" cy="-1" r="5.5" fill="#fff"/><circle cx="26" cy="-1" r="5.5" fill="#fff"/>
  <circle cx="-25" cy="-1" r="3" fill="#1F2937"/><circle cx="27" cy="-1" r="3" fill="#1F2937"/>
  <ellipse cy="16" rx="9" ry="6.5" fill="#1F2937"/>
  <g transform="translate(0 18)">${smile(6, "#1F2937")}</g>
  <g transform="translate(0 6)">${blush(46, 18)}</g>
</g>`;

const duck = `
<g transform="translate(468 104)">
  <ellipse cx="6" cy="58" rx="58" ry="34" fill="#FCD34D" stroke="#B45309" stroke-width="3"/>
  <path d="M-8-52Q-14-72 0-70M2-52Q4-76 16-72" fill="none" stroke="#B45309" stroke-width="3" stroke-linecap="round"/>
  <circle r="54" fill="#FDE68A" stroke="#B45309" stroke-width="3"/>
  <g transform="translate(0 -6)">${eyes(24, 4, 6)}</g>
  <ellipse cy="16" rx="23" ry="13" fill="#F97316" stroke="#C2410C" stroke-width="2.5"/>
  <path d="M-12 16H12" stroke="#C2410C" stroke-width="2" stroke-linecap="round"/>
  <g transform="translate(0 4)">${blush(40, 14)}</g>
</g>`;

const capybara = `
<g transform="translate(468 104)">
  <circle cx="-48" cy="-38" r="15" fill="#D9833F" stroke="#7C2D12" stroke-width="3"/>
  <circle cx="48" cy="-38" r="15" fill="#D9833F" stroke="#7C2D12" stroke-width="3"/>
  <ellipse rx="68" ry="52" fill="#E8934A" stroke="#7C2D12" stroke-width="3"/>
  <ellipse cy="16" rx="34" ry="26" fill="#A8622E"/>
  <g transform="translate(0 -8)">${happyEyes(30, 4)}</g>
  <path d="M-6 6h12l-6 6z" fill="#3B1D0E"/>
  <path d="M0 12v6M0 18Q-7 24-12 19M0 18Q7 24 12 19" fill="none" stroke="#3B1D0E" stroke-width="2.4" stroke-linecap="round"/>
  <g transform="translate(0 2)">${blush(52, 14)}</g>
  <!-- headphones -->
  <path d="M-60-8A60 56 0 0 1 60-8" fill="none" stroke="#7C3AED" stroke-width="9" stroke-linecap="round"/>
  <rect x="-76" y="-12" width="22" height="38" rx="10" fill="#4C1D95"/><rect x="54" y="-12" width="22" height="38" rx="10" fill="#4C1D95"/>
  <circle cx="-65" cy="7" r="5.5" fill="#60A5FA"/><circle cx="65" cy="7" r="5.5" fill="#60A5FA"/>
</g>`;

const moon = `
<g transform="translate(470 94)">
  <path d="M30-62A66 66 0 1 0 44 30 54 54 0 0 1 30-62z" fill="#FED7AA" stroke="#C2410C" stroke-width="3" stroke-linejoin="round"/>
  <g transform="translate(-16 -6)">${happyEyes(15, 2)}</g>
  <g transform="translate(-14 14)">${smile(2, "#9A3412")}</g>
  <g transform="translate(-14 4)">${blush(26, 8)}</g>
</g>`;

const star = `
<g transform="translate(468 98)">
  <path d="M0-66 17-22 64-20 28 10 40 56 0 30-40 56-28 10-64-20-17-22z" fill="#FDBA74" stroke="#C2410C" stroke-width="3.5" stroke-linejoin="round"/>
  <g transform="translate(0 2)">${happyEyes(17, 0)}</g>
  <g transform="translate(0 12)">${smile(4, "#9A3412")}</g>
  <g transform="translate(0 2)">${blush(30, 10)}</g>
</g>`;

/* ---------- one picture per template (character + little extras around it) ---------- */

const PICTURES = {
  "cute-kitty": [kitty, heart(392, 30, 22, "#7C3AED"), heart(540, 160, 16, "#F97316"), paw(388, 138, 22, "#FDBA74"), paw(520, 20, 18, "#FDBA74"), sparkle(530, 62, 14, "#2563EB")],
  "cute-bear": [cloud(372, 14, 0.8, "#DBEAFE"), cloud(500, 150, 0.6, "#DBEAFE"), bear, heart(392, 128, 18, "#F97316"), sparkle(540, 20, 16, "#7C3AED"), dot(380, 90, 4, "#93C5FD")],
  "cute-bunny": [bunny, sparkle(392, 40, 20, "#F97316"), sparkle(536, 34, 14, "#7C3AED"), heart(396, 150, 18, "#F472B6"), heart(528, 164, 14, "#7C3AED"), dot(384, 100, 4, "#C4B5FD")],
  "cute-panda": [panda, heart(388, 26, 20, "#F97316"), heart(536, 28, 16, "#2563EB"), sparkle(392, 136, 16, "#7C3AED"), sparkle(534, 152, 12, "#F97316"), dot(540, 96, 4, "#93C5FD")],
  "cute-duck": [dot(392, 40, 10, "#BFDBFE"), dot(410, 22, 6, "#BFDBFE"), dot(536, 150, 9, "#BFDBFE"), dot(520, 168, 5, "#BFDBFE"), duck, heart(388, 130, 16, "#F97316"), sparkle(536, 24, 14, "#2563EB")],
  "cute-capybara": [sparkle(386, 28, 20, "#7C3AED"), sparkle(536, 30, 16, "#F97316"), capybara, heart(396, 140, 18, "#F97316"), dot(536, 150, 5, "#7C3AED"), dot(380, 96, 4, "#2563EB")],
  "cute-moon": [cloud(354, 130, 0.9), cloud(480, 6, 0.7), sparkle(392, 28, 18, "#7C3AED"), sparkle(538, 120, 14, "#F97316"), dot(400, 98, 4, "#FFFFFF"), dot(540, 90, 3, "#FFFFFF"), moon],
  "cute-star": [heart(386, 30, 20, "#7C3AED"), heart(534, 130, 18, "#2563EB"), sparkle(394, 130, 16, "#F97316"), sparkle(540, 28, 14, "#7C3AED"), dot(534, 70, 4, "#F97316"), dot(384, 86, 4, "#2563EB"), star],
};

/** Turn the SVG text into a data URL for an <img src>. */
const toDataUrl = (shapes) => {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 560 320" width="560" height="320">${shapes.join("")}</svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
};

// Build every picture once (not on every keystroke).
const cache = {};

/** The decoration picture for a template id, or "" if the template has none. */
export const getDecoration = (templateId) => {
  if (!PICTURES[templateId]) return "";
  cache[templateId] ??= toDataUrl(PICTURES[templateId]);
  return cache[templateId];
};
