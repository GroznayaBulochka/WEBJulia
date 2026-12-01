"use strict";

// Captions are placed after the indicated paragraph of each chapter.
const chapterPhotos = [
  { day: 5, after: 7, caption: "Łuczniczka w pociągu", fairy: "assets/photo/photo_1_2026-11-30_21-57-44.jpg", real: "assets/photo/photo_22_2026-11-30_21-57-44.jpg" },
  { day: 7, after: 1, caption: "Ulice nadmorskiego królestwa", fairy: "assets/photo/photo_12_2026-11-30_21-57-44.jpg", real: "assets/photo/photo_30_2026-11-30_21-57-44.jpg" },
  { day: 10, after: 1, caption: "Skarby na sklepowej półce", fairy: "assets/photo/photo_13_2026-11-30_21-57-44.jpg", real: "assets/photo/photo_28_2026-11-30_21-57-44.jpg" },
  { day: 10, after: 2, caption: "Dwoje poszukiwaczy prezentów", fairy: "assets/photo/photo_15_2026-11-30_21-57-44.jpg", real: "assets/photo/photo_29_2026-11-30_21-57-44.jpg" },
  { day: 11, after: 3, caption: "Łuczniczka między sklepowymi regałami", fairy: "assets/photo/photo_14_2026-11-30_21-57-44.jpg", real: "assets/photo/photo_31_2026-11-30_21-57-44.jpg" },
  { day: 12, after: 1, caption: "Przystanek Gdańsk Główny", fairy: "assets/photo/photo_10_2026-11-30_21-57-44.jpg", real: "assets/photo/photo_35_2026-11-30_21-57-45.jpg" },
  { day: 12, after: 3, caption: "Dworzec w wieczornym świetle", fairy: "assets/photo/photo_17_2026-11-30_21-57-44.jpg", real: "assets/photo/photo_43_2026-11-30_21-57-45.jpg" },
  { day: 13, after: 1, caption: "Schody prowadzące przez dworzec", fairy: "assets/photo/photo_21_2026-11-30_21-57-44.jpg", real: "assets/photo/photo_42_2026-11-30_21-57-45.jpg" },
  { day: 13, after: 3, caption: "Władek na ruchomych schodach", fairy: "assets/photo/photo_20_2026-11-30_21-57-44.jpg", real: "assets/photo/photo_33_2026-11-30_21-57-44.jpg" },
  { day: 13, after: 4, caption: "Dzieci z walizkami", fairy: "assets/photo/photo_18_2026-11-30_21-57-44.jpg", real: "assets/photo/photo_34_2026-11-30_21-57-45.jpg" },
  { day: 13, after: 5, caption: "Gdańsk po zmroku", fairy: "assets/photo/photo_11_2026-11-30_21-57-44.jpg", real: "assets/photo/photo_24_2026-11-30_21-57-44.jpg" },
  { day: 14, after: 1, caption: "Pod czerwonym szyldem KFC", fairy: "assets/photo/photo_19_2026-11-30_21-57-44.jpg", real: "assets/photo/photo_27_2026-11-30_21-57-44.jpg" },
  { day: 14, after: 2, caption: "Menu w magicznym zwierciadle", fairy: "assets/photo/photo_7_2026-11-30_21-57-44.jpg", real: "assets/photo/photo_23_2026-11-30_21-57-44.jpg" },
  { day: 14, after: 4, caption: "Drugie zwierciadło gospody", fairy: "assets/photo/lustro-basn.webp", real: "assets/photo/photo_25_2026-11-30_21-57-44.jpg" },
  { day: 15, after: 1, caption: "Wieczór przy dworcu", fairy: "assets/photo/photo_16_2026-11-30_21-57-44.jpg", real: "assets/photo/photo_32_2026-11-30_21-57-44.jpg" },
  { day: 16, after: 6, caption: "Wspólny kadr z wyprawy", fairy: "assets/photo/photo_9_2026-11-30_21-57-44.jpg", real: "assets/photo/podroz-oryginal.webp" },
  { day: 18, after: 1, caption: "Stół pełen papieru, kartonu i wstążek", fairy: "assets/photo/photo_5_2026-11-30_21-57-44.jpg", real: "assets/photo/photo_40_2026-11-30_21-57-45.jpg" },
  { day: 19, after: 1, caption: "Łuczniczka nad pierwszymi stronami", fairy: "assets/photo/photo_3_2026-11-30_21-57-44.jpg", real: "assets/photo/pisanie-oryginal.webp" },
  { day: 19, after: 4, caption: "Pamiątka z wieczoru pisania", fairy: "assets/photo/photo_8_2026-11-30_21-57-44.jpg", real: "assets/photo/photo_36_2026-11-30_21-57-45.jpg" },
  { day: 20, after: 1, caption: "Warsztat królewskich powierników", fairy: "assets/photo/photo_6_2026-11-30_21-57-44.jpg", real: "assets/photo/photo_41_2026-11-30_21-57-45.jpg" },
  { day: 21, after: 2, caption: "Królewska księga w trakcie pisania", fairy: "assets/photo/photo_2_2026-11-30_21-57-44.jpg", real: "assets/photo/photo_38_2026-11-30_21-57-45.jpg" },
  { day: 22, after: 1, caption: "Zapakowane prezenty dla Julki", fairy: "assets/photo/photo_4_2026-11-30_21-57-44.jpg", real: "assets/photo/photo_39_2026-11-30_21-57-45.jpg" }
];

function makeStoryPhoto(photo, showOriginal = false) {
  const figure = document.createElement("figure");
  figure.className = "story-photo";
  const picture = document.createElement("img");
  picture.loading = "lazy";
  picture.decoding = "async";
  const caption = document.createElement("figcaption");
  const label = document.createElement("span");
  label.textContent = photo.caption;
  const toggle = document.createElement("button");
  toggle.type = "button";
  toggle.className = "magic-lens";
  toggle.setAttribute("aria-label", "Magiczna lupa — " + photo.caption);
  toggle.innerHTML = '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="10" cy="10" r="6.6"/><path d="m15 15 6 6M8 9l2-2"/></svg>Magiczna lupa';
  const status = document.createElement("span");
  status.className = "photo-version";
  status.setAttribute("aria-live","polite");
  function display(real) {
    toggle.setAttribute("aria-pressed", String(real));
    toggle.title = real ? "Wróć do ilustracji" : "Odsłoń oryginalne zdjęcie";
    status.textContent = real ? "Zdjęcie oryginalne" : "Ilustracja AI";
    picture.alt = photo.caption + " — " + status.textContent;
    picture.src = real ? photo.real : photo.fairy;
  }
  toggle.addEventListener("click", () => display(toggle.getAttribute("aria-pressed") !== "true"));
  display(showOriginal);
  caption.append(label, status, toggle);
  figure.append(picture, caption);
  return figure;
}
