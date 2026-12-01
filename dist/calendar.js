"use strict";

const PREVIEW = true;
const YEAR = 2026;
const TOTAL = 24;
const storagePrefix = "zimowa-biblioteka:" + YEAR + (PREVIEW ? ":podglad:" : ":ksiega:");
const polishDate = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Europe/Warsaw", year: "numeric", month: "2-digit", day: "2-digit"
});
const palettes = [
  ["#21634b", "#0e3424"], ["#94343d", "#49252b"], ["#365f38", "#193a24"],
  ["#772c3b", "#471521"], ["#215646", "#103c2a"], ["#973f35", "#562620"]
];
const shelf = document.getElementById("shelves");
const reader = document.getElementById("reader");
const guide = document.getElementById("guide");
const notice = document.getElementById("notice");
const opened = new Set();
const buttons = [];
const reveal = reader.querySelector(".reveal");
const editionKey = "zimowa-biblioteka:edition";
const mirrorButtons = document.querySelectorAll("[data-mirror]");
const heroDescription = document.getElementById("hero-description");
const fairyDescription = heroDescription.textContent;
let edition = "fairy";
let readingDay = null;
let noticeTimer;
let revealId = 0;
let activeAnimations = [];

function availableThrough(now = new Date()) {
  if (PREVIEW) return TOTAL;
  const [day, month, year] = polishDate.format(now).split("/").map(Number);
  if (year < YEAR || (year === YEAR && month < 12)) return 0;
  if (year > YEAR) return TOTAL;
  return Math.min(day, TOTAL);
}

function icon(name) {
  return '<svg aria-hidden="true"><use href="#' + name + '"/></svg>';
}

const corner = '<path d="M3 25V3h22M6 22c2-7 7-5 6-10 5 1 3-4 10-6M7 7l3 1-2 2Z"/><circle cx="16" cy="16" r="1"/>';
const frame = '<svg class="frame" viewBox="0 0 128 186" preserveAspectRatio="none" aria-hidden="true">' +
  '<g fill="none" stroke="currentColor" stroke-width=".75"><rect x="1.5" y="1.5" width="125" height="183" rx="1"/>' +
  '<path d="M12 6h40m24 0h40M6 26v134m116-134v134M12 180h40m24 0h40"/>' +
  corner + '<g transform="translate(128 0) scale(-1 1)">' + corner + '</g>' +
  '<g transform="translate(0 186) scale(1 -1)">' + corner + '</g>' +
  '<g transform="translate(128 186) scale(-1 -1)">' + corner + '</g></g>' +
  '<g fill="currentColor"><path d="m64 2 1.3 3.2L69 6.5l-3.7 1.1L64 11l-1.2-3.4L59 6.5l3.8-1.3Zm0 174 1.3 3.1L69 180l-3.7 1.1L64 184l-1.2-2.9L59 180l3.8-.9Z"/>' +
  '<circle cx="55" cy="6.5" r=".9"/><circle cx="73" cy="6.5" r=".9"/></g></svg>';

function artFor(day) {
  if (edition === "mirror") {
    const scene = chapterPhotos.find(photo => photo.day === day);
    if (scene) return scene.real;
    // For chapters without a photograph, use the wrapped calendar as the cover.
    return chapterPhotos.find(photo => photo.day === 22).real;
  }
  return "assets/motif-" + ((day - 1) % 6 + 1) + ".webp";
}

function closedBook(day) {
  const number = String(day).padStart(2, "0");
  return '<span class="closed-book" aria-hidden="true"><span class="cover"><span class="spine"></span>' + frame +
    '<span class="cover-kicker">ROZDZIAŁ</span><span class="chapter-number">' + number + '</span>' +
    '<img class="cover-art" src="' + artFor(day) + '" alt=""><span class="cover-date">' + day + ' grudnia</span></span></span>';
}

function openBook(day) {
  return '<span class="open-book" aria-hidden="true"><span class="open-page"><img alt="" src="' + artFor(day) +
    '"></span><span class="open-page"><span class="mini-label">Rozdział</span><span class="mini-number">' +
    String(day).padStart(2,"0") + '</span><span class="mini-rule"></span></span></span>';
}

function willOpen(day) {
  return opened.has(day) || day <= availableThrough();
}

function restoreProgress() {
  try {
    for (let day = 1; day <= TOTAL; day++) {
      if (localStorage.getItem(storagePrefix + day) === "1") opened.add(day);
    }
  } catch { /* The in-memory set remains usable when storage is unavailable. */ }
}

function refresh() {
  restoreProgress();
  const lastDay = availableThrough();
  buttons.forEach((button, index) => {
    const day = index + 1;
    const state = opened.has(day) ? "opened" : day <= lastDay ? "available" : "locked";
    if (button.dataset.state === state && button.dataset.edition === edition) return;
    button.dataset.state = state;
    button.dataset.edition = edition;
    button.className = "volume " + state;
    const label = state === "locked" ? "Zablokowana do " + day + " grudnia" :
      state === "opened" ? "Otwarta księga. Czytaj ponownie" : "Dostępna księga. Otwórz";
    button.setAttribute("aria-label", "Rozdział " + day + ", " + day + " grudnia. " + label);
    button.setAttribute("aria-disabled", String(state === "locked"));
    button.title = label;
    button.innerHTML = state === "opened" ? openBook(day) : closedBook(day);
    if (state === "locked") button.insertAdjacentHTML("beforeend", '<span class="lock-tab" aria-hidden="true">' + icon("lock") + '</span>');
  });
  document.getElementById("count").textContent = opened.size + " / " + TOTAL;
  document.getElementById("progress").value = opened.size;
}

function message(text) {
  clearTimeout(noticeTimer);
  notice.textContent = text;
  notice.classList.add("visible");
  noticeTimer = setTimeout(() => { notice.classList.remove("visible"); notice.textContent = ""; }, 3100);
}

function markOpened(day) {
  opened.add(day);
  try { localStorage.setItem(storagePrefix + day, "1"); } catch {
    message("Postęp będzie dostępny do zamknięcia tej strony.");
  }
  refresh();
}

function stopReveal() {
  revealId++;
  activeAnimations.forEach(animation => animation.cancel());
  activeAnimations = [];
  reveal.replaceChildren();
  reader.classList.remove("animating");
}

function renderChapter(day) {
  const isMirror = edition === "mirror";
  const chapter = (isMirror ? mirrorChapters : storyChapters)[day - 1];
  const date = document.getElementById("chapter-date");
  date.dateTime = YEAR + "-12-" + String(day).padStart(2,"0");
  date.textContent = day + " grudnia " + YEAR;
  document.getElementById("chapter-number").textContent = isMirror ? "Pierwotna opowieść" : "Rozdział " + day;
  document.getElementById("chapter-title").textContent = chapter ? chapter.title : "Za ostatnią stroną";
  const scenes = chapterPhotos.filter(photo => photo.day === day);
  const paragraphs = chapter ? chapter.paragraphs : [
    "Pierwotna opowieść kończy się na rozdziale 21. Dalsze losy Julki i jej przyjaciół poznasz w bajkowej wersji kalendarza."
  ];
  const content = paragraphs.flatMap((text, index) => {
    const paragraph = document.createElement("p");
    paragraph.textContent = text;
    if (isMirror) return [paragraph];
    return [paragraph, ...scenes.filter(photo => photo.after === index + 1).map(photo => makeStoryPhoto(photo))];
  });
  // The manuscript has its own paragraph breaks. Keep its photos together after the text.
  if (isMirror) content.push(...scenes.map(photo => makeStoryPhoto(photo, true)));
  document.getElementById("chapter-text").replaceChildren(...content);
  document.getElementById("read-fairy").hidden = Boolean(chapter);
  const motif = document.getElementById("reader-motif");
  motif.hidden = isMirror && (!chapter || scenes.length > 0);
  if (!motif.hidden) motif.src = artFor(day);
  document.getElementById("folio").textContent = String(day);
}

function storedEdition() {
  try { return localStorage.getItem(editionKey) === "mirror" ? "mirror" : "fairy"; }
  catch { return edition; }
}

function setEdition(next, save = true) {
  edition = next;
  const isMirror = edition === "mirror";
  calendarSound.setMirror(isMirror);
  document.documentElement.dataset.edition = edition;
  mirrorButtons.forEach(button => {
    button.setAttribute("aria-pressed", String(isMirror));
    button.title = isMirror ? "Wróć do bajki i jej ilustracji" : "Odkryj pierwotną opowieść i prawdziwe zdjęcia";
  });
  document.getElementById("edition-name").textContent = isMirror ? "Magiczne lustro · Pierwotna opowieść" : "Kalendarz adwentowy 2026 · Podgląd";
  heroDescription.textContent = isMirror
    ? "Tak zaczęła się historia prezentu dla Julki. Otwórz księgę, żeby przeczytać oryginalny tekst i obejrzeć zdjęcia z przygotowań."
    : fairyDescription;
  document.getElementById("entry-description").textContent = isMirror
    ? "Włącz muzykę, aby wejść do pierwotnej opowieści."
    : "Włącz muzykę, aby otworzyć Zimową Bibliotekę.";
  if (save) {
    try { localStorage.setItem(editionKey, edition); } catch { /* The edition still works in this tab. */ }
  }
  refresh();
  if (reader.open && readingDay !== null) {
    renderChapter(readingDay);
    reader.scrollTop = 0;
  }
}

mirrorButtons.forEach(button => button.addEventListener("click", () => {
  setEdition(edition === "fairy" ? "mirror" : "fairy");
}));
document.getElementById("read-fairy").addEventListener("click", () => {
  setEdition("fairy");
  reader.querySelector("[data-mirror]").focus({preventScroll:true});
});

async function showChapter(day, button) {
  refresh();
  if (!willOpen(day)) {
    message("Tę księgę otworzysz od " + day + " grudnia " + YEAR + " r.");
    return;
  }
  const firstVisit = !opened.has(day);
  calendarSound.openBook(firstVisit);
  const bounds = button.getBoundingClientRect();
  readingDay = day;
  renderChapter(day);
  notice.classList.remove("visible");
  reader.showModal();
  document.body.classList.add("modal-active");
  reader.scrollTop = 0;
  if (firstVisit && !matchMedia("(prefers-reduced-motion: reduce)").matches && typeof button.animate === "function") {
    const id = ++revealId;
    reader.classList.add("animating");
    const flying = document.createElement("div");
    const palette = palettes[(day - 1) % palettes.length];
    flying.className = "flying";
    flying.style.cssText = "left:" + bounds.left + "px;top:" + bounds.top + "px;width:" + bounds.width +
      "px;height:" + bounds.height + "px;--base:" + palette[0] + ";--edge:" + palette[1] + ";--foil:#edcd83";
    flying.innerHTML = closedBook(day);
    reveal.replaceChildren(flying);
    const scale = Math.min(innerWidth * .81 / bounds.width, innerHeight * .82 / bounds.height);
    const dx = innerWidth / 2 - bounds.left - bounds.width / 2;
    const dy = innerHeight / 2 - bounds.top - bounds.height / 2;
    activeAnimations = [
      flying.animate([
        {transform:"translate(0,0) scale(1)",opacity:1},
        {transform:"translate(" + dx + "px," + dy + "px) scale(" + scale + ")",opacity:1,offset:.85},
        {transform:"translate(" + dx + "px," + dy + "px) scale(" + scale * 1.08 + ")",opacity:0}
      ], {duration:1050,easing:"cubic-bezier(.3,.06,.22,1)",fill:"forwards"}),
      flying.querySelector(".cover").animate([
        {transform:"rotateY(0deg)",offset:0}, {transform:"rotateY(-6deg)",offset:.27},
        {transform:"rotateY(-153deg)"}
      ], {duration:970,easing:"ease-in-out",fill:"forwards"})
    ];
    await Promise.allSettled(activeAnimations.map(animation => animation.finished));
    if (id !== revealId || !reader.open) return;
    stopReveal();
  }
  if (firstVisit) markOpened(day);
  reader.querySelector("[data-close]").focus({preventScroll:true});
}

for (let day = 1; day <= TOTAL; day++) {
  const slot = document.createElement("div");
  const button = document.createElement("button");
  const palette = palettes[(day - 1) % palettes.length];
  slot.className = "slot";
  slot.style.setProperty("--base",palette[0]);
  slot.style.setProperty("--edge",palette[1]);
  button.type = "button";
  button.setAttribute("aria-haspopup","dialog");
  button.addEventListener("click", () => showChapter(day,button));
  slot.append(button);
  buttons.push(button);
  shelf.append(slot);
}

document.getElementById("help-open").addEventListener("click", () => {
  guide.showModal();
  document.body.classList.add("modal-active");
});
document.querySelectorAll("[data-close]").forEach(button => {
  button.addEventListener("click", () => button.closest("dialog").close());
});
[guide,reader].forEach(dialog => dialog.addEventListener("close", () => {
  if (dialog === reader) {
    readingDay = null;
    stopReveal();
    calendarSound.closeBook();
  }
  document.body.classList.toggle("modal-active", guide.open || reader.open);
}));
guide.addEventListener("click", event => {
  const rect = guide.getBoundingClientRect();
  if (event.target === guide && (event.clientX < rect.left || event.clientX > rect.right ||
      event.clientY < rect.top || event.clientY > rect.bottom)) guide.close();
});
window.addEventListener("storage", event => {
  if (event.key === editionKey || event.key === null) setEdition(storedEdition(), false);
  else refresh();
});
window.addEventListener("focus", refresh);
window.addEventListener("pageshow", refresh);
document.addEventListener("visibilitychange", () => { if (!document.hidden) refresh(); });
function updateClock() {
  refresh();
  setTimeout(updateClock,60000 - Date.now() % 60000 + 30);
}
setEdition(storedEdition(), false);
updateClock();
