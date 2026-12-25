// templates-page.js – the "Templates" page: filter, pick a template, remember it.

import { $, $$ } from "./utils.js";
import {
  TEMPLATES, CATEGORIES, renderTemplateGallery, getSavedTemplate, saveSelectedTemplate,
} from "./templates.js";

export const initTemplatesPage = () => {
  const gallery = $("#templateGallery");
  const filters = $("#templateFilters");
  const selectedName = $("#selectedName");
  const countText = $("#templateCount");
  if (!gallery) return;

  let selectedTemplate = getSavedTemplate();      // the one chosen last time (or the first)
  selectedName.textContent = selectedTemplate.name;

  const onSelect = (template) => {
    selectedTemplate = template;
    saveSelectedTemplate(template.id);            // remember the choice in localStorage
    selectedName.textContent = template.name;
  };

  /** Show only the templates of one category. */
  const showCategory = (category) => {
    // filter() keeps the templates where the function returns true
    const visible = category === "All" ? TEMPLATES : TEMPLATES.filter((template) => template.category === category);
    renderTemplateGallery(gallery, selectedTemplate.id, onSelect, visible);
    countText.textContent = `${visible.length} template${visible.length === 1 ? "" : "s"}`;
    $$("[data-category]", filters).forEach((button) => {
      const isActive = button.dataset.category === category;
      button.classList.toggle("selected", isActive);
      button.setAttribute("aria-pressed", String(isActive));
    });
  };

  // One filter button per category (map + join builds the HTML text).
  filters.innerHTML = CATEGORIES
    .map((category) => `<button type="button" class="chip-btn" data-category="${category}" aria-pressed="false">${category}</button>`)
    .join("");
  filters.addEventListener("click", (event) => {
    const button = event.target.closest("[data-category]");
    if (button) showCategory(button.dataset.category);
  });

  showCategory("All");
};
