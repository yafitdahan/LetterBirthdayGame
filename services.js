(function () {
  const USERS_KEY = "letter-birthday-users-v3";
  const SESSION_KEY = "letter-birthday-session-v3";
  const encoder = new TextEncoder();

  const readJson = (key, fallback) => {
    try {
      return JSON.parse(localStorage.getItem(key)) ?? fallback;
    } catch {
      return fallback;
    }
  };

  const writeJson = (key, value) => {
    localStorage.setItem(key, JSON.stringify(value));
  };

  const bytesToBase64 = (bytes) => btoa(String.fromCharCode(...new Uint8Array(bytes)));
  const base64ToBytes = (value) => Uint8Array.from(atob(value), (char) => char.charCodeAt(0));

  async function derivePasswordHash(password, salt) {
    const key = await crypto.subtle.importKey("raw", encoder.encode(password), "PBKDF2", false, ["deriveBits"]);
    const bits = await crypto.subtle.deriveBits(
      { name: "PBKDF2", hash: "SHA-256", salt, iterations: 150000 },
      key,
      256
    );
    return bytesToBase64(bits);
  }

  function createInitialProgress(childName, avatarId) {
    return {
      version: 3,
      profile: { childName, avatarId, createdAt: new Date().toISOString() },
      currentPlayerLevel: 1,
      xp: 0,
      totalStars: 0,
      unlockedLetters: ["א"],
      progressPerLetter: {
        א: { unlockedLevel: 1, completed: false, levels: {}, bestStars: 0 },
      },
      rewards: [],
      streak: 0,
      lastPlayedDate: null,
      activities: 0,
      totalMistakes: 0,
      helpUses: 0,
      sessions: 0,
      updatedAt: new Date().toISOString(),
    };
  }

  const AuthService = {
    isSupported() {
      return Boolean(window.crypto?.subtle && window.isSecureContext);
    },
    async register({ username, password, childName, avatarId }) {
      const normalized = username.trim().toLowerCase();
      const users = readJson(USERS_KEY, {});
      if (users[normalized]) throw new Error("שם המשתמש כבר קיים במכשיר הזה");
      const salt = crypto.getRandomValues(new Uint8Array(16));
      const passwordHash = await derivePasswordHash(password, salt);
      users[normalized] = {
        username: normalized,
        salt: bytesToBase64(salt),
        passwordHash,
        progress: createInitialProgress(childName.trim(), avatarId),
      };
      writeJson(USERS_KEY, users);
      writeJson(SESSION_KEY, { username: normalized, createdAt: Date.now() });
      return users[normalized];
    },
    async login(username, password) {
      const normalized = username.trim().toLowerCase();
      const users = readJson(USERS_KEY, {});
      const user = users[normalized];
      if (!user) throw new Error("שם המשתמש או הסיסמה אינם נכונים");
      const candidate = await derivePasswordHash(password, base64ToBytes(user.salt));
      if (candidate !== user.passwordHash) throw new Error("שם המשתמש או הסיסמה אינם נכונים");
      writeJson(SESSION_KEY, { username: normalized, createdAt: Date.now() });
      return user;
    },
    logout() {
      localStorage.removeItem(SESSION_KEY);
    },
    currentUser() {
      const session = readJson(SESSION_KEY, null);
      if (!session?.username) return null;
      return readJson(USERS_KEY, {})[session.username] || null;
    },
    updateProgress(progress) {
      const session = readJson(SESSION_KEY, null);
      if (!session?.username) return;
      const users = readJson(USERS_KEY, {});
      if (!users[session.username]) return;
      users[session.username].progress = { ...progress, updatedAt: new Date().toISOString() };
      writeJson(USERS_KEY, users);
    },
  };

  class AudioServiceClass {
    constructor() {
      this.enabled = true;
      this.activeAudio = null;
      this.voices = [];
      this.refreshVoices();
      if ("speechSynthesis" in window) window.speechSynthesis.onvoiceschanged = () => this.refreshVoices();
    }
    refreshVoices() {
      this.voices = "speechSynthesis" in window ? window.speechSynthesis.getVoices() : [];
    }
    setEnabled(value) {
      this.enabled = value;
      if (!value) this.stop();
    }
    stop() {
      this.activeAudio?.pause();
      this.activeAudio = null;
      if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    }
    async play(entry, options = {}) {
      if (!this.enabled || !entry) return false;
      this.stop();
      if (entry.file) {
        try {
          const audio = new Audio(entry.file);
          this.activeAudio = audio;
          await audio.play();
          return true;
        } catch {
          this.activeAudio = null;
        }
      }
      if (entry.fallback && "speechSynthesis" in window) {
        const utterance = new SpeechSynthesisUtterance(entry.fallback);
        utterance.lang = "he-IL";
        utterance.rate = options.rate || 0.78;
        utterance.pitch = options.pitch || 1.05;
        const hebrewVoice = this.voices.find((voice) => voice.lang.toLowerCase().startsWith("he"));
        if (hebrewVoice) utterance.voice = hebrewVoice;
        window.speechSynthesis.speak(utterance);
        return true;
      }
      return false;
    }
    letterName(letterData) { return this.play(letterData.audio.name); }
    letterSound(letterData) { return this.play(letterData.audio.sound, { rate: 0.65 }); }
    word(letterData, word) { return this.play(letterData.audio.words[word] || { fallback: word }); }
    instruction(letterData, levelId) { return this.play(letterData.audio.instructions[levelId]); }
    feedback(type) {
      const feedback = {
        excellent: { file: null, fallback: "מצוין!" },
        good: { file: null, fallback: "כל הכבוד!" },
        retry: { file: null, fallback: "כמעט. נסו שוב" },
      };
      return this.play(feedback[type]);
    }
  }

  window.GameServices = {
    AuthService,
    AudioService: new AudioServiceClass(),
    createInitialProgress,
  };
})();
