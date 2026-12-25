// templates.js – the list of templates, plus showing and choosing them.

import { getSelectedTemplateId, saveSelectedTemplateId } from "./storage.js";
import { renderCardHTML, observeFrames } from "./preview.js";
import { $$, escapeHtml } from "./utils.js";

/**
 * Every template is an OBJECT. All templates together are an ARRAY.
 * To add a new template: add an object here, then add a ".tpl-<id>" style in css/card.css.
 */
export const TEMPLATES = [
  {
    id: "modern-minimal",
    category: "Minimal",
    name: "Modern Minimal",
    description: "Clean white card with a bold accent stripe.",
    colors: { background: "#FFFFFF", text: "#0F172A", accent: "#2563EB" },
    font: "Inter",
  },
  {
    id: "professional-corporate",
    category: "Business",
    name: "Professional Corporate",
    description: "Formal layout with blue and orange bands.",
    colors: { background: "#FFFFFF", text: "#0F172A", accent: "#2563EB" },
    font: "Montserrat",
  },
  {
    id: "creative-gradient",
    category: "Creative",
    name: "Creative Gradient",
    description: "Blue-to-purple gradient with an orange sun.",
    colors: { background: "#2563EB", text: "#FFFFFF", accent: "#7C3AED" },
    font: "Poppins",
  },
  {
    id: "dark-elegant",
    category: "Dark",
    name: "Dark Elegant",
    description: "Dark background, serif type and an orange frame.",
    colors: { background: "#0F172A", text: "#F8FAFC", accent: "#F97316" },
    font: "Playfair Display",
  },
  {
    id: "sunrise-orange",
    category: "Colorful",
    name: "Sunrise Orange",
    description: "Warm and friendly with playful circles.",
    colors: { background: "#FFF7ED", text: "#0F172A", accent: "#F97316" },
    font: "DM Sans",
  },
  {
    id: "ocean-wave", category: "Colorful", name: "Ocean Wave",
    description: "Deep blue with soft layered waves.",
    colors: { background: "#1E3A8A", text: "#FFFFFF", accent: "#F97316" }, font: "Poppins",
  },
  {
    id: "neon-night", category: "Dark", name: "Neon Night",
    description: "Midnight background with purple and orange glow.",
    colors: { background: "#0B1020", text: "#E2E8F0", accent: "#8B5CF6" }, font: "DM Sans",
  },
  {
    id: "soft-pastel", category: "Creative", name: "Soft Pastel",
    description: "Friendly lavender with pastel circles.",
    colors: { background: "#F5F3FF", text: "#2E1065", accent: "#7C3AED" }, font: "Poppins",
  },
  {
    id: "split-modern", category: "Business", name: "Split Modern",
    description: "Colour panel with your photo, details on the right.",
    colors: { background: "#FFFFFF", text: "#0F172A", accent: "#2563EB" }, font: "Montserrat",
  },
  {
    id: "royal-purple", category: "Dark", name: "Royal Purple",
    description: "Rich purple gradient with elegant serif type.",
    colors: { background: "#2E1065", text: "#FFFFFF", accent: "#C4B5FD" }, font: "Playfair Display",
  },
  {
    id: "bold-stripes", category: "Creative", name: "Bold Stripes",
    description: "White card with a blue, purple and orange stripe.",
    colors: { background: "#FFFFFF", text: "#0F172A", accent: "#7C3AED" }, font: "Montserrat",
  },
  {
    id: "centered-classic", category: "Minimal", name: "Centered Classic",
    description: "Everything centred, calm and timeless.",
    colors: { background: "#FFFFFF", text: "#0F172A", accent: "#2563EB" }, font: "Lora",
  },
  {
    id: "sunset-glow", category: "Colorful", name: "Sunset Glow",
    description: "Warm orange fading into purple.",
    colors: { background: "#F97316", text: "#FFFFFF", accent: "#7C3AED" }, font: "DM Sans",
  },
  {
    id: "blueprint", category: "Business", name: "Blueprint",
    description: "Technical grid on blue, great for engineers.",
    colors: { background: "#1D4ED8", text: "#FFFFFF", accent: "#F97316" }, font: "Montserrat",
  },
  {
    id: "glass-gradient", category: "Colorful", name: "Glass Gradient",
    description: "Frosted panel over a blue-purple gradient.",
    colors: { background: "#2563EB", text: "#FFFFFF", accent: "#7C3AED" }, font: "Poppins",
  },
  {
    id: "rainbow-line", category: "Minimal", name: "Rainbow Line",
    description: "Clean white with a blue-purple-orange band.",
    colors: { background: "#FFFFFF", text: "#0F172A", accent: "#2563EB" }, font: "Inter",
  },
  {
    id: "leaf-fresh", category: "Creative", name: "Leaf Fresh",
    description: "Light blue with soft leaf shapes.",
    colors: { background: "#EFF6FF", text: "#1E3A8A", accent: "#2563EB" }, font: "Lora",
  },
  // ---- More Business / Professional templates ----
  {
    id: "exec-navy", category: "Business", name: "Executive Navy",
    description: "Deep navy with a gold bar. Serious and trusted.",
    colors: { background: "#0B1F4B", text: "#FFFFFF", accent: "#F5B942" }, font: "Montserrat",
  },
  {
    id: "gold-luxury", category: "Business", name: "Gold Luxury",
    description: "Black card with a fine gold frame for premium brands.",
    colors: { background: "#111111", text: "#F8F1DC", accent: "#D4A83A" }, font: "Playfair Display",
  },
  {
    id: "corporate-teal", category: "Business", name: "Corporate Teal",
    description: "White card with a teal corner. Fresh and modern.",
    colors: { background: "#FFFFFF", text: "#0F172A", accent: "#0D9488" }, font: "Poppins",
  },
  {
    id: "law-firm", category: "Business", name: "Law Firm",
    description: "Cream paper, serif type and a double rule.",
    colors: { background: "#FBF7EE", text: "#2B2118", accent: "#7F1D1D" }, font: "Lora",
  },
  {
    id: "tech-startup", category: "Business", name: "Tech Startup",
    description: "Dark slate with a bright cyan edge.",
    colors: { background: "#0F172A", text: "#F1F5F9", accent: "#22D3EE" }, font: "DM Sans",
  },
  {
    id: "side-band", category: "Business", name: "Side Band",
    description: "Clean white with a bold band on the right.",
    colors: { background: "#FFFFFF", text: "#0F172A", accent: "#7C3AED" }, font: "Inter",
  },
  {
    id: "diagonal-pro", category: "Business", name: "Diagonal Pro",
    description: "Sharp diagonal corners in blue and orange.",
    colors: { background: "#FFFFFF", text: "#0F172A", accent: "#2563EB" }, font: "Poppins",
  },
  {
    id: "finance-green", category: "Business", name: "Finance Green",
    description: "Calm green header line for banks and consultants.",
    colors: { background: "#F7FBF8", text: "#052E16", accent: "#15803D" }, font: "Montserrat",
  },
  {
    id: "cute-kitty", category: "Cute", name: "Cute Kitty",
    description: "A smiling orange kitty with paw prints.",
    colors: { background: "#FFF7ED", text: "#7C2D12", accent: "#F97316" }, font: "Fredoka",
  },
  {
    id: "cute-bear", category: "Cute", name: "Teddy Bear",
    description: "A sweet bear with clouds on soft blue.",
    colors: { background: "#EFF6FF", text: "#1E3A8A", accent: "#2563EB" }, font: "Fredoka",
  },
  {
    id: "cute-bunny", category: "Cute", name: "Lavender Bunny",
    description: "A dreamy bunny with sparkles.",
    colors: { background: "#F5F3FF", text: "#3B0764", accent: "#7C3AED" }, font: "Fredoka",
  },
  {
    id: "cute-panda", category: "Cute", name: "Happy Panda",
    description: "A cheerful panda with hearts.",
    colors: { background: "#F8FAFC", text: "#0F172A", accent: "#2563EB" }, font: "Fredoka",
  },
  {
    id: "cute-duck", category: "Cute", name: "Duckling",
    description: "A little yellow duck playing with bubbles.",
    colors: { background: "#FFFBEB", text: "#78350F", accent: "#F97316" }, font: "Fredoka",
  },
  {
    id: "cute-capybara", category: "Cute", name: "Capy Coder",
    description: "A capybara with headphones, like our mascot.",
    colors: { background: "#FFEDD5", text: "#431407", accent: "#7C3AED" }, font: "Fredoka",
  },
  {
    id: "cute-moon", category: "Cute", name: "Sleepy Moon",
    description: "Sweet moon, clouds and stars.",
    colors: { background: "#BFDBFE", text: "#1E3A8A", accent: "#7C3AED" }, font: "Fredoka",
  },
  {
    id: "cute-star", category: "Cute", name: "Happy Star",
    description: "A smiling star with hearts and sparkles.",
    colors: { background: "#FAF5FF", text: "#3B0764", accent: "#7C3AED" }, font: "Fredoka",
  },
];

/** Categories for the filter buttons on the Templates page. */
export const CATEGORIES = ["All", "Cute", "Minimal", "Business", "Creative", "Dark", "Colorful"];

export const FONTS = [
  "Inter", "Poppins", "Fredoka", "Montserrat", "DM Sans", "Playfair Display", "Lora",
  "Noto Sans Khmer", "Battambang", "Kantumruy Pro", "Hanuman",
];

// Example person shown in the template gallery.
const SAMPLE_PROFILE = {
  fullName: "Dara Sok",
  jobTitle: "Software Engineer",
  company: "TechCorp",
  email: "dara@techcorp.com",
  phone: "+855 12 345 678",
  website: "www.techcorp.com",
  address: "Phnom Penh, Cambodia",
  description: "",
  socials: ["linkedin.com/in/dara"],
  image: "",
};

/* ---------- finding templates ---------- */

/** find() returns the first template with this id (or undefined). */
export const getTemplateById = (id) => TEMPLATES.find((template) => template.id === id);

/** The template saved earlier, or the first one. */
export const getSavedTemplate = () => getTemplateById(getSelectedTemplateId()) ?? TEMPLATES[0];

export const saveSelectedTemplate = (templateId) => saveSelectedTemplateId(templateId);

/** A sample card dressed in the template's own colours and font. */
export const sampleCardFor = (template) => ({
  ...SAMPLE_PROFILE,
  templateId: template.id,
  colors: { ...template.colors },
  fontFamily: template.font,
});

/* ---------- showing templates ---------- */

/** Add/remove the "selected" class so only the chosen template is highlighted. */
const highlightSelected = (container, selectedId) => {
  $$("[data-template-id]", container).forEach((button) => {
    const isSelected = button.dataset.templateId === selectedId;
    button.classList.toggle("selected", isSelected);
    button.setAttribute("aria-pressed", String(isSelected));
  });
};

/**
 * Big gallery (templates page): one clickable card per template.
 * map() turns each template object into a piece of HTML text.
 */
export const renderTemplateGallery = (container, selectedId, onSelect, templates = TEMPLATES) => {
  container.innerHTML = templates.map((template) => `
    <button type="button" class="tpl-card" data-template-id="${template.id}" aria-pressed="false">
      ${renderCardHTML(sampleCardFor(template))}
      <span class="tpl-info">
        <strong>${escapeHtml(template.name)}</strong> <em class="tpl-tag">${escapeHtml(template.category)}</em>
        <small>${escapeHtml(template.description)}</small>
      </span>
      <span class="tpl-check">✓ Selected</span>
    </button>`).join("");

  observeFrames(container);
  highlightSelected(container, selectedId);

  $$("[data-template-id]", container).forEach((button) => {
    button.addEventListener("click", () => {
      highlightSelected(container, button.dataset.templateId);
      onSelect(getTemplateById(button.dataset.templateId));
    });
  });
};

/** Small text buttons (Create Card page). */
export const renderTemplateChips = (container, selectedId, onSelect) => {
  container.innerHTML = TEMPLATES.map((template) => `
    <button type="button" class="chip-btn" data-template-id="${template.id}" aria-pressed="false">
      ${escapeHtml(template.name)}
    </button>`).join("");

  highlightSelected(container, selectedId);

  $$("[data-template-id]", container).forEach((button) => {
    button.addEventListener("click", () => {
      highlightSelected(container, button.dataset.templateId);
      onSelect(getTemplateById(button.dataset.templateId));
    });
  });
};

/** Mark a different chip as selected (used when the card is loaded for editing). */
export const setSelectedChip = highlightSelected;
