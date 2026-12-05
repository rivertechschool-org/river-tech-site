"use strict";

const labels = { all: "All three", soprano: "Soprano", alto: "Alto", baritone: "Baritone" };
const ids = Object.keys(labels);
const buttons = Array.from(document.querySelectorAll("[data-part]"));
const play = document.getElementById("play");
const seek = document.getElementById("seek");
const loop = document.getElementById("loop");
const elapsed = document.getElementById("elapsed");
const length = document.getElementById("length");
const status = document.getElementById("player-status");
const playerDescription = document.getElementById("player-description");

const tracks = window.choirTracks;
let context, buffers, voices, loading;
let selected = "all", duration = 0, offset = 0, origin = 0, frame = 0;
let repeating = false;

function formatTime(seconds) {
  const whole = Math.floor(seconds);
  return Math.floor(whole / 60) + ":" + String(whole % 60).padStart(2, "0");
}

function position() {
  if (!voices) return offset;
  const time = Math.max(0, context.currentTime - origin) + offset;
  return repeating ? time % duration : Math.min(time, duration);
}

function draw(time) {
  seek.value = time;
  const text = formatTime(time);
  elapsed.textContent = text;
  seek.setAttribute("aria-valuetext", text);
}

function animate() {
  draw(position());
  if (voices) frame = requestAnimationFrame(animate);
}

function stop(time = position()) {
  cancelAnimationFrame(frame);
  const active = voices;
  voices = null;
  if (active) {
    for (const { source, gain } of Object.values(active)) {
      source.onended = null;
      source.stop();
      source.disconnect();
      gain.disconnect();
    }
  }
  offset = time;
  play.textContent = "Play";
  draw(offset);
}

function start() {
  if (offset >= duration) offset = 0;
  origin = context.currentTime + .025;
  voices = Object.fromEntries(ids.map(id => {
    const source = context.createBufferSource();
    const gain = context.createGain();
    source.buffer = buffers[id];
    source.loop = repeating;
    source.loopEnd = duration;
    source.connect(gain).connect(context.destination);
    gain.gain.value = id === selected ? 1 : 0;
    source.start(origin, offset, repeating ? undefined : duration - offset);
    return [id, { source, gain }];
  }));
  const active = voices;
  active.all.source.onended = () => {
    if (voices === active) stop(duration);
  };
  play.textContent = "Pause";
  animate();
}

async function initialize() {
  if (buffers) return;
  if (!loading) {
    const selectedTracks = tracks;
    loading = Promise.all(ids.map(async id => {
      const track = selectedTracks[id];
      const response = await fetch(track);
      if (!response.ok) throw new Error("Missing audio");
      return [id, await context.decodeAudioData(await response.arrayBuffer())];
    })).then(entries => {
      buffers = Object.fromEntries(entries);
      duration = Math.min(...entries.map(([, buffer]) => buffer.duration));
      seek.max = duration;
      length.textContent = formatTime(duration);
      seek.disabled = loop.disabled = false;
      status.textContent = "";
    }).finally(() => { loading = null; });
  }
  return loading;
}

function choose(part) {
  selected = part;
  for (const button of buttons) {
    const pressed = button.dataset.part === part;
    button.setAttribute("aria-pressed", pressed);
  }
  playerDescription.textContent = part === "all" ? "Soprano, alto, and baritone together." : labels[part] + " with accompaniment.";
  if (!voices) return;
  for (const [id, { gain }] of Object.entries(voices)) {
    gain.gain.setTargetAtTime(id === part ? 1 : 0, context.currentTime, .018);
  }
}

for (const button of buttons) {
  button.addEventListener("click", () => choose(button.dataset.part));
}

play.addEventListener("click", async () => {
  if (voices) {
    stop();
    return;
  }
  play.disabled = true;
  try {
    context ??= new (window.AudioContext || window.webkitAudioContext)();
    await context.resume();
    if (!buffers) status.textContent = "Loading the recordings…";
    await initialize();
    start();
  } catch {
    status.textContent = "Couldn’t load the audio. Press Play to try again.";
  } finally {
    play.disabled = false;
  }
});

seek.addEventListener("input", () => {
  const wasPlaying = Boolean(voices);
  stop(Number(seek.value));
  if (wasPlaying) start();
});

loop.addEventListener("click", () => {
  const wasPlaying = Boolean(voices);
  if (wasPlaying) stop();
  repeating = !repeating;
  loop.setAttribute("aria-pressed", repeating);
  if (wasPlaying) start();
});

play.disabled = false;

const form = document.getElementById("interest-form");
form.addEventListener("submit", event => {
  event.preventDefault();
  const data = new FormData(form);
  const part = data.get("part");
  const partLabel = labels[part] || (part === "help" ? "Help me find my part" : "");
  const body = [
    "I’d like to hear about the first gospel choir rehearsal.",
    "",
    "Name: " + data.get("name").trim(),
    "Email: " + data.get("email").trim(),
    ...(partLabel ? ["Voice part: " + partLabel] : [])
  ].join("\r\n");
  const subject = encodeURIComponent("Gospel choir signup");
  window.location.href = form.action + "?subject=" + subject + "&body=" + encodeURIComponent(body);
  document.getElementById("signup-status").textContent = "Send the draft from your email app to finish signing up.";
});
