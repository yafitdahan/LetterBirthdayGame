(function () {
  const { LEVELS, LETTERS, LETTER_DATA, REWARDS, AVATARS } = window.GameData;
  const { AuthService, AudioService } = window.GameServices;
  const letterData = LETTER_DATA.א;
  const COLORS = ["#f14886", "#795fdc", "#ffac31", "#31c19c", "#ef6259", "#4d94df"];

  let user = null;
  let progress = null;
  let currentScreen = "welcome";
  let selectedRegisterAvatar = AVATARS[0].id;
  let round = createRound();
  let resultNext = "levels";
  let toastTimer = null;
  let audioContext = null;
  let traceState = { drawing: false, last: null, distance: 0, completed: false };

  function createRound(levelId = "") {
    return { levelId, mistakes: 0, helpUses: 0, startedAt: Date.now(), completed: false };
  }

  function showScreen(name, options = {}) {
    document.querySelectorAll(".screen").forEach((screen) => {
      screen.classList.toggle("is-active", screen.dataset.screen === name);
    });
    currentScreen = name;
    window.scrollTo(0, 0);
    if (name === "dashboard") renderDashboard();
    if (name === "letters") renderLetters();
    if (name === "levels") renderLevels();
    if (name === "collection") renderCollection();
    if (name === "parent") renderParent();
    if (name === "avatar") renderAvatarGallery();
    if (LEVELS.some((level) => level.id === name)) startLevel(name);
    updateSoundButtons();
    if (options.announce && user) setTimeout(() => AudioService.play({ fallback: options.announce }), 250);
  }

  function initialize() {
    renderAvatarPicker();
    user = AuthService.currentUser();
    if (user) {
      progress = user.progress;
      progress.sessions = (progress.sessions || 0) + 1;
      saveProgress();
      showScreen("dashboard", { announce: `שלום ${progress.profile.childName}` });
    }
    if (!AuthService.isSupported()) {
      showToast("יש לפתוח את המשחק בקישור מאובטח כדי ליצור משתמש");
    }
  }

  function renderAvatarPicker() {
    document.querySelector("#register-avatars").innerHTML = AVATARS.map((avatar) =>
      `<button type="button" class="avatar-option ${avatar.id === selectedRegisterAvatar ? "selected" : ""}" data-register-avatar="${avatar.id}" style="--avatar-color:${avatar.color}" aria-label="${avatar.label}">${avatar.icon}</button>`
    ).join("");
  }

  function getAvatar(id) {
    return AVATARS.find((avatar) => avatar.id === id) || AVATARS[0];
  }

  function renderDashboard() {
    if (!progress) return;
    const avatar = getAvatar(progress.profile.avatarId);
    const playerLevel = Math.floor(progress.xp / 100) + 1;
    const xpInLevel = progress.xp % 100;
    document.querySelectorAll("[data-avatar]").forEach((item) => item.textContent = avatar.icon);
    document.querySelector("#hello-child").textContent = `שלום ${progress.profile.childName}! 🌟`;
    document.querySelector("#profile-name").textContent = progress.profile.childName;
    document.querySelectorAll("[data-player-level]").forEach((item) => item.textContent = String(playerLevel));
    document.querySelector("[data-xp-bar]").style.width = `${xpInLevel}%`;
    document.querySelector("[data-xp-text]").textContent = `${xpInLevel}/100`;
    document.querySelectorAll("[data-streak]").forEach((item) => item.textContent = String(progress.streak || 0));
    updateGlobalStats();
    const letterProgress = progress.progressPerLetter.א;
    const nextLevel = LEVELS[Math.min((letterProgress.unlockedLevel || 1) - 1, LEVELS.length - 1)];
    document.querySelector("#continue-copy").textContent = letterProgress.completed
      ? "אפשר לשחק שוב ולשפר כוכבים"
      : `רמה ${nextLevel.number}: ${nextLevel.short}`;
  }

  function updateGlobalStats() {
    if (!progress) return;
    document.querySelectorAll("[data-total-stars]").forEach((item) => item.textContent = String(progress.totalStars || 0));
    document.querySelectorAll("[data-learned]").forEach((item) => item.textContent = String(Object.values(progress.progressPerLetter).filter((item) => item.completed).length));
    document.querySelectorAll("[data-activities]").forEach((item) => item.textContent = String(progress.activities || 0));
  }

  function renderLetters() {
    const completed = progress?.progressPerLetter?.א?.completed;
    document.querySelector("#letter-map").innerHTML = LETTERS.map((letter) => {
      const open = progress?.unlockedLetters?.includes(letter);
      return `<button class="letter-tile ${open ? "open" : "locked"} ${letter === "א" && completed ? "complete" : ""}" data-letter="${letter}" aria-label="${open ? `האות ${letter}, פתוחה` : `האות ${letter}, נעולה`}">${letter}</button>`;
    }).join("");
  }

  function renderLevels() {
    const letterProgress = progress.progressPerLetter.א;
    document.querySelector("#level-road").innerHTML = LEVELS.map((level) => {
      const levelRecord = letterProgress.levels[level.id];
      const done = Boolean(levelRecord?.completed);
      const unlocked = level.number <= letterProgress.unlockedLevel;
      const current = unlocked && !done && level.number === letterProgress.unlockedLevel;
      const stars = levelRecord?.stars || 0;
      return `<button class="level-node ${done ? "done" : ""} ${current ? "current" : ""} ${unlocked ? "" : "locked"}" data-level="${level.id}" data-unlocked="${unlocked}">
        <span class="node-icon">${unlocked ? level.icon : "🔒"}</span>
        <span class="node-copy"><small>רמה ${level.number}</small><h3>${level.title}</h3><p>${level.description}</p><span class="node-stars">${stars ? "⭐".repeat(stars) + "☆".repeat(3 - stars) : "☆☆☆"}</span></span>
      </button>`;
    }).join("");
    updateGlobalStats();
  }

  function startLevel(levelId) {
    round = createRound(levelId);
    updateRoundStars();
    const index = LEVELS.findIndex((level) => level.id === levelId);
    document.querySelectorAll(`[data-screen="${levelId}"] .game-progress i`).forEach((item, itemIndex) => item.classList.toggle("on", itemIndex <= Math.min(index % 3, 2)));
    if (levelId === "meet") startMeet();
    if (levelId === "balloons") startBalloons();
    if (levelId === "gifts") startGifts();
    if (levelId === "listening") startListening();
    if (levelId === "tracing") startTracing();
    if (levelId === "hidden") startHidden();
    if (levelId === "challenge") startChallenge();
    setTimeout(() => AudioService.instruction(letterData, levelId), 450);
  }

  function starsForRound() {
    if (round.mistakes === 0 && round.helpUses === 0) return 3;
    if (round.mistakes <= 2 && round.helpUses <= 1) return 2;
    return 1;
  }

  function updateRoundStars() {
    document.querySelectorAll("[data-round-stars]").forEach((item) => item.textContent = String(starsForRound()));
  }

  function recordMistake(message = "כמעט, נסו שוב") {
    round.mistakes += 1;
    progress.totalMistakes = (progress.totalMistakes || 0) + 1;
    updateRoundStars();
    gentleTone();
    showToast(message);
    AudioService.feedback("retry");
  }

  function recordHelp() {
    round.helpUses += 1;
    progress.helpUses = (progress.helpUses || 0) + 1;
    updateRoundStars();
  }

  function completeLevel(levelId) {
    if (round.completed) return;
    round.completed = true;
    const level = LEVELS.find((item) => item.id === levelId);
    const letterProgress = progress.progressPerLetter.א;
    const oldRecord = letterProgress.levels[levelId] || { stars: 0, attempts: 0 };
    const stars = starsForRound();
    const starGain = Math.max(0, stars - (oldRecord.stars || 0));
    const oldPlayerLevel = Math.floor(progress.xp / 100) + 1;
    const xpGain = level.xp + (stars === 3 ? 15 : stars === 2 ? 8 : 0);
    letterProgress.levels[levelId] = {
      completed: true,
      stars: Math.max(stars, oldRecord.stars || 0),
      attempts: (oldRecord.attempts || 0) + 1,
      bestMistakes: Math.min(oldRecord.bestMistakes ?? 999, round.mistakes),
      lastMistakes: round.mistakes,
      completedAt: new Date().toISOString(),
    };
    letterProgress.unlockedLevel = Math.min(LEVELS.length, Math.max(letterProgress.unlockedLevel, level.number + 1));
    letterProgress.bestStars = Object.values(letterProgress.levels).reduce((sum, item) => sum + (item.stars || 0), 0);
    progress.totalStars += starGain;
    progress.xp += xpGain;
    progress.currentPlayerLevel = Math.floor(progress.xp / 100) + 1;
    progress.activities += 1;
    updateDailyStreak();
    unlockRewards(level.number);
    if (levelId === "challenge") {
      letterProgress.completed = true;
      if (!progress.rewards.includes("background-party")) progress.rewards.push("background-party");
      progress.xp += 50;
    }
    saveProgress();
    successTone();
    celebrate(levelId === "challenge" ? 100 : 44);
    AudioService.feedback(stars === 3 ? "excellent" : "good");
    showResult(level, stars, xpGain);
    const newPlayerLevel = Math.floor(progress.xp / 100) + 1;
    if (newPlayerLevel > oldPlayerLevel) setTimeout(() => showLevelUp(newPlayerLevel), 550);
  }

  function updateDailyStreak() {
    const today = new Date();
    const todayKey = `${today.getFullYear()}-${today.getMonth() + 1}-${today.getDate()}`;
    if (progress.lastPlayedDate === todayKey) return;
    const yesterday = new Date(today);
    yesterday.setDate(today.getDate() - 1);
    const yesterdayKey = `${yesterday.getFullYear()}-${yesterday.getMonth() + 1}-${yesterday.getDate()}`;
    progress.streak = progress.lastPlayedDate === yesterdayKey ? (progress.streak || 0) + 1 : 1;
    progress.lastPlayedDate = todayKey;
  }

  function unlockRewards(levelNumber) {
    REWARDS.filter((reward) => reward.unlockAt <= levelNumber).forEach((reward) => {
      if (!progress.rewards.includes(reward.id)) progress.rewards.push(reward.id);
    });
  }

  function showResult(level, stars, xpGain) {
    document.querySelector("#result-icon").textContent = level.icon;
    document.querySelector("#result-title").textContent = stars === 3 ? "מצוין!" : stars === 2 ? "עבודה נהדרת!" : "כל הכבוד שהתמדת!";
    document.querySelector("#result-stars").textContent = "⭐".repeat(stars) + "☆".repeat(3 - stars);
    document.querySelector("#result-message").textContent = `קיבלת ${xpGain} XP • השיא נשמר`;
    const reward = REWARDS.find((item) => item.unlockAt === level.number);
    document.querySelector("#reward-reveal").innerHTML = reward ? `${reward.icon} נפתח פרס חדש: ${reward.title}` : "✨ התחנה הבאה נפתחה";
    resultNext = level.id === "challenge" ? "finale" : "levels";
    showScreen("result");
  }

  function showLevelUp(level) {
    const overlay = document.querySelector("#level-up");
    document.querySelector("#level-up-copy").textContent = `רמת שחקן ${level}`;
    overlay.classList.add("show");
    overlay.setAttribute("aria-hidden", "false");
    celebrate(70);
    setTimeout(() => { overlay.classList.remove("show"); overlay.setAttribute("aria-hidden", "true"); }, 1800);
  }

  function startMeet() {
    document.querySelectorAll("[data-meet]").forEach((button) => button.classList.remove("visited"));
  }

  function handleMeet(button) {
    if (button.classList.contains("visited")) return;
    button.classList.add("visited");
    const type = button.dataset.meet;
    if (type === "name") AudioService.letterName(letterData);
    if (type === "sound") AudioService.letterSound(letterData);
    if (type === "word") AudioService.word(letterData, "אבטיח");
    successTone();
    if (document.querySelectorAll("[data-meet].visited").length === 3) setTimeout(() => completeLevel("meet"), 700);
  }

  function startBalloons() {
    const field = document.querySelector("#balloon-field");
    const items = shuffle(["א", "ב", "א", "ג", "ד", "א", "ה", "א", "כ", "מ", "א", "ש"]);
    let left = 5;
    document.querySelector("#balloons-left").textContent = String(left);
    field.innerHTML = items.map((letter, index) => `<button class="game-balloon" data-balloon-letter="${letter}" style="left:${4 + (index * 17) % 81}%;--balloon-color:${COLORS[index % COLORS.length]};--speed:${8 + (index % 5)}s;animation-delay:${-(index * 1.31)}s" aria-label="בלון ${letter}">${letter}</button>`).join("");
    field.onclick = (event) => {
      const balloon = event.target.closest(".game-balloon");
      if (!balloon || balloon.classList.contains("pop")) return;
      if (balloon.dataset.balloonLetter === "א") {
        balloon.classList.add("pop");
        left -= 1;
        document.querySelector("#balloons-left").textContent = String(left);
        successTone();
        AudioService.letterName(letterData);
        if (left === 0) completeLevel("balloons");
      } else {
        balloon.classList.add("wrong");
        recordMistake("מחפשים את א׳");
        setTimeout(() => balloon.classList.remove("wrong"), 450);
      }
    };
  }

  function startGifts() {
    const items = shuffle([...letterData.words.slice(0, 3), ...letterData.distractors.slice(0, 2)]);
    let found = 0;
    const container = document.querySelector("#gift-items");
    const box = document.querySelector("#gift-box");
    document.querySelector("#gifts-found").textContent = "0";
    container.innerHTML = items.map((item) => `<button class="choice-card" data-word="${item.word}" data-correct="${item.startsWithLetter}"><b>${item.icon}</b><span>${item.word}</span></button>`).join("");
    container.onclick = (event) => {
      const item = event.target.closest(".choice-card");
      if (!item || item.classList.contains("chosen")) return;
      if (item.dataset.correct === "true") {
        item.classList.add("chosen");
        box.classList.add("active");
        setTimeout(() => box.classList.remove("active"), 450);
        found += 1;
        document.querySelector("#gifts-found").textContent = String(found);
        AudioService.word(letterData, item.dataset.word);
        successTone();
        if (found === 3) completeLevel("gifts");
      } else {
        item.classList.add("wrong");
        recordMistake(`${item.dataset.word} לא מתחילה בא׳`);
        setTimeout(() => item.classList.remove("wrong"), 450);
      }
    };
  }

  function startListening() {
    const game = { question: 0, correct: 0 };
    const prompts = [
      () => AudioService.letterName(letterData),
      () => AudioService.letterSound(letterData),
      () => AudioService.word(letterData, "אריה"),
    ];
    const render = () => {
      document.querySelector("#listen-counter").textContent = `שאלה ${game.question + 1} מתוך 3`;
      document.querySelector("#listen-options").innerHTML = shuffle(["א", "ב", "ד"]).map((letter) => `<button class="letter-option" data-listen-letter="${letter}">${letter}</button>`).join("");
      setTimeout(prompts[game.question], 300);
    };
    document.querySelector("#listen-play").onclick = () => { recordHelp(); prompts[game.question](); };
    document.querySelector("#listen-options").onclick = (event) => {
      const option = event.target.closest("[data-listen-letter]");
      if (!option) return;
      if (option.dataset.listenLetter === "א") {
        option.classList.add("correct");
        successTone();
        game.question += 1;
        if (game.question === 3) setTimeout(() => completeLevel("listening"), 500);
        else setTimeout(render, 550);
      } else {
        option.classList.add("wrong");
        recordMistake();
        setTimeout(() => option.classList.remove("wrong"), 450);
      }
    };
    render();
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
    context.lineWidth = Math.max(22, rect.width * .075);
    context.strokeStyle = "#f7478a";
    context.shadowColor = "rgba(247,71,138,.25)";
    context.shadowBlur = 8;
    traceState = { drawing: false, last: null, distance: 0, completed: false };
    document.querySelector("#trace-progress-bar").style.width = "0%";
    document.querySelector(".trace-hint").style.display = "block";
    const point = (event) => { const bounds = canvas.getBoundingClientRect(); return { x: event.clientX - bounds.left, y: event.clientY - bounds.top }; };
    canvas.onpointerdown = (event) => { event.preventDefault(); canvas.setPointerCapture(event.pointerId); traceState.drawing = true; traceState.last = point(event); document.querySelector(".trace-hint").style.display = "none"; };
    canvas.onpointermove = (event) => {
      if (!traceState.drawing || traceState.completed) return;
      event.preventDefault();
      const next = point(event);
      context.beginPath(); context.moveTo(traceState.last.x, traceState.last.y); context.lineTo(next.x, next.y); context.stroke();
      traceState.distance += Math.hypot(next.x - traceState.last.x, next.y - traceState.last.y);
      traceState.last = next;
      const percent = Math.min(100, Math.round(traceState.distance / Math.max(8.5, rect.width * .026)));
      document.querySelector("#trace-progress-bar").style.width = `${percent}%`;
      if (percent >= 100) { traceState.completed = true; completeLevel("tracing"); }
    };
    canvas.onpointerup = canvas.onpointercancel = () => { traceState.drawing = false; };
  }

  function clearTrace() {
    const canvas = document.querySelector("#trace-canvas");
    canvas.getContext("2d").clearRect(0, 0, canvas.width, canvas.height);
    traceState.distance = 0;
    traceState.completed = false;
    document.querySelector("#trace-progress-bar").style.width = "0%";
    recordHelp();
  }

  function startHidden() {
    const objects = [
      { word: "אריה", icon: "🦁", correct: true, x: 11, y: 47 }, { word: "אבטיח", icon: "🍉", correct: true, x: 68, y: 69 }, { word: "אופניים", icon: "🚲", correct: true, x: 44, y: 52 },
      { word: "עוגה", icon: "🎂", correct: false, x: 74, y: 29 }, { word: "בלון", icon: "🎈", correct: false, x: 24, y: 17 }, { word: "מתנה", icon: "🎁", correct: false, x: 7, y: 74 },
    ];
    let found = 0;
    const room = document.querySelector("#hidden-room");
    document.querySelector("#hidden-found").textContent = "0";
    room.innerHTML = objects.map((item) => `<button class="room-object" data-room-correct="${item.correct}" data-word="${item.word}" style="left:${item.x}%;top:${item.y}%"><b>${item.icon}</b><span>${item.word}</span></button>`).join("");
    room.onclick = (event) => {
      const item = event.target.closest(".room-object");
      if (!item || item.classList.contains("found")) return;
      if (item.dataset.roomCorrect === "true") {
        item.classList.add("found");
        found += 1;
        document.querySelector("#hidden-found").textContent = String(found);
        AudioService.word(letterData, item.dataset.word);
        successTone();
        if (found === 3) completeLevel("hidden");
      } else {
        item.classList.add("wrong"); recordMistake("חיפוש טוב, נסו חפץ אחר"); setTimeout(() => item.classList.remove("wrong"), 450);
      }
    };
  }

  function startChallenge() {
    const questions = [
      { title: "איפה א׳?", visual: "🔤", options: ["א", "ב", "מ"], answer: "א", type: "letter" },
      { title: "מה מתחיל בא׳?", visual: "❓", options: ["🍉", "🐶", "🍌"], answer: "🍉", type: "word" },
      { title: "איזו אות שמעת?", visual: "🔊", options: ["ד", "א", "כ"], answer: "א", type: "sound" },
    ];
    let index = 0;
    const card = document.querySelector("#challenge-card");
    const render = () => {
      const question = questions[index];
      card.innerHTML = `<small>שאלה ${index + 1} מתוך 3</small><h3>${question.title}</h3><div class="challenge-visual">${question.visual}</div><div class="challenge-options">${shuffle(question.options).map((option) => `<button data-challenge-option="${option}">${option}</button>`).join("")}</div>`;
      if (question.type === "sound") setTimeout(() => AudioService.letterSound(letterData), 300);
    };
    card.onclick = (event) => {
      const option = event.target.closest("[data-challenge-option]");
      if (!option) return;
      if (option.dataset.challengeOption === questions[index].answer) {
        option.classList.add("correct"); successTone(); index += 1;
        if (index === questions.length) setTimeout(() => completeLevel("challenge"), 500); else setTimeout(render, 520);
      } else {
        option.classList.add("wrong"); recordMistake("נסו שוב"); setTimeout(() => option.classList.remove("wrong"), 450);
      }
    };
    render();
  }

  function renderCollection() {
    document.querySelector("#collection-grid").innerHTML = REWARDS.map((reward) => {
      const unlocked = progress.rewards.includes(reward.id);
      return `<article class="reward-card ${unlocked ? "" : "locked"}"><span class="reward-icon">${unlocked ? reward.icon : "❔"}</span><h3>${reward.title}</h3><p>${unlocked ? reward.type : `נפתח אחרי רמה ${reward.unlockAt}`}</p></article>`;
    }).join("");
  }

  function renderAvatarGallery() {
    document.querySelector("#profile-avatars").innerHTML = AVATARS.map((avatar) => `<button class="avatar-card ${progress.profile.avatarId === avatar.id ? "selected" : ""}" data-profile-avatar="${avatar.id}" style="--avatar-color:${avatar.color}">${avatar.icon}<span>${avatar.label}</span></button>`).join("");
  }

  function renderParent() {
    const letterProgress = progress.progressPerLetter.א;
    const completedCount = Object.values(letterProgress.levels).filter((item) => item.completed).length;
    const percent = Math.round((completedCount / LEVELS.length) * 100);
    document.querySelector("#parent-child").textContent = `ההתקדמות של ${progress.profile.childName}`;
    document.querySelector("#parent-progress-bar").style.width = `${percent}%`;
    document.querySelector("#parent-progress-text").textContent = `${percent}%`;
    document.querySelector("#parent-stats").innerHTML = `
      <article><span>⭐</span><b>${progress.totalStars}</b><small>כוכבים</small></article>
      <article><span>🎯</span><b>${progress.activities}</b><small>פעילויות</small></article>
      <article><span>🔥</span><b>${progress.streak}</b><small>רצף ימים</small></article>
      <article><span>💡</span><b>${progress.helpUses || 0}</b><small>שימושים בעזרה</small></article>`;
    document.querySelector("#parent-level-list").innerHTML = LEVELS.map((level) => {
      const item = letterProgress.levels[level.id];
      const note = !item ? "טרם התחיל" : item.bestMistakes === 0 ? "עבר ללא טעויות" : `${item.bestMistakes} טעויות בשיא`;
      return `<div class="parent-level-row"><span>${level.icon}</span><p><b>${level.short}</b><br><small>${note}</small></p><strong>${item ? "⭐".repeat(item.stars) : "—"}</strong></div>`;
    }).join("");
  }

  function saveProgress() {
    if (progress) AuthService.updateProgress(progress);
  }

  function updateSoundButtons() {
    document.querySelectorAll('[data-action="sound"]').forEach((button) => button.textContent = AudioService.enabled ? "🔊" : "🔇");
  }

  function toggleSound() {
    AudioService.setEnabled(!AudioService.enabled);
    updateSoundButtons();
    if (AudioService.enabled) AudioService.play({ fallback: "הקול פועל" });
  }

  function ensureAudioContext() {
    if (!audioContext) { const AudioClass = window.AudioContext || window.webkitAudioContext; if (AudioClass) audioContext = new AudioClass(); }
    if (audioContext?.state === "suspended") audioContext.resume();
    return audioContext;
  }

  function tone(frequency, start, duration) {
    if (!AudioService.enabled) return;
    const context = ensureAudioContext(); if (!context) return;
    const oscillator = context.createOscillator(); const gain = context.createGain();
    oscillator.type = "triangle"; oscillator.frequency.value = frequency;
    gain.gain.setValueAtTime(.0001, context.currentTime + start); gain.gain.exponentialRampToValueAtTime(.09, context.currentTime + start + .02); gain.gain.exponentialRampToValueAtTime(.0001, context.currentTime + start + duration);
    oscillator.connect(gain).connect(context.destination); oscillator.start(context.currentTime + start); oscillator.stop(context.currentTime + start + duration + .02);
  }

  function successTone() { tone(523, 0, .12); tone(659, .1, .15); tone(784, .22, .18); }
  function gentleTone() { tone(330, 0, .12); tone(294, .12, .16); }

  function celebrate(amount = 55) {
    const layer = document.querySelector("#celebration-layer");
    for (let index = 0; index < amount; index += 1) {
      const piece = document.createElement("i"); piece.className = "confetti"; piece.style.left = `${Math.random() * 100}%`; piece.style.setProperty("--c", COLORS[index % COLORS.length]); piece.style.setProperty("--d", `${1.7 + Math.random() * 1.7}s`); piece.style.setProperty("--x", `${-100 + Math.random() * 200}px`); piece.style.animationDelay = `${Math.random() * .4}s`; layer.appendChild(piece); setTimeout(() => piece.remove(), 3800);
    }
  }

  function showToast(message) {
    const toast = document.querySelector("#toast"); toast.textContent = message; toast.classList.add("show"); clearTimeout(toastTimer); toastTimer = setTimeout(() => toast.classList.remove("show"), 1900);
  }

  function shuffle(items) {
    const copy = [...items];
    for (let index = copy.length - 1; index > 0; index -= 1) { const target = Math.floor(Math.random() * (index + 1)); [copy[index], copy[target]] = [copy[target], copy[index]]; }
    return copy;
  }

  document.querySelectorAll("[data-auth-tab]").forEach((tab) => tab.addEventListener("click", () => {
    document.querySelectorAll("[data-auth-tab]").forEach((item) => item.classList.toggle("is-active", item === tab));
    document.querySelectorAll("[data-auth-panel]").forEach((panel) => panel.classList.toggle("is-active", panel.dataset.authPanel === tab.dataset.authTab));
    document.querySelector("#auth-error").textContent = "";
  }));

  document.querySelectorAll("[data-toggle-password]").forEach((button) => button.addEventListener("click", () => {
    const input = button.parentElement.querySelector("input"); input.type = input.type === "password" ? "text" : "password"; button.textContent = input.type === "password" ? "👁️" : "🙈";
  }));

  document.querySelector("#register-form").addEventListener("submit", async (event) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget); const password = String(form.get("password")); const confirmPassword = String(form.get("confirmPassword"));
    if (password !== confirmPassword) { document.querySelector("#auth-error").textContent = "הסיסמאות אינן זהות"; return; }
    try {
      user = await AuthService.register({ username: String(form.get("username")), password, childName: String(form.get("childName")), avatarId: selectedRegisterAvatar });
      progress = user.progress; showScreen("dashboard", { announce: `ברוכים הבאים ${progress.profile.childName}` }); celebrate(60);
    } catch (error) { document.querySelector("#auth-error").textContent = error.message; }
  });

  document.querySelector("#login-form").addEventListener("submit", async (event) => {
    event.preventDefault(); const form = new FormData(event.currentTarget);
    try { user = await AuthService.login(String(form.get("username")), String(form.get("password"))); progress = user.progress; progress.sessions = (progress.sessions || 0) + 1; saveProgress(); showScreen("dashboard", { announce: `שלום ${progress.profile.childName}` }); }
    catch (error) { document.querySelector("#auth-error").textContent = error.message; }
  });

  document.addEventListener("click", (event) => {
    const registerAvatar = event.target.closest("[data-register-avatar]");
    if (registerAvatar) { selectedRegisterAvatar = registerAvatar.dataset.registerAvatar; renderAvatarPicker(); }
    const profileAvatar = event.target.closest("[data-profile-avatar]");
    if (profileAvatar) { progress.profile.avatarId = profileAvatar.dataset.profileAvatar; saveProgress(); renderAvatarGallery(); successTone(); }
    const meetButton = event.target.closest("[data-meet]"); if (meetButton) handleMeet(meetButton);
    const level = event.target.closest("[data-level]");
    if (level) { if (level.dataset.unlocked === "true") showScreen(level.dataset.level); else showToast("מסיימים קודם את התחנה הזוהרת 🔒"); }
    const letter = event.target.closest("[data-letter]");
    if (letter) { if (letter.dataset.letter === "א") showScreen("levels"); else showToast("האות הזאת תיפתח בהמשך 🔒"); }
    const instruction = event.target.closest("[data-instruction]");
    if (instruction) { recordHelp(); AudioService.instruction(letterData, instruction.dataset.instruction); }
    const audio = event.target.closest("[data-audio]");
    if (audio?.dataset.audio === "name") AudioService.letterName(letterData);
    const actionElement = event.target.closest("[data-action]");
    if (!actionElement) return;
    const action = actionElement.dataset.action;
    if (action === "welcome-next") showScreen(user ? "dashboard" : "auth");
    if (["welcome", "dashboard", "letters", "levels", "collection", "parent", "avatar"].includes(action)) showScreen(action);
    if (action === "sound") toggleSound();
    if (action === "clear-trace") clearTrace();
    if (action === "result-next") showScreen(resultNext);
    if (action === "logout") { AuthService.logout(); user = null; progress = null; showScreen("welcome"); showToast("התנתקנו. נתראה במסיבה הבאה!"); }
  });

  window.addEventListener("resize", () => { if (currentScreen === "tracing") startTracing(); });
  initialize();
})();
