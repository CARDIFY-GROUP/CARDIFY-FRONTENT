// home-page.js – draws the example templates on the Home page.

import { $ } from "./utils.js";
import { TEMPLATES, sampleCardFor } from "./templates.js";
import { renderCardHTML, observeFrames } from "./preview.js";

export const initHomePage = () => {
  const container = $("#homeTemplates");
  if (!container) return;

  // Show the first three templates. slice() copies part of the array.
  container.innerHTML = TEMPLATES.slice(0, 3)
    .map((template) => `
      <article class="home-tpl">
        ${renderCardHTML(sampleCardFor(template))}
        <h3>${template.name}</h3>
        <p>${template.description}</p>
      </article>`)
    .join("");

  observeFrames(container);
};
