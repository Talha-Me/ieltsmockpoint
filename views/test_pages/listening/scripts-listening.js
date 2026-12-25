// ==========================================
// 1. DATA INITIALIZATION (LOCALSTORAGE + API FALLBACK)
// ==========================================
let parsedQuestionData = null;

try {
  const localData = localStorage.getItem("data");
  if (localData) {
    parsedQuestionData = JSON.parse(localData);
  }
} catch (e) {
  console.warn("LocalStorage parse warning:", e);
}

// Fallback: যদি লোকাল স্টোরেজে না থাকে, সেশন API বা URL mockID থেকে সরাসরি আনবে
async function ensureMockData() {
  const urlParams = new URLSearchParams(window.location.search);
  const explicitUrlMockId = urlParams.get("mockID") || "";
  const prevMockId = sessionStorage.getItem("currentMockId") || localStorage.getItem("currentMockId") || "";
  if (explicitUrlMockId && prevMockId && explicitUrlMockId !== prevMockId) {
    [
      "listeningIscompleted", "readingIsCompleted", "writingIsCompleted",
      "mockFinishedEarly", "listeningScore", "readingScore",
      "listeningAnswers", "readingAnswers", "listeningMistakes", "readingMistakes"
    ].forEach((k) => {
      try { sessionStorage.removeItem(k); } catch (e) {}
      try { localStorage.removeItem(k); } catch (e) {}
    });
  }
  const urlMockId = explicitUrlMockId || prevMockId || "";

  const needsListeningRefresh = !parsedQuestionData ||
    !parsedQuestionData.listening ||
    Boolean(urlMockId);

  if (needsListeningRefresh) {
    try {
      const targetUrl = urlMockId ? `/api/mockTest?mockID=${encodeURIComponent(urlMockId)}` : "/api/mockTest";
      const res = await fetch(targetUrl, { cache: "no-store" });
      if (res.ok) {
        parsedQuestionData = await res.json();
        localStorage.setItem("data", JSON.stringify(parsedQuestionData));
        if (parsedQuestionData.mockNumber) {
          sessionStorage.setItem("currentMockId", parsedQuestionData.mockNumber);
          localStorage.setItem("currentMockId", parsedQuestionData.mockNumber);
        }
      }
    } catch (err) {
      console.error("Failed to load /api/mockTest fallback:", err);
    }
  }

  if (!parsedQuestionData || !parsedQuestionData.listening) {
    console.error("Listening test data not found in session!");
    alert("Test questions could not be loaded. Please re-select the test from Mock Tests page.");
    return;
  }

  renderExam(parsedQuestionData);
}

async function userData() {
  try {
    const res = await fetch("/api/user-data");
    if (res.ok) {
      return await res.json();
    }
  } catch (e) {
    console.error(e);
  }
}

// ==========================================
// 2. GLOBAL VARIABLES
// ==========================================
let questions = [];
let instructions = [];
let mockID = "";
let officialAnswers = {};
let totalParts = 4;
let currentPart = 1;
const answerArrayUpdated = {};
const mistakes = {};
let currentAudio = null;
let retryCount = 0;

const TOTAL_QUESTIONS = 40;
let isSubmitting = false;
let examLocked = false;
let timeUpTriggered = false;
let minuteInterval = null;
let secondsInterval = null;

// ==========================================
// 3. SUBMIT & FLOW (NO INSTANT MODAL - REDIRECT TO NEXT MODULE)
// ==========================================
async function submitTest() {
  if (isSubmitting) return;
  isSubmitting = true;

  inputCheckUpdated();
  sessionStorage.setItem("listeningIscompleted", "true");
  const [scoreToSend, mistakesToSend] = findDifferences(answerArrayUpdated, officialAnswers);

  // Reading page e final preview dekhanor jonno listening result save kora hocche
  try {
    sessionStorage.setItem("listeningScore", scoreToSend);
    localStorage.setItem("listeningScore", scoreToSend);
    sessionStorage.setItem("listeningMistakes", JSON.stringify(mistakesToSend));
    localStorage.setItem("listeningMistakes", JSON.stringify(mistakesToSend));
    sessionStorage.setItem("listeningAnswers", JSON.stringify(answerArrayUpdated));
    localStorage.setItem("listeningAnswers", JSON.stringify(answerArrayUpdated));
  } catch (e) {
    console.warn("Could not store listening result:", e);
  }

  try {
    await fetch('/api/update-mock-info', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        score: scoreToSend,
        mistakes: mistakesToSend,
        mod: "listening",
        answers: answerArrayUpdated,
        testId: (typeof mockID !== "undefined" && mockID) || (typeof parsedQuestionData !== "undefined" && parsedQuestionData.mockNumber) || sessionStorage.getItem("currentMockId") || localStorage.getItem("currentMockId") || ""
      })
    });
  } catch (err) {
    console.error("Score sync error:", err);
  }

  // লিসেনিং শেষ হলে সরাসরি মক পেজে রিডাইরেক্ট করবে যাতে Reading Video চালু হয়
  window.location.href = "/mock-test";
}

// ==========================================
// 4. UI POPUPS, MODALS & SETTINGS
// ==========================================
const popupSettings = document.getElementById("popup-settings");
const popupNote = document.getElementById("popup-note");

function settingsMenu() {
  if (popupSettings) popupSettings.classList.toggle("menu-visible");
}

function closeSettings() {
  if (popupSettings) popupSettings.classList.remove("menu-visible");
  if (popupNote) popupNote.classList.remove("menu-visible");
}

function openNotes() {
  if (popupNote) popupNote.classList.toggle("menu-visible");
}

window.addEventListener("keydown", function (e) {
  if (e.key === "F3" || (e.ctrlKey && (e.key === "f" || e.key === "F"))) {
    e.preventDefault();
  }
  if (["INPUT", "TEXTAREA"].includes(document.activeElement?.tagName)) return;
  if (e.key === "ArrowRight") {
    e.preventDefault();
    navigateNext();
  } else if (e.key === "ArrowLeft") {
    e.preventDefault();
    navigatePrev();
  }
});

// Fullscreen Warning Check
const fullscreenModal = document.getElementById("fullscreen-warning-modal");
const fullscreenOkBtn = document.getElementById("fullscreen-ok-btn");
const fullscreenStayBtn = document.getElementById("fullscreen-stay-btn");

document.addEventListener("fullscreenchange", () => {
  // টাইম শেষ হলে আর fullscreen warning দেখাবে না
  if (examLocked) return;
  if (!document.fullscreenElement) {
    if (fullscreenModal) fullscreenModal.style.display = "flex";
  }
});

if (fullscreenOkBtn) {
  fullscreenOkBtn.onclick = function () {
    if (fullscreenModal) fullscreenModal.style.display = "none";
    endListeningTest("finish");
  };
}

if (fullscreenStayBtn) {
  fullscreenStayBtn.onclick = function () {
    if (fullscreenModal) fullscreenModal.style.display = "none";
    document.documentElement.requestFullscreen().catch(() => {});
  };
}

// Finish Test Buttons
const submitBtn = document.getElementById("finishBtn");
const submitModal = document.getElementById("submit-warning-modal");
const submitOkButton = document.getElementById("submit-ok-btn");
const submitStayButton = document.getElementById("submit-stay-btn");

if (submitBtn) {
  submitBtn.addEventListener("click", function (e) {
    e.preventDefault();
    if (examLocked) return;
    if (submitModal) submitModal.style.display = "flex";
  });
}

if (submitOkButton) {
  submitOkButton.addEventListener("click", async (e) => {
    e.preventDefault();
    if (submitModal) submitModal.style.display = "none";
    endListeningTest("finish");
  });
}

if (submitStayButton) {
  submitStayButton.addEventListener("click", (e) => {
    e.preventDefault();
    if (submitModal) submitModal.style.display = "none";
  });
}

// ==========================================
// 5. AUDIO & INSTRUCTION POPUP LOGIC
// ==========================================
let preloadedAudio = null;
let preloadedAudioKey = "";
let preloadedPartAudios = {};

function getListeningPartAudioUrls() {
  const partAudios = parsedQuestionData?.listening?.partAudios;
  if (!partAudios) return [];
  if (Array.isArray(partAudios)) {
    return partAudios.filter((u) => typeof u === "string" && u.trim() !== "");
  }
  if (typeof partAudios === "object") {
    return ["1", "2", "3", "4"]
      .map((k) => partAudios[k])
      .filter((u) => typeof u === "string" && u.trim() !== "");
  }
  return [];
}

function preloadPartUrl(url) {
  if (!url || preloadedPartAudios[url]) return;
  const el = new Audio(url);
  el.preload = "auto";
  try { el.load(); } catch (e) {}
  preloadedPartAudios[url] = el;
}

function preloadMockAudio() {
  const partUrls = getListeningPartAudioUrls();
  const audioFile = parsedQuestionData?.mockNumber;
  const directAudioUrl = parsedQuestionData?.listening?.audioUrl;
  const primarySrc = partUrls[0] || directAudioUrl || (audioFile ? `/audio/${encodeURIComponent(audioFile)}` : "");
  if (!primarySrc) return;

  if (partUrls.length > 0) {
    preloadPartUrl(partUrls[0]);
    if (partUrls[1]) preloadPartUrl(partUrls[1]);
    preloadedAudio = preloadedPartAudios[partUrls[0]] || null;
    preloadedAudioKey = primarySrc;
    return;
  }

  if (preloadedAudio && preloadedAudioKey === primarySrc) return;
  preloadedAudioKey = primarySrc;
  const audioEl = new Audio(primarySrc);
  audioEl.preload = "auto";
  try { audioEl.load(); } catch (e) {}
  preloadedAudio = audioEl;
}

function openListeningPopup() {
  preloadMockAudio();
  if (window.location.search.includes('nopopup=1')) return;
  const overlay = document.getElementById("listeningOverlay");
  if (overlay) overlay.style.display = "flex";
  document.body.classList.add("listening-popup-active");
}

function attachAudioRecovery(audioEl, { fallbackSrc, audioFile } = {}) {
  let lastSafeTime = 0;
  let stallRecoveryTimer = null;
  let usedFallback = false;

  const resumeAtSavedTime = (el, seekTo) => {
    if (!el) return;
    const doSeekAndPlay = () => {
      if (seekTo > 0.5) {
        try { el.currentTime = seekTo; } catch (e) {}
      }
      el.play().catch(e => console.warn("Resume failed:", e));
    };
    if (el.readyState >= 1) {
      doSeekAndPlay();
    } else {
      el.addEventListener("loadedmetadata", doSeekAndPlay, { once: true });
    }
  };

  audioEl.ontimeupdate = () => {
    if (audioEl && !audioEl.seeking && audioEl.currentTime > lastSafeTime) {
      lastSafeTime = audioEl.currentTime;
    }
    if (stallRecoveryTimer) {
      clearTimeout(stallRecoveryTimer);
      stallRecoveryTimer = null;
    }
  };

  audioEl.onerror = function () {
    const err = audioEl.error;
    console.error("Audio error detected:", audioEl.src, err);

    if (err && err.code === MediaError.MEDIA_ERR_SRC_NOT_SUPPORTED && !fallbackSrc) {
      console.error("Audio source not found or not supported. Check AUDIO_ROUTES key:", audioFile);
      return;
    }

    const savedPos = Math.max(lastSafeTime, audioEl.currentTime || 0);
    if (fallbackSrc && !usedFallback) {
      usedFallback = true;
      audioEl.src = fallbackSrc;
      audioEl.load();
      resumeAtSavedTime(audioEl, savedPos);
      return;
    }

    if (retryCount < 5) {
      retryCount++;
      const delayMs = Math.min(1500 * retryCount, 6000);
      setTimeout(() => {
        audioEl.load();
        resumeAtSavedTime(audioEl, savedPos);
      }, delayMs);
    } else {
      console.warn("Audio network error after retries.");
    }
  };

  audioEl.onwaiting = () => console.warn("Audio is buffering... please wait.");

  // Do NOT call load() immediately on stalled — Chrome fires stalled temporarily on chunked CDN streams;
  // wiping the buffer restarts at 0:00. Wait 6s and only recover cleanly at lastSafeTime if still stuck.
  audioEl.onstalled = () => {
    if (stallRecoveryTimer || !audioEl || audioEl.paused || audioEl.ended) return;
    stallRecoveryTimer = setTimeout(() => {
      stallRecoveryTimer = null;
      if (!audioEl || audioEl.paused || audioEl.ended) return;
      const savedPos = Math.max(lastSafeTime, audioEl.currentTime || 0);
      console.warn("Audio remained stalled for 6s; resuming cleanly at", savedPos);
      audioEl.load();
      resumeAtSavedTime(audioEl, savedPos);
    }, 6000);
  };

  audioEl.onplaying = () => {
    retryCount = 0;
    if (stallRecoveryTimer) {
      clearTimeout(stallRecoveryTimer);
      stallRecoveryTimer = null;
    }
  };
}

function closeListeningPopup() {
  const overlay = document.getElementById("listeningOverlay");
  if (overlay) overlay.style.display = "none";
  document.body.classList.remove("listening-popup-active");

  const elem = document.documentElement;
  if (elem.requestFullscreen) {
    elem.requestFullscreen().catch(err => console.warn("Fullscreen blocked:", err));
  }

  // অডিও সোর্স: partAudios (sequential Part 1-4), direct audioUrl, অথবা /audio/<mockNumber>
  const partUrls = getListeningPartAudioUrls();
  const audioFile = parsedQuestionData?.mockNumber;
  const directAudioUrl = parsedQuestionData?.listening?.audioUrl;

  if (partUrls.length > 0) {
    let partIdx = 0;
    const playPartAt = (idx) => {
      if (idx >= partUrls.length) return;
      const src = partUrls[idx];
      if (currentAudio && currentAudio !== preloadedAudio) {
        currentAudio.pause();
        currentAudio.onended = null;
        currentAudio.onerror = null;
      }
      if (preloadedPartAudios[src]) {
        currentAudio = preloadedPartAudios[src];
        if (currentAudio === preloadedAudio) preloadedAudio = null;
      } else {
        currentAudio = new Audio(src);
        currentAudio.preload = "auto";
      }
      if (idx + 1 < partUrls.length) {
        preloadPartUrl(partUrls[idx + 1]);
      }
      attachAudioRecovery(currentAudio, { audioFile });
      currentAudio.onended = () => {
        if (examLocked) return;
        partIdx++;
        if (partIdx < partUrls.length) {
          playPartAt(partIdx);
        }
      };
      currentAudio.play().catch(err => console.warn("Autoplay notice:", err));
    };
    playPartAt(0);
  } else if (directAudioUrl || audioFile) {
    const primarySrc = directAudioUrl || `/audio/${encodeURIComponent(audioFile)}`;
    const fallbackSrc = (directAudioUrl && audioFile) ? `/audio/${encodeURIComponent(audioFile)}` : null;

    if (currentAudio && currentAudio !== preloadedAudio) {
      currentAudio.pause();
      currentAudio.onended = null;
      currentAudio.onerror = null;
      currentAudio.src = "";
      currentAudio.load();
    }

    if (preloadedAudio && preloadedAudioKey === primarySrc) {
      currentAudio = preloadedAudio;
      preloadedAudio = null;
    } else {
      currentAudio = new Audio(primarySrc);
      currentAudio.preload = "auto";
    }
    attachAudioRecovery(currentAudio, { fallbackSrc, audioFile });
    currentAudio.play().catch(err => console.warn("Autoplay notice:", err));
  } else {
    console.error("mockNumber not found in data, audio cannot be loaded.");
  }

  // Timer Initialization
  const timer = document.getElementById("timer");
  if (timer) {
    let minutesRemaining = parseInt(timer.textContent) || 30;
    clearInterval(minuteInterval);
    minuteInterval = setInterval(() => {
      minutesRemaining -= 1;
      if (minutesRemaining <= 10) {
        const timerBlunt = document.querySelector(".timer-blunt");
        const timerSpecific = document.querySelector(".timer-specific");
        if (timerSpecific) { timerSpecific.style.opacity = 1; timerSpecific.style.color = "red"; }
        if (timerBlunt) timerBlunt.style.opacity = 0;
      }
      if (minutesRemaining <= 0) {
        timer.textContent = '0';
        clearInterval(minuteInterval);
        // টাইম শেষ: সরাসরি submit না করে notification দেখাবে
        handleTimeUp();
      } else {
        timer.textContent = minutesRemaining;
      }
    }, 60000);
  }

  // Specific Seconds Timer
  const minutesDisplay = document.getElementById("minutes");
  const secondsDisplay = document.getElementById("seconds");
  let totalSeconds = 32 * 60;
  function updateTimerDisplay() {
    let minutes = Math.floor(totalSeconds / 60);
    let seconds = totalSeconds % 60;
    if (minutesDisplay) minutesDisplay.textContent = String(minutes).padStart(2, "0");
    if (secondsDisplay) secondsDisplay.textContent = String(seconds).padStart(2, "0");
  }

  clearInterval(secondsInterval);
  secondsInterval = setInterval(function () {
    if (totalSeconds > 0) {
      totalSeconds--;
      updateTimerDisplay();
    }
  }, 1000);
}

// ==========================================
// 6. PART NAVIGATION (PART 1 TO 4)
// ==========================================
// 6. PART & QUESTION NAVIGATION (CAMBRIDGE V2 INSPERA CD-IELTS STYLE)
// ==========================================
const nextButton = document.getElementById("next-button");
const prevButton = document.getElementById("previous-button");
let activeQuestion = 1;

function updateNavArrows() {
  const prevBtn = document.getElementById("previous-button") || document.getElementById("clBottomPrevBtn");
  const nextBtn = document.getElementById("next-button") || document.getElementById("clBottomNextBtn");
  if (!prevBtn || !nextBtn) return;
  const isFirst = (activeQuestion <= 1);
  const isLast = (activeQuestion >= 40);
  prevBtn.classList.toggle("disabled", isFirst);
  prevBtn.classList.toggle("active", !isFirst);
  prevBtn.classList.toggle("bton-grey", isFirst);
  if (isFirst) {
    prevBtn.setAttribute("disabled", "true");
  } else {
    prevBtn.removeAttribute("disabled");
  }

  nextBtn.classList.toggle("disabled", isLast);
  nextBtn.classList.toggle("active", !isLast);
  nextBtn.classList.toggle("bton-grey", isLast);
  if (isLast) {
    nextBtn.setAttribute("disabled", "true");
  } else {
    nextBtn.removeAttribute("disabled");
  }
}

function updateNavButtons() {
  updateNavArrows();
}

function showPart(part, scrollToTop = true) {
  const partsCount = (typeof totalParts !== 'undefined' ? totalParts : 4);
  for (let i = 1; i <= partsCount; i++) {
    const partEl = document.getElementById(`part-${i}`);
    const partBtn = document.getElementById(`part-${i}-button`) || document.getElementById(`bottomPartCard-${i}`);
    if (partEl) partEl.style.display = (i === part) ? "block" : "none";
    if (partBtn) {
      if (i === part) partBtn.classList.add('active');
      else partBtn.classList.remove('active');
    }
  }
  currentPart = part;

  // If activeQuestion is not in this part, sync it to the first question of this part
  const startQ = (part - 1) * 10 + 1;
  const endQ = part * 10;
  if (activeQuestion < startQ || activeQuestion > endQ) {
    activeQuestion = startQ;
  }

  document.querySelectorAll(".qnav-btn, .cl-q-btn").forEach(b => {
    const bQid = Number(b.getAttribute("data-qid"));
    const isCur = (bQid === activeQuestion);
    b.classList.toggle("current-focus", isCur);
    b.classList.toggle("current", isCur);
  });

  updateNavArrows();
  updatePartSummaries();

  if (scrollToTop) {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
}

function updatePartSummaries() {
  for (let p = 1; p <= (typeof totalParts !== 'undefined' ? totalParts : 4); p++) {
    const sumEl = document.getElementById(`part-summary-${p}`);
    if (!sumEl) continue;
    const container = document.querySelector(`.question-button-container[data-part="${p}"]`) || document.getElementById(`partNums-${p}`);
    if (!container) continue;
    const btns = container.querySelectorAll(".qnav-btn, .cl-q-btn");
    const total = btns.length || 10;
    let answered = 0;
    btns.forEach(b => {
      if (b.classList.contains("attempted") || b.classList.contains("answered")) answered++;
    });
    sumEl.textContent = `${answered} of ${total}`;
  }
}

function goToQuestion(qid) {
  if (qid < 1 || qid > 40) return;
  activeQuestion = Number(qid);
  const tPart = Math.ceil(activeQuestion / 10);

  if (currentPart !== tPart) {
    showPart(tPart, false);
  }

  document.querySelectorAll(".qnav-btn, .cl-q-btn").forEach(b => {
    const bQid = Number(b.getAttribute("data-qid"));
    const isCur = (bQid === activeQuestion);
    b.classList.toggle("current-focus", isCur);
    b.classList.toggle("current", isCur);
  });
  updateNavArrows();

  setTimeout(() => {
    const el = document.querySelector(`[data-question-id="${activeQuestion}"]`) ||
               document.querySelector(`input[data-question-id*="${activeQuestion}"]`) ||
               document.querySelector(`input[placeholder="${activeQuestion}"]`) ||
               document.getElementById(`${activeQuestion}`) ||
               document.getElementById(`badge-${activeQuestion}`) ||
               document.getElementById(`mcq-item-${activeQuestion}`);
    if (el) {
      const scrollTarget = el.closest(".mcq") || el.closest(".box") || el.closest("tr") || el.closest(".question-feature") || el.closest(".question-label") || el;
      scrollTarget.scrollIntoView({ behavior: "smooth", block: "center" });
      scrollTarget.classList.remove("cl-q-pulse");
      void scrollTarget.offsetWidth;
      scrollTarget.classList.add("cl-q-pulse");
      if (el.tagName === "INPUT" && el.type === "text") {
        try { el.focus({ preventScroll: true }); } catch (e) {}
      }
    }
  }, 100);
}

function navigatePrev() {
  if (activeQuestion > 1) {
    goToQuestion(activeQuestion - 1);
  }
}

function navigateNext() {
  if (activeQuestion < 40) {
    goToQuestion(activeQuestion + 1);
  }
}

function showNext(event) {
  if (event) event.preventDefault();
  navigateNext();
}

function showPrevious(event) {
  if (event) event.preventDefault();
  navigatePrev();
}

setInterval(updateNavArrows, 300);

// ==========================================
// 7. RENDER FULL MOCK EXAM
// ==========================================
function escapeHtml(str) {
  return String(str).replace(/[&<>"']/g, (c) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  }[c]));
}

function blankToInput(text) {
  return String(text).replace(/\[blank\]/gi, `<input spellcheck="false" type="text" class="blank-input">`);
}

function v2UpgradeListeningInlineInputs(container, ids) {
  if (!container) return;
  const inputs = container.querySelectorAll("input[type='text'], input.blank-input");
  inputs.forEach((input, idx) => {
    const qid = Array.isArray(ids) ? ids[idx] : ids;
    if (qid !== undefined && qid !== null) {
      input.setAttribute("placeholder", String(qid));
      input.setAttribute("data-question-id", String(qid));
      input.setAttribute("autocomplete", "off");
      input.classList.add("blank-input", "cd-gap-input");
    }
  });
}

function v2BuildListeningDragDropGroup(container, optionsList, itemsList, qIds, groupKey, dataClass, imageUrl) {
  if (imageUrl) {
    const imagingContainer = document.createElement("div");
    imagingContainer.classList.add("image-div");
    imagingContainer.innerHTML = `<img src="${escapeHtml(imageUrl)}" alt="Diagram">`;
    container.appendChild(imagingContainer);
  }

  const grid = document.createElement("div");
  grid.className = "v2-dd-grid";
  grid.setAttribute("data-dd-group", String(groupKey));

  const itemsCol = document.createElement("div");
  itemsCol.className = "v2-dd-items-col";

  (itemsList || []).forEach((labelText, idx) => {
    const qid = qIds[idx];
    const row = document.createElement("div");
    row.className = "v2-dd-item-row";
    row.innerHTML = `
      <div class="v2-dd-item-prompt">
        <span class="v2-qnum-badge">${escapeHtml(String(qid))}</span>
        <span class="v2-q-text" data-question-id="${escapeHtml(String(qid))}">${labelText}</span>
      </div>
      <div id="${escapeHtml(String(qid))}" data-question-id="${escapeHtml(String(qid))}" class="v2-dropzone box dropzone" data-class="${escapeHtml(dataClass)}" data-dd-group="${escapeHtml(String(groupKey))}" data-item="" data-initial="empty">
        <span class="v2-dz-placeholder">Drop or click option</span>
      </div>
    `;
    itemsCol.appendChild(row);
  });

  const optionsPanel = document.createElement("div");
  optionsPanel.className = "v2-dd-options-panel";
  optionsPanel.innerHTML = `
    <div class="v2-dd-options-title">List of Options</div>
    <div class="v2-dd-options-hint">Drag and drop an option, or click to select then click a blank</div>
    <div class="v2-dd-cards-list"></div>
  `;

  const cardsList = optionsPanel.querySelector(".v2-dd-cards-list");
  (optionsList || []).forEach((option) => {
    const card = document.createElement("div");
    card.className = "v2-dd-card box";
    card.setAttribute("draggable", "true");
    card.setAttribute("data-class", dataClass);
    card.setAttribute("data-dd-group", String(groupKey));
    card.setAttribute("data-item", String(option));
    card.textContent = String(option);
    cardsList.appendChild(card);
  });

  grid.appendChild(itemsCol);
  grid.appendChild(optionsPanel);
  container.appendChild(grid);
}

function renderExam(pData) {
  questions = pData.listening.questions || [];
  instructions = pData.listening.instructions || [];
  mockID = pData.mockNumber || "";
  officialAnswers = pData.listening.answers || {};

  const part1Margin = document.getElementById("part-margin-1");
  const part2Margin = document.getElementById("part-margin-2");
  const part3Margin = document.getElementById("part-margin-3");
  const part4Margin = document.getElementById("part-margin-4");

  const seenGroups = new Set();
  const groupCounts = new Map();

  // Create Groups per Part
  questions.forEach((q) => {
    groupCounts.set(q.group, (groupCounts.get(q.group) || 0) + 1);

    if (!seenGroups.has(q.group)) {
      const groupDiv = document.createElement("div");
      groupDiv.classList.add(`group-${q.group}`);

      const containers = [
        "mcq-container-one-choice", "mcq-container-two-choice", "table-container",
        "sentence-completion-container", "form-container", "note-container",
        "flowchart-container", "short-answer-container question", "matching-container",
        "diagram-label-container", "full-note-completion-container", "matching-information-container"
      ];

      containers.forEach(cls => {
        const d = document.createElement("div");
        cls.split(" ").forEach(c => d.classList.add(c));
        groupDiv.appendChild(d);
      });

      if (q.part == 1 && part1Margin) part1Margin.appendChild(groupDiv);
      if (q.part == 2 && part2Margin) part2Margin.appendChild(groupDiv);
      if (q.part == 3 && part3Margin) part3Margin.appendChild(groupDiv);
      if (q.part == 4 && part4Margin) part4Margin.appendChild(groupDiv);

      seenGroups.add(q.group);
    }
  });

  // ------------------------------------------------------------
  // Render Questions in Respective Containers (OLD FORMATS)
  // ------------------------------------------------------------
  questions.forEach((q, index) => {
    const groupDiv = document.querySelector(`.group-${q.group}`);
    if (!groupDiv) return;

    // ---------- MCQ (one choice) ----------
    if (q.type === "mcq") {
      const mcqContainer = groupDiv.querySelector(".mcq-container-one-choice");
      const qid = index + 1;
      const optionsHtml = (q.options || []).map((opt, oIdx) => {
        const letter = String.fromCharCode(65 + oIdx);
        return `<label class="v2-option-label"><input type="radio" name="${qid}" value="${oIdx + 1}"><span class="v2-opt-letter">${letter}.</span><span class="v2-opt-text">${opt}</span></label>`;
      }).join("");
      mcqContainer.innerHTML += `
        <div class="mcq v2-q-item">
          <div class="v2-q-prompt-row" data-question-id="${qid}">
            <span class="v2-qnum-badge">${qid}</span>
            <div class="v2-q-text">${q.text}</div>
          </div>
          <div class="v2-options-col">${optionsHtml}</div>
        </div>
      `;
    }

    // ---------- Short Answer ----------
    if (q.type == "shortAnswer") {
      const shortAnswerContainer = groupDiv.querySelector(".short-answer-container");
      shortAnswerContainer.innerHTML += `
        <div class="short-answer-item v2-q-item">
          <div class="v2-q-prompt-row">
            <span class="v2-qnum-badge">${escapeHtml(String(q.id))}</span>
            <div class="v2-q-text">${q.text}</div>
          </div>
          <div style="margin-left:34px;">
            <input spellcheck="false" type="text" class="blank-input cd-gap-input" name="${escapeHtml(String(q.id))}" placeholder="${escapeHtml(String(q.id))}" data-question-id="${escapeHtml(String(q.id))}" autocomplete="off">
          </div>
        </div>
      `;
    }

    // ---------- Sentence Completion ----------
    if (q.type == "sentence-completion") {
      const sentenceCompletionContainer = groupDiv.querySelector(".sentence-completion-container");

      const listElem = document.createElement("ul");
      listElem.className = "v2-sentence-list";
      (q.sentences || []).forEach((sentence) => {
        const liElem = document.createElement("li");
        liElem.className = "v2-sentence-item";
        liElem.innerHTML = `<p>${blankToInput(sentence)}</p>`;
        listElem.appendChild(liElem);
      });
      sentenceCompletionContainer.appendChild(listElem);
      v2UpgradeListeningInlineInputs(sentenceCompletionContainer, q.id);
    }

    // ---------- MCQ Two Choice (old single) ----------
    if (q.type == "mcq-two-choice") {
      const mcqTwoChoiceContainer = groupDiv.querySelector(".mcq-container-two-choice");
      const optsHtml = (q.options || []).map((opt, oIdx) => {
        const letter = String.fromCharCode(65 + oIdx);
        return `<label class="v2-option-label"><input type="checkbox" name="q${q.id[0]}" data-question-id="${q.id[0]} ${q.id[1]}" value="${oIdx + 1}"><span class="v2-opt-letter">${letter}.</span><span class="v2-opt-text">${opt}</span></label>`;
      }).join("");
      mcqTwoChoiceContainer.innerHTML += `
        <div class="v2-q-item">
          <div class="v2-two-choice-header">
            <span class="v2-num-pills">
              <span class="v2-num-pill">${q.id[0]}</span>
              <span class="v2-num-pill">${q.id[1]}</span>
            </span>
            <div class="v2-q-text">${q.text}</div>
          </div>
          <div class="v2-options-col">${optsHtml}</div>
        </div>
      `;
    }

    // ---------- Note Completion / Part 4 full note ----------
    if (q.type == "note-completion" || q.type == "form-completion" || (q.part == 4 && Array.isArray(q.paragraphs) && q.paragraphs.length > 0)) {
      const fullNoteCompletionContainer =
        groupDiv.querySelector(".full-note-completion-container") || groupDiv.querySelector(".form-container");

      const noteCard = document.createElement("div");
      noteCard.className = "v2-note-card";
      if (q.heading) {
        noteCard.innerHTML += `<p class="note-completion-title">${q.heading}</p>`;
      }
      if (!q.subheadings) {
        ((q.paragraphs && q.paragraphs[0]) || []).forEach((paragraph) => {
          noteCard.innerHTML += `<p>${blankToInput(paragraph)}</p>`;
        });
      } else {
        q.subheadings.forEach((subheading, sIdx) => {
          noteCard.innerHTML += `<p class="note-completion-subheading">${subheading}</p>`;
          ((q.paragraphs && q.paragraphs[sIdx]) || []).forEach((paragraph) => {
            noteCard.innerHTML += `<p>${blankToInput(paragraph)}</p>`;
          });
        });
      }
      if (noteCard.children.length > 0) {
        fullNoteCompletionContainer.appendChild(noteCard);
        v2UpgradeListeningInlineInputs(fullNoteCompletionContainer, q.id);
      }
    }

    // ---------- Note (two column table) ----------
    if (q.type == "note") {
      const noteContainer = groupDiv.querySelector(".note-container");
      noteContainer.innerHTML += `<h1 class="note-completion-title">${q.title}</h1>`;
      const tableContainer = document.createElement("table");
      tableContainer.classList.add("note-table");

      q["col-one"].forEach((col, cIdx) => {
        const trContainer = document.createElement("tr");
        const tdContainerforColOne = document.createElement("td");
        tdContainerforColOne.setAttribute("style", "white-space: pre");
        const tdContainerForColTwo = document.createElement("td");
        tdContainerForColTwo.setAttribute("style", "white-space: pre");

        let htmlString = ``;
        if (col.length > 1) {
          col.forEach((co) => {
            tdContainerforColOne.textContent += `${co} \r\n\r\n`;
            htmlString = tdContainerforColOne.outerHTML;
          });
        } else {
          htmlString += `<td>${col[0]}</td>`;
        }

        if (q["col-two"][cIdx].length > 1) {
          q["col-two"][cIdx].forEach((c, idx) => {
            tdContainerForColTwo.textContent += `${c} \r\n\r\n`;
            if (idx == q["col-two"][cIdx].length - 1) {
              htmlString += tdContainerForColTwo.outerHTML;
            }
          });
        } else {
          htmlString += `<td>${q["col-two"][cIdx][0]}</td>`;
        }

        trContainer.innerHTML += `<p>${blankToInput(htmlString)}</p>`;
        tableContainer.appendChild(trContainer);
      });
      const noteWrap = document.createElement("div");
      noteWrap.className = "v2-table-wrap";
      noteWrap.appendChild(tableContainer);
      noteContainer.appendChild(noteWrap);

      v2UpgradeListeningInlineInputs(noteContainer, q.id);
    }

    // ---------- MCQ updated ----------
    if (q.type == "mcq-updated") {
      const mcqContainerDiv = groupDiv.querySelector(".mcq-container-one-choice");
      q.questions.forEach((question, qIdx) => {
        const qid = q.id[qIdx];
        const mcqContainer = document.createElement("div");
        mcqContainer.classList.add("mcq", "v2-q-item");
        const optsHtml = (q.options[qIdx] || []).map((option, idx) => {
          const letter = String.fromCharCode(65 + idx);
          return `<label class="v2-option-label"><input type="radio" name="${escapeHtml(String(qid))}" value="${idx + 1}"><span class="v2-opt-letter">${letter}.</span><span class="v2-opt-text">${option}</span></label>`;
        }).join("");
        mcqContainer.innerHTML = `
          <div class="v2-q-prompt-row" data-question-id="${escapeHtml(String(qid))}">
            <span class="v2-qnum-badge">${escapeHtml(String(qid))}</span>
            <div class="v2-q-text">${question}</div>
          </div>
          <div class="v2-options-col">${optsHtml}</div>
        `;
        mcqContainerDiv.appendChild(mcqContainer);
      });
    }

    // ---------- Short Answer updated ----------
    if (q.type == "shortAnswer-updated") {
      const shortAnswerDiv = groupDiv.querySelector(".short-answer-container");
      q.questions.forEach((question, qIdx) => {
        const qid = q.id[qIdx];
        shortAnswerDiv.innerHTML += `
          <div class="short-answer-item v2-q-item">
            <div class="v2-q-prompt-row">
              <span class="v2-qnum-badge">${escapeHtml(String(qid))}</span>
              <div class="v2-q-text">${question}</div>
            </div>
            <div style="margin-left:34px;">
              <input spellcheck="false" type="text" class="blank-input cd-gap-input" name="${escapeHtml(String(qid))}" placeholder="${escapeHtml(String(qid))}" data-question-id="${escapeHtml(String(qid))}" autocomplete="off">
            </div>
          </div>`;
      });
    }

    // ---------- MCQ Two/Multi Choice updated ----------
    if (q.type == "mcq-two-choice-updated") {
      const mcqTwoChoiceContainer = groupDiv.querySelector(".mcq-container-two-choice");
      q.questions.forEach((question, qIdx) => {
        const idGroup = Array.isArray(q.id[qIdx]) ? q.id[qIdx] : [q.id[qIdx]];
        const idA = idGroup[0];
        const dataQidAttr = idGroup.join(" ");
        const pillsHtml = idGroup.map(id => `<span class="v2-num-pill">${escapeHtml(String(id))}</span>`).join("");
        const optsHtml = (q.options[qIdx] || []).map((option, idx) => {
          const letter = String.fromCharCode(65 + idx);
          return `<label class="v2-option-label"><input type="checkbox" name="q${escapeHtml(String(idA))}" data-question-id="${escapeHtml(dataQidAttr)}" value="${idx + 1}"><span class="v2-opt-letter">${letter}.</span><span class="v2-opt-text">${option}</span></label>`;
        }).join("");

        mcqTwoChoiceContainer.innerHTML += `
          <div class="v2-q-item">
            <div class="v2-two-choice-header">
              <span class="v2-num-pills">${pillsHtml}</span>
              <div class="v2-q-text">${question[0]}</div>
            </div>
            <div class="v2-options-col">${optsHtml}</div>
          </div>`;
      });
    }

    // ---------- Feature Matching ----------
    if (q.type == "feature-matching") {
      const matchingContainer = groupDiv.querySelector(".matching-container");
      v2BuildListeningDragDropGroup(
        matchingContainer,
        q.options || [],
        q.features || [],
        q.id || [],
        `l-fm-${q.group}`,
        "feature-matching",
        null
      );
    }

    // ---------- Table Completion ----------
    if (q.type == "table-completion") {
      const tableContainer = groupDiv.querySelector(".table-container");
      const tableWrap = document.createElement("div");
      tableWrap.className = "v2-table-wrap";
      const table = document.createElement("table");

      if (Array.isArray(q["table-structure"])) {
        q["table-structure"].forEach((count, tIdx) => {
          const tr = document.createElement("tr");
          for (let i = 0; i < count; i++) {
            const td = document.createElement("td");
            if (count == findLowest(q["table-structure"])) {
              td.colSpan = findHighest(q["table-structure"]);
            }
            td.innerHTML += `<p style="text-align:${tIdx === 0 ? "center" : "left"};margin:0;line-height:1.65;">${blankToInput((q.cells[tIdx] && q.cells[tIdx][i]) || "")}</p>`;
            tr.appendChild(td);
          }
          table.appendChild(tr);
        });
      } else if (Array.isArray(q.table)) {
        q.table.forEach((row, rIdx) => {
          const tr = document.createElement("tr");
          (Array.isArray(row) ? row : [row]).forEach(cell => {
            const td = document.createElement("td");
            td.innerHTML = `<p style="text-align:${rIdx === 0 ? "center" : "left"};margin:0;line-height:1.65;">${blankToInput(cell || "")}</p>`;
            tr.appendChild(td);
          });
          table.appendChild(tr);
        });
      }
      tableWrap.appendChild(table);
      tableContainer.appendChild(tableWrap);
      v2UpgradeListeningInlineInputs(tableContainer, q.id);
    }

    // ---------- Flowchart ----------
    if (q.type == "flowchart") {
      const flowChartContainer = groupDiv.querySelector(".flowchart-container");
      const groupKey = `l-fc-${q.group}`;
      const grid = document.createElement("div");
      grid.className = "v2-dd-grid";
      grid.setAttribute("data-dd-group", groupKey);

      const stepsCol = document.createElement("div");
      stepsCol.className = "v2-flowchart-steps";
      (q.questions || []).forEach((question, qIdx) => {
        const qid = q.id[qIdx];
        if (qIdx > 0) {
          const arrow = document.createElement("div");
          arrow.className = "v2-flowchart-arrow";
          arrow.textContent = "↓";
          stepsCol.appendChild(arrow);
        }
        const card = document.createElement("div");
        card.className = "v2-flowchart-card";
        card.innerHTML = `
          <div class="v2-dd-item-prompt" style="margin-bottom:8px;">
            <span class="v2-qnum-badge">${escapeHtml(String(qid))}</span>
            <div class="v2-q-text">${question}</div>
          </div>
          <div id="${escapeHtml(String(qid))}" data-question-id="${escapeHtml(String(qid))}" class="v2-dropzone box dropzone" data-class="flow-chart" data-dd-group="${groupKey}" data-item="" data-initial="empty">
            <span class="v2-dz-placeholder">Drop or click option</span>
          </div>
        `;
        stepsCol.appendChild(card);
      });

      const optionsPanel = document.createElement("div");
      optionsPanel.className = "v2-dd-options-panel";
      optionsPanel.innerHTML = `
        <div class="v2-dd-options-title">List of Options</div>
        <div class="v2-dd-options-hint">Drag and drop an option, or click to select then click a blank</div>
        <div class="v2-dd-cards-list"></div>
      `;
      const cardsList = optionsPanel.querySelector(".v2-dd-cards-list");
      (q.options || []).forEach((option) => {
        const card = document.createElement("div");
        card.className = "v2-dd-card box";
        card.setAttribute("draggable", "true");
        card.setAttribute("data-class", "flow-chart");
        card.setAttribute("data-dd-group", groupKey);
        card.setAttribute("data-item", String(option));
        card.textContent = String(option);
        cardsList.appendChild(card);
      });

      grid.appendChild(stepsCol);
      grid.appendChild(optionsPanel);
      flowChartContainer.appendChild(grid);
    }

    // ---------- Matching Information ----------
    if (q.type == "matching-information") {
      const matchingInformationContainer = groupDiv.querySelector(".matching-information-container");
      const paras = q.paragraphs || [];

      if (q.options && q.options.length > 0) {
        const legend = document.createElement("div");
        legend.className = "v2-options-legend";
        q.options.forEach((option, oIdx) => {
          legend.innerHTML += `<p><strong>${escapeHtml(String(paras[oIdx] !== undefined ? paras[oIdx] : String.fromCharCode(65 + oIdx)))}.</strong> ${option}</p>`;
        });
        matchingInformationContainer.appendChild(legend);
      }

      const useMatrix = paras.length > 0 && paras.length <= 12 && paras.every(p => String(p).trim().length <= 16);
      if (useMatrix) {
        const wrap = document.createElement("div");
        wrap.className = "v2-matrix-table-wrap";
        const table = document.createElement("table");
        table.className = "v2-matrix-table";

        const thead = document.createElement("thead");
        const headRow = document.createElement("tr");
        headRow.innerHTML = `<th style="text-align:left;padding-left:12px;">Statement</th>` +
          paras.map(p => `<th>${escapeHtml(String(p))}</th>`).join("");
        thead.appendChild(headRow);

        const tbody = document.createElement("tbody");
        (q.information || []).forEach((info, iIdx) => {
          const qid = q.id[iIdx];
          const tr = document.createElement("tr");
          tr.setAttribute("data-question-id", String(qid));
          tr.innerHTML = `
            <td class="v2-statement-cell">
              <div class="v2-matrix-statement-flex">
                <span class="v2-qnum-badge">${escapeHtml(String(qid))}</span>
                <span>${info}</span>
              </div>
            </td>
          ` + paras.map(p => `
            <td>
              <label class="v2-matrix-cell-label" title="Question ${escapeHtml(String(qid))} - ${escapeHtml(String(p))}">
                <input type="radio" name="${escapeHtml(String(qid))}" data-question-id="${escapeHtml(String(qid))}" value="${escapeHtml(String(p))}">
              </label>
            </td>
          `).join("");
          tbody.appendChild(tr);
        });

        table.appendChild(thead);
        table.appendChild(tbody);
        wrap.appendChild(table);
        matchingInformationContainer.appendChild(wrap);
      } else {
        (q.information || []).forEach((info, iIdx) => {
          const qid = q.id[iIdx];
          const item = document.createElement("div");
          item.className = "v2-q-item";
          item.innerHTML = `
            <div class="v2-q-prompt-row" data-question-id="${escapeHtml(String(qid))}">
              <span class="v2-qnum-badge">${escapeHtml(String(qid))}</span>
              <div class="v2-q-text">${info}</div>
            </div>
            <div class="v2-options-col">
              ${paras.map(p => `<label class="v2-option-label"><input type="radio" name="${escapeHtml(String(qid))}" data-question-id="${escapeHtml(String(qid))}" value="${escapeHtml(String(p))}"><span class="v2-opt-text">${escapeHtml(String(p))}</span></label>`).join("")}
            </div>
          `;
          matchingInformationContainer.appendChild(item);
        });
      }
    }

    // ---------- Diagram / Map Labelling ----------
    if (q.type === "diagram-labelling" || q.type === "map-labelling" || q.type === "Map-Labelling") {
      const diagramContainer = groupDiv.querySelector(".diagram-label-container");
      const labelList = q.labels || q.locations || [];
      v2BuildListeningDragDropGroup(
        diagramContainer,
        q.options || [],
        labelList,
        q.id || [],
        `l-diag-${q.group}`,
        "diagram",
        q.image || null
      );
    }
  });

  // Group Headers & Range Generation
  let gIndex = 0;
  groupCounts.forEach((val, group) => {
    const groupDiv = document.querySelector(`.group-${group}`);
    if (groupDiv) {
      const groupHeader = document.createElement("div");
      groupHeader.classList.add("group-header", "mb-3", "p-2", "border-bottom");
      const instructionDiv = document.createElement("div");
      instructionDiv.classList.add("instructions");
      const rawInstr = (instructions && instructions[gIndex]) || (questions && questions[gIndex] && questions[gIndex].instruction) || "";
      let instrText = (typeof rawInstr === "object" && rawInstr.instruction) ? rawInstr.instruction : (typeof rawInstr === "string" ? rawInstr : "");
      if (instrText) {
        instrText = String(instrText)
          .replace(/(<br\s*\/?>\s*){2,}/gi, "<br>")
          .replace(/(^\s*<br\s*\/?>\s*|\s*<br\s*\/?>\s*$)/gi, "");
        if (!/<[a-z][\s\S]*>/i.test(instrText)) {
          instrText = instrText.replace(/\r?\n+/g, "<br>");
        }
        instructionDiv.innerHTML = `<h3>${instrText}</h3>`;
        groupHeader.prepend(instructionDiv);
      }

      const qObj = questions && questions[gIndex];
      if (qObj && qObj.id) {
        const min = findLowest(qObj.id);
        const max = findHighest(qObj.id);
        if (!isNaN(min) && !isNaN(max) && isFinite(min) && isFinite(max)) {
          const groupRangeHeader = document.createElement("h4");
          groupRangeHeader.className = "text-primary";
          groupRangeHeader.textContent = `Questions ${min} - ${max}`;
          groupHeader.prepend(groupRangeHeader);
        }
      }
      groupDiv.prepend(groupHeader);
    }
    gIndex++;
  });

  // Init Interactive Systems
  initDragAndDrop();
  setupTwoChoiceLimits();
  createPartQuestionNavButtons();
  attachAnswerListeners();
  showPart(1);
  openListeningPopup();
}

// Multi-choice (checkbox) এ সর্বোচ্চ idPair.length টা select + name rename logic
function bindTwoChoice(idPair) {
  if (!idPair || !idPair.length) return;
  const baseName = `q${idPair[0]}`;
  const dataQidAttr = idPair.join(" ");
  const maxPick = idPair.length;
  const boxes = Array.from(document.querySelectorAll(`input[type="checkbox"][data-question-id="${dataQidAttr}"], input[type="checkbox"][name="${baseName}"]`));
  boxes.forEach((box) => {
    box.addEventListener("change", () => {
      const checked = boxes.filter((cb) => cb.checked);
      if (checked.length > maxPick) {
        box.checked = false;
        return;
      }
      boxes.forEach((cb) => cb.setAttribute("name", baseName));
      delete answerArrayUpdated[baseName];
      idPair.forEach((qid) => {
        delete answerArrayUpdated[String(qid)];
      });
      checked.forEach((cb, idx) => {
        const qKey = String(idPair[idx]);
        cb.setAttribute("name", qKey);
        answerArrayUpdated[qKey] = [cb.value.trim()];
      });
      idPair.forEach((qid) => updateQNavState(String(qid)));
    });
  });
}

function setupTwoChoiceLimits() {
  questions.forEach((q) => {
    if (q.type === "mcq-two-choice-updated") {
      (q.questions || []).forEach((_, i) => bindTwoChoice(q.id[i]));
    } else if (q.type === "mcq-two-choice") {
      bindTwoChoice(q.id);
    }
  });
}

// ==========================================
// 8. ANSWER EVALUATION & DIFF HELPERS
// ==========================================
function inputCheckUpdated() {
  document.querySelectorAll("input").forEach((input) => {
    if (input.type === "text" && (input.getAttribute("data-question-id") || input.placeholder)) {
      const id = input.getAttribute("data-question-id") || input.placeholder;
      answerArrayUpdated[id] = [input.value.trim()];
    }
    if (input.checked && input.name && !/^q\d+$/.test(input.name)) {
      answerArrayUpdated[input.name] = [input.value.trim()];
    }
  });

  document.querySelectorAll('.matching-information').forEach((selectedInput) => {
    if (selectedInput.id) {
      answerArrayUpdated[selectedInput.id] = [selectedInput.value];
    }
  });

  document.querySelectorAll('[data-initial="empty"]').forEach((empty) => {
    if (empty.id) {
      const val = empty.classList.contains("v2-dropzone")
        ? (empty.getAttribute("data-item") || "")
        : empty.textContent.trim();
      answerArrayUpdated[empty.id] = [val.trim()];
    }
  });
}

function findDifferences(your_answer, realAnswers) {
  let totalScore = 0;
  Object.keys(mistakes).forEach((k) => delete mistakes[k]);

  for (const key in realAnswers) {
    const yourAns = your_answer[key] || [];
    const realAns = [].concat(realAnswers[key] || []);
    const cleanRealList = realAns.map(r => String(r).toLowerCase().trim()).filter(Boolean);
    const matchFound = yourAns.some(ans => {
      const cleanAns = String(ans || "").toLowerCase().trim();
      if (!cleanAns) return false;
      return cleanRealList.includes(cleanAns);
    });
    if (matchFound) {
      totalScore++;
    } else {
      mistakes[key] = {
        "Your answer": yourAns,
        "Correct answer": realAns
      };
    }
  }
  return [totalScore, mistakes];
}

function findLowest(arr) {
  const flat = [arr].flat(Infinity);
  return Math.min(...flat.map(Number).filter(n => !isNaN(n)));
}
function findHighest(arr) {
  const flat = [arr].flat(Infinity);
  return Math.max(...flat.map(Number).filter(n => !isNaN(n)));
}

// ==========================================
// 9. DRAG AND DROP ENGINE
// ==========================================
let dragElement = null;

function handleDragStart(e) {
  if (examLocked) { e.preventDefault(); return; }
  this.style.opacity = "0.4";
  dragElement = this;
  e.dataTransfer.effectAllowed = "move";
  e.dataTransfer.setData("item", this.getAttribute("data-item") || this.innerHTML);
}
function handleDragOver(e) {
  if (e.preventDefault) e.preventDefault();
  e.dataTransfer.dropEffect = "move";
  return false;
}
function handleDragEnter() { this.classList.add("dragover"); }
function handleDragLeave() { this.classList.remove("dragover"); }

function handleDrop(e) {
  if (e.stopPropagation) e.stopPropagation();
  if (examLocked) return;
  // শুধু dropzone এ drop হবে (option box এর লেখা যেন নষ্ট না হয়)
  if (!this.classList.contains("dropzone")) return;
  if (dragElement && dragElement !== this) {
    const itemValue = dragElement.getAttribute("data-item") || dragElement.textContent.trim();
    this.textContent = itemValue;
    this.setAttribute("data-item", itemValue);

    const qid = this.getAttribute("data-question-id") || this.id;
    if (qid) updateQNavState(String(qid));
  }
}
function handleDragEnd() {
  this.style.opacity = "1";
  document.querySelectorAll(".box, .diagram-box").forEach(item => item.classList.remove("dragover"));
}
function addDragEvents(element) {
  element.setAttribute("draggable", true);
  element.addEventListener("dragenter", handleDragEnter);
  element.addEventListener("dragover", handleDragOver);
  element.addEventListener("dragleave", handleDragLeave);
  element.addEventListener("drop", handleDrop);
  element.addEventListener("dragend", handleDragEnd);
  element.addEventListener("dragstart", handleDragStart);
}
let __v2ListeningSelectedCard = null;
let __v2ListeningActiveDrag = null;

function v2RefreshListeningUsedStates(groupKey) {
  const scope = groupKey ? document.querySelectorAll(`.v2-dropzone[data-dd-group="${groupKey}"]`) : document.querySelectorAll(".v2-dropzone");
  const usedSet = new Set();
  scope.forEach((dz) => {
    const val = (dz.getAttribute("data-item") || "").trim();
    if (val) usedSet.add(val);
  });
  const cardScope = groupKey ? document.querySelectorAll(`.v2-dd-card[data-dd-group="${groupKey}"]`) : document.querySelectorAll(".v2-dd-card");
  cardScope.forEach((card) => {
    const val = (card.getAttribute("data-item") || "").trim();
    card.classList.toggle("used", usedSet.has(val));
  });
}

function v2ClearListeningDropzone(dz) {
  if (!dz || (typeof examLocked !== "undefined" && examLocked)) return;
  const qid = dz.getAttribute("data-question-id") || dz.id;
  const groupKey = dz.getAttribute("data-dd-group") || "";
  dz.setAttribute("data-item", "");
  dz.classList.remove("filled", "active-target", "dragover");
  dz.removeAttribute("draggable");
  dz.innerHTML = `<span class="v2-dz-placeholder">Drop or click option</span>`;
  v2RefreshListeningUsedStates(groupKey);
  if (qid) updateQNavState(String(qid));
}

function v2AssignListeningDropzone(dz, val) {
  if (!dz) return;
  const cleanVal = String(val || "").trim();
  if (!cleanVal) {
    v2ClearListeningDropzone(dz);
    return;
  }
  const qid = dz.getAttribute("data-question-id") || dz.id;
  const groupKey = dz.getAttribute("data-dd-group") || "";
  dz.setAttribute("data-item", cleanVal);
  dz.classList.add("filled");
  dz.classList.remove("active-target", "dragover");
  dz.setAttribute("draggable", "true");
  dz.innerHTML = `<span class="v2-dz-val">${escapeHtml(cleanVal)}</span><button type="button" class="v2-dd-clear-btn" title="Remove">✕</button>`;

  const rmBtn = dz.querySelector(".v2-dd-clear-btn");
  if (rmBtn) {
    rmBtn.addEventListener("click", (ev) => {
      ev.stopPropagation();
      v2ClearListeningDropzone(dz);
    });
  }
  v2RefreshListeningUsedStates(groupKey);
  if (qid) updateQNavState(String(qid));
}

function initDragAndDrop() {
  document.querySelectorAll(".v2-dd-card").forEach((card) => {
    card.addEventListener("dragstart", (e) => {
      if (examLocked) { e.preventDefault(); return; }
      __v2ListeningActiveDrag = {
        type: "card",
        el: card,
        item: card.getAttribute("data-item") || card.textContent.trim(),
        ddClass: card.getAttribute("data-class") || "",
        groupKey: card.getAttribute("data-dd-group") || ""
      };
      card.style.opacity = "0.5";
      e.dataTransfer.effectAllowed = "copyMove";
      e.dataTransfer.setData("text/plain", __v2ListeningActiveDrag.item);
    });

    card.addEventListener("dragend", () => {
      card.style.opacity = "1";
      __v2ListeningActiveDrag = null;
      document.querySelectorAll(".v2-dropzone.dragover").forEach(z => z.classList.remove("dragover"));
    });

    card.addEventListener("click", () => {
      if (examLocked) return;
      const wasSelected = card.classList.contains("selected");
      document.querySelectorAll(".v2-dd-card.selected").forEach(c => c.classList.remove("selected"));
      document.querySelectorAll(".v2-dropzone.active-target").forEach(z => z.classList.remove("active-target"));
      if (wasSelected) {
        __v2ListeningSelectedCard = null;
        return;
      }
      card.classList.add("selected");
      __v2ListeningSelectedCard = {
        el: card,
        item: card.getAttribute("data-item") || card.textContent.trim(),
        ddClass: card.getAttribute("data-class") || "",
        groupKey: card.getAttribute("data-dd-group") || ""
      };
      const gk = __v2ListeningSelectedCard.groupKey;
      document.querySelectorAll(gk ? `.v2-dropzone[data-dd-group="${gk}"]` : ".v2-dropzone").forEach(z => z.classList.add("active-target"));
    });
  });

  document.querySelectorAll(".v2-dropzone").forEach((dz) => {
    dz.addEventListener("dragstart", (e) => {
      if (examLocked) { e.preventDefault(); return; }
      const currentItem = (dz.getAttribute("data-item") || "").trim();
      if (!currentItem) {
        e.preventDefault();
        return;
      }
      __v2ListeningActiveDrag = {
        type: "dropzone",
        el: dz,
        item: currentItem,
        ddClass: dz.getAttribute("data-class") || "",
        groupKey: dz.getAttribute("data-dd-group") || ""
      };
      e.dataTransfer.effectAllowed = "move";
      e.dataTransfer.setData("text/plain", currentItem);
    });

    dz.addEventListener("dragover", (e) => {
      if (examLocked) return;
      e.preventDefault();
      e.dataTransfer.dropEffect = "move";
      dz.classList.add("dragover");
    });

    dz.addEventListener("dragleave", () => {
      dz.classList.remove("dragover");
    });

    dz.addEventListener("drop", (e) => {
      e.preventDefault();
      e.stopPropagation();
      dz.classList.remove("dragover");
      if (examLocked || !__v2ListeningActiveDrag) return;

      const targetGroup = dz.getAttribute("data-dd-group") || "";
      const targetClass = dz.getAttribute("data-class") || "";
      if ((__v2ListeningActiveDrag.groupKey && targetGroup && __v2ListeningActiveDrag.groupKey !== targetGroup) ||
          (!__v2ListeningActiveDrag.groupKey && __v2ListeningActiveDrag.ddClass !== targetClass)) {
        dz.classList.add("invalid-drop");
        setTimeout(() => dz.classList.remove("invalid-drop"), 800);
        return;
      }

      if (__v2ListeningActiveDrag.type === "dropzone" && __v2ListeningActiveDrag.el !== dz) {
        const prevTargetVal = (dz.getAttribute("data-item") || "").trim();
        v2AssignListeningDropzone(dz, __v2ListeningActiveDrag.item);
        if (prevTargetVal) v2AssignListeningDropzone(__v2ListeningActiveDrag.el, prevTargetVal);
        else v2ClearListeningDropzone(__v2ListeningActiveDrag.el);
      } else {
        v2AssignListeningDropzone(dz, __v2ListeningActiveDrag.item);
      }
      __v2ListeningActiveDrag = null;
    });

    dz.addEventListener("click", () => {
      if (examLocked || !__v2ListeningSelectedCard) return;
      const targetGroup = dz.getAttribute("data-dd-group") || "";
      const targetClass = dz.getAttribute("data-class") || "";
      if ((__v2ListeningSelectedCard.groupKey && targetGroup && __v2ListeningSelectedCard.groupKey !== targetGroup) ||
          (!__v2ListeningSelectedCard.groupKey && __v2ListeningSelectedCard.ddClass !== targetClass)) {
        return;
      }
      v2AssignListeningDropzone(dz, __v2ListeningSelectedCard.item);
      __v2ListeningSelectedCard = null;
      document.querySelectorAll(".v2-dd-card.selected").forEach(c => c.classList.remove("selected"));
      document.querySelectorAll(".v2-dropzone.active-target").forEach(z => z.classList.remove("active-target"));
    });
  });

  document.querySelectorAll(".box:not(.v2-dd-card):not(.v2-dropzone), .diagram-box:not(.v2-dropzone)").forEach(item => addDragEvents(item));
}

// ==========================================
// 10. BOTTOM QUESTION NAVIGATION BUTTONS
// ==========================================
function isQuestionAnswered(qid) {
  const textInput = document.querySelector(`input[type="text"][data-question-id="${qid}"], input[type="text"][placeholder="${qid}"]`);
  if (textInput && textInput.value.trim() !== "") return true;

  const inputsByName = document.querySelectorAll(`input[name="${qid}"]`);
  for (const el of inputsByName) {
    if (el.checked) return true;
  }
  const select = document.getElementById(qid);
  if (select && select.tagName === "SELECT" && select.value && select.value.trim() !== "") return true;

  const dropzone = document.getElementById(String(qid));
  if (dropzone) {
    if (dropzone.classList.contains("v2-dropzone")) {
      return dropzone.classList.contains("filled") || String(dropzone.getAttribute("data-item") || "").trim() !== "";
    }
    if (dropzone.textContent.trim() !== "" && dropzone.textContent.trim().toLowerCase() !== "empty") return true;
  }

  return false;
}

function updateQNavState(qid) {
  const btn = document.querySelector(`.qnav-btn[data-qid="${qid}"], .cl-q-btn[data-qid="${qid}"], #q-dot-${qid}`);
  if (!btn) return;
  const isAns = isQuestionAnswered(qid);
  btn.classList.toggle("attempted", isAns);
  btn.classList.toggle("answered", isAns);
  updatePartSummaries();
}

function createPartQuestionNavButtons() {
  for (let part = 1; part <= 4; part++) {
    const partEl = document.getElementById(`part-${part}`);
    const container = document.querySelector(`.question-button-container[data-part="${part}"]`) || document.getElementById(`partNums-${part}`);
    if (!container) continue;
    container.innerHTML = "";

    let qIds = [];
    if (partEl) {
      const qEls = partEl.querySelectorAll("[data-question-id], [id]");
      qEls.forEach(el => {
        const attr = el.getAttribute("data-question-id") || el.getAttribute("placeholder");
        if (!attr) return;
        const ids = attr.split(" ").map(s => s.match(/\d+/)?.[0]).filter(Boolean);
        ids.forEach(idNum => {
          const n = Number(idNum);
          if (n >= 1 && n <= 40 && !qIds.includes(n)) qIds.push(n);
        });
      });
    }

    if (qIds.length === 0) {
      const startQ = (part - 1) * 10 + 1;
      const endQ = part * 10;
      for (let i = startQ; i <= endQ; i++) qIds.push(i);
    } else {
      qIds.sort((a, b) => a - b);
    }

    qIds.forEach(qid => {
      const b = document.createElement("button");
      b.className = "qnav-btn cl-q-btn";
      b.type = "button";
      b.setAttribute("data-qid", qid);
      b.id = `q-dot-${qid}`;
      b.title = `Question ${qid}`;
      b.innerHTML = `<span class="cl-q-dash"></span><span class="cl-q-label">${qid}</span>`;
      if (qid === activeQuestion) {
        b.classList.add("current", "current-focus");
      }
      if (typeof isQuestionAnswered === "function" && isQuestionAnswered(qid)) {
        b.classList.add("attempted", "answered");
      }
      b.addEventListener("click", (ev) => {
        ev.stopPropagation();
        goToQuestion(qid);
      });
      container.appendChild(b);
    });
  }
  updatePartSummaries();
  updateNavArrows();
}

function attachAnswerListeners() {
  document.querySelectorAll('input[type="text"]').forEach(inp => {
    inp.addEventListener('input', () => {
      const qid = inp.getAttribute('data-question-id') || inp.getAttribute('placeholder');
      if (qid) updateQNavState(String(qid));
    });
  });

  document.querySelectorAll('input[type="radio"], input[type="checkbox"]').forEach(inp => {
    inp.addEventListener('change', () => {
      const found = String(inp.name).match(/\d+/);
      if (found) updateQNavState(found[0]);
    });
  });

  document.querySelectorAll('select').forEach(sel => {
    sel.addEventListener('change', () => {
      if (sel.id && sel.selectedIndex > 0 && sel.value !== "") {
        updateQNavState(String(sel.id));
      }
    });
  });
}

// ==========================================
// 11. TIME-UP FLOW (NOTIFICATION + PREVIEW + START READING)
// ==========================================
function injectResultStyles() {
  if (document.getElementById("bc-result-styles")) return;
  const style = document.createElement("style");
  style.id = "bc-result-styles";
  style.textContent = `
    .exam-locked .box, .exam-locked .diagram-box { pointer-events: none; }

    .bc-overlay {
      position: fixed;
      inset: 0;
      background: rgba(11, 27, 60, 0.82);
      backdrop-filter: blur(8px);
      -webkit-backdrop-filter: blur(8px);
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 100000;
      padding: 16px;
      overflow-y: auto;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
    }
    .bc-card {
      background: #ffffff;
      border-radius: 20px;
      width: 100%;
      max-width: 500px;
      max-height: 94vh;
      overflow-y: auto;
      box-shadow: 0 26px 65px -10px rgba(11, 27, 68, 0.45), 0 0 0 1px rgba(255, 255, 255, 0.6);
      animation: bcPop .26s cubic-bezier(0.16, 1, 0.3, 1);
    }
    @keyframes bcPop {
      from { transform: scale(0.92); opacity: 0; }
      to { transform: scale(1); opacity: 1; }
    }
    .bc-card-head {
      background: linear-gradient(135deg, #071d4f, #0a2a6e 55%, #1b4fb3);
      color: #fff;
      padding: 22px 20px 18px;
      text-align: center;
      border-bottom: 4px solid #d52b1e;
    }
    .bc-card-head h2 { margin: 0 0 4px; font-size: 22px; letter-spacing: .2px; }
    .bc-card-head p { margin: 0; font-size: 13px; opacity: .85; }
    .bc-card-body { padding: 16px 22px 4px; color: #1f2a44; font-size: 14.5px; line-height: 1.5; text-align: center; }
    .bc-card-note { font-size: 12.5px; color: #5b6783; margin-top: 8px; }
    .bc-card-actions { display: flex; gap: 10px; padding: 12px 22px 22px; flex-wrap: wrap; }

    .bc-btn { flex: 1; min-width: 160px; padding: 11px 16px; border-radius: 10px; font-size: 14.5px; font-weight: 700; cursor: pointer; border: 2px solid transparent; transition: all .2s; }
    .bc-btn-blue { background: #fff; color: #0a2a6e; border-color: #0a2a6e; }
    .bc-btn-blue:hover { background: #0a2a6e; color: #fff; }
    .bc-btn-red { background: #d52b1e; color: #fff; border-color: #d52b1e; }
    .bc-btn-red:hover { background: #b01f14; border-color: #b01f14; }
    .bc-btn:disabled { opacity: .6; cursor: not-allowed; }

    .bc-card-modern {
      max-width: 500px;
      border-radius: 20px;
      box-shadow: 0 28px 70px -10px rgba(8, 20, 50, 0.48), 0 0 0 1px rgba(255, 255, 255, 0.5);
    }
    .bc-card-modern .bc-card-head {
      position: relative;
      padding: 22px 20px 18px;
      overflow: hidden;
      background: linear-gradient(145deg, #071c4c 0%, #0d2c6e 52%, #19469d 100%);
      border-bottom: 4px solid #e11d48;
    }
    .bc-card-modern .bc-card-head::before {
      content: "";
      position: absolute;
      width: 200px;
      height: 200px;
      border-radius: 50%;
      background: radial-gradient(circle, rgba(255,255,255,0.09) 0%, rgba(255,255,255,0) 70%);
      top: -90px;
      right: -50px;
      pointer-events: none;
    }
    .bc-card-modern .bc-card-head::after {
      content: "";
      position: absolute;
      width: 150px;
      height: 150px;
      border-radius: 50%;
      background: radial-gradient(circle, rgba(225,29,72,0.25) 0%, rgba(225,29,72,0) 70%);
      bottom: -70px;
      left: -30px;
      pointer-events: none;
    }
    .bc-icon {
      position: relative;
      z-index: 1;
      width: 52px;
      height: 52px;
      margin: 0 auto 10px;
      border-radius: 50%;
      background: #ffffff;
      display: flex;
      align-items: center;
      justify-content: center;
      box-shadow: 0 0 0 3px rgba(255, 255, 255, 0.25), 0 0 0 6px rgba(225, 29, 72, 0.25), 0 8px 20px rgba(0,0,0,0.20);
    }
    .bc-card-modern .bc-card-head h2 {
      position: relative;
      z-index: 1;
      font-size: 22px;
      font-weight: 800;
      letter-spacing: -0.3px;
      color: #ffffff;
      margin: 0 0 4px;
    }
    .bc-badge-pill {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      padding: 3px 10px;
      background: rgba(255,255,255,0.12);
      border: 1px solid rgba(255,255,255,0.2);
      border-radius: 20px;
      font-size: 10.5px;
      font-weight: 700;
      letter-spacing: 1px;
      text-transform: uppercase;
      color: #e2e8f0;
      position: relative;
      z-index: 1;
    }
    .bc-lead { margin: 0 0 12px; font-size: 14px; color: #475569; line-height: 1.45; }
    .bc-pills { display: flex; gap: 10px; justify-content: center; margin-bottom: 12px; }
    .bc-pill {
      flex: 1;
      max-width: 155px;
      padding: 8px 12px;
      border-radius: 12px;
      text-align: center;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      border: 1.5px solid transparent;
      transition: all .2s;
    }
    .bc-pill b { display: block; font-size: 24px; font-weight: 800; line-height: 1.1; margin-bottom: 2px; }
    .bc-pill span { font-size: 10.5px; text-transform: uppercase; letter-spacing: .8px; font-weight: 700; opacity: .9; }
    .bc-pill-blue { background: #f0f6ff; border-color: #bfdbfe; color: #1e40af; box-shadow: 0 2px 6px rgba(30,64,175,0.06); }
    .bc-pill-red { background: #fef2f2; border-color: #fecaca; color: #b91c1c; box-shadow: 0 2px 6px rgba(185,28,28,0.06); }
    .bc-question { margin: 0; font-weight: 700; color: #0f172a; font-size: 14px; letter-spacing: -0.2px; }
    .bc-options { display: flex; flex-direction: column; gap: 8px; padding: 10px 20px 4px; }
    .bc-option {
      position: relative;
      display: flex;
      align-items: center;
      gap: 12px;
      width: 100%;
      text-align: left;
      padding: 10px 14px;
      border-radius: 12px;
      border: 1.5px solid transparent;
      cursor: pointer;
      transition: all .2s cubic-bezier(0.16, 1, 0.3, 1);
      font-family: inherit;
      outline: none;
    }
    .bc-option-icon {
      width: 38px;
      height: 38px;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
      transition: transform .2s ease;
    }
    .bc-option:hover .bc-option-icon { transform: scale(1.06); }
    .bc-option-text { display: flex; flex-direction: column; gap: 1px; }
    .bc-option-text strong { font-size: 14.5px; font-weight: 700; line-height: 1.2; }
    .bc-option-text small { font-size: 11.5px; opacity: .82; line-height: 1.3; }
    
    .bc-option-blue {
      background: #ffffff;
      color: #0a2a6e;
      border-color: #cbd5e1;
    }
    .bc-option-blue .bc-option-icon { background: #eef4ff; color: #1d4ed8; }
    .bc-option-blue:hover {
      background: #f8fbff;
      border-color: #1d4ed8;
      transform: translateY(-2px);
      box-shadow: 0 6px 18px rgba(29,78,216,.14);
    }
    
    .bc-option-red {
      background: linear-gradient(135deg, #d52b1e 0%, #b81b10 100%);
      color: #ffffff;
      border-color: transparent;
      box-shadow: 0 4px 12px rgba(213,43,30,0.22);
    }
    .bc-option-red .bc-option-icon { background: rgba(255,255,255,0.22); color: #ffffff; }
    .bc-option-red:hover {
      background: linear-gradient(135deg, #b81b10 0%, #9e140a 100%);
      transform: translateY(-2px);
      box-shadow: 0 6px 20px rgba(213,43,30,.35);
    }
    
    .bc-option-finish {
      background: #ffffff;
      border-color: #e2e8f0;
      color: #334155;
    }
    .bc-option-finish .bc-option-icon { background: #f1f5f9; color: #475569; }
    .bc-option-finish:hover {
      background: #fef2f2;
      border-color: #fca5a5;
      color: #991b1b;
      transform: translateY(-2px);
      box-shadow: 0 6px 18px rgba(220,38,38,.12);
    }
    .bc-option-finish:hover .bc-option-icon { background: #fee2e2; color: #dc2626; }
    
    .bc-option:disabled { opacity: .65; cursor: not-allowed; transform: none !important; box-shadow: none !important; }
    .bc-card-note-bottom {
      margin: 8px 20px 14px;
      text-align: center;
      font-size: 11.5px;
      color: #64748b;
      line-height: 1.35;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 5px;
    }

    .bc-result { position: fixed; inset: 0; z-index: 100001; background: #eef2f9; overflow-y: auto; font-family: "Segoe UI", system-ui, -apple-system, Arial, sans-serif; color: #1f2a44; }
    .bc-result-header { background: linear-gradient(135deg, #071d4f, #0a2a6e 55%, #1b4fb3); color: #fff; padding: 30px 20px 80px; text-align: center; border-bottom: 6px solid #d52b1e; }
    .bc-result-header h1 { margin: 0; font-size: 28px; letter-spacing: .4px; }
    .bc-result-header p { margin: 8px 0 0; opacity: .85; font-size: 14px; }
    .bc-result-wrap { max-width: 920px; margin: -56px auto 30px; padding: 0 16px; }

    .bc-score-card { background: #fff; border-radius: 16px; box-shadow: 0 12px 32px rgba(10,42,110,.18); padding: 28px; display: flex; gap: 30px; align-items: center; justify-content: center; flex-wrap: wrap; border-top: 4px solid #d52b1e; }
    .bc-ring { width: 160px; height: 160px; border-radius: 50%; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
    .bc-ring-inner { width: 124px; height: 124px; border-radius: 50%; background: #fff; display: flex; flex-direction: column; align-items: center; justify-content: center; }
    .bc-ring-score { font-size: 40px; font-weight: 800; color: #0a2a6e; line-height: 1; }
    .bc-ring-total { font-size: 14px; font-weight: 700; color: #d52b1e; margin-top: 4px; }
    .bc-score-info { flex: 1; min-width: 260px; }
    .bc-score-info h2 { margin: 0 0 4px; font-size: 20px; color: #0a2a6e; }
    .bc-score-info p { margin: 0 0 14px; font-size: 14px; color: #5b6783; }
    .bc-stats { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; }
    .bc-stat { border-radius: 10px; padding: 12px 8px; text-align: center; }
    .bc-stat b { display: block; font-size: 24px; line-height: 1.1; }
    .bc-stat span { font-size: 12px; text-transform: uppercase; letter-spacing: .5px; }
    .bc-stat-ok { background: #e8efff; color: #0a2a6e; }
    .bc-stat-bad { background: #fdeceb; color: #d52b1e; }
    .bc-stat-skip { background: #f0f2f7; color: #5b6783; }

    .bc-parts { display: grid; grid-template-columns: repeat(4, 1fr); gap: 12px; margin: 18px 0; }
    .bc-part-box { background: #fff; border-radius: 12px; padding: 14px; box-shadow: 0 4px 14px rgba(10,42,110,.10); border-bottom: 3px solid #0a2a6e; }
    .bc-part-box h4 { margin: 0 0 6px; font-size: 13px; color: #5b6783; text-transform: uppercase; letter-spacing: .5px; }
    .bc-part-box .bc-part-score { font-size: 22px; font-weight: 800; color: #0a2a6e; }
    .bc-part-box .bc-part-score small { font-size: 13px; color: #d52b1e; font-weight: 700; }
    .bc-bar { height: 6px; background: #f3c9c6; border-radius: 4px; margin-top: 8px; overflow: hidden; }
    .bc-bar > div { height: 100%; background: #0a2a6e; }

    .bc-review-title { display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 10px; margin: 24px 0 12px; }
    .bc-review-title h3 { margin: 0; font-size: 20px; color: #0a2a6e; border-left: 5px solid #d52b1e; padding-left: 10px; }
    .bc-tabs { display: flex; gap: 8px; flex-wrap: wrap; }
    .bc-tab { padding: 7px 14px; border-radius: 20px; border: 2px solid #0a2a6e; background: #fff; color: #0a2a6e; font-weight: 700; font-size: 13px; cursor: pointer; }
    .bc-tab.active { background: #0a2a6e; color: #fff; }

    .bc-part-sec-title { margin: 18px 0 8px; font-size: 14px; color: #fff; background: #0a2a6e; display: inline-block; padding: 5px 14px; border-radius: 6px; }
    .bc-review-item { display: flex; align-items: center; gap: 14px; background: #fff; border-radius: 10px; padding: 10px 14px; margin-bottom: 8px; border-left: 5px solid #0a2a6e; box-shadow: 0 2px 8px rgba(10,42,110,.07); }
    .bc-review-item.bad { border-left-color: #d52b1e; background: #fffafa; }
    .bc-q-num { width: 38px; height: 38px; border-radius: 50%; background: #0a2a6e; color: #fff; display: flex; align-items: center; justify-content: center; font-weight: 800; font-size: 15px; flex-shrink: 0; }
    .bc-review-item.bad .bc-q-num { background: #d52b1e; }
    .bc-review-body { flex: 1; font-size: 14.5px; }
    .bc-review-body > div { margin-bottom: 4px; }
    .bc-lbl { font-weight: 600; color: #5b6783; width: 120px; display: inline-block; font-size: 12.5px; text-transform: uppercase; letter-spacing: .4px; }
    .bc-val { font-weight: 700; color: #1f2a44; }
    .bc-val.right { color: #0e7039; }
    .bc-val.wrong { color: #d52b1e; }
    .bc-val.empty { color: #8892a4; font-style: italic; font-weight: normal; }
    .bc-mark { font-size: 22px; font-weight: 800; width: 30px; text-align: center; }
    .bc-review-item.ok .bc-mark { color: #0e7039; }
    .bc-review-item.bad .bc-mark { color: #d52b1e; }

    .bc-result-footer { background: #fff; border-top: 1px solid #d8e0ee; padding: 22px 20px; text-align: center; margin-top: 30px; }
    .bc-result-footer p { margin: 0 0 14px; color: #5b6783; font-size: 14px; }

    /* Unified Compact End-of-Module Popup */
    .mp-mod-overlay { position: fixed; inset: 0; z-index: 100005; background: rgba(15, 23, 42, 0.58); backdrop-filter: blur(5px); -webkit-backdrop-filter: blur(5px); display: flex; align-items: center; justify-content: center; padding: 16px; font-family: "Inter", "Segoe UI", system-ui, -apple-system, sans-serif; color: #0f172a; }
    .mp-mod-card { background: #ffffff; border-radius: 20px; width: 100%; max-width: 520px; max-height: 90vh; overflow-y: auto; box-shadow: 0 24px 64px rgba(15, 23, 42, 0.28); border: 1px solid #e2e8f0; padding: 22px 24px 20px; box-sizing: border-box; }
    .mp-mod-top { display: flex; align-items: center; justify-content: space-between; gap: 10px; padding-bottom: 14px; border-bottom: 1px solid #f1f5f9; margin-bottom: 16px; }
    .mp-mod-logo { height: 26px; width: auto; object-fit: contain; display: block; }
    .mp-mod-pill { font-size: 11px; font-weight: 800; letter-spacing: 0.6px; text-transform: uppercase; color: #1565c9; background: #eff6ff; border: 1px solid #dbeafe; padding: 4px 10px; border-radius: 999px; }
    .mp-mod-title { margin: 0 0 4px; font-size: 19px; font-weight: 800; color: #0b2b52; letter-spacing: -0.2px; }
    .mp-mod-sub { margin: 0 0 16px; font-size: 13px; color: #64748b; line-height: 1.45; }
    .mp-mod-scorebox { display: grid; grid-template-columns: 155px 1fr; gap: 14px; background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 14px; padding: 14px; margin-bottom: 16px; align-items: center; }
    .mp-mod-bandtile { background: linear-gradient(150deg, #071c4c 0%, #0b2b52 55%, #1565c9 100%); color: #ffffff; border-radius: 12px; padding: 14px 10px; text-align: center; }
    .mp-mod-bandlbl { font-size: 10px; font-weight: 800; letter-spacing: 1px; text-transform: uppercase; opacity: 0.85; color: #ffffff; }
    .mp-mod-bandval { font-size: 34px; font-weight: 900; line-height: 1.1; margin: 4px 0; color: #ffffff; }
    .mp-mod-cefr { display: inline-block; font-size: 10.5px; font-weight: 700; padding: 2px 8px; border-radius: 999px; background: rgba(255,255,255,0.18); color: #ffffff; }
    .mp-mod-rawcol { display: flex; flex-direction: column; gap: 8px; }
    .mp-mod-rawtop { display: flex; align-items: baseline; justify-content: space-between; gap: 8px; }
    .mp-mod-rawscore { font-size: 26px; font-weight: 900; color: #0b2b52; line-height: 1; }
    .mp-mod-rawscore small { font-size: 14px; font-weight: 700; color: #64748b; }
    .mp-mod-pct { font-size: 12.5px; font-weight: 800; color: #1565c9; }
    .mp-mod-bar { width: 100%; height: 6px; border-radius: 999px; background: #e2e8f0; overflow: hidden; }
    .mp-mod-bar > div { height: 100%; border-radius: 999px; background: linear-gradient(90deg, #1565c9, #2563eb); }
    .mp-mod-stats { display: flex; gap: 10px; flex-wrap: wrap; font-size: 12px; font-weight: 700; color: #64748b; }
    .mp-mod-stats .ok { color: #15803d; }
    .mp-mod-stats .bad { color: #dc2626; }
    .mp-mod-drawer { display: none; border: 1px solid #e2e8f0; border-radius: 12px; background: #fbfdff; margin-bottom: 16px; overflow: hidden; }
    .mp-mod-drawer.open { display: block; }
    .mp-mod-drawer-head { display: flex; align-items: center; justify-content: space-between; gap: 8px; padding: 9px 12px; background: #f1f5f9; border-bottom: 1px solid #e2e8f0; }
    .mp-mod-drawer-head span { font-size: 12px; font-weight: 800; color: #0b2b52; }
    .mp-mod-filters { display: flex; gap: 6px; }
    .mp-mod-fbtn { padding: 3px 10px; border-radius: 999px; border: 1px solid #cbd5e1; background: #ffffff; color: #475569; font-size: 11px; font-weight: 700; cursor: pointer; font-family: inherit; }
    .mp-mod-fbtn.active { background: #0b2b52; border-color: #0b2b52; color: #ffffff; }
    .mp-mod-list { max-height: 210px; overflow-y: auto; padding: 8px; display: flex; flex-direction: column; gap: 6px; }
    .mp-mod-row { display: flex; align-items: center; gap: 10px; padding: 7px 10px; border-radius: 8px; background: #ffffff; border: 1px solid #e2e8f0; border-left: 3px solid #16a34a; font-size: 12.5px; }
    .mp-mod-row.bad { border-left-color: #dc2626; background: #fffcfc; }
    .mp-mod-qnum { width: 26px; height: 26px; border-radius: 6px; background: #ecfdf5; color: #15803d; font-weight: 800; font-size: 11.5px; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
    .mp-mod-row.bad .mp-mod-qnum { background: #fef2f2; color: #dc2626; }
    .mp-mod-ans { flex: 1; display: grid; grid-template-columns: 1fr 1fr; gap: 6px; min-width: 0; }
    .mp-mod-ans small { display: block; font-size: 9.5px; text-transform: uppercase; letter-spacing: 0.4px; color: #94a3b8; font-weight: 700; }
    .mp-mod-ans strong { font-weight: 700; color: #0f172a; word-break: break-word; }
    .mp-mod-ans strong.wrong { color: #dc2626; }
    .mp-mod-ans strong.empty { color: #94a3b8; font-style: italic; font-weight: 500; }
    .mp-mod-actions { display: flex; flex-direction: column; gap: 9px; }
    .mp-mod-primary { width: 100%; padding: 12px 16px; border-radius: 10px; border: none; background: #d52b1e; color: #ffffff; font-size: 14px; font-weight: 800; cursor: pointer; font-family: inherit; transition: background 0.16s ease; }
    .mp-mod-primary:hover { background: #b91c1c; }
    .mp-mod-primary:disabled { opacity: 0.6; cursor: not-allowed; }
    .mp-mod-secrow { display: grid; grid-template-columns: 1fr 1fr; gap: 9px; }
    .mp-mod-secbtn { padding: 10px 12px; border-radius: 10px; border: 1.5px solid #cbd5e1; background: #ffffff; color: #0b2b52; font-size: 12.5px; font-weight: 700; cursor: pointer; font-family: inherit; transition: all 0.16s ease; }
    .mp-mod-secbtn:hover { background: #f1f5f9; border-color: #94a3b8; }
    .mp-mod-secbtn.active { background: #eff6ff; border-color: #1565c9; color: #1565c9; }
    .mp-mod-note { margin: 14px 0 0; font-size: 11.5px; color: #64748b; text-align: center; line-height: 1.45; }
    @media (max-width: 520px) {
      .mp-mod-card { padding: 18px 16px; }
      .mp-mod-scorebox { grid-template-columns: 1fr; }
      .mp-mod-secrow { grid-template-columns: 1fr; }
    }
  `;
  document.head.appendChild(style);
}

function lockExam() {
  document.body.classList.add("exam-locked");
  const root = document.getElementById("quiz-form") || document.body;
  root.querySelectorAll("input, select, textarea").forEach((el) => { el.disabled = true; });
}

function endListeningTest(reason) {
  if (examLocked) return;
  examLocked = true;

  if (typeof currentAudio !== "undefined" && currentAudio) {
    try {
      currentAudio.pause();
      currentAudio.currentTime = 0;
    } catch (e) {}
  }

  if (typeof minuteInterval !== "undefined") clearInterval(minuteInterval);
  if (typeof secondsInterval !== "undefined") clearInterval(secondsInterval);

  if (submitModal) submitModal.style.display = "none";
  if (fullscreenModal) fullscreenModal.style.display = "none";
  const listeningOverlay = document.getElementById("listeningOverlay");
  if (listeningOverlay) listeningOverlay.style.display = "none";

  if (reason === "timeup") {
    const minutesDisplay = document.getElementById("minutes");
    const secondsDisplay = document.getElementById("seconds");
    if (minutesDisplay) minutesDisplay.textContent = "00";
    if (secondsDisplay) secondsDisplay.textContent = "00";
  }

  lockExam();
  inputCheckUpdated();
  showTimeUpModal(reason);
}

function handleTimeUp() {
  endListeningTest("timeup");
}

function countAnswered() {
  return Object.keys(officialAnswers).filter((k) =>
    (answerArrayUpdated[k] || []).some((a) => String(a).trim() !== "")
  ).length;
}

function calculateListeningBandCompact(correct) {
  const c = Number(correct) || 0;
  if (c >= 39) return 9.0;
  if (c >= 37) return 8.5;
  if (c >= 35) return 8.0;
  if (c >= 32) return 7.5;
  if (c >= 30) return 7.0;
  if (c >= 26) return 6.5;
  if (c >= 23) return 6.0;
  if (c >= 18) return 5.5;
  if (c >= 16) return 5.0;
  if (c >= 13) return 4.5;
  if (c >= 10) return 4.0;
  if (c >= 6) return 3.5;
  if (c >= 4) return 3.0;
  return 2.5;
}

function getListeningCefr(band) {
  const b = parseFloat(band);
  if (b >= 8.5) return "CEFR C2";
  if (b >= 7.0) return "CEFR C1";
  if (b >= 5.5) return "CEFR B2";
  if (b >= 4.0) return "CEFR B1";
  return "CEFR A2";
}

function showTimeUpModal(reason) {
  injectResultStyles();
  const existing = document.getElementById("bc-timeup-modal");
  if (existing) existing.remove();

  inputCheckUpdated();
  const results = buildResultList();
  const total = results.length || TOTAL_QUESTIONS;
  const correct = results.filter((r) => r.isCorrect).length;
  const unanswered = results.filter((r) => !r.answered).length;
  const wrongOnly = Math.max(0, total - correct - unanswered);
  const wrongAll = total - correct;
  const pct = Math.round((correct / total) * 100);
  const band = calculateListeningBandCompact(correct);
  const cefr = getListeningCefr(band);

  const isTimeUp = reason === "timeup";
  const title = isTimeUp ? "Time's Up — Listening Locked" : "Listening Test Completed";
  const lead = isTimeUp
    ? "Your Listening test time has ended. Review your quick score below or continue to Reading."
    : "Great job! Here is your instant Listening score. Continue to Reading when ready.";

  const rowsHtml = results.map((r) => {
    const userVal = r.answered
      ? `<strong class="${r.isCorrect ? "" : "wrong"}">${escapeHtml(r.user)}</strong>`
      : `<strong class="empty">Not answered</strong>`;
    return `
      <div class="mp-mod-row ${r.isCorrect ? "ok" : "bad"}" data-ok="${r.isCorrect ? 1 : 0}">
        <div class="mp-mod-qnum">${escapeHtml(r.id)}</div>
        <div class="mp-mod-ans">
          <div><small>Your answer</small>${userVal}</div>
          <div><small>Correct answer</small><strong>${escapeHtml(r.correct)}</strong></div>
        </div>
      </div>`;
  }).join("");

  const html = `
    <div id="bc-timeup-modal" class="mp-mod-overlay">
      <div class="mp-mod-card" role="dialog" aria-modal="true">
        <div class="mp-mod-top">
          <img src="/Brandlogo.png" alt="IELTS Mockpoint" class="mp-mod-logo">
          <span class="mp-mod-pill">Listening Completed</span>
        </div>

        <h2 class="mp-mod-title">${title}</h2>
        <p class="mp-mod-sub">${lead}</p>

        <div class="mp-mod-scorebox">
          <div class="mp-mod-bandtile">
            <div class="mp-mod-bandlbl">Band Score</div>
            <div class="mp-mod-bandval">${band.toFixed(1)}</div>
            <span class="mp-mod-cefr">${cefr}</span>
          </div>
          <div class="mp-mod-rawcol">
            <div class="mp-mod-rawtop">
              <div class="mp-mod-rawscore">${correct} <small>/ ${total}</small></div>
              <span class="mp-mod-pct">${pct}%</span>
            </div>
            <div class="mp-mod-bar"><div style="width:${pct}%;"></div></div>
            <div class="mp-mod-stats">
              <span class="ok">✓ ${correct} Correct</span>
              <span class="bad">✕ ${wrongOnly} Wrong</span>
              <span>– ${unanswered} Empty</span>
            </div>
          </div>
        </div>

        <div id="mp-mod-drawer" class="mp-mod-drawer">
          <div class="mp-mod-drawer-head">
            <span>Quick Answer Check</span>
            <div class="mp-mod-filters">
              <button type="button" class="mp-mod-fbtn active" data-f="wrong">Mistakes (${wrongAll})</button>
              <button type="button" class="mp-mod-fbtn" data-f="all">All (${total})</button>
            </div>
          </div>
          <div class="mp-mod-list" id="mp-mod-list">
            ${rowsHtml}
          </div>
        </div>

        <div class="mp-mod-actions">
          <button id="bc-timeup-start-btn" class="mp-mod-primary" type="button">Continue to Reading Test &rarr;</button>
          <div class="mp-mod-secrow">
            <button id="bc-preview-btn" class="mp-mod-secbtn" type="button">${wrongAll > 0 ? `View Mistakes (${wrongAll})` : `View Answers (${total})`}</button>
            <button id="bc-finish-full-test-btn" class="mp-mod-secbtn" type="button">Finish &amp; Exit to Mocks</button>
          </div>
        </div>

        <p class="mp-mod-note">Full Transcript Highlights &amp; Explanations are available after completing the Full Mock or in your Dashboard.</p>
      </div>
    </div>
  `;
  document.body.insertAdjacentHTML("beforeend", html);

  const modal = document.getElementById("bc-timeup-modal");
  const drawer = document.getElementById("mp-mod-drawer");
  const previewBtn = document.getElementById("bc-preview-btn");

  function applyDrawerFilter(mode) {
    modal.querySelectorAll(".mp-mod-row").forEach((row) => {
      const ok = row.getAttribute("data-ok") === "1";
      row.style.display = mode === "all" || !ok ? "flex" : "none";
    });
  }
  applyDrawerFilter(wrongAll > 0 ? "wrong" : "all");
  if (wrongAll === 0) {
    modal.querySelectorAll(".mp-mod-fbtn").forEach((b) => b.classList.toggle("active", b.getAttribute("data-f") === "all"));
  }

  modal.querySelectorAll(".mp-mod-fbtn").forEach((btn) => {
    btn.addEventListener("click", () => {
      modal.querySelectorAll(".mp-mod-fbtn").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      applyDrawerFilter(btn.getAttribute("data-f"));
    });
  });

  if (previewBtn && drawer) {
    previewBtn.addEventListener("click", () => {
      const open = drawer.classList.toggle("open");
      previewBtn.classList.toggle("active", open);
      previewBtn.textContent = open
        ? "Hide Mistakes"
        : (wrongAll > 0 ? `View Mistakes (${wrongAll})` : `View Answers (${total})`);
    });
  }

  document.getElementById("bc-timeup-start-btn").addEventListener("click", async (e) => {
    const btn = e.currentTarget;
    btn.disabled = true;
    btn.textContent = "Submitting…";
    await submitTest();
  });

  const finishEarlyBtn = document.getElementById("bc-finish-full-test-btn");
  if (finishEarlyBtn) {
    finishEarlyBtn.addEventListener("click", async (e) => {
      const btn = e.currentTarget;
      btn.disabled = true;
      btn.textContent = "Saving…";
      await submitTestWithoutRemainingModules();
    });
  }
}

async function submitTestWithoutRemainingModules() {
  inputCheckUpdated();
  sessionStorage.setItem("listeningIscompleted", "true");
  sessionStorage.setItem("mockFinishedEarly", "true");
  const [scoreToSend, mistakesToSend] = findDifferences(answerArrayUpdated, officialAnswers);

  try {
    await fetch('/api/update-mock-info', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        score: scoreToSend,
        mistakes: mistakesToSend,
        mod: "listening",
        answers: answerArrayUpdated,
        testId: (typeof mockID !== "undefined" && mockID) || (typeof parsedQuestionData !== "undefined" && parsedQuestionData.mockNumber) || sessionStorage.getItem("currentMockId") || localStorage.getItem("currentMockId") || ""
      })
    });
  } catch (err) {
    console.error("Score sync error:", err);
  }

  try {
    sessionStorage.clear();
    localStorage.removeItem("listeningScore");
    localStorage.removeItem("listeningMistakes");
    localStorage.removeItem("listeningAnswers");
  } catch (e) {}
  window.location.href = "/mocks";
}

function normalizeAns(v) {
  return String(v).toLowerCase().trim();
}

// প্রতিটি প্রশ্নের full result list (correct + wrong + unanswered)
function buildResultList() {
  const list = [];
  const keys = Object.keys(officialAnswers).sort((a, b) => Number(a) - Number(b));
  keys.forEach((key) => {
    const userAns = (answerArrayUpdated[key] || []).filter((a) => String(a).trim() !== "");
    const realAns = [].concat(officialAnswers[key] || []).map((r) => String(r));
    const realNorm = realAns.map(normalizeAns);
    const isCorrect = userAns.some((a) => realNorm.includes(normalizeAns(a)));
    list.push({
      id: key,
      user: userAns.join(", "),
      correct: realAns.join(" / "),
      isCorrect,
      answered: userAns.length > 0,
      part: Math.ceil(Number(key) / 10)
    });
  });
  return list;
}

function showPreviewResult(opts = {}) {
  const isFinishedFullTest = Boolean(opts && opts.finishedFullTest);
  injectResultStyles();
  const timeUpModal = document.getElementById("bc-timeup-modal");
  if (timeUpModal) timeUpModal.remove();
  const old = document.getElementById("bc-result-screen");
  if (old) old.remove();

  inputCheckUpdated();
  const [score] = findDifferences(answerArrayUpdated, officialAnswers);
  const results = buildResultList();

  const total = TOTAL_QUESTIONS;
  const wrongTotal = total - score;
  const unanswered = results.filter((r) => !r.answered).length;
  const incorrect = Math.max(0, wrongTotal - unanswered);
  const percent = Math.round((score / total) * 100);
  const deg = Math.round((score / total) * 360);

  // Part-wise boxes
  let partsHtml = "";
  for (let p = 1; p <= 4; p++) {
    const items = results.filter((r) => r.part === p);
    const partTotal = items.length || 10;
    const partCorrect = items.filter((r) => r.isCorrect).length;
    const pct = Math.round((partCorrect / partTotal) * 100);
    partsHtml += `
      <div class="bc-part-box">
        <h4>Part ${p}</h4>
        <div class="bc-part-score">${partCorrect} <small>/ ${partTotal}</small></div>
        <div class="bc-bar"><div style="width:${pct}%"></div></div>
      </div>`;
  }

  // Review list grouped by part
  let reviewHtml = "";
  for (let p = 1; p <= 4; p++) {
    const items = results.filter((r) => r.part === p);
    if (!items.length) continue;
    reviewHtml += `<div class="bc-part-sec"><div class="bc-part-sec-title">Part ${p}</div>`;
    items.forEach((r) => {
      const userHtml = r.answered
        ? `<span class="bc-val ${r.isCorrect ? "right" : "wrong"}">${escapeHtml(r.user)}</span>`
        : `<span class="bc-val empty">Not answered</span>`;
      reviewHtml += `
        <div class="bc-review-item ${r.isCorrect ? "ok" : "bad"}" data-ok="${r.isCorrect ? 1 : 0}">
          <div class="bc-q-num">${escapeHtml(r.id)}</div>
          <div class="bc-review-body">
            <div><span class="bc-lbl">Your answer</span>${userHtml}</div>
            <div><span class="bc-lbl">Correct answer</span><span class="bc-val right">${escapeHtml(r.correct)}</span></div>
          </div>
          <div class="bc-mark">${r.isCorrect ? "&#10003;" : "&#10007;"}</div>
        </div>`;
    });
    reviewHtml += `</div>`;
  }

  const username = (document.getElementById("userID") && document.getElementById("userID").textContent.trim()) || "";

  const html = `
    <div id="bc-result-screen" class="bc-result">
      <div class="bc-result-header">
        <h1>Listening Test &ndash; Score Report</h1>
        <p>${username ? "Candidate: " + escapeHtml(username) + " &nbsp;|&nbsp; " : ""}Preview of your answers (read-only)</p>
      </div>

      <div class="bc-result-wrap">
        <div class="bc-score-card">
          <div class="bc-ring" style="background: conic-gradient(#0a2a6e 0deg ${deg}deg, #f3c9c6 ${deg}deg 360deg);">
            <div class="bc-ring-inner">
              <div class="bc-ring-score">${score}</div>
              <div class="bc-ring-total">out of ${total}</div>
            </div>
          </div>
          <div class="bc-score-info">
            <h2>You answered ${score} out of ${total} questions correctly</h2>
            <p>Accuracy: ${percent}%</p>
            <div class="bc-stats">
              <div class="bc-stat bc-stat-ok"><b>${score}</b><span>Correct</span></div>
              <div class="bc-stat bc-stat-bad"><b>${incorrect}</b><span>Incorrect</span></div>
              <div class="bc-stat bc-stat-skip"><b>${unanswered}</b><span>Unanswered</span></div>
            </div>
          </div>
        </div>

        <div class="bc-parts">${partsHtml}</div>

        <div class="bc-review-title">
          <h3>Answer Review</h3>
          <div class="bc-tabs">
            <button type="button" class="bc-tab active" data-filter="all">All (${results.length})</button>
            <button type="button" class="bc-tab" data-filter="correct">Correct (${score})</button>
            <button type="button" class="bc-tab" data-filter="wrong">Incorrect (${wrongTotal})</button>
          </div>
        </div>

        ${reviewHtml}
      </div>

      <div class="bc-result-footer">
        ${isFinishedFullTest ? `
          <p>You have finished your mock test without completing Reading, Writing and Speaking. Your Listening score has been saved.</p>
          <div style="display:flex; gap:12px; justify-content:center; flex-wrap:wrap; margin-top:14px;">
            <a href="/mocks" class="bc-btn bc-btn-red" style="text-decoration:none; display:inline-flex; align-items:center; justify-content:center;">Back to Mocks &rarr;</a>
            <a href="/candidate-dashboard" class="bc-btn bc-btn-blue" style="text-decoration:none; display:inline-flex; align-items:center; justify-content:center;">Go to Dashboard</a>
          </div>
        ` : `
          <p>Your answers are locked. Click below to submit your Listening test and continue to the Reading test.</p>
          <button id="bc-start-reading-btn" class="bc-btn bc-btn-red" type="button">Start Reading Test &rarr;</button>
        `}
      </div>
    </div>
  `;
  document.body.insertAdjacentHTML("beforeend", html);

  const root = document.getElementById("bc-result-screen");

  // Filter tabs
  root.querySelectorAll(".bc-tab").forEach((tab) => {
    tab.addEventListener("click", () => {
      root.querySelectorAll(".bc-tab").forEach((t) => t.classList.remove("active"));
      tab.classList.add("active");
      const f = tab.getAttribute("data-filter");
      root.querySelectorAll(".bc-review-item").forEach((it) => {
        const ok = it.getAttribute("data-ok") === "1";
        const show = f === "all" || (f === "correct" && ok) || (f === "wrong" && !ok);
        it.style.display = show ? "" : "none";
      });
      root.querySelectorAll(".bc-part-sec").forEach((sec) => {
        const any = Array.from(sec.querySelectorAll(".bc-review-item")).some((it) => it.style.display !== "none");
        sec.style.display = any ? "" : "none";
      });
    });
  });

  // Start Reading (submit + redirect)
  const startReadingBtn = document.getElementById("bc-start-reading-btn");
  if (startReadingBtn) {
    startReadingBtn.addEventListener("click", async (e) => {
      e.target.disabled = true;
      e.target.textContent = "Submitting...";
      await submitTest();
    });
  }
}

// 12. STARTUP
// ==========================================
window.addEventListener("DOMContentLoaded", async () => {
  const user = await userData();
  const userDiv = document.getElementById("userID");
  if (userDiv && user) {
    userDiv.textContent = user.username;
  }
  await ensureMockData();
});

// ==========================================
// 13. AUTO-SAVE & DRAFT RECOVERY (TEST-SPECIFIC ISOLATION)
// ==========================================
let listeningAutoSaveTimer = null;

function getListeningTestId() {
  const urlParams = new URLSearchParams(window.location.search);
  return urlParams.get("mockID") ||
    (typeof mockID !== "undefined" && mockID) ||
    (typeof parsedQuestionData !== "undefined" && parsedQuestionData && parsedQuestionData.mockNumber) ||
    sessionStorage.getItem("currentMockId") ||
    localStorage.getItem("currentMockId") || "Academic-UKA-FINAL-1";
}

function autoSaveListeningDraft(isExit = false) {
  try {
    if ((typeof examLocked !== "undefined" && examLocked) || (typeof isSubmitting !== "undefined" && isSubmitting) || sessionStorage.getItem("listeningIscompleted") === "true") {
      return;
    }
    inputCheckUpdated();
    const testId = getListeningTestId();
    if (!testId) return;

    const u = JSON.parse(localStorage.getItem("user") || "null");
    const email = u && u.email ? u.email : "";

    const payload = JSON.stringify({
      testId,
      testType: testId.includes("Premium") ? "Premium Full Mock" : (testId.includes("General") ? "General Full Mock" : "Academic Full Mock"),
      module: "listening",
      title: testId.includes("General") ? testId.replace(/^General-UKA-FINAL-/i, "General IELTS Mock ") : testId.replace(/-UKA-FINAL-/i, " Mock Test ").replace(/[-_]/g, " "),
      answers: answerArrayUpdated,
      email
    });

    if (isExit && navigator.sendBeacon) {
      const blob = new Blob([payload], { type: "application/json" });
      navigator.sendBeacon("/api/student/auto-save", blob);
    }

    fetch("/api/student/auto-save", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: payload,
      credentials: "include",
      keepalive: Boolean(isExit)
    }).catch(() => {});
  } catch (e) {
    console.warn("Listening auto-save notice:", e);
  }
}

function restoreListeningDraft() {
  try {
    const testId = getListeningTestId();
    if (!testId) return;

    // Purge legacy generic keys
    localStorage.removeItem("listeningDraftAnswers");
    sessionStorage.removeItem("listeningDraftAnswers");

    const draftKey = "ielts_draft_listening_" + testId;
    const raw = localStorage.getItem(draftKey) || sessionStorage.getItem(draftKey);
    if (!raw) return;

    const parsed = JSON.parse(raw);
    // STRICT VALIDATION: Only restore if draft testId strictly matches current testId
    if (!parsed || parsed.testId !== testId || !parsed.answers) {
      return;
    }

    const draft = parsed.answers;
    if (!draft || typeof draft !== "object") return;

    document.querySelectorAll("input").forEach((input) => {
      const id = input.getAttribute("data-question-id") || input.placeholder;
      if (id && draft[id] && draft[id][0] !== undefined) {
        if (input.type === "text") {
          input.value = draft[id][0];
        } else if (input.type === "radio" || input.type === "checkbox") {
          if (input.value.trim() === draft[id][0]) {
            input.checked = true;
          }
        }
      }
      if (input.name && draft[input.name] && draft[input.name][0] !== undefined) {
        if (input.value.trim() === draft[input.name][0]) {
          input.checked = true;
        }
      }
    });

    document.querySelectorAll('.matching-information').forEach((select) => {
      if (select.id && draft[select.id] && draft[select.id][0] !== undefined) {
        select.value = draft[select.id][0];
      }
    });

    document.querySelectorAll('[data-initial="empty"]').forEach((empty) => {
      if (empty.id && draft[empty.id] && draft[empty.id][0] !== undefined) {
        if (empty.classList.contains("v2-dropzone")) {
          if (String(draft[empty.id][0]).trim() !== "") {
            v2AssignListeningDropzone(empty, draft[empty.id][0]);
          }
        } else {
          empty.textContent = draft[empty.id][0];
        }
      }
    });
    console.log("Listening draft restored successfully for " + testId);
  } catch (e) {
    console.warn("Listening draft restore notice:", e);
  }
}

// Start auto-save periodic loop (every 1 minute)
if (!listeningAutoSaveTimer) {
  listeningAutoSaveTimer = setInterval(autoSaveListeningDraft, 60 * 1000);
}

// Exit listeners for reliable autosave when candidate leaves or closes tab
window.addEventListener("pagehide", () => autoSaveListeningDraft(true));
window.addEventListener("beforeunload", () => autoSaveListeningDraft(true));

// Clean start: tests always start fresh with blank inputs per user requirement
// (Drafts are preserved securely in DB and visible on Candidate Dashboard)


// ==========================================================================
// OFFICIAL EXAM OPTIONS & THEME MANAGEMENT (LISTENING)
// ==========================================================================
let currentExamContrast = 'bow';
let currentExamTextSize = 'regular';

try {
  const savedTheme = localStorage.getItem('exam_contrast_theme');
  if (savedTheme && ['bow', 'wob', 'yob'].includes(savedTheme)) {
    currentExamContrast = savedTheme;
  }
  const savedSize = localStorage.getItem('exam_text_size');
  if (savedSize && ['regular', 'large', 'xlarge'].includes(savedSize)) {
    currentExamTextSize = savedSize;
  }
} catch (e) {}

function openExamOptions() {
  const modal = document.getElementById("crExamOptionsModal");
  if (!modal) return;
  modal.classList.add("open");
  showOptionsMain();
}

function closeExamOptions() {
  const modal = document.getElementById("crExamOptionsModal");
  if (modal) modal.classList.remove("open");
}

function showOptionsMain() {
  const mainView = document.getElementById("clOptMainView");
  const contrastView = document.getElementById("clOptContrastView");
  const textSizeView = document.getElementById("clOptTextSizeView");
  const backBtn = document.getElementById("clOptBackBtn");
  const title = document.getElementById("clOptTitle");

  if (mainView) { mainView.classList.add("active"); mainView.style.display = "flex"; }
  if (contrastView) { contrastView.classList.remove("active"); contrastView.style.display = "none"; }
  if (textSizeView) { textSizeView.classList.remove("active"); textSizeView.style.display = "none"; }
  if (backBtn) {
    backBtn.classList.remove("show");
    backBtn.style.setProperty("display", "none", "important");
  }
  if (title) title.textContent = "Options";
}

function showOptionsContrast() {
  const mainView = document.getElementById("clOptMainView");
  const contrastView = document.getElementById("clOptContrastView");
  const textSizeView = document.getElementById("clOptTextSizeView");
  const backBtn = document.getElementById("clOptBackBtn");
  const title = document.getElementById("clOptTitle");

  if (mainView) { mainView.classList.remove("active"); mainView.style.display = "none"; }
  if (contrastView) { contrastView.classList.add("active"); contrastView.style.display = "flex"; }
  if (textSizeView) { textSizeView.classList.remove("active"); textSizeView.style.display = "none"; }
  if (backBtn) {
    backBtn.classList.add("show");
    backBtn.style.setProperty("display", "inline-flex", "important");
  }
  if (title) title.textContent = "Contrast";
}

function showOptionsTextSize() {
  const mainView = document.getElementById("clOptMainView");
  const contrastView = document.getElementById("clOptContrastView");
  const textSizeView = document.getElementById("clOptTextSizeView");
  const backBtn = document.getElementById("clOptBackBtn");
  const title = document.getElementById("clOptTitle");

  if (mainView) { mainView.classList.remove("active"); mainView.style.display = "none"; }
  if (contrastView) { contrastView.classList.remove("active"); contrastView.style.display = "none"; }
  if (textSizeView) { textSizeView.classList.add("active"); textSizeView.style.display = "flex"; }
  if (backBtn) {
    backBtn.classList.add("show");
    backBtn.style.setProperty("display", "inline-flex", "important");
  }
  if (title) title.textContent = "Text size";
}

function setExamContrast(theme) {
  currentExamContrast = theme;
  document.body.classList.remove("theme-bow", "theme-wob", "theme-yob");
  if (theme !== "bow") {
    document.body.classList.add(`theme-${theme}`);
  }

  const checkBow = document.getElementById("checkContrast-bow");
  const checkWob = document.getElementById("checkContrast-wob");
  const checkYob = document.getElementById("checkContrast-yob");

  if (checkBow) checkBow.style.display = theme === "bow" ? "inline" : "none";
  if (checkWob) checkWob.style.display = theme === "wob" ? "inline" : "none";
  if (checkYob) checkYob.style.display = theme === "yob" ? "inline" : "none";

  ['bow', 'wob', 'yob'].forEach(t => {
    const row = document.getElementById(`optContrast-${t}`);
    if (row) {
      if (t === theme) row.classList.add("active");
      else row.classList.remove("active");
    }
  });

  try {
    localStorage.setItem('exam_contrast_theme', theme);
  } catch (e) {}
}

function setExamTextSize(size) {
  currentExamTextSize = size;
  document.body.classList.remove("size-regular", "size-large", "size-xlarge");
  document.body.classList.add(`size-${size}`);

  const checkReg = document.getElementById("checkSize-regular");
  const checkLrg = document.getElementById("checkSize-large");
  const checkXlrg = document.getElementById("checkSize-xlarge");

  if (checkReg) checkReg.style.display = size === "regular" ? "inline" : "none";
  if (checkLrg) checkLrg.style.display = size === "large" ? "inline" : "none";
  if (checkXlrg) checkXlrg.style.display = size === "xlarge" ? "inline" : "none";

  ['regular', 'large', 'xlarge'].forEach(s => {
    const row = document.getElementById(`optSize-${s}`);
    if (row) {
      if (s === size) row.classList.add("active");
      else row.classList.remove("active");
    }
  });

  try {
    localStorage.setItem('exam_text_size', size);
  } catch (e) {}
}

// Initial apply
setExamContrast(currentExamContrast);
setExamTextSize(currentExamTextSize);

// Expose to window
window.openExamOptions = openExamOptions;
window.closeExamOptions = closeExamOptions;
window.showOptionsMain = showOptionsMain;
window.showOptionsContrast = showOptionsContrast;
window.showOptionsTextSize = showOptionsTextSize;
window.setExamContrast = setExamContrast;
window.setExamTextSize = setExamTextSize;

// ==========================================================================
// TEXT HIGHLIGHTING & SLIDE-IN NOTES SYSTEM (LISTENING)
// ==========================================================================
const userNotesMap = new Map();
let savedSelectionRange = null;
let activeTargetHighlight = null;

function toggleNotesSidebar() {
  const sidebar = document.getElementById("crNotesSidebar");
  const backdrop = document.getElementById("crNotesBackdrop");
  if (!sidebar) return;
  const isOpen = sidebar.classList.contains("open");
  if (isOpen) {
    closeNotesSidebar();
  } else {
    openNotesSidebar();
  }
}

function openNotesSidebar(focusNoteId) {
  const sidebar = document.getElementById("crNotesSidebar") || document.getElementById("clNotesSidebar");
  const backdrop = document.getElementById("crNotesBackdrop") || document.getElementById("clNotesBackdrop");
  if (!sidebar) return;
  sidebar.classList.add("open");
  if (backdrop) backdrop.style.display = "block";

  if (focusNoteId) {
    setTimeout(() => {
      const card = document.getElementById(`note-card-${focusNoteId}`);
      if (card) {
        card.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        card.classList.add("highlighted");
        setTimeout(() => card.classList.remove("highlighted"), 1600);
        const input = document.getElementById(`note-input-${focusNoteId}`);
        if (input) input.focus();
      }
    }, 120);
  }
}

function closeNotesSidebar() {
  const sidebar = document.getElementById("crNotesSidebar") || document.getElementById("clNotesSidebar");
  const backdrop = document.getElementById("crNotesBackdrop") || document.getElementById("clNotesBackdrop");
  if (sidebar) sidebar.classList.remove("open");
  if (backdrop) backdrop.style.display = "none";
}

function updateNotesBadge() {
  const badgeDot = document.getElementById("topNotesBadgeDot") || document.getElementById("clNotesBadge");
  if (badgeDot) {
    badgeDot.style.display = userNotesMap.size > 0 ? "block" : "none";
    badgeDot.classList.toggle("has-notes", userNotesMap.size > 0);
  }
}

function initTextHighlighting() {
  const tooltip = document.getElementById("crHighlightTooltip");
  const doHlBtn = document.getElementById("crDoHighlightBtn");
  const doNoteBtn = document.getElementById("crDoNoteBtn");
  const doUnhlBtn = document.getElementById("crDoUnhighlightBtn");
  const sidebarCloseBtn = document.getElementById("crNotesSidebarCloseBtn");

  if (!tooltip) return;

  document.addEventListener("mouseup", handleSelectionChange);
  document.addEventListener("keyup", handleSelectionChange);

  document.addEventListener("contextmenu", (e) => {
    const hlMark = e.target.closest(".cr-user-hl, .cr-user-highlight");
    const sel = window.getSelection();
    const selText = sel ? sel.toString().trim() : "";

    if (hlMark) {
      e.preventDefault();
      if (hlMark.classList.contains("cr-user-note-hl") || hlMark.dataset.noteId) {
        openNotesSidebar(hlMark.dataset.noteId);
      } else {
        showUnhighlightTooltip(hlMark);
      }
      return;
    }
    if (selText.length > 0 && sel.rangeCount > 0) {
      const range = sel.getRangeAt(0);
      const testContent = document.getElementById("test-content") || document.querySelector("form") || document.body;
      if (testContent.contains(range.commonAncestorContainer)) {
        e.preventDefault();
        savedSelectionRange = range.cloneRange();
        activeTargetHighlight = null;
        showSelectionTooltip(range.getBoundingClientRect());
      }
    }
  });

  document.addEventListener("click", (e) => {
    const hlMark = e.target.closest(".cr-user-hl, .cr-user-highlight");
    if (hlMark) {
      e.stopPropagation();
      if (hlMark.classList.contains("cr-user-note-hl") || hlMark.dataset.noteId) {
        openNotesSidebar(hlMark.dataset.noteId);
      } else {
        showUnhighlightTooltip(hlMark);
      }
      return;
    }

    if (!e.target.closest("#crHighlightTooltip")) {
      hideHighlightTooltip();
    }
  });

  if (doHlBtn) {
    doHlBtn.addEventListener("mousedown", (e) => {
      e.preventDefault();
      e.stopPropagation();
    });
    doHlBtn.addEventListener("click", (e) => {
      e.preventDefault();
      e.stopPropagation();
      highlightCurrentSelection(false);
    });
  }

  if (doNoteBtn) {
    doNoteBtn.addEventListener("mousedown", (e) => {
      e.preventDefault();
      e.stopPropagation();
    });
    doNoteBtn.addEventListener("click", (e) => {
      e.preventDefault();
      e.stopPropagation();
      highlightCurrentSelection(true);
    });
  }

  if (doUnhlBtn) {
    doUnhlBtn.addEventListener("mousedown", (e) => {
      e.preventDefault();
      e.stopPropagation();
    });
    doUnhlBtn.addEventListener("click", (e) => {
      e.preventDefault();
      e.stopPropagation();
      if (activeTargetHighlight) {
        removeUserHighlight(activeTargetHighlight);
      } else if (savedSelectionRange) {
        removeHighlightsInSelection(savedSelectionRange);
      }
    });
  }

  if (sidebarCloseBtn) {
    sidebarCloseBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      closeNotesSidebar();
    });
  }
}

function handleSelectionChange(e) {
  if (e && e.target && (e.target.closest("#crHighlightTooltip") || e.target.closest("#crNotesSidebar") || e.target.closest("#crExamOptionsModal"))) return;

  setTimeout(() => {
    const sel = window.getSelection();
    if (!sel || sel.isCollapsed || !sel.rangeCount) {
      if (!activeTargetHighlight) hideHighlightTooltip();
      return;
    }

    const text = sel.toString().trim();
    if (text.length === 0) {
      if (!activeTargetHighlight) hideHighlightTooltip();
      return;
    }

    const range = sel.getRangeAt(0);
    const formWrap = document.querySelector("form") || document.body;
    if (!formWrap.contains(range.commonAncestorContainer)) {
      hideHighlightTooltip();
      return;
    }

    const rect = range.getBoundingClientRect();
    if (rect.width === 0 && rect.height === 0) return;

    savedSelectionRange = range.cloneRange();
    activeTargetHighlight = null;

    const commonNode = range.commonAncestorContainer;
    const enclosingHighlight = commonNode.nodeType === 1 ? commonNode.closest(".cr-user-hl, .cr-user-highlight") : (commonNode.parentElement ? commonNode.parentElement.closest(".cr-user-hl, .cr-user-highlight") : null);

    if (enclosingHighlight) {
      if (enclosingHighlight.classList.contains("cr-user-note-hl")) {
        hideHighlightTooltip();
      } else {
        showUnhighlightTooltip(enclosingHighlight);
      }
    } else {
      showSelectionTooltip(rect);
    }
  }, 30);
}

function showSelectionTooltip(rect) {
  const actionsSelect = document.getElementById("crAdderActionsSelect");
  const actionsDelete = document.getElementById("crAdderActionsDelete");
  if (actionsSelect) actionsSelect.style.display = "flex";
  if (actionsDelete) actionsDelete.style.display = "none";
  positionTooltip(rect, false);
}

function showUnhighlightTooltip(hlMark) {
  activeTargetHighlight = hlMark;
  savedSelectionRange = null;
  const actionsSelect = document.getElementById("crAdderActionsSelect");
  const actionsDelete = document.getElementById("crAdderActionsDelete");
  if (actionsSelect) actionsSelect.style.display = "none";
  if (actionsDelete) actionsDelete.style.display = "flex";
  positionTooltip(hlMark.getBoundingClientRect(), true);
}

function positionTooltip(rect, isDelete) {
  const tooltip = document.getElementById("crHighlightTooltip");
  if (!tooltip) return;

  tooltip.style.display = "block";
  const tipWidth = tooltip.offsetWidth || (isDelete ? 72 : 115);
  const tipHeight = tooltip.offsetHeight || 50;

  const left = Math.max(10, Math.min(window.innerWidth - tipWidth - 10, rect.left + (rect.width / 2) - (tipWidth / 2)));
  let top = rect.bottom + 6;
  let arrowClass = "annotator-adder--arrow-up";

  if (top + tipHeight > window.innerHeight - 10) {
    top = Math.max(10, rect.top - tipHeight - 6);
    arrowClass = "annotator-adder--arrow-down";
  }

  tooltip.className = `annotator-adder ${arrowClass}`;
  tooltip.style.left = `${left}px`;
  tooltip.style.top = `${top}px`;
}

function hideHighlightTooltip() {
  const tooltip = document.getElementById("crHighlightTooltip");
  if (tooltip) tooltip.style.display = "none";
  activeTargetHighlight = null;
}

function highlightCurrentSelection(isNote) {
  const sel = window.getSelection();
  let range = savedSelectionRange;
  if (sel && !sel.isCollapsed && sel.rangeCount) {
    range = sel.getRangeAt(0);
  }
  if (!range) return;

  const text = range.toString().trim();
  if (!text) return;

  const noteId = isNote ? ("cr-note-" + Date.now() + "-" + Math.floor(Math.random() * 1000)) : null;
  let mark = null;

  try {
    mark = document.createElement("mark");
    mark.className = isNote ? "cl-user-highlight cl-user-note-hl cr-user-hl cr-user-highlight cr-user-note-hl" : "cl-user-highlight cr-user-hl cr-user-highlight";
    mark.title = isNote ? "Click to view / delete note" : "Click to delete highlight";
    if (isNote) mark.dataset.noteId = noteId;
    range.surroundContents(mark);
  } catch (e) {
    try {
      const fragment = range.extractContents();
      mark = document.createElement("mark");
      mark.className = isNote ? "cl-user-highlight cl-user-note-hl cr-user-hl cr-user-highlight cr-user-note-hl" : "cl-user-highlight cr-user-hl cr-user-highlight";
      mark.title = isNote ? "Click to view / delete note" : "Click to delete highlight";
      if (isNote) mark.dataset.noteId = noteId;
      mark.appendChild(fragment);
      range.insertNode(mark);
    } catch (err) {
      console.warn("Could not wrap selection:", err);
    }
  }

  if (sel) sel.removeAllRanges();
  savedSelectionRange = null;
  hideHighlightTooltip();

  if (isNote && mark) {
    const activePartNum = typeof currentPart !== 'undefined' ? currentPart : 1;
    const excerpt = `Part ${activePartNum}  ${text.slice(0, 36).trim()}${text.length > 36 ? '...' : ''}`;
    createNoteEntry(noteId, activePartNum, excerpt, "", mark);
    openNotesSidebar(noteId);
  }
}

function createNoteEntry(noteId, partNum, excerpt, initialText, markEl) {
  userNotesMap.set(noteId, {
    id: noteId,
    partNum: partNum || 1,
    excerpt: excerpt || `Part ${partNum}`,
    text: initialText || "",
    markEl: markEl
  });

  renderNotesInSidebar();
  updateNotesBadge();
}

function renderNotesInSidebar() {
  const listEl = document.getElementById("crNotesList") || document.getElementById("clNotesList");
  if (!listEl) return;

  if (userNotesMap.size === 0) {
    listEl.innerHTML = `
      <div class="cl-notes-empty" id="crNotesEmpty">
        <p>No notes added yet.</p>
        <span>Select any text in the test and click <strong>Note</strong> to create a note here.</span>
      </div>`;
    return;
  }

  listEl.innerHTML = "";
  userNotesMap.forEach((item, id) => {
    const card = document.createElement("div");
    card.className = "cl-note-card";
    card.id = `note-card-${id}`;
    card.innerHTML = `
      <div class="cl-note-card-header" title="${escapeHtml(item.excerpt)}">${escapeHtml(item.excerpt)}</div>
      <textarea class="cl-note-card-input" id="note-input-${id}" placeholder="Start typing your note">${escapeHtml(item.text)}</textarea>
      <div class="cl-note-card-footer">
        <button type="button" class="cl-note-card-del-btn cl-note-card-delete" onclick="deleteNoteEntry('${id}')">Delete</button>
      </div>
    `;

    const txt = card.querySelector("textarea");
    if (txt) {
      txt.addEventListener("input", (e) => {
        const n = userNotesMap.get(id);
        if (n) n.text = e.target.value;
      });
    }

    listEl.appendChild(card);
  });
}

function deleteNoteEntry(noteId) {
  const note = userNotesMap.get(noteId);
  if (note && note.markEl) {
    const parent = note.markEl.parentNode;
    if (parent) {
      while (note.markEl.firstChild) parent.insertBefore(note.markEl.firstChild, note.markEl);
      parent.removeChild(note.markEl);
      parent.normalize();
    }
  }
  userNotesMap.delete(noteId);
  renderNotesInSidebar();
  updateNotesBadge();
}

function removeUserHighlight(markEl) {
  if (!markEl) return;
  const parent = markEl.parentNode;
  if (parent) {
    while (markEl.firstChild) parent.insertBefore(markEl.firstChild, markEl);
    parent.removeChild(markEl);
    parent.normalize();
  }
  hideHighlightTooltip();
}

function removeHighlightsInSelection(range) {
  if (!range) return;
  const common = range.commonAncestorContainer;
  const root = common.nodeType === 1 ? common : common.parentElement;
  if (!root) return;

  const marks = root.querySelectorAll(".cr-user-hl:not(.cr-user-note-hl), .cl-user-highlight:not(.cl-user-note-hl)");
  marks.forEach(m => {
    if (range.intersectsNode(m)) {
      removeUserHighlight(m);
    }
  });
  hideHighlightTooltip();
}

window.toggleNotesSidebar = toggleNotesSidebar;
window.toggleNotes = toggleNotesSidebar;
window.openNotesSidebar = openNotesSidebar;
window.closeNotesSidebar = closeNotesSidebar;
window.deleteNoteEntry = deleteNoteEntry;

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initTextHighlighting);
} else {
  initTextHighlighting();
}
