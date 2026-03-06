const LESSON_BANK = [
  {
    id: 1,
    arabic: "رَبّ",
    translit: "Rabb",
    question: "Makna paling dekat kata ini adalah...",
    answer: "Tuhan/Pemelihara",
    options: ["Tuhan/Pemelihara", "Malaikat", "Jalan"],
    mnemonic: "Bayangkan Allah yang merawat setiap detail hidupmu: itulah Rabb.",
    mode: "mcq"
  },
  {
    id: 2,
    arabic: "فِي",
    translit: "fii",
    question: "Partikel ini paling sering berarti...",
    answer: "di dalam",
    options: ["di dalam", "sebelum", "menuju"],
    mnemonic: "Fii terdengar seperti 'fill in' = masuk ke dalam.",
    mode: "mcq"
  },
  {
    id: 3,
    arabic: "هُدًى",
    translit: "hudan",
    question: "Isi jawaban untuk arti kata ini:",
    answer: "petunjuk",
    options: [],
    mnemonic: "Huda itu seperti peta menyala di jalan gelap.",
    mode: "typing"
  },
  {
    id: 4,
    arabic: "مَا",
    translit: "maa",
    question: "Kata tanya ini bermakna...",
    answer: "apa",
    options: ["apa", "siapa", "mengapa"],
    mnemonic: "Maa dipakai saat bertanya: 'Apa itu?'.",
    mode: "mcq"
  },
  {
    id: 5,
    arabic: "مِن",
    translit: "min",
    question: "Partikel ini sering berarti...",
    answer: "dari",
    options: ["dari", "kepada", "atas"],
    mnemonic: "MIN = ambil satu item dari banyak item.",
    mode: "mcq"
  },
  {
    id: 6,
    arabic: "كِتَاب",
    translit: "kitaab",
    question: "Ketik arti kata berikut:",
    answer: "buku",
    options: [],
    mnemonic: "Kitaab terdengar seperti 'kitab' dalam bahasa Indonesia.",
    mode: "typing"
  }
];

const BOOSTER_TIPS = [
  "Ulangi kata Arab keras-keras 3x sebelum memilih jawaban.",
  "Tutup arti Indonesia, lalu coba recall arti dari kata Arab dulu.",
  "Bila salah, ulangi kata + mnemonik 10 detik."
];

const state = {
  queue: [...LESSON_BANK],
  wrongQueue: [],
  index: 0,
  xp: 0,
  level: 1,
  streak: Number(localStorage.getItem("lughah-streak") || 0),
  answered: 0,
  missionTarget: LESSON_BANK.length,
  active: null,
  finished: false
};

const refs = {
  streak: document.getElementById("streak"),
  xp: document.getElementById("xp"),
  level: document.getElementById("level"),
  missionTitle: document.getElementById("missionTitle"),
  missionHint: document.getElementById("missionHint"),
  progressBar: document.getElementById("progressBar"),
  modeLabel: document.getElementById("modeLabel"),
  arabicWord: document.getElementById("arabicWord"),
  translit: document.getElementById("translit"),
  question: document.getElementById("question"),
  options: document.getElementById("options"),
  inputZone: document.getElementById("inputZone"),
  typingAnswer: document.getElementById("typingAnswer"),
  submitTyping: document.getElementById("submitTyping"),
  feedback: document.getElementById("feedback"),
  boosterTip: document.getElementById("boosterTip"),
  nextBtn: document.getElementById("nextBtn"),
  reviewBtn: document.getElementById("reviewBtn"),
  resetBtn: document.getElementById("resetBtn"),
  speakBtn: document.getElementById("speakBtn"),
  themeToggle: document.getElementById("themeToggle")
};

function pickTip() {
  const idx = Math.floor(Math.random() * BOOSTER_TIPS.length);
  refs.boosterTip.textContent = `Tip: ${BOOSTER_TIPS[idx]}`;
}

function computeLevel() {
  return Math.max(1, Math.floor(state.xp / 100) + 1);
}

function updateStats() {
  state.level = computeLevel();
  refs.streak.textContent = `${state.streak} Hari`;
  refs.xp.textContent = String(state.xp);
  refs.level.textContent = String(state.level);

  const percent = Math.round((state.answered / state.missionTarget) * 100);
  refs.progressBar.style.width = `${Math.min(percent, 100)}%`;
  refs.missionHint.textContent = `Selesaikan ${state.missionTarget} latihan untuk bonus XP +25`;
}

function showCompletion() {
  refs.modeLabel.textContent = "MODE: SELESAI";
  refs.arabicWord.textContent = "🎉";
  refs.translit.textContent = "Misi tuntas";
  refs.question.textContent = "Keren! Kamu menuntaskan sesi hari ini.";
  refs.options.innerHTML = "";
  refs.inputZone.classList.add("hidden");
  refs.feedback.textContent = "Lanjut besok untuk memperpanjang streak dan naik level lebih cepat.";
  refs.nextBtn.disabled = true;
}

function disableAllAnswerInputs() {
  refs.options.querySelectorAll("button").forEach((btn) => {
    btn.disabled = true;
  });
  refs.typingAnswer.disabled = true;
  refs.submitTyping.disabled = true;
}

function setActive(item) {
  state.active = item;
  if (!item) {
    state.finished = true;
    showCompletion();
    return;
  }

  refs.modeLabel.textContent = `MODE: ${item.mode === "mcq" ? "PILIHAN GANDA" : "KETIK ARTI"}`;
  refs.arabicWord.textContent = item.arabic;
  refs.translit.textContent = item.translit;
  refs.question.textContent = item.question;
  refs.feedback.textContent = "";
  refs.nextBtn.disabled = true;
  refs.options.innerHTML = "";

  refs.typingAnswer.disabled = false;
  refs.submitTyping.disabled = false;
  refs.typingAnswer.value = "";

  if (item.mode === "mcq") {
    refs.inputZone.classList.add("hidden");
    item.options.forEach((option) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "option-btn";
      btn.textContent = option;
      btn.addEventListener("click", () => gradeAnswer(option, btn));
      refs.options.appendChild(btn);
    });
  } else {
    refs.inputZone.classList.remove("hidden");
  }

  pickTip();
  updateStats();
}

function nextQuestion(reviewMode = false) {
  if (reviewMode && state.wrongQueue.length) {
    setActive(state.wrongQueue[0]);
    return;
  }

  if (state.queue.length) {
    state.index += 1;
    setActive(state.queue.shift());
    return;
  }

  if (state.wrongQueue.length) {
    setActive(state.wrongQueue.shift());
    return;
  }

  if (!state.finished) {
    state.finished = true;
    state.streak += 1;
    state.xp += 25;
    localStorage.setItem("lughah-streak", String(state.streak));
    updateStats();
    showCompletion();
  }
}

function markOptionStates(selected, correctAnswer) {
  refs.options.querySelectorAll("button").forEach((btn) => {
    if (btn.textContent.toLowerCase() === correctAnswer.toLowerCase()) {
      btn.classList.add("correct");
    } else if (btn === selected) {
      btn.classList.add("wrong");
    }
  });
}

function alreadyQueued(itemId) {
  return state.wrongQueue.some((entry) => entry.id === itemId);
}

function gradeAnswer(value, clickedButton = null) {
  if (!state.active || state.finished) {
    return;
  }

  const normalized = value.trim().toLowerCase();
  const expected = state.active.answer.trim().toLowerCase();
  const isCorrect = normalized === expected;

  if (isCorrect) {
    state.xp += state.active.mode === "typing" ? 30 : 20;
    refs.feedback.textContent = `✅ Benar! ${state.active.mnemonic}`;
    if (clickedButton) {
      clickedButton.classList.add("correct");
    }
  } else {
    state.xp = Math.max(0, state.xp - 8);
    refs.feedback.textContent = `❌ Jawaban benar: "${state.active.answer}". ${state.active.mnemonic}`;

    if (clickedButton) {
      markOptionStates(clickedButton, state.active.answer);
    }

    if (!alreadyQueued(state.active.id)) {
      state.wrongQueue.push(state.active);
    }
  }

  state.answered += 1;
  disableAllAnswerInputs();
  refs.nextBtn.disabled = false;
  updateStats();
}

refs.submitTyping.addEventListener("click", () => {
  const typed = refs.typingAnswer.value;
  if (!typed.trim()) {
    refs.feedback.textContent = "Isi jawaban dulu ya.";
    return;
  }
  gradeAnswer(typed);
});

refs.typingAnswer.addEventListener("keydown", (event) => {
  if (event.key === "Enter") {
    event.preventDefault();
    refs.submitTyping.click();
  }
});

refs.nextBtn.addEventListener("click", () => nextQuestion(false));

refs.reviewBtn.addEventListener("click", () => {
  if (!state.wrongQueue.length) {
    refs.feedback.textContent = "Belum ada soal salah untuk direview. Lanjutkan misi utama!";
    return;
  }
  refs.feedback.textContent = "Mode review aktif: kita ulang soal yang paling menantang.";
  nextQuestion(true);
});

refs.resetBtn.addEventListener("click", () => {
  state.queue = [...LESSON_BANK];
  state.wrongQueue = [];
  state.index = 0;
  state.xp = 0;
  state.level = 1;
  state.answered = 0;
  state.finished = false;
  refs.missionTitle.textContent = "Dasar Kosakata Qur'ani";
  nextQuestion(false);
});

refs.speakBtn.addEventListener("click", () => {
  if (!state.active) {
    return;
  }
  if (!("speechSynthesis" in window)) {
    refs.feedback.textContent = "Browser ini belum mendukung fitur suara.";
    return;
  }

  const utter = new SpeechSynthesisUtterance(`${state.active.arabic}. ${state.active.translit}`);
  utter.lang = "ar-SA";
  utter.rate = 0.85;
  window.speechSynthesis.cancel();
  window.speechSynthesis.speak(utter);
});

refs.themeToggle.addEventListener("click", () => {
  document.documentElement.classList.toggle("dark");
  refs.themeToggle.textContent = document.documentElement.classList.contains("dark") ? "☀️" : "🌙";
});

nextQuestion(false);
updateStats();
