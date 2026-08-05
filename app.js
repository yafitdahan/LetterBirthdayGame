const letters = [
  { letter: "א", name: "אלף", word: "אבטיח", prompt: "איזו מילה מתחילה ב-א?" },
  { letter: "ב", name: "בית", word: "בלון", prompt: "איזו מילה מתחילה ב-ב?" },
  { letter: "ג", name: "גימל", word: "גזר", prompt: "איזו מילה מתחילה ב-ג?" },
  { letter: "ד", name: "דלת", word: "דג", prompt: "איזו מילה מתחילה ב-ד?" },
  { letter: "ה", name: "הא", word: "הר", prompt: "איזו מילה מתחילה ב-ה?" },
  { letter: "ו", name: "ואו", word: "ורד", prompt: "איזו מילה מתחילה ב-ו?" },
  { letter: "ז", name: "זין", word: "זית", prompt: "איזו מילה מתחילה ב-ז?" },
  { letter: "ח", name: "חית", word: "חלה", prompt: "איזו מילה מתחילה ב-ח?" },
  { letter: "ט", name: "טית", word: "טווס", prompt: "איזו מילה מתחילה ב-ט?" },
  { letter: "י", name: "יוד", word: "ילד", prompt: "איזו מילה מתחילה ב-י?" },
  { letter: "כ", name: "כף", word: "כדור", prompt: "איזו מילה מתחילה ב-כ?" },
  { letter: "ל", name: "למד", word: "לב", prompt: "איזו מילה מתחילה ב-ל?" },
  { letter: "מ", name: "מם", word: "מטריה", prompt: "איזו מילה מתחילה ב-מ?" },
  { letter: "נ", name: "נון", word: "נר", prompt: "איזו מילה מתחילה ב-נ?" },
  { letter: "ס", name: "סמך", word: "סוס", prompt: "איזו מילה מתחילה ב-ס?" },
  { letter: "ע", name: "עין", word: "עוגה", prompt: "איזו מילה מתחילה ב-ע?" },
  { letter: "פ", name: "פה", word: "פרח", prompt: "איזו מילה מתחילה ב-פ?" },
  { letter: "צ", name: "צדי", word: "צב", prompt: "איזו מילה מתחילה ב-צ?" },
  { letter: "ק", name: "קוף", word: "קוף", prompt: "איזו מילה מתחילה ב-ק?" },
  { letter: "ר", name: "ריש", word: "רימון", prompt: "איזו מילה מתחילה ב-ר?" },
  { letter: "ש", name: "שין", word: "שמש", prompt: "איזו מילה מתחילה ב-ש?" },
  { letter: "ת", name: "תו", word: "תוף", prompt: "איזו מילה מתחילה ב-ת?" },
];

letters.forEach((item) => {
  item.audio = `./audio/${item.letter}.mp3`;
});

const celebratoryMessages = [
  "כל הכבוד, מצאתם את אות היום!",
  "איזה יופי, האות שמחה שבאתם לחגוג איתה!",
  "אלופים, פגעתם בדיוק באות הנכונה!",
  "נהדר, אפשר כבר לזרוק קונפטי באוויר!",
];

const encouragementMessages = [
  "כמעט. ננסה שוב ונקשיב טוב לאות של היום.",
  "זו לא האות שחוגגת היום. מחפשים את אות היום.",
  "לא נורא, טעות אחת ולומדים ממנה.",
];

const state = {
  score: 0,
  streak: 0,
  answeredMain: false,
  answeredBonus: false,
  currentLetter: null,
  audioContext: null,
  availableVoices: [],
  activeLetterAudio: null,
};

const dailyLetterEl = document.querySelector("#daily-letter");
const badgeLetterEl = document.querySelector("#badge-letter");
const badgeWordEl = document.querySelector("#badge-word");
const dailyMessageEl = document.querySelector("#daily-message");
const challengeInstructionEl = document.querySelector("#challenge-instruction");
const feedbackBannerEl = document.querySelector("#feedback-banner");
const letterGridEl = document.querySelector("#letter-grid");
const scoreValueEl = document.querySelector("#score-value");
const streakValueEl = document.querySelector("#streak-value");
const bonusQuestionEl = document.querySelector("#bonus-question");
const bonusOptionsEl = document.querySelector("#bonus-options");
const newRoundButton = document.querySelector("#new-round-button");
const hearLetterButton = document.querySelector("#hear-letter-button");
const soundCardButton = document.querySelector("#sound-card-button");
const soundCardLetter = document.querySelector("#sound-card-letter");
const soundStatusEl = document.querySelector("#sound-status");
const confettiLayer = document.querySelector("#confetti-layer");
const challengeTitleEl = document.querySelector("#challenge-title");

const getSeededIndex = () => {
  const now = new Date();
  const seed = `${now.getFullYear()}-${now.getMonth() + 1}-${now.getDate()}`;
  return Array.from(seed).reduce((sum, char) => sum + char.charCodeAt(0), 0) % letters.length;
};

const getRandomItem = (items) => items[Math.floor(Math.random() * items.length)];

const shuffle = (items) => {
  const cloned = [...items];

  for (let index = cloned.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(Math.random() * (index + 1));
    [cloned[index], cloned[swapIndex]] = [cloned[swapIndex], cloned[index]];
  }

  return cloned;
};

const ensureAudioContext = () => {
  if (!state.audioContext) {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;

    if (!AudioContextClass) {
      return null;
    }

    state.audioContext = new AudioContextClass();
  }

  if (state.audioContext.state === "suspended") {
    state.audioContext.resume();
  }

  return state.audioContext;
};

const updateVoices = () => {
  if (!("speechSynthesis" in window)) {
    state.availableVoices = [];
    return;
  }

  state.availableVoices = window.speechSynthesis.getVoices();
};

const playTone = ({ frequency, duration, type, gainStart, gainEnd }) => {
  const context = ensureAudioContext();

  if (!context) {
    return;
  }

  const oscillator = context.createOscillator();
  const gainNode = context.createGain();
  const startTime = context.currentTime;

  oscillator.type = type;
  oscillator.frequency.setValueAtTime(frequency, startTime);
  gainNode.gain.setValueAtTime(gainStart, startTime);
  gainNode.gain.exponentialRampToValueAtTime(gainEnd, startTime + duration);

  oscillator.connect(gainNode);
  gainNode.connect(context.destination);
  oscillator.start(startTime);
  oscillator.stop(startTime + duration);
};

const playSuccessSound = () => {
  playTone({ frequency: 523.25, duration: 0.08, type: "sine", gainStart: 0.001, gainEnd: 0.1 });
  setTimeout(() => {
    playTone({ frequency: 659.25, duration: 0.12, type: "triangle", gainStart: 0.001, gainEnd: 0.12 });
  }, 70);
  setTimeout(() => {
    playTone({ frequency: 783.99, duration: 0.18, type: "triangle", gainStart: 0.001, gainEnd: 0.14 });
  }, 150);
  setTimeout(() => {
    playTone({ frequency: 1046.5, duration: 0.22, type: "sine", gainStart: 0.001, gainEnd: 0.16 });
  }, 240);
};

const playErrorSound = () => {
  playTone({ frequency: 320, duration: 0.22, type: "sawtooth", gainStart: 0.001, gainEnd: 0.11 });
  setTimeout(() => {
    playTone({ frequency: 280, duration: 0.2, type: "sawtooth", gainStart: 0.02, gainEnd: 0.001 });
  }, 120);
  setTimeout(() => {
    playTone({ frequency: 240, duration: 0.32, type: "triangle", gainStart: 0.018, gainEnd: 0.001 });
  }, 210);
};

const setFeedback = (message, variant) => {
  feedbackBannerEl.textContent = message;
  feedbackBannerEl.classList.remove("success", "error");

  if (variant) {
    feedbackBannerEl.classList.add(variant);
  }
};

const setSoundStatus = (message, isActive = false) => {
  soundStatusEl.textContent = message;
  soundStatusEl.classList.toggle("active", isActive);
};

const setSpeakingState = (isSpeaking) => {
  hearLetterButton.classList.toggle("is-speaking", isSpeaking);
  soundCardButton.classList.toggle("is-speaking", isSpeaking);
  hearLetterButton.setAttribute("aria-pressed", String(isSpeaking));
  soundCardButton.setAttribute("aria-pressed", String(isSpeaking));
};

const stopLetterAudio = () => {
  if (!state.activeLetterAudio) {
    return;
  }

  state.activeLetterAudio.pause();
  state.activeLetterAudio.currentTime = 0;
  state.activeLetterAudio = null;
};

const playRecordedLetter = () => {
  if (!state.currentLetter?.audio) {
    return false;
  }

  stopLetterAudio();

  const audio = new Audio(state.currentLetter.audio);
  state.activeLetterAudio = audio;
  audio.preload = "auto";

  audio.addEventListener("play", () => {
    setFeedback(`מקשיבים לאות ${state.currentLetter.name}`, "success");
    setSoundStatus(`עכשיו שומעים: ${state.currentLetter.name}`, true);
  });

  audio.addEventListener("ended", () => {
    setSpeakingState(false);
    setSoundStatus(`אפשר ללחוץ שוב ולשמוע את ${state.currentLetter.name}`, false);
    state.activeLetterAudio = null;
  });

  audio.addEventListener("error", () => {
    state.activeLetterAudio = null;
    playSpeechFallback();
  });

  audio.play().catch(() => {
    state.activeLetterAudio = null;
    playSpeechFallback();
  });

  return true;
};

const playSpeechFallback = () => {
  const phrase = `האות ${state.currentLetter.name}. ${state.currentLetter.letter} כמו ${state.currentLetter.word}`;
  const speechSupported = "speechSynthesis" in window && typeof SpeechSynthesisUtterance !== "undefined";

  if (!speechSupported) {
    setSpeakingState(false);
    setSoundStatus("אין כרגע קובץ קול, והדפדפן הזה גם לא תומך בהקראה.", false);
    setFeedback("כדי שזה יעבוד בחינם ובטוח, נוסיף קבצי קול פשוטים לכל אות.", "error");
    return;
  }

  updateVoices();

  const speakPhrase = (voice) => {
    const utterance = new SpeechSynthesisUtterance(phrase);

    if (voice) {
      utterance.voice = voice;
      utterance.lang = voice.lang || "he-IL";
    } else {
      utterance.lang = "he-IL";
    }

    utterance.rate = 0.82;
    utterance.pitch = 1.1;
    utterance.volume = 1;
    utterance.onstart = () => {
      setFeedback(`מקשיבים לאות ${state.currentLetter.name}`, "success");
      setSoundStatus(`עכשיו שומעים: ${state.currentLetter.name}`, true);
    };
    utterance.onend = () => {
      setSpeakingState(false);
      setSoundStatus(`אפשר ללחוץ שוב ולשמוע את ${state.currentLetter.name}`, false);
    };
    utterance.onerror = () => {
      setSpeakingState(false);
      setSoundStatus("הלחיצה נקלטה, אבל אין כרגע קול מוכן לאות הזאת.", false);
      setFeedback("הכפתור עובד. כדי לקבל שמע חינמי ואמין נוסיף קבצי mp3 קצרים לכל אות.", "error");
    };

    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(utterance);
  };

  const hebrewVoice =
    state.availableVoices.find((voice) => voice.lang === "he-IL") ||
    state.availableVoices.find((voice) => voice.lang?.startsWith("he")) ||
    state.availableVoices[0];

  speakPhrase(hebrewVoice);
};

const speakCurrentLetter = () => {
  if (!state.currentLetter) {
    return;
  }

  setSpeakingState(true);
  setSoundStatus(`מנסים להשמיע את האות ${state.currentLetter.name}`, true);
  setFeedback(`לחצנו על האות ${state.currentLetter.name}. רגע, מנסים להשמיע...`, "success");
  playRecordedLetter();
};

const updateScoreboard = () => {
  scoreValueEl.textContent = String(state.score);
  streakValueEl.textContent = String(state.streak);
};

const burstConfetti = () => {
  const colors = ["#ff8a3d", "#ff5f6d", "#3bc7b8", "#ffd447", "#7a9cff", "#ff94c2", "#6edc8f"];
  const shapes = ["default", "ribbon", "dot", "tilted"];

  Array.from({ length: 46 }).forEach((_, index) => {
    const piece = document.createElement("span");
    piece.className = "confetti-piece";
    piece.style.background = colors[index % colors.length];
    const shape = shapes[Math.floor(Math.random() * shapes.length)];

    if (shape !== "default") {
      piece.classList.add(shape);
    }

    const angle = (Math.PI * 2 * index) / 46 + (Math.random() * 0.55 - 0.28);
    const distance = 120 + Math.random() * 250;
    const verticalLift = 0.6 + Math.random() * 0.55;
    const x = Math.cos(angle) * distance;
    const y = Math.sin(angle) * distance * verticalLift;
    const width = 10 + Math.random() * 10;
    const height = shape === "ribbon" ? 28 + Math.random() * 20 : 12 + Math.random() * 14;

    piece.style.setProperty("--burst-x", `${x}px`);
    piece.style.setProperty("--burst-y", `${y}px`);
    piece.style.setProperty("--burst-rotate", `${220 + Math.random() * 540}deg`);
    piece.style.setProperty("--burst-duration", `${1050 + Math.random() * 780}ms`);
    piece.style.setProperty("--flutter-duration", `${680 + Math.random() * 620}ms`);
    piece.style.setProperty("--piece-width", `${width}px`);
    piece.style.setProperty("--piece-height", `${height}px`);
    piece.style.setProperty("--piece-radius", `${4 + Math.random() * 8}px`);
    piece.style.setProperty("--piece-skew-x", `${Math.random() * 16 - 8}deg`);
    piece.style.setProperty("--piece-skew-y", `${Math.random() * 12 - 6}deg`);
    piece.style.zIndex = String(2 + Math.floor(Math.random() * 4));
    confettiLayer.appendChild(piece);

    window.setTimeout(() => {
      piece.classList.add("is-settled");
    }, 1500 + Math.random() * 350);

    window.setTimeout(() => {
      piece.remove();
    }, 4600 + Math.random() * 1200);
  });
};

const showWrongFlash = () => {
  feedbackBannerEl.classList.add("screen-flash");
  window.setTimeout(() => feedbackBannerEl.classList.remove("screen-flash"), 340);
};

const buildBonusOptions = () => {
  const wrongWords = shuffle(
    letters
      .filter((item) => item.letter !== state.currentLetter.letter)
      .map((item) => item.word)
  ).slice(0, 2);

  const options = shuffle([state.currentLetter.word, ...wrongWords]);
  bonusQuestionEl.textContent = state.currentLetter.prompt;
  bonusOptionsEl.innerHTML = "";

  options.forEach((word) => {
    const optionButton = document.createElement("button");
    optionButton.type = "button";
    optionButton.className = "bonus-option";
    optionButton.textContent = word;

    optionButton.addEventListener("click", () => {
      if (state.answeredBonus) {
        return;
      }

      const isCorrect = word === state.currentLetter.word;
      state.answeredBonus = true;

      if (isCorrect) {
        optionButton.classList.add("correct");
        state.score += 2;
        playSuccessSound();
        setFeedback(`נכון מאוד. ${word} מתחילה ב-${state.currentLetter.letter}!`, "success");
      } else {
        optionButton.classList.add("wrong");
        state.streak = 0;
        playErrorSound();
        setFeedback(`כמעט. התשובה הנכונה היא ${state.currentLetter.word}.`, "error");

        [...bonusOptionsEl.children].forEach((button) => {
          if (button.textContent === state.currentLetter.word) {
            button.classList.add("correct");
          }
        });
      }

      [...bonusOptionsEl.children].forEach((button) => {
        button.disabled = true;
      });

      updateScoreboard();
    });

    bonusOptionsEl.appendChild(optionButton);
  });
};

const buildLetterGrid = () => {
  const wrongLetters = shuffle(
    letters
      .filter((item) => item.letter !== state.currentLetter.letter)
      .map((item) => item.letter)
  ).slice(0, 5);

  const options = shuffle([state.currentLetter.letter, ...wrongLetters]);
  letterGridEl.innerHTML = "";

  const positions = window.innerWidth <= 640
    ? [
        { top: "8%", right: "8%", rotation: "-9deg" },
        { top: "6%", right: "50%", rotation: "8deg" },
        { top: "31%", right: "4%", rotation: "6deg" },
        { top: "32%", right: "49%", rotation: "-11deg" },
        { top: "60%", right: "11%", rotation: "10deg" },
        { top: "61%", right: "48%", rotation: "-7deg" },
      ]
    : [
        { top: "8%", right: "5%", rotation: "-8deg" },
        { top: "5%", right: "35%", rotation: "7deg" },
        { top: "9%", right: "67%", rotation: "-5deg" },
        { top: "46%", right: "8%", rotation: "9deg" },
        { top: "40%", right: "38%", rotation: "-10deg" },
        { top: "46%", right: "68%", rotation: "6deg" },
      ];

  options.forEach((letter, index) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "letter-button";
    button.textContent = letter;
    button.style.top = positions[index].top;
    button.style.right = positions[index].right;
    button.style.setProperty("--card-rotation", positions[index].rotation);

    button.addEventListener("click", () => {
      if (state.answeredMain) {
        return;
      }

      const isCorrect = letter === state.currentLetter.letter;

      if (isCorrect) {
        state.answeredMain = true;
        state.score += 5;
        state.streak += 1;
        button.classList.add("is-correct", "is-revealed");
        setFeedback(getRandomItem(celebratoryMessages), "success");
        playSuccessSound();
        burstConfetti();

        [...letterGridEl.children].forEach((tile) => {
          tile.disabled = true;
          if (tile.textContent === state.currentLetter.letter) {
            tile.classList.add("is-revealed");
          }
        });
      } else {
        state.streak = 0;
        button.classList.add("is-wrong");
        setFeedback(getRandomItem(encouragementMessages), "error");
        playErrorSound();
        showWrongFlash();
        window.setTimeout(() => button.classList.remove("is-wrong"), 520);
      }

      updateScoreboard();
    });

    letterGridEl.appendChild(button);
  });
};

const renderRound = ({ useDailyLetter = false } = {}) => {
  const dailyIndex = getSeededIndex();
  const selectedIndex = useDailyLetter ? dailyIndex : Math.floor(Math.random() * letters.length);
  state.currentLetter = letters[selectedIndex];
  state.answeredMain = false;
  state.answeredBonus = false;
  stopLetterAudio();

  dailyLetterEl.textContent = state.currentLetter.letter;
  badgeLetterEl.textContent = state.currentLetter.letter;
  badgeWordEl.textContent = `${state.currentLetter.letter} כמו ${state.currentLetter.word}`;
  soundCardLetter.textContent = state.currentLetter.letter;
  dailyMessageEl.textContent = `היום חוגגים את האות ${state.currentLetter.letter}. מוכנים למצוא אותה ולענות על שאלה קטנה?`;
  challengeTitleEl.textContent = `מצאו את האות ${state.currentLetter.letter}`;
  challengeInstructionEl.textContent = `לחצו על האות ${state.currentLetter.letter} מתוך הלוח.`;

  setFeedback("בואו נתחיל. מי מזהה את אות היום?", "");
  setSoundStatus(`לחצו כדי לשמוע את האות ${state.currentLetter.name}`, false);
  setSpeakingState(false);
  buildLetterGrid();
  buildBonusOptions();
  updateScoreboard();
};

const handleHearLetter = () => {
  speakCurrentLetter();
  playTone({ frequency: 440, duration: 0.1, type: "sine", gainStart: 0.001, gainEnd: 0.08 });
};

newRoundButton.addEventListener("click", () => renderRound());
hearLetterButton.addEventListener("click", handleHearLetter);
soundCardButton.addEventListener("click", handleHearLetter);

if ("speechSynthesis" in window) {
  updateVoices();
  window.speechSynthesis.onvoiceschanged = updateVoices;
}

renderRound({ useDailyLetter: true });
