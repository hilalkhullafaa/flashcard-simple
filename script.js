// --- VARIABLES ---
let currentDeck = [];
let currentIndex = 0;
let isShuffled = false;
let originalDeck = [];
let currentChapterId = 1;
let learnedData = JSON.parse(localStorage.getItem("minna_learned")) || {};
let quizQuestions = [];
let quizIndex = 0;
let quizScore = 0;

// --- INITIALIZATION ---
window.onload = function () {
  generateSidebar();
  loadChapter(1);
  updateGlobalStats(); // Hitung total saat aplikasi dibuka
};

// --- GLOBAL STATS LOGIC (BARU) ---
function updateGlobalStats() {
  let totalGlobalWords = 0;
  let totalLearnedWords = 0;

  // Loop semua bab (1-25)
  for (let i = 1; i <= 25; i++) {
    // Hitung total kata di database
    if (database[i]) {
      totalGlobalWords += database[i].length;

      // Hitung yang sudah diingat di bab ini
      if (learnedData[i]) {
        totalLearnedWords += learnedData[i].length;
      }
    }
  }

  // Update Teks (Misal: 150 / 800)
  document.getElementById("headerGlobalCount").textContent =
    `${totalLearnedWords} / ${totalGlobalWords}`;

  // Update Progress Bar Header
  const percentage =
    totalGlobalWords > 0
      ? Math.round((totalLearnedWords / totalGlobalWords) * 100)
      : 0;
  document.getElementById("headerProgressBar").style.width = `${percentage}%`;
}

// --- SIDEBAR & NAVIGASI LOGIC ---

function generateSidebar() {
  const listContainer = document.getElementById("chapterList");
  listContainer.innerHTML = "";

  for (let i = 1; i <= 25; i++) {
    const li = document.createElement("li");
    const btn = document.createElement("button");
    btn.className = "chapter-btn";
    btn.id = `chapBtn-${i}`;

    let totalWords = 0;
    let learnedCount = 0;

    if (typeof database !== "undefined" && database[i]) {
      totalWords = database[i].length;
      if (learnedData[i]) {
        learnedCount = learnedData[i].length;
      }
    }

    btn.innerHTML = `
            <span>Bab ${i}</span>
            <span class="chapter-count" id="chapCount-${i}">${learnedCount}/${totalWords}</span>
        `;

    btn.onclick = () => {
      loadChapter(i);
      if (window.innerWidth <= 768) {
        toggleSidebar();
      }
    };
    li.appendChild(btn);
    listContainer.appendChild(li);
  }
}

function toggleSidebar() {
  const sidebar = document.getElementById("sidebar");
  const overlay = document.getElementById("overlay");
  sidebar.classList.toggle("active");
  overlay.classList.toggle("active");
}

function loadChapter(bab) {
  currentChapterId = bab;
  document.getElementById("headerTitle").textContent = `BAB ${bab}`;

  document
    .querySelectorAll(".chapter-btn")
    .forEach((b) => b.classList.remove("active"));
  const activeBtn = document.getElementById(`chapBtn-${bab}`);
  if (activeBtn) activeBtn.classList.add("active");

  if (typeof database !== "undefined" && database[bab]) {
    originalDeck = [...database[bab]];
  } else {
    originalDeck = [
      { kanji: "No Data", kana: "-", romaji: "-", meaning: "Belum ada data" },
    ];
  }

  currentDeck = [...originalDeck];
  currentIndex = 0;

  if (isShuffled) shuffleDeck();

  resetCardSide();
  updateUI();
  updateProgressUI();
}

// --- CORE FLASHCARD LOGIC ---

function updateUI() {
  const item = currentDeck[currentIndex];
  const realIndex = originalDeck.indexOf(item);

  document.getElementById("kanjiText").textContent = item.kanji;
  document.getElementById("kanaText").textContent = item.kana;
  document.getElementById("meaningText").textContent = item.meaning;
  document.getElementById("romajiText").textContent = item.romaji;

  const isLearned = checkLearnedStatus(currentChapterId, realIndex);
  updateLearnedButton(isLearned);
}

function checkLearnedStatus(chapter, index) {
  if (!learnedData[chapter]) return false;
  return learnedData[chapter].includes(index);
}

function toggleRemember() {
  const item = currentDeck[currentIndex];
  const realIndex = originalDeck.indexOf(item);

  if (!learnedData[currentChapterId]) learnedData[currentChapterId] = [];
  const learnedList = learnedData[currentChapterId];
  const position = learnedList.indexOf(realIndex);

  if (position === -1) {
    learnedList.push(realIndex);
  } else {
    learnedList.splice(position, 1);
  }

  localStorage.setItem("minna_learned", JSON.stringify(learnedData));

  // Update semua UI yang terkait
  updateLearnedButton(position === -1);
  updateProgressUI(); // Progress bar Bab
  updateSidebarCount(currentChapterId); // Angka di Sidebar
  updateGlobalStats(); // Progress bar Header (Global)
}

function updateSidebarCount(bab) {
  const countElement = document.getElementById(`chapCount-${bab}`);
  if (countElement && database[bab]) {
    const total = database[bab].length;
    const learned = learnedData[bab] ? learnedData[bab].length : 0;
    countElement.textContent = `${learned}/${total}`;
  }
}

function updateLearnedButton(isLearned) {
  const btn = document.getElementById("btnMark");
  const badge = document.getElementById("statusBadge");
  if (isLearned) {
    btn.textContent = "✅ Sudah Ingat";
    btn.classList.add("active");
    badge.style.display = "block";
  } else {
    btn.textContent = "Tandai Ingat";
    btn.classList.remove("active");
    badge.style.display = "none";
  }
}

function updateProgressUI() {
  const totalWords = originalDeck.length;
  const learnedCount = learnedData[currentChapterId]
    ? learnedData[currentChapterId].length
    : 0;
  const percentage =
    totalWords > 0 ? Math.round((learnedCount / totalWords) * 100) : 0;

  document.getElementById("progressText").textContent =
    `${learnedCount} / ${totalWords} Diingat`;
  document.getElementById("percentageText").textContent = `${percentage}%`;
  document.getElementById("progressBar").style.width = `${percentage}%`;
}

// --- NAVIGASI KARTU ---
const card = document.querySelector(".card");
function flipCard() {
  card.classList.toggle("is-flipped");
}
function resetCardSide() {
  card.classList.remove("is-flipped");
}

function nextCard() {
  resetCardSide();
  setTimeout(() => {
    if (currentIndex < currentDeck.length - 1) currentIndex++;
    else currentIndex = 0;
    updateUI();
  }, 200);
}

function prevCard() {
  resetCardSide();
  setTimeout(() => {
    if (currentIndex > 0) currentIndex--;
    else currentIndex = currentDeck.length - 1;
    updateUI();
  }, 200);
}

function toggleShuffle() {
  isShuffled = !isShuffled;
  const btn = document.querySelector(".btn-shuffle");
  if (isShuffled) {
    btn.textContent = "🔀 Acak: ON";
    btn.style.background = "#e67e22";
    shuffleDeck();
  } else {
    btn.textContent = "🔀 Acak Kartu";
    btn.style.background = "#f39c12";
    currentDeck = [...originalDeck];
  }
  currentIndex = 0;
  resetCardSide();
  updateUI();
}

function shuffleDeck() {
  for (let i = currentDeck.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [currentDeck[i], currentDeck[j]] = [currentDeck[j], currentDeck[i]];
  }
}

// --- QUIZ LOGIC (Hiragana/Katakana Version) ---
function startQuiz() {
  let pool = [...originalDeck];
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  quizQuestions = pool.slice(0, 10);
  quizIndex = 0;
  quizScore = 0;
  document.getElementById("flashcard-mode").style.display = "none";
  document.getElementById("quiz-mode").style.display = "block";
  renderQuizQuestion();
}

function stopQuiz() {
  document.getElementById("quiz-mode").style.display = "none";
  document.getElementById("flashcard-mode").style.display = "block";
  resetCardSide();
}

function renderQuizQuestion() {
  if (quizIndex >= quizQuestions.length) {
    finishQuiz();
    return;
  }
  const question = quizQuestions[quizIndex];
  const correctMeaning = question.meaning;

  document.getElementById("quizQuestionCount").textContent =
    `Soal ${quizIndex + 1}/${quizQuestions.length}`;
  document.getElementById("quizScore").textContent = `Skor: ${quizScore}`;
  document.getElementById("quizQuestionText").textContent = question.kana;
  document.getElementById("quizFeedback").textContent = "";

  let options = [correctMeaning];
  let distractors = originalDeck.filter((w) => w.meaning !== correctMeaning);
  for (let i = distractors.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [distractors[i], distractors[j]] = [distractors[j], distractors[i]];
  }
  distractors.slice(0, 3).forEach((d) => options.push(d.meaning));
  options.sort(() => Math.random() - 0.5);

  const optionsContainer = document.getElementById("quizOptions");
  optionsContainer.innerHTML = "";
  options.forEach((opt) => {
    const btn = document.createElement("button");
    btn.className = "option-btn";
    btn.textContent = opt;
    btn.onclick = () => checkAnswer(btn, opt, correctMeaning);
    optionsContainer.appendChild(btn);
  });
}

function checkAnswer(btn, selected, correct) {
  const buttons = document.querySelectorAll(".option-btn");
  buttons.forEach((b) => (b.disabled = true));

  if (selected === correct) {
    btn.classList.add("correct");
    quizScore += 10;
    document.getElementById("quizFeedback").textContent = "Benar! 🎉";
    document.getElementById("quizFeedback").style.color = "green";
  } else {
    btn.classList.add("wrong");
    buttons.forEach((b) => {
      if (b.textContent === correct) b.classList.add("correct");
    });
    document.getElementById("quizFeedback").textContent = "Salah!";
    document.getElementById("quizFeedback").style.color = "red";
  }
  setTimeout(() => {
    quizIndex++;
    renderQuizQuestion();
  }, 1200);
}

function finishQuiz() {
  const container = document.getElementById("quiz-mode");
  container.innerHTML = `
        <div class="quiz-card">
            <h2>Kuis Selesai!</h2>
            <p style="font-size: 3rem; margin: 20px 0; font-weight:bold; color:var(--primary);">${quizScore}</p>
            <p>Nilai Kamu</p>
            <button class="btn-quiz-start" onclick="location.reload()">Main Lagi / Kembali</button>
        </div>
    `;
}
