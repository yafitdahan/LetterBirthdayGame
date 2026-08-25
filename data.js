(function () {
  const LEVELS = [
    { id: "meet", number: 1, title: "מכירים את האות", short: "מכירים", icon: "👋", description: "רואים, שומעים וזוכרים", xp: 20 },
    { id: "balloons", number: 2, title: "מוצאים את האות", short: "מוצאים", icon: "🎈", description: "מוצאים א׳ בין אותיות", xp: 25 },
    { id: "gifts", number: 3, title: "מה מתחיל באות?", short: "מילים", icon: "🎁", description: "אוספים מילים של א׳", xp: 30 },
    { id: "listening", number: 4, title: "שומעים ומזהים", short: "שומעים", icon: "🔊", description: "מקשיבים ובוחרים", xp: 30 },
    { id: "tracing", number: 5, title: "כותבים את האות", short: "כותבים", icon: "✍️", description: "עוברים על המסלול", xp: 35 },
    { id: "hidden", number: 6, title: "אתגר החיפוש", short: "מחפשים", icon: "🔎", description: "מוצאים מילים בחדר", xp: 40 },
    { id: "challenge", number: 7, title: "מבחן יום ההולדת", short: "המבחן", icon: "🎂", description: "אתגר מסכם בלי רמזים", xp: 60 },
  ];

  const LETTERS = "אבגדהוזחטיכלמנסעפצקרשת".split("");

  const LETTER_DATA = {
    א: {
      letter: "א",
      letterName: "אָלֶף",
      phoneme: "אַ",
      difficulty: 1,
      words: [
        { id: "watermelon", word: "אבטיח", icon: "🍉", startsWithLetter: true },
        { id: "lion", word: "אריה", icon: "🦁", startsWithLetter: true },
        { id: "car", word: "אוטו", icon: "🚗", startsWithLetter: true },
        { id: "bike", word: "אופניים", icon: "🚲", startsWithLetter: true },
        { id: "chick", word: "אפרוח", icon: "🐥", startsWithLetter: true },
      ],
      distractors: [
        { word: "בננה", icon: "🍌", startsWithLetter: false },
        { word: "כלב", icon: "🐶", startsWithLetter: false },
        { word: "דג", icon: "🐟", startsWithLetter: false },
      ],
      audio: {
        name: { file: "./audio/א.mp3", fallback: "אָלֶף" },
        sound: { file: null, fallback: "אַ" },
        words: {
          אבטיח: { file: null, fallback: "אבטיח" },
          אריה: { file: null, fallback: "אריה" },
          אוטו: { file: null, fallback: "אוטו" },
          אופניים: { file: null, fallback: "אופניים" },
          אפרוח: { file: null, fallback: "אפרוח" },
        },
        instructions: {
          meet: { file: null, fallback: "הכירו את האות אָלֶף. לחצו ושמעו את השם ואת הצליל שלה" },
          balloons: { file: null, fallback: "לחצו רק על בלונים עם האות אָלֶף" },
          gifts: { file: null, fallback: "בחרו דברים שמתחילים באות אָלֶף" },
          listening: { file: null, fallback: "הקשיבו ובחרו את האות המתאימה" },
          tracing: { file: null, fallback: "עברו עם האצבע על הקווים של האות אָלֶף" },
          hidden: { file: null, fallback: "מצאו בחדר דברים שמתחילים באות אָלֶף" },
          challenge: { file: null, fallback: "זה מבחן יום ההולדת. ענו בלי רמזים" },
        },
      },
      rewards: ["sticker-aleph", "hat-crown", "cake-pink", "balloons-sunshine"],
      levels: LEVELS,
    },
  };

  const REWARDS = [
    { id: "sticker-aleph", type: "מדבקה", title: "מדבקת א׳", icon: "🌟", unlockAt: 1 },
    { id: "hat-crown", type: "כובע", title: "כתר יום הולדת", icon: "👑", unlockAt: 2 },
    { id: "cake-pink", type: "עוגה", title: "עוגת תות", icon: "🎂", unlockAt: 4 },
    { id: "balloons-sunshine", type: "בלונים", title: "זר שמש", icon: "🎈", unlockAt: 6 },
    { id: "background-party", type: "רקע", title: "חדר מסיבה", icon: "🎊", unlockAt: 7 },
  ];

  const AVATARS = [
    { id: "lion", icon: "🦁", label: "אריה אמיץ", color: "#ffb443" },
    { id: "unicorn", icon: "🦄", label: "חד קרן קסום", color: "#f991c7" },
    { id: "fox", icon: "🦊", label: "שועל סקרן", color: "#ff8555" },
    { id: "panda", icon: "🐼", label: "פנדה חמודה", color: "#71c8b2" },
    { id: "chick", icon: "🐥", label: "אפרוח שמח", color: "#ffd94e" },
    { id: "koala", icon: "🐨", label: "קואלה רגועה", color: "#8ba8d9" },
  ];

  window.GameData = { LEVELS, LETTERS, LETTER_DATA, REWARDS, AVATARS };
})();
