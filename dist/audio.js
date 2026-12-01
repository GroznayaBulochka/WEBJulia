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
  const enterButton = document.getElementById("enter-with-music");
  const entryStatus = document.getElementById("entry-status");
  let index = 0;
  let entered = false;
  let enabled = false;
  let request = 0;
  let mirror = false;
  let tempoFrame = 0;
  let context;
  let reverbLevel;

  function setTempo(glide = false) {
    cancelAnimationFrame(tempoFrame);
    const from = music.playbackRate;
    const to = mirror ? 0.8 : 1;
    music.defaultPlaybackRate = to;
    if (!glide || music.paused || document.hidden || from === to) {
      music.playbackRate = to;
      return;
    }

    const start = performance.now();
    function step(now) {
      const progress = Math.max(0, Math.min(1, (now - start) / 500));
      music.playbackRate = from + (to - from) * progress;
      if (progress < 1) tempoFrame = requestAnimationFrame(step);
    }
    tempoFrame = requestAnimationFrame(step);
  }

  function updateReverb() {
    if (!reverbLevel) return;
    const gain = reverbLevel.gain;
    gain.cancelScheduledValues(context.currentTime);
    if (!enabled || document.hidden) gain.setValueAtTime(0, context.currentTime);
    else gain.setTargetAtTime(mirror ? 0.22 : 0, context.currentTime, 0.055);
  }

  function connectReverb() {
    if (reverbLevel || !mirror || !enabled || document.hidden || context.state !== "running") return;
    const reverb = context.createConvolver();
    const impulse = context.createBuffer(2, Math.ceil(context.sampleRate * 1.6), context.sampleRate);
    const preDelay = Math.round(context.sampleRate * 0.025);
    for (let channel = 0; channel < impulse.numberOfChannels; channel++) {
      const samples = impulse.getChannelData(channel);
      for (let i = preDelay; i < samples.length; i++) {
        const decay = (1 - (i - preDelay) / (samples.length - preDelay)) ** 3;
        samples[i] = (2 * Math.random() - 1) * decay;
      }
    }
    reverb.buffer = impulse;
    const tone = context.createBiquadFilter();
    tone.type = "lowpass";
    tone.frequency.value = 4200;
    const level = context.createGain();
    level.gain.value = 0;
    tone.connect(reverb);
    reverb.connect(level);
    level.connect(context.destination);

    // Keep a direct path for the original music alongside the filtered room sound.
    const source = context.createMediaElementSource(music);
    source.connect(context.destination);
    source.connect(tone);
    reverbLevel = level;
    updateReverb();
  }

  async function prepareEffects() {
    const AudioEngine = window.AudioContext || window.webkitAudioContext;
    if (!AudioEngine || (!mirror && !context)) return;
    // Browsers can silence local file media routed through Web Audio.
    if (window.location.protocol === "file:" && !tracks[0].startsWith("data:")) return;
    try {
      if (!context) context = new AudioEngine();
      if (context.state !== "running") await context.resume();
      connectReverb();
    } catch { /* Native playback and tempo also work without the optional reverb. */ }
  }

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
    setTempo();
    prepareEffects();
    updateReverb();
    try {
      await music.play();
      return current === request && !music.paused && !document.hidden;
    } catch {
      if (current !== request) return false;
      enabled = false;
      updateReverb();
      updateControls();
      return false;
    }
  }

  function pause() {
    request++;
    music.pause();
    setTempo();
    updateReverb();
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
    setMirror(active) {
      if (mirror === active) return;
      mirror = active;
      setTempo(true);
      if (enabled && !document.hidden) prepareEffects();
      updateReverb();
    },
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
