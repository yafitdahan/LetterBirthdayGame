const letters = [
  {
    letter: "א",
    name: "אלף",
    words: ["אבטיח", "אריה", "אופניים"],
    tip: "אפשר לחפש עוד משהו אדום או עגול שמתחיל באלף.",
  },
  {
    letter: "ב",
    name: "בית",
    words: ["בלון", "בננה", "בובה"],
    tip: "שווה לשאול מה מהדברים בבית מתחיל בב'.",
  },
  {
    letter: "ג",
    name: "גימל",
    words: ["גזר", "גיטרה", "גלידה"],
    tip: "אפשר למחוא כפיים בכל פעם ששומעים ג' בתחילת מילה.",
  },
  {
    letter: "ד",
    name: "דלת",
    words: ["דג", "דבש", "דובון"],
    tip: "נסו למצוא בבית שתי מילים קטנות שמתחילות בד'.",
  },
  {
    letter: "ה",
    name: "הא",
    words: ["הר", "היפו", "הליקופטר"],
    tip: "אפשר לשחק מי זוכר מילה נוספת שמתחילה בה'.",
  },
  {
    letter: "ו",
    name: "ואו",
    words: ["ורד", "וילון", "ופל"],
    tip: "חפשו יחד משהו רך או טעים שמתחיל בו'.",
  },
  {
    letter: "ז",
    name: "זין",
    words: ["זית", "זברה", "זיקוק"],
    tip: "נסו להמציא סיפור קטן עם שתי מילים שמתחילות בז'.",
  },
  {
    letter: "ח",
    name: "חית",
    words: ["חלה", "חילזון", "חצוצרה"],
    tip: "אחרי המשחק אפשר לקפוץ בכל פעם שאומרים ח'.",
  },
  {
    letter: "ט",
    name: "טית",
    words: ["טווס", "טלה", "טיל"],
    tip: "בקשו לבחור איזו מהמילים של ט' נשמעת הכי מצחיקה.",
  },
  {
    letter: "י",
    name: "יוד",
    words: ["ילד", "ים", "יונה"],
    tip: "אפשר לשאול מה כחול או עף שמתחיל בי'.",
  },
  {
    letter: "כ",
    name: "כף",
    words: ["כדור", "כתר", "כוכב"],
    tip: "חפשו חפץ עגול או נוצץ שמתחיל בכ'.",
  },
  {
    letter: "ל",
    name: "למד",
    words: ["לב", "ליצן", "לימון"],
    tip: "אפשר לשאול איזו מילה של ל' הכי מתאימה למסיבה.",
  },
  {
    letter: "מ",
    name: "מם",
    words: ["מטריה", "מלון", "מכונית"],
    tip: "נסו לצייר באוויר את מ' עם האצבע.",
  },
  {
    letter: "נ",
    name: "נון",
    words: ["נר", "נחש", "נוצה"],
    tip: "בקשו למצוא משהו רך או מאיר שמתחיל בנ'.",
  },
  {
    letter: "ס",
    name: "סמך",
    words: ["סוס", "ספר", "סירה"],
    tip: "אפשר להחליט איזו מילה של ס' הכי מהירה או הכי שקטה.",
  },
  {
    letter: "ע",
    name: "עין",
    words: ["עוגה", "עץ", "ענן"],
    tip: "אפשר לשחק מי מוצא מילה של ע' שאפשר גם לאכול וגם לראות.",
  },
  {
    letter: "פ",
    name: "פה",
    words: ["פרח", "פיל", "פטריה"],
    tip: "בקשו לבחור איזו מילה של פ' היא הכי גדולה.",
  },
  {
    letter: "צ",
    name: "צדי",
    words: ["צב", "ציפור", "צמר"],
    tip: "אחרי המשחק אפשר לחקות יחד חיה שמתחילה בצ'.",
  },
  {
    letter: "ק",
    name: "קוף",
    words: ["קוף", "קערה", "קטר"],
    tip: "שווה לחפש בבית משהו עגול שמתחיל בק'.",
  },
  {
    letter: "ר",
    name: "ריש",
    words: ["רימון", "רכבת", "רובוט"],
    tip: "אפשר לבחור איזו מילה של ר' מתאימה יותר להרפתקה.",
  },
  {
    letter: "ש",
    name: "שין",
    words: ["שמש", "שבלול", "שוקו"],
    tip: "בקשו למצוא משהו מתוק או מאיר שמתחיל בש'.",
  },
  {
    letter: "ת",
    name: "תו",
    words: ["תוף", "תות", "תיק"],
    tip: "אחרי המשחק אפשר לתופף בקצב של האות ת'.",
  },
];

letters.forEach((item) => {
  item.audio = `./audio/${item.letter}.mp3`;
});

const celebratoryMessages = [
  "כל הכבוד, מצאתם את אות היום!",
  "איזה יופי, האות שמחה שחגגתם איתה!",
  "פגיעה בול. המסיבה של האות התחילה!",
  "נהדר, זה ממש כיף למצוא את האות הנכונה!",
];

const encouragementMessages = [
  "כמעט. נקשיב שוב וננסה לבחור את האות שחוגגת.",
  "זו לא האות של היום. בואו ננסה כרטיס אחר.",
  "לא נורא, כל מסיבה מתחילה גם מניחוש קטן.",
];

const state = {
  score: 0,
  streak: 0,
  currentLetter: null,
  answeredMain: false,
  answeredWordParade: false,
  answeredBuilder: false,
  wordParadeHits: 0,
  wordParadeCorrectWords: [],
  activeLetterAudio: null,
  audioContext: null,
  availableVoices: [],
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
const newRoundButton = document.querySelector("#new-round-button");
const hearLetterButton = document.querySelector("#hear-letter-button");
const soundCardButton = document.querySelector("#sound-card-button");
const soundCardLetterEl = document.querySelector("#sound-card-letter");
const soundStatusEl = document.querySelector("#sound-status");
const confettiLayer = document.querySelector("#confetti-layer");
const challengeTitleEl = document.querySelector("#challenge-title");
const wordRibbonEl = document.querySelector("#word-ribbon");
const wordStickersEl = document.querySelector("#word-stickers");
const grownupTipEl = document.querySelector("#grownup-tip");
const wordParadeGridEl = document.querySelector("#word-parade-grid");
const wordParadeFeedbackEl = document.querySelector("#word-parade-feedback");
const wordParadeInstructionEl = document.querySelector(
  "#word-parade-instruction"
);
const builderWordEl = document.querySelector("#builder-word");
const builderOptionsEl = document.querySelector("#builder-options");
const builderFeedbackEl = document.querySelector("#builder-feedback");
const builderInstructionEl = document.querySelector("#builder-instruction");

const getSeededIndex = () => {
  const now = new Date();
  const seed = `${now.getFullYear()}-${now.getMonth() + 1}-${now.getDate()}`;

  return (
    Array.from(seed).reduce((sum, char) => sum + char.charCodeAt(0), 0) %
    letters.length
  );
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
  playTone({
    frequency: 523.25,
    duration: 0.08,
    type: "sine",
    gainStart: 0.001,
    gainEnd: 0.1,
  });
  setTimeout(() => {
    playTone({
      frequency: 659.25,
      duration: 0.12,
      type: "triangle",
      gainStart: 0.001,
      gainEnd: 0.12,
    });
  }, 70);
  setTimeout(() => {
    playTone({
      frequency: 783.99,
      duration: 0.18,
      type: "triangle",
      gainStart: 0.001,
      gainEnd: 0.14,
    });
  }, 150);
};

const playErrorSound = () => {
  playTone({
    frequency: 320,
    duration: 0.22,
    type: "sawtooth",
    gainStart: 0.001,
    gainEnd: 0.11,
  });
  setTimeout(() => {
    playTone({
      frequency: 250,
      duration: 0.24,
      type: "triangle",
      gainStart: 0.02,
      gainEnd: 0.001,
    });
  }, 120);
};

const setFeedback = (message, variant) => {
  feedbackBannerEl.textContent = message;
  feedbackBannerEl.classList.remove("success", "error");

  if (variant) {
    feedbackBannerEl.classList.add(variant);
  }
};

const setMiniFeedback = (element, message, variant) => {
  element.textContent = message;
  element.classList.remove("success", "error");

  if (variant) {
    element.classList.add(variant);
  }
};

const setSoundStatus = (message, isActive = false) => {
  soundStatusEl.textContent = message;
  soundStatusEl.classList.toggle("active", isActive);
};

const setSpeakingState = (isSpeaking) => {
  hearLetterButton.classList.toggle("is-speaking", isSpeaking);
  soundCardButton.classList.toggle("is-speaking", isSpeaking);
};

const stopLetterAudio = () => {
  if (!state.activeLetterAudio) {
    return;
  }

  state.activeLetterAudio.pause();
  state.activeLetterAudio.currentTime = 0;
};

const prepareLetterAudio = () => {
  if (!state.currentLetter?.audio) {
    state.activeLetterAudio = null;
    return;
  }

  const audio = new Audio(state.currentLetter.audio);
  audio.preload = "auto";
  audio.playsInline = true;
  audio.setAttribute("playsinline", "");
  audio.load();
  state.activeLetterAudio = audio;
};

const playSpeechFallback = () => {
  const phrase = `האות ${state.currentLetter.name}. ${state.currentLetter.letter} כמו ${state.currentLetter.words[0]}`;
  const speechSupported =
    "speechSynthesis" in window &&
    typeof SpeechSynthesisUtterance !== "undefined";

  if (!speechSupported) {
    setSpeakingState(false);
    setSoundStatus("הלחיצה נקלטה, אבל כרגע אין שמע זמין במכשיר הזה.", false);
    return;
  }

  updateVoices();

  const utterance = new SpeechSynthesisUtterance(phrase);
  const hebrewVoice =
    state.availableVoices.find((voice) => voice.lang === "he-IL") ||
    state.availableVoices.find((voice) => voice.lang?.startsWith("he")) ||
    state.availableVoices[0];

  if (hebrewVoice) {
    utterance.voice = hebrewVoice;
    utterance.lang = hebrewVoice.lang || "he-IL";
  } else {
    utterance.lang = "he-IL";
  }

  utterance.rate = 0.86;
  utterance.pitch = 1.08;
  utterance.onstart = () => {
    setSoundStatus(`עכשיו שומעים: ${state.currentLetter.name}`, true);
  };
  utterance.onend = () => {
    setSpeakingState(false);
    setSoundStatus(`אפשר ללחוץ שוב ולשמוע את ${state.currentLetter.name}`, false);
  };
  utterance.onerror = () => {
    setSpeakingState(false);
    setSoundStatus("ניסינו להשמיע, אבל למכשיר הזה לא היה קול זמין.", false);
  };

  window.speechSynthesis.cancel();
  window.speechSynthesis.speak(utterance);
};

const playRecordedLetter = () => {
  if (!state.activeLetterAudio) {
    prepareLetterAudio();
  }

  if (!state.activeLetterAudio) {
    playSpeechFallback();
    return;
  }

  const audio = state.activeLetterAudio;
  audio.currentTime = 0;

  audio.onplay = () => {
    setSoundStatus(`עכשיו שומעים: ${state.currentLetter.name}`, true);
  };
  audio.onended = () => {
    setSpeakingState(false);
    setSoundStatus(`אפשר ללחוץ שוב ולשמוע את ${state.currentLetter.name}`, false);
  };
  audio.onerror = () => {
    setSpeakingState(false);
    playSpeechFallback();
  };

  audio.play().catch(() => {
    setSpeakingState(false);
    playSpeechFallback();
  });
};

const speakCurrentLetter = () => {
  if (!state.currentLetter) {
    return;
  }

  setSpeakingState(true);
  setSoundStatus(`מקשיבים לאות ${state.currentLetter.name}`, true);
  playRecordedLetter();
};

const updateScoreboard = () => {
  scoreValueEl.textContent = String(state.score);
  streakValueEl.textContent = String(state.streak);
};

const burstConfetti = () => {
  const colors = [
    "#ff8a3d",
    "#ff5f6d",
    "#3bc7b8",
    "#ffd447",
    "#7a9cff",
    "#ff94c2",
    "#6edc8f",
  ];
  const shapes = ["default", "ribbon", "dot", "tilted"];

  Array.from({ length: 42 }).forEach((_, index) => {
    const piece = document.createElement("span");
    piece.className = "confetti-piece";
    piece.style.background = colors[index % colors.length];

    const shape = shapes[Math.floor(Math.random() * shapes.length)];

    if (shape !== "default") {
      piece.classList.add(shape);
    }

    const angle = (Math.PI * 2 * index) / 42 + (Math.random() * 0.55 - 0.28);
    const distance = 120 + Math.random() * 250;
    const x = Math.cos(angle) * distance;
    const y = Math.sin(angle) * distance * (0.6 + Math.random() * 0.55);

    piece.style.setProperty("--burst-x", `${x}px`);
    piece.style.setProperty("--burst-y", `${y}px`);
    piece.style.setProperty("--burst-rotate", `${220 + Math.random() * 540}deg`);
    piece.style.setProperty("--burst-duration", `${1050 + Math.random() * 780}ms`);
    piece.style.setProperty("--flutter-duration", `${680 + Math.random() * 620}ms`);
    confettiLayer.appendChild(piece);

    window.setTimeout(() => {
      piece.remove();
    }, 4600 + Math.random() * 1200);
  });
};

const getDistractorWords = (count) =>
  shuffle(
    letters
      .filter((item) => item.letter !== state.currentLetter.letter)
      .flatMap((item) => item.words)
  ).slice(0, count);

const getDistractorLetters = (count) =>
  shuffle(
    letters
      .filter((item) => item.letter !== state.currentLetter.letter)
      .map((item) => item.letter)
  ).slice(0, count);

const renderWordRibbon = () => {
  wordRibbonEl.innerHTML = "";

  state.currentLetter.words.forEach((word) => {
    const wordBubble = document.createElement("span");
    wordBubble.className = "ribbon-word";
    wordBubble.textContent = word;
    wordRibbonEl.appendChild(wordBubble);
  });
};

const renderWordStickers = () => {
  wordStickersEl.innerHTML = "";

  state.currentLetter.words.forEach((word) => {
    const sticker = document.createElement("span");
    sticker.className = "word-sticker";
    sticker.textContent = `${state.currentLetter.letter} • ${word}`;
    wordStickersEl.appendChild(sticker);
  });
};

const buildLetterGrid = () => {
  const wrongLetters = getDistractorLetters(5);
  const options = shuffle([state.currentLetter.letter, ...wrongLetters]);

  letterGridEl.innerHTML = "";

  const positions =
    window.innerWidth <= 640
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

        window.setTimeout(() => {
          button.classList.remove("is-wrong");
        }, 520);
      }

      updateScoreboard();
    });

    letterGridEl.appendChild(button);
  });
};

const buildWordParade = () => {
  state.answeredWordParade = false;
  state.wordParadeHits = 0;
  state.wordParadeCorrectWords = state.currentLetter.words.slice(0, 2);
  wordParadeGridEl.innerHTML = "";

  const options = shuffle([
    ...state.wordParadeCorrectWords.map((word) => ({ word, isCorrect: true })),
    ...getDistractorWords(2).map((word) => ({ word, isCorrect: false })),
  ]);

  setMiniFeedback(
    wordParadeFeedbackEl,
    `לחצו על שתי מילים שמתחילות ב-${state.currentLetter.letter}.`,
    ""
  );

  options.forEach((option) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "word-card";
    button.textContent = option.word;

    button.addEventListener("click", () => {
      if (state.answeredWordParade || button.disabled) {
        return;
      }

      if (option.isCorrect) {
        button.classList.add("correct");
        button.disabled = true;
        state.wordParadeHits += 1;
        state.score += 2;

        if (state.wordParadeHits === state.wordParadeCorrectWords.length) {
          state.answeredWordParade = true;
          state.streak += 1;
          setMiniFeedback(
            wordParadeFeedbackEl,
            "מעולה. רכבת המילים של האות יצאה לדרך!",
            "success"
          );
          playSuccessSound();
        } else {
          setMiniFeedback(
            wordParadeFeedbackEl,
            "נהדר, מצאתם מילה אחת. מחפשים עוד אחת.",
            "success"
          );
        }
      } else {
        state.answeredWordParade = true;
        state.streak = 0;
        button.classList.add("wrong");
        setMiniFeedback(
          wordParadeFeedbackEl,
          `כמעט. המילים הנכונות הן ${state.wordParadeCorrectWords.join(" ו-")}.`,
          "error"
        );
        playErrorSound();

        [...wordParadeGridEl.children].forEach((card) => {
          card.disabled = true;

          if (state.wordParadeCorrectWords.includes(card.textContent)) {
            card.classList.add("correct");
          }
        });
      }

      updateScoreboard();
    });

    wordParadeGridEl.appendChild(button);
  });
};

const buildWordBuilder = () => {
  state.answeredBuilder = false;

  const targetWord = state.currentLetter.words[2];
  const distractorLetters = getDistractorLetters(2);
  const choices = shuffle([state.currentLetter.letter, ...distractorLetters]);

  builderWordEl.innerHTML = `
    <span class="builder-blank">${state.currentLetter.letter}</span>
    <span class="builder-rest">${targetWord.slice(1)}</span>
  `;
  builderOptionsEl.innerHTML = "";

  setMiniFeedback(
    builderFeedbackEl,
    "מי תשלים את המילה ותדליק עוד נר במסיבה?",
    ""
  );

  choices.forEach((choice) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "builder-option";
    button.textContent = choice;

    button.addEventListener("click", () => {
      if (state.answeredBuilder) {
        return;
      }

      const isCorrect = choice === state.currentLetter.letter;
      state.answeredBuilder = true;

      if (isCorrect) {
        button.classList.add("correct");
        state.score += 3;
        state.streak += 1;
        setMiniFeedback(
          builderFeedbackEl,
          `נכון. המילה השלמה היא ${targetWord}.`,
          "success"
        );
        playSuccessSound();
      } else {
        button.classList.add("wrong");
        state.streak = 0;
        setMiniFeedback(
          builderFeedbackEl,
          `כמעט. האות החסרה היא ${state.currentLetter.letter}, והמילה היא ${targetWord}.`,
          "error"
        );
        playErrorSound();

        [...builderOptionsEl.children].forEach((optionButton) => {
          if (optionButton.textContent === state.currentLetter.letter) {
            optionButton.classList.add("correct");
          }
        });
      }

      [...builderOptionsEl.children].forEach((optionButton) => {
        optionButton.disabled = true;
      });

      updateScoreboard();
    });

    builderOptionsEl.appendChild(button);
  });
};

const activateModeButton = (targetId) => {
  document.querySelectorAll(".mode-button").forEach((button) => {
    button.classList.toggle("is-active", button.dataset.target === targetId);
  });
};

const attachModeButtons = () => {
  document.querySelectorAll(".mode-button").forEach((button) => {
    button.addEventListener("click", () => {
      const target = document.getElementById(button.dataset.target);

      if (!target) {
        return;
      }

      activateModeButton(button.dataset.target);
      target.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  });
};

const renderRound = ({ useDailyLetter = false } = {}) => {
  const dailyIndex = getSeededIndex();
  const selectedIndex = useDailyLetter
    ? dailyIndex
    : Math.floor(Math.random() * letters.length);

  state.currentLetter = letters[selectedIndex];
  state.answeredMain = false;
  stopLetterAudio();
  prepareLetterAudio();

  dailyLetterEl.textContent = state.currentLetter.letter;
  badgeLetterEl.textContent = state.currentLetter.letter;
  badgeWordEl.textContent = `${state.currentLetter.letter} כמו ${state.currentLetter.words[0]}`;
  soundCardLetterEl.textContent = state.currentLetter.letter;
  dailyMessageEl.textContent = `היום חוגגים את האות ${state.currentLetter.letter}. מתחילים במציאת האות ואז ממשיכים למשחקי מילים שמחים.`;
  challengeTitleEl.textContent = `מוצאים את האות ${state.currentLetter.letter}`;
  challengeInstructionEl.textContent = `לחצו על האות ${state.currentLetter.letter} מבין הכרטיסים שהתפזרו במסיבה.`;
  wordParadeInstructionEl.textContent = `לחצו על שתי מילים שמתחילות ב-${state.currentLetter.letter}.`;
  builderInstructionEl.textContent = `איזו אות חסרה בתחילת המילה? בוחרים את ${state.currentLetter.name} אם היא מתאימה.`;
  grownupTipEl.textContent = state.currentLetter.tip;

  setFeedback("בואו נתחיל. מי תמצא את אות היום ראשונה?", "");
  setSoundStatus(`לחצו כדי לשמוע את האות ${state.currentLetter.name}`, false);
  setSpeakingState(false);
  renderWordRibbon();
  renderWordStickers();
  buildLetterGrid();
  buildWordParade();
  buildWordBuilder();
  updateScoreboard();
  activateModeButton("letter-party");
};

const handleHearLetter = () => {
  speakCurrentLetter();
  playTone({
    frequency: 440,
    duration: 0.1,
    type: "sine",
    gainStart: 0.001,
    gainEnd: 0.08,
  });
};

newRoundButton.addEventListener("click", () => renderRound());
hearLetterButton.addEventListener("click", handleHearLetter);
soundCardButton.addEventListener("click", handleHearLetter);

if ("speechSynthesis" in window) {
  updateVoices();
  window.speechSynthesis.onvoiceschanged = updateVoices;
}

attachModeButtons();
renderRound({ useDailyLetter: true });
