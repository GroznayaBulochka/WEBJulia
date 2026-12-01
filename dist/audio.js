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
  music.defaultPlaybackRate = 0.5;
  music.playbackRate = music.defaultPlaybackRate;
  music.preload = "none";
  paper.preload = "none";
  paper.src = "assets/music/actions/book_open.mp3";
  paper.volume = .48;
  music.volume = .22;

  const controls = document.querySelectorAll("[data-music]");
  const enterButton = document.getElementById("enter-with-music");
  const entryStatus = document.getElementById("entry-status");
  let index = 0;
  let entered = false;
  let enabled = false;
  let request = 0;

  function updateControls() {
    controls.forEach(control => {
      const active = enabled;
      control.setAttribute("aria-pressed", String(active));
      control.title = active ? "Zatrzymaj muzykę" : "Włącz muzykę";
    });
  }

  async function play() {
    if (!enabled || document.hidden) return false;
    const current = ++request;
    if (!music.getAttribute("src")) music.src = tracks[index];
    music.playbackRate = music.defaultPlaybackRate;
    try {
      await music.play();
      return current === request && !music.paused && !document.hidden;
    } catch {
      if (current !== request) return false;
      enabled = false;
      updateControls();
      return false;
    }
  }

  function pause() {
    request++;
    music.pause();
  }

  enterButton.addEventListener("click", async () => {
    if (entered || enterButton.disabled) return;
    enterButton.disabled = true;
    enabled = true;
    entryStatus.textContent = "Uruchamianie muzyki…";
    if (await play()) {
      entered = true;
      updateControls();
      document.body.classList.remove("awaiting-entry");
      document.getElementById("hero-title").focus({preventScroll:true});
    } else {
      enabled = false;
      entryStatus.textContent = "Nie udało się uruchomić muzyki. Spróbuj ponownie.";
      enterButton.disabled = false;
      enterButton.focus();
    }
  });

  controls.forEach(control => control.addEventListener("click", () => {
    if (!entered) return;
    enabled = !enabled;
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
    else if (entered) play();
  });
  updateControls();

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
