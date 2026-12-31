// =====================================================
// fit.js – ធ្វើអោយអក្សរវែងនៅក្នុង card មិនអោយដាច់
// វិធី៖ បន្ថយទំហំអក្សរបន្តិចម្ដងៗ រហូតដល់ចូលល្មម
// =====================================================

// បង្រួម font រហូតដល់អក្សរចូលក្នុងមួយបន្ទាត់
// scrollWidth = ទទឹងអក្សរពិត, clientWidth = ទទឹងប្រអប់
function shrinkToWidth(element, minSize) {
  element.style.fontSize = "";
  let size = parseFloat(getComputedStyle(element).fontSize);

  while (element.scrollWidth > element.clientWidth && size > minSize) {
    size -= 0.5;
    element.style.fontSize = size + "px";
  }
}

function shrinkAll(card, selector, minSize) {
  const elements = card.querySelectorAll(selector);
  for (const element of elements) {
    shrinkToWidth(element, minSize);
  }
}

// តើបន្ទាត់ចុងក្រោយ ហួសគែមខាងក្រោមរបស់ card ទេ?
function isTooTall(body) {
  const last = body.lastElementChild;
  const bottomSpace = parseFloat(getComputedStyle(body).paddingBottom);
  const contentBottom = last.offsetTop + last.offsetHeight;
  return contentBottom > body.clientHeight - bottomSpace + 2;
}

// កំណត់ទំហំរូបក្នុងរង្វង់ ដើម្បីអោយជ្រុងរូបប៉ះគែមរង្វង់ល្មម
function resizeRoundPhoto(image) {
  const width = image.naturalWidth;
  const height = image.naturalHeight;
  if (!width || !height) return;

  const diagonal = Math.sqrt(width * width + height * height);   // ពីតាគ័រ
  image.style.width = (width / diagonal) * 96 + "%";
  image.style.height = (height / diagonal) * 96 + "%";
}

function fitRoundPhoto(card) {
  const image = card.querySelector(".cf-avatar.shape-circle.fit-whole img");
  if (!image) return;

  if (image.complete) {
    resizeRoundPhoto(image);        // រូបផ្ទុករួចហើយ
  } else {
    image.addEventListener("load", function () {
      resizeRoundPhoto(image);      // រង់ចាំរូបផ្ទុកសិន
    });
  }
}

function fitCard(card) {
  const body = card.querySelector(".cf-body");
  const desc = card.querySelector(".cf-desc");
  const socials = card.querySelectorAll(".cf-socials span");

  // ជំហាន 1៖ កំណត់ឡើងវិញសិន
  card.classList.remove("is-compact", "is-tight");
  if (desc) desc.style.fontSize = "";
  const isLongDesc = desc !== null && desc.textContent.length > 90;
  card.classList.toggle("has-long-desc", isLongDesc);
  for (const item of socials) {
    item.hidden = false;
  }
  fitRoundPhoto(card);

  // ជំហាន 2៖ អក្សរវែងពេកតាមទទឹង (លេខ = ទំហំអក្សរតូចបំផុត)
  shrinkAll(card, ".cf-name", 17);
  shrinkAll(card, ".cf-job", 11);
  shrinkAll(card, ".cf-company", 9);
  shrinkAll(card, ".cf-contact span", 9.5);

  // ជំហាន 3៖ ខ្ពស់ពេក -> បន្ថយចន្លោះ
  if (isTooTall(body)) card.classList.add("is-compact");
  if (isTooTall(body)) card.classList.add("is-tight");

  // ជំហាន 4៖ នៅតែខ្ពស់ -> បង្រួមអក្សរ description
  if (desc) {
    let size = 9.5;
    while (size >= 8 && isTooTall(body)) {
      desc.style.fontSize = size + "px";
      size -= 0.5;
    }
  }

  // ជំហាន 5៖ នៅតែខ្ពស់ -> លាក់ social link ពីខាងចុង (ទុកយ៉ាងហោចមួយ)
  let i = socials.length - 1;
  while (i > 0 && isTooTall(body)) {
    socials[i].hidden = true;
    i--;
  }
}

function fitCards(root) {
  const cards = root.querySelectorAll(".cf-card:not(.cf-back)");   // តែផ្នែកខាងមុខ
  for (const card of cards) {
    fitCard(card);
  }
}
