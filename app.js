const LETTERS = "אבגדהוזחטיכלמנסעפצקרשת".split("");

// Adding another letter later only requires a new object with its content and rewards.
const LETTER_PACKS = {
  א: {
    name: "אלף",
    audio: "./audio/א.mp3",
    words: [
      { word: "אבטיח", icon: "🍉" },
      { word: "אריה", icon: "🦁" },
      { word: "אוטו", icon: "🚗" },
      { word: "אופניים", icon: "🚲" },
      { word: "אפרוח", icon: "🐥" },
    ],
    games: [
      { id: "balloons", title: "פוצצים את א׳", icon: "🎈", reward: "שרשרת דגלים" },
      { id: "gifts", title: "המתנות של א׳", icon: "🎁", reward: "קופסת מתנות" },
      { id: "tracing", title: "כותבים א׳", icon: "✍️", reward: "עוגת יום הולדת" },
      { id: "hidden", title: "איפה א׳?", icon: "🔎", reward: "בלוני מסיבה" },
    ],
  },
};

const STORAGE_KEY = "letter-birthday-progress-v2";
const defaultProgress = { completed: [], stars: 0, finishedLetters: [], sound: true };
const progress = loadProgress();
const pack = LETTER_PACKS.א;

let currentScreen = "welcome";
let toastTimer = null;
let audioContext = null;
let traceState = { drawing: false, last: null, distance: 0, completed: false };

function loadProgress() {
  try {
    const stored = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return { ...defaultProgress, ...stored };
  } catch {
    return { ...defaultProgress };
  }
}

function saveProgress() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // The game still works if private browsing blocks local storage.
  }
}

function showScreen(name, { announce = true } = {}) {
  document.querySelectorAll(".screen").forEach((screen) => {
    screen.classList.toggle("is-active", screen.dataset.screen === name);
  });
  currentScreen = name;
  window.scrollTo(0, 0);
  updateStars();

  if (name === "map") renderLetterMap();
  if (name === "party") renderParty();
  if (name === "album") renderAlbum();
  if (name === "balloons") startBalloons();
  if (name === "gifts") startGifts();
  if (name === "tracing") startTracing();
  if (name === "hidden") startHiddenRoom();

  if (announce) {
    const announcements = {
      map: "ברוכים הבאים לארץ האותיות. לחצו על האות אלף",
      party: "היום חוגגים יום הולדת לאות אלף. בחרו משחק כדי להכין את המסיבה",
      album: "אלבום האותיות שלי",
      finale: "מזל טוב! השלמתם את יום ההולדת של האות אלף",
    };
    if (announcements[name]) setTimeout(() => speak(announcements[name]), 350);
  }
}

function renderLetterMap() {
  const map = document.querySelector("#letter-map");
  map.innerHTML = LETTERS.map((letter) => {
    const isOpen = letter === "א";
    const isDone = progress.finishedLetters.includes(letter);
    return `<button class="letter-tile ${isOpen ? "open" : "locked"} ${isDone ? "done" : ""}" data-letter="${letter}" aria-label="${isOpen ? `האות ${letter}, פתוחה למשחק` : `האות ${letter}, נעולה`}">${letter}</button>`;
  }).join("");
}

function renderParty() {
  const path = document.querySelector("#game-path");
  path.innerHTML = pack.games.map((game) => {
    const done = progress.completed.includes(game.id);
    return `<button class="game-node ${done ? "done" : ""}" data-game="${game.id}"><span class="game-node-icon">${game.icon}</span><span>${game.title}</span></button>`;
  }).join("");
  document.querySelector("#party-room").classList.toggle("is-complete", allGamesComplete());
}

function renderAlbum() {
  document.querySelector("#album-grid").innerHTML = LETTERS.map((letter) => {
    const earned = progress.finishedLetters.includes(letter);
    return `<div class="album-letter ${earned ? "earned" : ""}" aria-label="${earned ? `מדליית האות ${letter}` : `האות ${letter} נעולה`}">${letter}</div>`;
  }).join("");
  document.querySelector("#album-message").textContent = progress.finishedLetters.includes("א")
    ? "המדליה של א׳ כבר באלבום!"
    : "השלימו את משחקי א׳ וקבלו מדליה";
}

function updateStars() {
  document.querySelectorAll("[data-stars]").forEach((item) => {
    item.textContent = String(progress.stars);
  });
  document.querySelectorAll("[data-progress]").forEach((item) => {
    const gameId = item.dataset.progress;
    const gameIndex = pack.games.findIndex((game) => game.id === gameId);
    item.innerHTML = pack.games.map((_, index) => `<i class="${index === gameIndex ? "on" : ""}"></i>`).join("");
  });
  document.querySelectorAll(".sound-toggle").forEach((button) => {
    button.textContent = progress.sound ? "🔊" : "🔇";
  });
}

function allGamesComplete() {
  return pack.games.every((game) => progress.completed.includes(game.id));
}

function completeGame(gameId) {
  if (!progress.completed.includes(gameId)) {
    progress.completed.push(gameId);
    progress.stars += 1;
    saveProgress();
  }
  updateStars();
  successSound();
  celebrate(42);
  const game = pack.games.find((item) => item.id === gameId);
  showToast(`כל הכבוד! קיבלתם ${game.reward} ⭐`);

  setTimeout(() => {
    if (allGamesComplete()) {
      if (!progress.finishedLetters.includes("א")) progress.finishedLetters.push("א");
      saveProgress();
      showScreen("finale");
      celebrate(100);
    } else {
      showScreen("party", { announce: false });
    }
  }, 1800);
}

function startBalloons() {
  const field = document.querySelector("#balloon-field");
  const letters = shuffle(["א", "ב", "א", "ג", "ד", "א", "ה", "א", "כ", "מ", "א", "ש"]);
  let correctLeft = 5;
  document.querySelector("#balloons-left").textContent = String(correctLeft);
  field.innerHTML = letters.map((letter, index) => {
    const colors = ["#f24488", "#7b62dd", "#ffad32", "#2dc29b", "#f05c56", "#418fe1"];
    const left = 4 + ((index * 17) % 82);
    const duration = 8 + (index % 5) * 1.1;
    const delay = -(index * 1.37);
    return `<button class="game-balloon" data-balloon-letter="${letter}" style="left:${left}%;--balloon-color:${colors[index % colors.length]};--speed:${duration}s;animation-delay:${delay}s" aria-label="בלון עם האות ${letter}"><span class="balloon-letter">${letter}</span></button>`;
  }).join("");

  field.onclick = (event) => {
    const balloon = event.target.closest(".game-balloon");
    if (!balloon || balloon.classList.contains("pop")) return;
    if (balloon.dataset.balloonLetter === "א") {
      balloon.classList.add("pop");
      sparkAtEvent(event);
      successSound();
      correctLeft -= 1;
      document.querySelector("#balloons-left").textContent = String(correctLeft);
      speak("אלף", { interrupt: false });
      if (correctLeft === 0) completeGame("balloons");
    } else {
      balloon.classList.add("wrong");
      gentleSound();
      showToast("כמעט! מחפשים א׳");
      setTimeout(() => balloon.classList.remove("wrong"), 450);
    }
  };
}

function startGifts() {
  const items = [
    { word: "אבטיח", icon: "🍉", correct: true },
    { word: "אריה", icon: "🦁", correct: true },
    { word: "אוטו", icon: "🚗", correct: true },
    { word: "בננה", icon: "🍌", correct: false },
    { word: "כלב", icon: "🐶", correct: false },
  ];
  let found = 0;
  const container = document.querySelector("#gift-items");
  const box = document.querySelector("#gift-box");
  document.querySelector("#gifts-found").textContent = "0";
  container.innerHTML = shuffle(items).map((item) => `<button draggable="true" class="gift-item" data-word="${item.word}" data-correct="${item.correct}"><b>${item.icon}</b><span>${item.word}</span></button>`).join("");

  function choose(item) {
    if (!item || item.classList.contains("chosen")) return;
    if (item.dataset.correct === "true") {
      item.classList.add("chosen");
      box.classList.add("active");
      setTimeout(() => box.classList.remove("active"), 500);
      found += 1;
      document.querySelector("#gifts-found").textContent = String(found);
      const word = item.dataset.word;
      showToast(`א כמו ${word}`);
      speak(word);
      successSound();
      if (found === 3) completeGame("gifts");
    } else {
      item.classList.add("wrong");
      gentleSound();
      speak(`${item.dataset.word} לא מתחילה באלף`);
      setTimeout(() => item.classList.remove("wrong"), 500);
    }
  }

  container.onclick = (event) => choose(event.target.closest(".gift-item"));
  container.ondragstart = (event) => {
    const item = event.target.closest(".gift-item");
    if (item) event.dataTransfer.setData("text/plain", item.dataset.word);
  };
  box.ondragover = (event) => event.preventDefault();
  box.ondrop = (event) => {
    event.preventDefault();
    choose(container.querySelector(`[data-word="${event.dataTransfer.getData("text/plain")}"]`));
  };
}

function startTracing() {
  const canvas = document.querySelector("#trace-canvas");
  const rect = canvas.getBoundingClientRect();
  const ratio = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.round(rect.width * ratio);
  canvas.height = Math.round(rect.height * ratio);
  const context = canvas.getContext("2d");
  context.scale(ratio, ratio);
  context.lineCap = "round";
  context.lineJoin = "round";
  context.lineWidth = Math.max(22, rect.width * 0.075);
  context.strokeStyle = "#ff4f92";
  context.shadowColor = "rgba(255,79,146,.25)";
  context.shadowBlur = 8;
  traceState = { drawing: false, last: null, distance: 0, completed: false };
  document.querySelector("#trace-progress-bar").style.width = "0%";
  document.querySelector(".trace-hint").style.display = "block";

  function point(event) {
    const bounds = canvas.getBoundingClientRect();
    return { x: event.clientX - bounds.left, y: event.clientY - bounds.top };
  }
  canvas.onpointerdown = (event) => {
    event.preventDefault();
    canvas.setPointerCapture(event.pointerId);
    traceState.drawing = true;
    traceState.last = point(event);
    document.querySelector(".trace-hint").style.display = "none";
  };
  canvas.onpointermove = (event) => {
    if (!traceState.drawing || traceState.completed) return;
    event.preventDefault();
    const next = point(event);
    context.beginPath();
    context.moveTo(traceState.last.x, traceState.last.y);
    context.lineTo(next.x, next.y);
    context.stroke();
    traceState.distance += Math.hypot(next.x - traceState.last.x, next.y - traceState.last.y);
    traceState.last = next;
    const targetDistance = Math.max(850, rect.width * 2.6);
    const percent = Math.min(100, Math.round((traceState.distance / targetDistance) * 100));
    document.querySelector("#trace-progress-bar").style.width = `${percent}%`;
    if (percent >= 100) {
      traceState.completed = true;
      completeGame("tracing");
    }
  };
  canvas.onpointerup = canvas.onpointercancel = () => { traceState.drawing = false; };
}

function clearTrace() {
  const canvas = document.querySelector("#trace-canvas");
  const context = canvas.getContext("2d");
  context.clearRect(0, 0, canvas.width, canvas.height);
  traceState.distance = 0;
  traceState.completed = false;
  document.querySelector("#trace-progress-bar").style.width = "0%";
}

function startHiddenRoom() {
  const objects = [
    { word: "אריה", icon: "🦁", correct: true, x: 12, y: 47 },
    { word: "אבטיח", icon: "🍉", correct: true, x: 68, y: 69 },
    { word: "אופניים", icon: "🚲", correct: true, x: 45, y: 52 },
    { word: "עוגה", icon: "🎂", correct: false, x: 74, y: 30 },
    { word: "בלון", icon: "🎈", correct: false, x: 24, y: 18 },
    { word: "מתנה", icon: "🎁", correct: false, x: 8, y: 74 },
  ];
  let found = 0;
  const room = document.querySelector("#hidden-room");
  document.querySelector("#hidden-found").textContent = "0";
  room.innerHTML = objects.map((item) => `<button class="room-object" data-correct="${item.correct}" data-word="${item.word}" style="left:${item.x}%;top:${item.y}%"><b>${item.icon}</b><span>${item.word}</span></button>`).join("");
  room.onclick = (event) => {
    const item = event.target.closest(".room-object");
    if (!item || item.classList.contains("found")) return;
    if (item.dataset.correct === "true") {
      item.classList.add("found");
      found += 1;
      document.querySelector("#hidden-found").textContent = String(found);
      showToast(`מצאתם ${item.dataset.word}!`);
      speak(item.dataset.word);
      successSound();
      sparkAround(item);
      if (found === 3) completeGame("hidden");
    } else {
      item.classList.add("wrong");
      gentleSound();
      showToast("חיפוש נהדר, נסו משהו אחר");
      setTimeout(() => item.classList.remove("wrong"), 450);
    }
  };
}

function speak(text, { interrupt = true } = {}) {
  if (!progress.sound || !("speechSynthesis" in window)) return;
  if (interrupt) speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = "he-IL";
  utterance.rate = 0.82;
  utterance.pitch = 1.15;
  const hebrewVoice = speechSynthesis.getVoices().find((voice) => voice.lang.toLowerCase().startsWith("he"));
  if (hebrewVoice) utterance.voice = hebrewVoice;
  speechSynthesis.speak(utterance);
}

function speakLetter() {
  if (!progress.sound) return;
  const audio = new Audio(pack.audio);
  audio.play().catch(() => speak("אלף"));
}

function ensureAudioContext() {
  if (!audioContext) {
    const AudioClass = window.AudioContext || window.webkitAudioContext;
    if (AudioClass) audioContext = new AudioClass();
  }
  if (audioContext?.state === "suspended") audioContext.resume();
  return audioContext;
}

function tone(frequency, start, duration) {
  if (!progress.sound) return;
  const context = ensureAudioContext();
  if (!context) return;
  const oscillator = context.createOscillator();
  const gain = context.createGain();
  oscillator.type = "triangle";
  oscillator.frequency.value = frequency;
  gain.gain.setValueAtTime(0.0001, context.currentTime + start);
  gain.gain.exponentialRampToValueAtTime(0.1, context.currentTime + start + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, context.currentTime + start + duration);
  oscillator.connect(gain).connect(context.destination);
  oscillator.start(context.currentTime + start);
  oscillator.stop(context.currentTime + start + duration + 0.02);
}

function successSound() { tone(523, 0, .12); tone(659, .1, .15); tone(784, .23, .2); }
function gentleSound() { tone(330, 0, .12); tone(294, .12, .16); }

function celebrate(amount = 60) {
  const layer = document.querySelector("#celebration-layer");
  const colors = ["#ff4f92", "#ffd84d", "#4ed6aa", "#8c69df", "#4ab8ef", "#ff873d"];
  for (let index = 0; index < amount; index += 1) {
    const piece = document.createElement("i");
    piece.className = "confetti";
    piece.style.left = `${Math.random() * 100}%`;
    piece.style.setProperty("--c", colors[index % colors.length]);
    piece.style.setProperty("--d", `${1.7 + Math.random() * 1.8}s`);
    piece.style.setProperty("--x", `${-100 + Math.random() * 200}px`);
    piece.style.animationDelay = `${Math.random() * .45}s`;
    layer.appendChild(piece);
    setTimeout(() => piece.remove(), 4000);
  }
}

function sparkAtEvent(event) {
  createSparks(event.clientX, event.clientY);
}

function sparkAround(element) {
  const rect = element.getBoundingClientRect();
  createSparks(rect.left + rect.width / 2, rect.top + rect.height / 2);
}

function createSparks(x, y) {
  for (let index = 0; index < 9; index += 1) {
    const spark = document.createElement("span");
    spark.className = "spark";
    spark.textContent = index % 2 ? "★" : "✦";
    spark.style.left = `${x}px`;
    spark.style.top = `${y}px`;
    spark.style.color = index % 2 ? "#ffd12e" : "#ff4f92";
    const angle = (Math.PI * 2 * index) / 9;
    spark.style.setProperty("--x", `${Math.cos(angle) * 85}px`);
    spark.style.setProperty("--y", `${Math.sin(angle) * 85}px`);
    document.body.appendChild(spark);
    setTimeout(() => spark.remove(), 850);
  }
}

function showToast(message) {
  const toast = document.querySelector("#toast");
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 1700);
}

function shuffle(items) {
  const copy = [...items];
  for (let index = copy.length - 1; index > 0; index -= 1) {
    const target = Math.floor(Math.random() * (index + 1));
    [copy[index], copy[target]] = [copy[target], copy[index]];
  }
  return copy;
}

document.addEventListener("click", (event) => {
  const actionElement = event.target.closest("[data-action]");
  if (actionElement) {
    const action = actionElement.dataset.action;
    if (action === "start") showScreen("map");
    if (action === "home") showScreen("welcome", { announce: false });
    if (["map", "party", "album"].includes(action)) showScreen(action);
    if (action === "speak-letter") speakLetter();
    if (action === "clear-trace") clearTrace();
    if (action === "sound") {
      progress.sound = !progress.sound;
      if (!progress.sound && "speechSynthesis" in window) speechSynthesis.cancel();
      saveProgress();
      updateStars();
      if (progress.sound) speak("הקול פועל");
    }
  }

  const letter = event.target.closest("[data-letter]");
  if (letter) {
    if (letter.dataset.letter === "א") showScreen("party");
    else showToast("האות הזאת תיפתח במסיבה הבאה 🔒");
  }

  const game = event.target.closest("[data-game]");
  if (game) showScreen(game.dataset.game);

  const speech = event.target.closest("[data-speak]");
  if (speech) speak(speech.dataset.speak);
});

window.addEventListener("resize", () => {
  if (currentScreen === "tracing") startTracing();
});

updateStars();
