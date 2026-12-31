// =====================================================
// home-page.js – បង្ហាញ template គំរូ ៣ នៅទំព័រ Home
// =====================================================

function initHomePage() {
  const container = document.getElementById("homeTemplates");
  if (!container) return;

  const firstThree = TEMPLATES.slice(0, 3);
  let html = "";

  for (const template of firstThree) {
    html += `
      <article class="home-tpl">
        ${renderCardHTML(sampleCardFor(template))}
        <h3>${escapeHtml(template.name)}</h3>
        <p>${escapeHtml(template.description)}</p>
      </article>`;
  }

  container.innerHTML = html;
  observeFrames(container);   // បង្រួម card អោយសម
}

if (canOpenPage) initHomePage();
