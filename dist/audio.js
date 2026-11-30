"use strict";

const calendarSound = (() => {
  const tracks = [
    "assets/music/background/1.mp3", "assets/music/background/2.mp3",
    "assets/music/background/3.mp3", "assets/music/background/4.mp3",
    "assets/music/background/5.mp3", "assets/music/background/6.mp3",
    "assets/music/background/7.mp3"
  ];
  const music = new Audio();
  const paper = new Audio();
  music.preload = "none";
  paper.preload = "none";
  paper.src = "assets/music/actions/book_open.mp3";
  paper.volume = .48;
  music.volume = .22;

  const controls = document.querySelectorAll("[data-music]");
  const preference = "zimowa-biblioteka:muzyka";
  let index = 0;
  let enabled = true;
  let needsGesture = false;
  let request = 0;
  try { enabled = localStorage.getItem(preference) !== "off"; } catch {}

  function updateControls() {
    controls.forEach(control => {
      const active = enabled && !needsGesture;
      control.setAttribute("aria-pressed", String(active));
      control.title = active ? "Zatrzymaj muzykę" : "Włącz muzykę";
    });
  }

  function play() {
    if (!enabled || document.hidden) return;
    const current = ++request;
    if (!music.getAttribute("src")) music.src = tracks[index];
    music.play().then(() => {
      if (current !== request) return;
      needsGesture = false;
      updateControls();
    }).catch(error => {
      if (current !== request) return;
      needsGesture = error.name === "NotAllowedError";
      if (!needsGesture) enabled = false;
      updateControls();
    });
  }

  function pause() {
    request++;
    music.pause();
  }

  function startOnGesture(event) {
    if (enabled && music.paused && !event.target.closest?.("[data-music]")) play();
  }

  controls.forEach(control => control.addEventListener("click", () => {
    enabled = !enabled || needsGesture;
    needsGesture = false;
    try { localStorage.setItem(preference, enabled ? "on" : "off"); } catch {}
    updateControls();
    if (enabled) play();
    else pause();
  }));

  music.addEventListener("ended", () => {
    index = (index + 1) % tracks.length;
    music.src = tracks[index];
    play();
  });
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) { pause(); paper.pause(); }
    else play();
  });
  document.addEventListener("click", startOnGesture, true);
  document.addEventListener("keydown", startOnGesture, true);
  document.addEventListener("pointerup", startOnGesture, true);
  updateControls();
  play();

  return {
    openBook(firstVisit) {
      music.volume = .12;
      if (firstVisit) {
        paper.currentTime = 0;
        paper.play().catch(() => {});
      }
    },
    closeBook() { music.volume = .22; paper.pause(); }
  };
})();
