//part vars
let totalParts = 3;
let currentPart = 1;
const nextButton = document.getElementById("next-button");
const prevButton = document.getElementById("previous-button");

// "Back Home" button এখানে যাবে (দরকার হলে শুধু এই লাইন বদলাও)
const HOME_URL = "/mocks";

// Test lock / double-submit guard
let isSubmitting = false;
let examLocked = false;
let readingMinuteInterval = null;
let readingSecondsInterval = null;

// ==========================================
// BRITISH COUNCIL STYLE (BLUE + RED) CARDS
// ==========================================
function escapeHtml(str) {
  return String(str).replace(/[&<>"']/g, (c) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  }[c]));
}

function injectBcStyles() {
  if (document.getElementById("bc-reading-styles")) return;
  const style = document.createElement("style");
  style.id = "bc-reading-styles";
  style.textContent = `
    .bc-overlay { position: fixed; inset: 0; background: rgba(8, 24, 68, 0.80); display: flex; align-items: center; justify-content: center; z-index: 100000; padding: 16px; font-family: "Segoe UI", system-ui, -apple-system, Arial, sans-serif; }
    .bc-card { background: #fff; border-radius: 14px; width: 100%; max-width: 540px; overflow: hidden; box-shadow: 0 24px 60px rgba(0,0,0,0.4); animation: bcPop .25s ease; }
    @keyframes bcPop { from { transform: scale(.94); opacity: 0; } to { transform: scale(1); opacity: 1; } }
    .bc-card-head { background: linear-gradient(135deg, #071d4f, #0a2a6e 55%, #1b4fb3); color: #fff; padding: 26px 24px 22px; text-align: center; border-bottom: 5px solid #d52b1e; }
    .bc-card-head h2 { margin: 0 0 4px; font-size: 26px; letter-spacing: .3px; }
    .bc-card-head p { margin: 0; font-size: 14px; opacity: .85; }
    .bc-card-body { padding: 22px 28px 12px; color: #1f2a44; font-size: 15.5px; line-height: 1.65; text-align: center; }
    .bc-card-note { font-size: 13px; color: #5b6783; margin-top: 10px; }
    .bc-card-actions { display: flex; gap: 12px; padding: 14px 28px 28px; flex-wrap: wrap; }

    .bc-btn { flex: 1; min-width: 170px; padding: 13px 18px; border-radius: 8px; font-size: 15px; font-weight: 700; cursor: pointer; border: 2px solid transparent; transition: all .2s; }
    .bc-btn-blue { background: #fff; color: #0a2a6e; border-color: #0a2a6e; }
    .bc-btn-blue:hover { background: #0a2a6e; color: #fff; }
    .bc-btn-red { background: #d52b1e; color: #fff; border-color: #d52b1e; }
    .bc-btn-red:hover { background: #b01f14; border-color: #b01f14; }
    .bc-btn:disabled { opacity: .6; cursor: not-allowed; }

    .bc-card-modern { max-width: 560px; border-radius: 18px; }
    .bc-card-modern .bc-card-head { position: relative; padding: 34px 24px 26px; overflow: hidden; }
    .bc-card-modern .bc-card-head::before { content: ""; position: absolute; width: 220px; height: 220px; border-radius: 50%; background: rgba(255,255,255,0.06); top: -90px; right: -60px; }
    .bc-card-modern .bc-card-head::after { content: ""; position: absolute; width: 140px; height: 140px; border-radius: 50%; background: rgba(213,43,30,0.25); bottom: -70px; left: -40px; }
    .bc-icon { position: relative; z-index: 1; width: 68px; height: 68px; margin: 0 auto 14px; border-radius: 50%; background: #fff; display: flex; align-items: center; justify-content: center; box-shadow: 0 0 0 5px rgba(213,43,30,0.9), 0 8px 20px rgba(0,0,0,0.25); }
    .bc-card-modern .bc-card-head h2 { position: relative; z-index: 1; font-size: 28px; }
    .bc-card-modern .bc-card-head p { position: relative; z-index: 1; text-transform: uppercase; letter-spacing: 1.5px; font-size: 12px; }
    .bc-lead { margin: 0 0 16px; font-size: 16px; color: #1f2a44; }
    .bc-pills { display: flex; gap: 12px; justify-content: center; margin-bottom: 18px; }
    .bc-pill { min-width: 120px; padding: 10px 16px; border-radius: 12px; text-align: center; }
    .bc-pill b { display: block; font-size: 26px; line-height: 1.1; }
    .bc-pill span { font-size: 11.5px; text-transform: uppercase; letter-spacing: .6px; font-weight: 600; }
    .bc-pill-blue { background: #e8efff; color: #0a2a6e; }
    .bc-pill-red { background: #fdeceb; color: #d52b1e; }
    .bc-question { margin: 0; font-weight: 700; color: #0a2a6e; font-size: 16px; }
    .bc-options { display: grid; gap: 12px; padding: 14px 28px 8px; }
    .bc-option { display: flex; align-items: center; gap: 14px; width: 100%; text-align: left; padding: 14px 16px; border-radius: 12px; border: 2px solid transparent; cursor: pointer; transition: all .2s; font-family: inherit; }
    .bc-option-icon { width: 46px; height: 46px; border-radius: 50%; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
    .bc-option-text { display: flex; flex-direction: column; gap: 2px; }
    .bc-option-text strong { font-size: 16px; }
    .bc-option-text small { font-size: 12.5px; opacity: .8; }
    .bc-option-blue { background: #fff; color: #0a2a6e; border-color: #0a2a6e; }
    .bc-option-blue .bc-option-icon { background: #e8efff; }
    .bc-option-blue:hover { background: #0a2a6e; color: #fff; transform: translateY(-2px); box-shadow: 0 8px 18px rgba(10,42,110,.25); }
    .bc-option-blue:hover .bc-option-icon { background: rgba(255,255,255,0.18); }
    .bc-option-red { background: #d52b1e; color: #fff; border-color: #d52b1e; }
    .bc-option-red .bc-option-icon { background: rgba(255,255,255,0.2); }
    .bc-option-red:hover { background: #b01f14; border-color: #b01f14; transform: translateY(-2px); box-shadow: 0 8px 18px rgba(213,43,30,.35); }
    .bc-option:disabled { opacity: .65; cursor: not-allowed; transform: none; box-shadow: none; }
    .bc-card-note-bottom { margin: 6px 28px 22px; text-align: center; font-size: 12.5px; color: #6b7690; }

    .bc-home-row { text-align: center; padding: 4px 28px 0; }
    .bc-home-link { display: inline-flex; align-items: center; gap: 8px; background: none; border: none; color: #0a2a6e; font-size: 14px; font-weight: 700; cursor: pointer; padding: 8px 14px; border-radius: 8px; font-family: inherit; text-decoration: underline; text-underline-offset: 3px; }
    .bc-home-link:hover { background: #e8efff; }
    .exam-locked .box { pointer-events: none; }

    .bc-result { position: fixed; inset: 0; z-index: 100001; background: #eef2f9; overflow-y: auto; font-family: "Segoe UI", system-ui, -apple-system, Arial, sans-serif; color: #1f2a44; }
    .bc-result-header { background: linear-gradient(135deg, #071d4f, #0a2a6e 55%, #1b4fb3); color: #fff; padding: 30px 20px 90px; text-align: center; border-bottom: 6px solid #d52b1e; }
    .bc-result-header h1 { margin: 0; font-size: 28px; letter-spacing: .4px; }
    .bc-result-header p { margin: 8px 0 0; opacity: .85; font-size: 14px; }
    .bc-total-pill { display: inline-block; margin-top: 14px; background: #d52b1e; color: #fff; font-weight: 800; font-size: 16px; padding: 7px 20px; border-radius: 30px; }
    .bc-result-wrap { max-width: 960px; margin: -64px auto 30px; padding: 0 16px; }

    .bc-score-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
    .bc-score-card { background: #fff; border-radius: 16px; box-shadow: 0 12px 32px rgba(10,42,110,.18); padding: 22px; display: flex; gap: 20px; align-items: center; justify-content: center; flex-wrap: wrap; border-top: 4px solid #d52b1e; }
    .bc-score-card h3 { margin: 0 0 4px; font-size: 18px; color: #0a2a6e; }
    .bc-ring { width: 130px; height: 130px; border-radius: 50%; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
    .bc-ring-inner { width: 98px; height: 98px; border-radius: 50%; background: #fff; display: flex; flex-direction: column; align-items: center; justify-content: center; }
    .bc-ring-score { font-size: 32px; font-weight: 800; color: #0a2a6e; line-height: 1; }
    .bc-ring-total { font-size: 12px; font-weight: 700; color: #d52b1e; margin-top: 4px; }
    .bc-score-info { flex: 1; min-width: 150px; }
    .bc-stats { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; margin-top: 8px; }
    .bc-stat { border-radius: 10px; padding: 9px 4px; text-align: center; }
    .bc-stat b { display: block; font-size: 20px; line-height: 1.1; }
    .bc-stat span { font-size: 10.5px; text-transform: uppercase; letter-spacing: .4px; }
    .bc-stat-ok { background: #e8efff; color: #0a2a6e; }
    .bc-stat-bad { background: #fdeceb; color: #d52b1e; }
    .bc-stat-skip { background: #f0f2f7; color: #5b6783; }

    .bc-module-tabs { display: flex; gap: 0; margin: 26px 0 14px; border-radius: 10px; overflow: hidden; border: 2px solid #0a2a6e; background: #fff; }
    .bc-module-tab { flex: 1; padding: 13px 10px; font-size: 15px; font-weight: 800; cursor: pointer; border: none; background: #fff; color: #0a2a6e; transition: all .2s; }
    .bc-module-tab.active { background: #0a2a6e; color: #fff; box-shadow: inset 0 -4px 0 #d52b1e; }

    .bc-review-title { display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 10px; margin: 8px 0 12px; }
    .bc-review-title h3 { margin: 0; font-size: 20px; color: #0a2a6e; border-left: 5px solid #d52b1e; padding-left: 10px; }
    .bc-tabs { display: flex; gap: 8px; flex-wrap: wrap; }
    .bc-tab { padding: 7px 14px; border-radius: 20px; border: 2px solid #0a2a6e; background: #fff; color: #0a2a6e; font-weight: 700; font-size: 13px; cursor: pointer; }
    .bc-tab.active { background: #0a2a6e; color: #fff; }

    .bc-review-item { display: flex; align-items: center; gap: 14px; background: #fff; border-radius: 10px; padding: 10px 14px; margin-bottom: 8px; border-left: 5px solid #0a2a6e; box-shadow: 0 2px 8px rgba(10,42,110,.07); }
    .bc-review-item.bad { border-left-color: #d52b1e; background: #fffafa; }
    .bc-q-num { width: 38px; height: 38px; border-radius: 50%; background: #0a2a6e; color: #fff; display: flex; align-items: center; justify-content: center; font-weight: 800; font-size: 15px; flex-shrink: 0; }
    .bc-review-item.bad .bc-q-num { background: #d52b1e; }
    .bc-review-body { flex: 1; display: grid; grid-template-columns: 1fr 1fr; gap: 6px 18px; font-size: 14px; min-width: 0; }
    .bc-lbl { display: block; font-size: 11px; text-transform: uppercase; letter-spacing: .5px; color: #7a86a3; }
    .bc-val { font-weight: 700; word-break: break-word; }
    .bc-val.wrong { color: #d52b1e; }
    .bc-val.right { color: #0a2a6e; }
    .bc-val.empty { color: #9aa3b8; font-style: italic; font-weight: 600; }
    .bc-mark { font-size: 22px; font-weight: 800; flex-shrink: 0; color: #0a2a6e; }
    .bc-review-item.bad .bc-mark { color: #d52b1e; }
    .bc-empty-note { background: #fff; border-radius: 10px; padding: 18px; text-align: center; color: #5b6783; border: 2px dashed #c9d3ea; }

    .bc-result-footer { position: sticky; bottom: 0; background: #fff; border-top: 3px solid #d52b1e; padding: 14px 16px; text-align: center; box-shadow: 0 -6px 18px rgba(0,0,0,.08); }
    .bc-result-footer .bc-btn { flex: none; min-width: 260px; }
    .bc-footer-actions { display: flex; gap: 12px; justify-content: center; flex-wrap: wrap; }

    @media (max-width: 700px) {
      .bc-score-grid { grid-template-columns: 1fr; }
      .bc-review-body { grid-template-columns: 1fr; }
      .bc-result-header h1 { font-size: 22px; }
    }

    /* Unified Compact End-of-Module Popup */
    .mp-mod-overlay { position: fixed; inset: 0; z-index: 100005; background: rgba(15, 23, 42, 0.58); backdrop-filter: blur(5px); -webkit-backdrop-filter: blur(5px); display: flex; align-items: center; justify-content: center; padding: 16px; font-family: "Inter", "Segoe UI", system-ui, -apple-system, sans-serif; color: #0f172a; }
    .mp-mod-card { background: #ffffff; border-radius: 20px; width: 100%; max-width: 520px; max-height: 90vh; overflow-y: auto; box-shadow: 0 24px 64px rgba(15, 23, 42, 0.28); border: 1px solid #e2e8f0; padding: 22px 24px 20px; box-sizing: border-box; }
    .mp-mod-top { display: flex; align-items: center; justify-content: space-between; gap: 10px; padding-bottom: 14px; border-bottom: 1px solid #f1f5f9; margin-bottom: 16px; }
    .mp-mod-logo { height: 26px; width: auto; object-fit: contain; display: block; }
    .mp-mod-pill { font-size: 11px; font-weight: 800; letter-spacing: 0.6px; text-transform: uppercase; color: #15803d; background: #f0fdf4; border: 1px solid #bbf7d0; padding: 4px 10px; border-radius: 999px; }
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
    .mp-mod-pct { font-size: 12.5px; font-weight: 800; color: #15803d; }
    .mp-mod-bar { width: 100%; height: 6px; border-radius: 999px; background: #e2e8f0; overflow: hidden; }
    .mp-mod-bar > div { height: 100%; border-radius: 999px; background: linear-gradient(90deg, #16a34a, #22c55e); }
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

function readStoredJSON(key) {
  try {
    const raw = sessionStorage.getItem(key) || localStorage.getItem(key);
    return raw ? JSON.parse(raw) : null;
  } catch (e) {
    console.error("Storage parse error for " + key, e);
    return null;
  }
}

function toAnswerText(v) {
  if (Array.isArray(v)) {
    return v.filter((x) => String(x).trim() !== "").join(", ");
  }
  return v === undefined || v === null ? "" : String(v).trim();
}

// পুরনো array format এর mistakes থাকলে object এ বদলে নেয়
function normalizeMistakes(raw) {
  if (!raw) return null;
  if (Array.isArray(raw)) {
    const obj = {};
    raw.forEach((m, i) => {
      const key = m.questionNo || m.index || (i + 1);
      obj[key] = { "Your answer": [m.userAnswer || ""], "Correct answer": [m.correctAnswer || ""] };
    });
    return obj;
  }
  if (typeof raw === "object") return raw;
  return null;
}

// একটা module (Listening বা Reading) এর সব প্রশ্নের result list
function buildModuleResults(officialAns, mistakesObj, userAnswers) {
  const list = [];
  const official = officialAns || {};
  Object.keys(official)
    .sort((a, b) => Number(a) - Number(b))
    .forEach((key) => {
      const realList = [].concat(official[key] || []).map((r) => String(r));
      const realText = realList.join(" / ");

      let isCorrect;
      if (mistakesObj) {
        isCorrect = !Object.prototype.hasOwnProperty.call(mistakesObj, key);
      } else {
        const ua = (userAnswers && userAnswers[key]) || [];
        const realNorm = realList.map((r) => r.toLowerCase().trim());
        isCorrect = [].concat(ua).some((a) => realNorm.includes(String(a).toLowerCase().trim()));
      }

      let userText = "";
      let answered = true;
      if (userAnswers && userAnswers[key] !== undefined) {
        userText = toAnswerText(userAnswers[key]);
        answered = userText !== "";
      } else if (!isCorrect && mistakesObj && mistakesObj[key]) {
        userText = toAnswerText(mistakesObj[key]["Your answer"]);
        answered = userText !== "";
      } else {
        userText = realList[0] || "";
      }

      list.push({ id: key, user: userText, correct: realText, isCorrect, answered });
    });
  return list;
}

function buildReviewItemsHtml(results, moduleName) {
  if (!results.length) {
    return `<div class="bc-empty-note" data-module="${moduleName}">No answer data found for this test.</div>`;
  }
  let html = "";
  results.forEach((r) => {
    const userHtml = r.answered
      ? `<span class="bc-val ${r.isCorrect ? "right" : "wrong"}">${escapeHtml(r.user)}</span>`
      : `<span class="bc-val empty">Not answered</span>`;
    html += `
      <div class="bc-review-item ${r.isCorrect ? "ok" : "bad"}" data-module="${moduleName}" data-ok="${r.isCorrect ? 1 : 0}">
        <div class="bc-q-num">${escapeHtml(r.id)}</div>
        <div class="bc-review-body">
          <div><span class="bc-lbl">Your answer</span>${userHtml}</div>
          <div><span class="bc-lbl">Correct answer</span><span class="bc-val right">${escapeHtml(r.correct)}</span></div>
        </div>
        <div class="bc-mark">${r.isCorrect ? "&#10003;" : "&#10007;"}</div>
      </div>`;
  });
  return html;
}

function buildScoreCardHtml(title, results, total) {
  const hasData = results.length > 0;
  const correct = results.filter((r) => r.isCorrect).length;
  const unanswered = results.filter((r) => !r.answered).length;
  const incorrect = Math.max(0, results.length - correct - unanswered);
  const deg = hasData ? Math.round((correct / total) * 360) : 0;
  return `
    <div class="bc-score-card">
      <div class="bc-ring" style="background: conic-gradient(#0a2a6e 0deg ${deg}deg, #f3c9c6 ${deg}deg 360deg);">
        <div class="bc-ring-inner">
          <div class="bc-ring-score">${hasData ? correct : "N/A"}</div>
          <div class="bc-ring-total">out of ${total}</div>
        </div>
      </div>
      <div class="bc-score-info">
        <h3>${title}</h3>
        <div class="bc-stats">
          <div class="bc-stat bc-stat-ok"><b>${hasData ? correct : "-"}</b><span>Correct</span></div>
          <div class="bc-stat bc-stat-bad"><b>${hasData ? incorrect : "-"}</b><span>Wrong</span></div>
          <div class="bc-stat bc-stat-skip"><b>${hasData ? unanswered : "-"}</b><span>Empty</span></div>
        </div>
      </div>
    </div>`;
}

// Listening + Reading দুটোর score ও সব উত্তর দেখানোর preview screen
function showReadingResultModal(score, mistakes) {
  injectBcStyles();
  const existingModal = document.getElementById("instant-result-modal");
  if (existingModal) existingModal.remove();
  const existingConfirm = document.getElementById("mock-confirm-modal");
  if (existingConfirm) existingConfirm.remove();

  const TOTAL = 40;

  // ---- Listening data (stored by listening.js) ----
  const listeningOfficial = (parsedQuestionData && parsedQuestionData.listening && parsedQuestionData.listening.answers) || {};
  const listeningMistakes = normalizeMistakes(readStoredJSON("listeningMistakes"));
  const listeningAnswers = readStoredJSON("listeningAnswers");
  const hasListeningData = !!(listeningMistakes || listeningAnswers);
  const listeningResults = hasListeningData
    ? buildModuleResults(listeningOfficial, listeningMistakes, listeningAnswers)
    : [];

  // ---- Reading data ----
  const readingResults = buildModuleResults(answers, mistakes || {}, answerArrayUpdated);

  const listeningCorrect = listeningResults.filter((r) => r.isCorrect).length;
  const readingCorrect = readingResults.filter((r) => r.isCorrect).length;
  const totalCorrect = listeningCorrect + readingCorrect;
  const totalQuestions = (hasListeningData ? TOTAL : 0) + TOTAL;

  const username = (document.getElementById("userID") && document.getElementById("userID").textContent.trim()) || "";

  const html = `
    <div id="instant-result-modal" class="bc-result">
      <div class="bc-result-header">
        <h1>Your Test Results</h1>
        <p>${username ? "Candidate: " + escapeHtml(username) + " &nbsp;|&nbsp; " : ""}Listening and Reading</p>
        <div class="bc-total-pill">Total: ${totalCorrect} / ${totalQuestions}</div>
      </div>

      <div class="bc-result-wrap">
        <div class="bc-score-grid">
          ${buildScoreCardHtml("Listening", listeningResults, TOTAL)}
          ${buildScoreCardHtml("Reading", readingResults, TOTAL)}
        </div>

        <div class="bc-module-tabs">
          <button type="button" class="bc-module-tab active" data-module="listening">Listening Answers</button>
          <button type="button" class="bc-module-tab" data-module="reading">Reading Answers</button>
        </div>

        <div class="bc-review-title">
          <h3 id="bc-review-heading">Listening Review</h3>
          <div class="bc-tabs">
            <button type="button" class="bc-tab active" data-filter="all">All</button>
            <button type="button" class="bc-tab" data-filter="correct">Correct</button>
            <button type="button" class="bc-tab" data-filter="wrong">Wrong</button>
          </div>
        </div>

        <div id="bc-review-list">
          ${buildReviewItemsHtml(listeningResults, "listening")}
          ${buildReviewItemsHtml(readingResults, "reading")}
        </div>
      </div>

      <div class="bc-result-footer">
        <div class="bc-footer-actions">
          <button id="close-result-btn" class="bc-btn bc-btn-blue" type="button">Back to Home</button>
          <button id="start-writing-result-btn" class="bc-btn bc-btn-red" type="button">Start Writing Test &rarr;</button>
        </div>
      </div>
    </div>
  `;

  document.body.insertAdjacentHTML("beforeend", html);

  const root = document.getElementById("instant-result-modal");
  let activeModule = "listening";
  let activeFilter = "all";

  function applyFilters() {
    root.querySelectorAll("#bc-review-list > [data-module]").forEach((el) => {
      const sameModule = el.getAttribute("data-module") === activeModule;
      if (!sameModule) {
        el.style.display = "none";
        return;
      }
      if (!el.classList.contains("bc-review-item")) {
        el.style.display = "";
        return;
      }
      const ok = el.getAttribute("data-ok") === "1";
      const show = activeFilter === "all" || (activeFilter === "correct" && ok) || (activeFilter === "wrong" && !ok);
      el.style.display = show ? "" : "none";
    });
    const heading = document.getElementById("bc-review-heading");
    if (heading) heading.textContent = activeModule === "listening" ? "Listening Review" : "Reading Review";
  }

  root.querySelectorAll(".bc-module-tab").forEach((tab) => {
    tab.addEventListener("click", () => {
      root.querySelectorAll(".bc-module-tab").forEach((t) => t.classList.remove("active"));
      tab.classList.add("active");
      activeModule = tab.getAttribute("data-module");
      applyFilters();
    });
  });

  root.querySelectorAll(".bc-tab").forEach((tab) => {
    tab.addEventListener("click", () => {
      root.querySelectorAll(".bc-tab").forEach((t) => t.classList.remove("active"));
      tab.classList.add("active");
      activeFilter = tab.getAttribute("data-filter");
      applyFilters();
    });
  });

  applyFilters();

  // Back to Home
  document.getElementById("close-result-btn").addEventListener("click", () => {
    window.location.href = HOME_URL;
  });

  // Start Writing Test (রাইটিংয়ের ইনস্ট্রাকশন ভিডিও পেজে নিয়ে যাবে)
  document.getElementById("start-writing-result-btn").addEventListener("click", () => {
    window.location.href = "/mock-test";
  });
}

// Test shesh hole answer lock kora (inputs disable + drag/drop bondho)
function lockExam() {
  injectBcStyles();
  document.body.classList.add("exam-locked");
  const root = document.getElementById("test-content") || document;
  root.querySelectorAll("input, select, textarea").forEach((el) => { el.disabled = true; });
  document.querySelectorAll(".box").forEach((el) => el.setAttribute("draggable", "false"));
}

// কতগুলো প্রশ্নের উত্তর দেওয়া হয়েছে
function countAnsweredReading() {
  return Object.keys(answers || {}).filter((k) =>
    (answerArrayUpdated[k] || []).some((a) => String(a).trim() !== "")
  ).length;
}

function calculateReadingBandCompact(correct, isGT = false) {
  const c = Number(correct) || 0;
  if (isGT) {
    if (c >= 40) return 9.0;
    if (c >= 39) return 8.5;
    if (c >= 37) return 8.0;
    if (c >= 36) return 7.5;
    if (c >= 34) return 7.0;
    if (c >= 32) return 6.5;
    if (c >= 30) return 6.0;
    if (c >= 27) return 5.5;
    if (c >= 23) return 5.0;
    if (c >= 19) return 4.5;
    if (c >= 15) return 4.0;
    if (c >= 12) return 3.5;
    if (c >= 9) return 3.0;
    return 2.5;
  }
  if (c >= 39) return 9.0;
  if (c >= 37) return 8.5;
  if (c >= 35) return 8.0;
  if (c >= 33) return 7.5;
  if (c >= 30) return 7.0;
  if (c >= 27) return 6.5;
  if (c >= 23) return 6.0;
  if (c >= 19) return 5.5;
  if (c >= 15) return 5.0;
  if (c >= 13) return 4.5;
  if (c >= 10) return 4.0;
  if (c >= 8) return 3.5;
  if (c >= 6) return 3.0;
  return 2.5;
}

function getReadingCefr(band) {
  const b = parseFloat(band);
  if (b >= 8.5) return "CEFR C2";
  if (b >= 7.0) return "CEFR C1";
  if (b >= 5.5) return "CEFR B2";
  if (b >= 4.0) return "CEFR B1";
  return "CEFR A2";
}

// Test শেষ হলে: Unified Clean Compact Popup (Band + CEFR + Score + Inline Mistakes + Continue to Writing)
function showMockConfirmationModal(score, mistakes, reason) {
  injectBcStyles();
  const existingConfirm = document.getElementById("mock-confirm-modal");
  if (existingConfirm) existingConfirm.remove();

  const readingResults = buildModuleResults(answers, mistakes || {}, answerArrayUpdated);
  const total = readingResults.length || 40;
  const correct = readingResults.filter((r) => r.isCorrect).length;
  const unanswered = readingResults.filter((r) => !r.answered).length;
  const wrongOnly = Math.max(0, total - correct - unanswered);
  const wrongAll = total - correct;
  const pct = Math.round((correct / total) * 100);

  const activeMockId = (typeof parsedQuestionData !== "undefined" && parsedQuestionData && parsedQuestionData.mockNumber)
    || sessionStorage.getItem("currentMockId")
    || localStorage.getItem("currentMockId")
    || (new URLSearchParams(window.location.search).get("mockID") || "");
  const isGT = /General/i.test(activeMockId);
  const band = calculateReadingBandCompact(correct, isGT);
  const cefr = getReadingCefr(band);

  const isTimeUp = reason === "timeup";
  const title = isTimeUp ? "Time's Up — Reading Locked" : "Reading Test Completed";
  const lead = isTimeUp
    ? "Your Reading test time has ended. Review your quick score below or continue to Writing."
    : "Great job! Here is your instant Reading score. Continue to Writing when ready.";

  const rowsHtml = readingResults.map((r) => {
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

  const confirmHtml = `
    <div id="mock-confirm-modal" class="mp-mod-overlay">
      <div class="mp-mod-card" role="dialog" aria-modal="true">
        <div class="mp-mod-top">
          <img src="/Brandlogo.png" alt="IELTS Mockpoint" class="mp-mod-logo">
          <span class="mp-mod-pill">Reading Completed</span>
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
          <button id="proceed-writing-btn" class="mp-mod-primary" type="button">Continue to Writing Test &rarr;</button>
          <div class="mp-mod-secrow">
            <button id="quit-test-btn" class="mp-mod-secbtn" type="button">${wrongAll > 0 ? `View Mistakes (${wrongAll})` : `View Answers (${total})`}</button>
            <button id="bc-home-btn" class="mp-mod-secbtn" type="button">Finish &amp; Exit to Mocks</button>
          </div>
        </div>

        <p class="mp-mod-note">Full Passage Highlights &amp; Explanations are available after completing the Full Mock or in your Dashboard.</p>
      </div>
    </div>
  `;

  document.body.insertAdjacentHTML("beforeend", confirmHtml);

  const modal = document.getElementById("mock-confirm-modal");
  const drawer = document.getElementById("mp-mod-drawer");
  const previewBtn = document.getElementById("quit-test-btn");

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

  // Proceed দিলে রাইটিংয়ের ইনস্ট্রাকশন ভিডিও পেজে নিয়ে যাবে
  document.getElementById("proceed-writing-btn").addEventListener("click", () => {
    window.location.href = "/mock-test";
  });

  // Finish & Exit to Mocks (clean session)
  document.getElementById("bc-home-btn").addEventListener("click", () => {
    try {
      sessionStorage.clear();
      localStorage.removeItem("listeningScore");
      localStorage.removeItem("listeningMistakes");
      localStorage.removeItem("listeningAnswers");
      localStorage.removeItem("readingScore");
      localStorage.removeItem("readingMistakes");
      localStorage.removeItem("readingAnswers");
    } catch (e) {}
    window.location.href = HOME_URL;
  });
}

// রিডিং সাবমিট ফাংশন
async function submitTest(reason) {
  if (isSubmitting) return;
  isSubmitting = true;
  examLocked = true;

  clearInterval(readingMinuteInterval);
  clearInterval(readingSecondsInterval);
  if (submitModal) submitModal.style.display = "none";
  if (fullscreenModal) fullscreenModal.style.display = "none";

  if (reason === "timeup") {
    const minutesEl = document.getElementById("minutes");
    const secondsEl = document.getElementById("seconds");
    if (minutesEl) minutesEl.textContent = "00";
    if (secondsEl) secondsEl.textContent = "00";
  }

  inputCheckUpdated();
  lockExam();
  sessionStorage.setItem("readingIsCompleted", "true");
  const [scoreToSend, mistakesToSend] = findDifferences(answerArrayUpdated, answers);
  // 👉 এই লাইনগুলো যোগ করে দাও:
  sessionStorage.setItem("readingScore", scoreToSend);
  localStorage.setItem("readingScore", scoreToSend);
  sessionStorage.setItem("readingMistakes", JSON.stringify(mistakesToSend));
  localStorage.setItem("readingMistakes", JSON.stringify(mistakesToSend));
  try {
    sessionStorage.setItem("readingAnswers", JSON.stringify(answerArrayUpdated));
    localStorage.setItem("readingAnswers", JSON.stringify(answerArrayUpdated));
  } catch (e) {}

  // ব্যাকএন্ডে রিডিং স্কোর পাঠানো
  try {
    await fetch('/api/update-mock-info', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        score: scoreToSend,
        mistakes: mistakesToSend,
        mod: "reading",
        answers: answerArrayUpdated,
        testId: (typeof mockID !== "undefined" && mockID) || (typeof parsedQuestionData !== "undefined" && parsedQuestionData.mockNumber) || sessionStorage.getItem("currentMockId") || localStorage.getItem("currentMockId") || ""
      })
    });
  } catch (err) {
    console.error("Score sync error:", err);
  }

  // Show British Council confirmation modal with Preview Answers & Start Writing Test options
  showMockConfirmationModal(scoreToSend, mistakesToSend, reason);
}

async function userData() {
  try {
    const res = await fetch("/api/user-data");
    if (res.ok) {
      const data = await res.json();
      return data;
    }
  } catch (err) {
    console.error("User data fetch error:", err);
  }
}

document.addEventListener("DOMContentLoaded", async (e) => {
  e.preventDefault();
  const user = await userData();
  const userDiv = document.getElementById("userID");
  if (userDiv && user) {
    userDiv.textContent = user.username;
  }
});

// Input check and fill
const answerArrayUpdated = {};
function inputCheckUpdated() {
  for (const k in answerArrayUpdated) delete answerArrayUpdated[k];

  // 1. Text Inputs (blank-input, note-completion, etc.)
  const inputs = document.querySelectorAll("input");
  inputs.forEach((input) => {
    const qid = input.getAttribute("data-question-id") || input.placeholder;
    if (input.type === "text" && qid) {
      const answer = input.value.trim();
      answerArrayUpdated[qid] = [answer];
    }
    if (input.checked && qid) {
      const answer = input.value.trim();
      answerArrayUpdated[qid] = [answer];
    }
  });

  // 2. Select Inputs (matching-information)
  const selectInputs = document.querySelectorAll('.matching-information');
  selectInputs.forEach((selectedInput) => {
    const qid = selectedInput.getAttribute("data-question-id") || selectedInput.id;
    if (qid) {
      answerArrayUpdated[qid] = [(selectedInput.value || "").trim()];
    }
  });

  // 3. Dropzones / Boxes (data-initial="empty")
  const emptyInitially = document.querySelectorAll('[data-initial="empty"]');
  emptyInitially.forEach((empty) => {
    const qid = empty.getAttribute("data-question-id") || empty.id;
    if (qid) {
      const val = empty.getAttribute("data-item") || empty.getAttribute("data-heading-id") || (empty.classList.contains("filled") ? empty.textContent.trim() : "");
      answerArrayUpdated[qid] = [(val || "").trim()];
    }
  });
}

const mistakes = {};
function findDifferences(your_answer, realAnswers) {
  let totalScore = 0;
  for (const k in mistakes) delete mistakes[k];

  for (const key in realAnswers) {
    const yourAns = your_answer[key] || [];
    const rawReal = realAnswers[key];
    const realAnsList = (Array.isArray(rawReal) ? rawReal : [rawReal])
      .map(r => String(r || "").toLowerCase().trim())
      .filter(Boolean);

    const matchFound = yourAns.some(ans => {
      const cleanAns = String(ans || "").toLowerCase().trim();
      if (!cleanAns) return false;
      return realAnsList.includes(cleanAns);
    });

    if (matchFound) {
      totalScore++;
    } else {
      mistakes[key] = {
        "Your answer": yourAns,
        "Correct answer": rawReal
      };
    }
  }

  return [totalScore, mistakes];
}

setTimeout(inputCheckUpdated, 0.5 * 60 * 1000);

const submitBtn = document.getElementById("finishBtn");
const submitModal = document.getElementById("submit-warning-modal");
if (submitBtn) {
  submitBtn.addEventListener("click", async function (e) {
    e.preventDefault();
    if (submitModal) submitModal.style.display = "flex";
  });
}

const submitOkButton = document.getElementById("submit-ok-btn");
const submitStayButton = document.getElementById("submit-stay-btn");

if (submitOkButton) {
  submitOkButton.addEventListener("click", async (e) => {
    e.preventDefault();
    if (submitModal) submitModal.style.display = "none";
    await submitTest();
  });
}

if (submitStayButton) {
  submitStayButton.addEventListener("click", async (e) => {
    e.preventDefault();
    if (submitModal) submitModal.style.display = "none";
  });
}

window.addEventListener("keydown", function (e) {
  if (e.key === "F3" || (e.ctrlKey && e.key === "f") || (e.ctrlKey && e.key === "F")) {
    e.preventDefault();
  }
});

// Fullscreen check
const fullscreenModal = document.getElementById("fullscreen-warning-modal");
const fullscreenOkBtn = document.getElementById("fullscreen-ok-btn");
const fullscreenStayBtn = document.getElementById("fullscreen-stay-btn");

document.addEventListener("fullscreenchange", () => {
  if (examLocked) return;
  if (!document.fullscreenElement) {
    if (fullscreenModal) fullscreenModal.style.display = "flex";
  }
});

if (fullscreenOkBtn) {
  fullscreenOkBtn.onclick = async function () {
    if (fullscreenModal) fullscreenModal.style.display = "none";
    await submitTest();
  };
}

// Stay button re-enters fullscreen
fullscreenStayBtn.onclick = function() {
  fullscreenModal.style.display = "none";
  document.documentElement.requestFullscreen().catch(() => {});
};

//fullscreen check





//popup settings logic
const popupSettings = document.getElementById("popup-settings");
const popupNote = document.getElementById("popup-note");
function settingsMenu(){
    popupSettings.classList.toggle("menu-visible")
}

function closeSettings(){
    popupSettings.classList.remove("menu-visible")
    popupNote.classList.remove("menu-visible");
}

function openNotes(){
    popupNote.classList.toggle("menu-visible");
}
//popup settings logic

//popup for starting reading
  function openListeningPopup() {
    document.getElementById("listeningOverlay").style.display = "flex";
    document.body.classList.add("listening-popup-active");
  }

  function closeListeningPopup() {
    const overlay = document.getElementById("listeningOverlay");
    overlay.style.display = "none";
    document.body.classList.remove("listening-popup-active");

    // Try fullscreen (fallback if disallowed)
    const elem = document.documentElement;
    if (elem.requestFullscreen) {
      elem.requestFullscreen().catch(err => console.warn("Fullscreen blocked:", err));
    }

    // Resume your site logic (example: play audio if present)
    //timer logic (timer blunt)

const timer = document.getElementById("timer");

let minutesRemaining = parseInt(timer.textContent);


const interval = setInterval(async()=>{
  minutesRemaining -= 1;


  if(minutesRemaining <= 10){
    const timerBlunt = document.querySelector(".timer-blunt");
    const timerSpecific = document.querySelector(".timer-specific");

    timerSpecific.style.opacity = 1;
    timerSpecific.style.color = "red";
    timerBlunt.style.opacity = 0;
  }
  if(minutesRemaining <= 0){
    timer.textContent = '0';
    await submitTest("timeup");
    clearInterval(interval);
  }else{
    timer.textContent = minutesRemaining;
  }
}, 1 * 60 * 1000);
readingMinuteInterval = interval;


//timer logic (timer specific)

const minutesDisplay = document.getElementById("minutes");
const secondsDisplay = document.getElementById("seconds");
let timerSpecific;
let totalSeconds = 60 * 60
function updateTimerDisplay(){
  let minutes = Math.floor(totalSeconds / 60);
  let seconds = totalSeconds % 60;
  minutesDisplay.textContent = String(minutes).padStart(2, "0");
  secondsDisplay.textContent = String(seconds).padStart(2, "0");
}

function startTimer(){
  timerSpecific = setInterval(function (){
    if(totalSeconds <= 0){
      clearInterval(timerSpecific);
    }else{
      totalSeconds--;
      updateTimerDisplay()
    }
  }, 1000);
}

startTimer();
    readingSecondsInterval = timerSpecific;
  }
  if (!window.location.search.includes('nopopup=1')) {
    openListeningPopup();
  }
//popup for starting reading


// Cambridge Exam Navigation & Part Logic
let currentFocusedQ = 1;

function showPart(part, autoFocus = true){
  for (let i=1; i <= totalParts; i++){
    const partEl = document.getElementById(`part-${i}`);
    const partBtn = document.getElementById(`part-${i}-button`);
    if (partEl) partEl.style.display = i === part ? "block" : "none";
    if (partBtn) {
      if (i === part) partBtn.classList.add('active');
      else partBtn.classList.remove('active');
    }
  }
  currentPart = part;
  if (autoFocus) {
    const container = document.querySelector(`.question-button-container[data-part="${part}"]`);
    if (container) {
      const firstBtn = container.querySelector('.qnav-btn');
      if (firstBtn) {
        const qid = Number(firstBtn.getAttribute('data-qid'));
        const activeBtn = container.querySelector('.qnav-btn.current');
        if (!activeBtn) {
          document.querySelectorAll('.qnav-btn.current').forEach(x => x.classList.remove('current'));
          firstBtn.classList.add('current');
          currentFocusedQ = qid;
        }
      }
    }
  }
  updateNavArrows();
  updatePartSummaries();
}

function updatePartSummaries() {
  for (let p = 1; p <= (typeof totalParts !== 'undefined' ? totalParts : 3); p++) {
    const sumEl = document.getElementById(`part-summary-${p}`);
    if (!sumEl) continue;
    const container = document.querySelector(`.question-button-container[data-part="${p}"]`);
    if (!container) continue;
    const btns = container.querySelectorAll(".qnav-btn");
    const total = btns.length || (p === 3 ? 14 : 13);
    let answered = 0;
    btns.forEach(b => {
      if (b.classList.contains("attempted") || b.classList.contains("answered")) answered++;
    });
    sumEl.textContent = `${answered} of ${total}`;
  }
}

function goToQuestion(qid) {
  qid = Number(qid);
  currentFocusedQ = qid;
  const targetEl = getQuestionElementById(qid);
  if (targetEl) {
    const parentPartMatch = targetEl.closest(".part");
    if (parentPartMatch) {
      const idAttr = parentPartMatch.id || "";
      const whichPart = idAttr.match(/\d+/);
      if (whichPart && Number(whichPart[0]) !== currentPart) {
        showPart(Number(whichPart[0]), false);
      }
    }
    targetEl.scrollIntoView({ behavior: "smooth", block: "center" });
  } else {
    let partForQ = 1;
    if (qid >= 27) partForQ = 3;
    else if (qid >= 14) partForQ = 2;
    if (partForQ !== currentPart) showPart(partForQ, false);
  }

  // Update visual current
  document.querySelectorAll('.qnav-btn.current, .cl-q-btn.current').forEach(x => x.classList.remove('current'));
  const btn = document.querySelector(`.qnav-btn[data-qid="${qid}"]`);
  if (btn) btn.classList.add('current');

  updateNavArrows();
}

function showNext(event){
  if (event && event.preventDefault) event.preventDefault();
  const allBtns = Array.from(document.querySelectorAll('.qnav-btn'));
  const qIds = allBtns.map(b => Number(b.getAttribute('data-qid'))).filter(n => !isNaN(n));
  if (qIds.length === 0) {
    if(currentPart < totalParts){
      currentPart++;
      showPart(currentPart);
    }
    return;
  }
  const currIdx = qIds.indexOf(currentFocusedQ);
  if (currIdx !== -1 && currIdx < qIds.length - 1) {
    goToQuestion(qIds[currIdx + 1]);
  } else if (currIdx === -1 && currentFocusedQ < qIds[qIds.length - 1]) {
    goToQuestion(currentFocusedQ + 1);
  }
}

function showPrevious(event){
  if (event && event.preventDefault) event.preventDefault();
  const allBtns = Array.from(document.querySelectorAll('.qnav-btn'));
  const qIds = allBtns.map(b => Number(b.getAttribute('data-qid'))).filter(n => !isNaN(n));
  if (qIds.length === 0) {
    if(currentPart > 1){
      currentPart--;
      showPart(currentPart);
    }
    return;
  }
  const currIdx = qIds.indexOf(currentFocusedQ);
  if (currIdx > 0) {
    goToQuestion(qIds[currIdx - 1]);
  } else if (currIdx === -1 && currentFocusedQ > qIds[0]) {
    goToQuestion(currentFocusedQ - 1);
  }
}

function updateNavArrows(){
  const prevBtn = document.getElementById("previous-button");
  const nextBtn = document.getElementById("next-button");
  if (!prevBtn || !nextBtn) return;

  const allBtns = Array.from(document.querySelectorAll('.qnav-btn'));
  const qIds = allBtns.map(b => Number(b.getAttribute('data-qid'))).filter(n => !isNaN(n));
  
  if (qIds.length === 0) {
    if (currentPart <= 1) {
      prevBtn.classList.add("disabled");
      prevBtn.classList.remove("active");
      prevBtn.setAttribute("disabled", "true");
    } else {
      prevBtn.classList.remove("disabled");
      prevBtn.classList.add("active");
      prevBtn.removeAttribute("disabled");
    }
    if (currentPart >= totalParts) {
      nextBtn.classList.add("disabled");
      nextBtn.classList.remove("active");
      nextBtn.setAttribute("disabled", "true");
    } else {
      nextBtn.classList.remove("disabled");
      nextBtn.classList.add("active");
      nextBtn.removeAttribute("disabled");
    }
    return;
  }

  const minQ = qIds[0];
  const maxQ = qIds[qIds.length - 1];

  if (currentFocusedQ <= minQ) {
    prevBtn.classList.add("disabled");
    prevBtn.classList.remove("active");
    prevBtn.setAttribute("disabled", "true");
  } else {
    prevBtn.classList.remove("disabled");
    prevBtn.classList.add("active");
    prevBtn.removeAttribute("disabled");
  }

  if (currentFocusedQ >= maxQ) {
    nextBtn.classList.add("disabled");
    nextBtn.classList.remove("active");
    nextBtn.setAttribute("disabled", "true");
  } else {
    nextBtn.classList.remove("disabled");
    nextBtn.classList.add("active");
    nextBtn.removeAttribute("disabled");
  }
}

function update(){
  updateNavArrows();
}

setInterval(update, 1);





//updating question section
let questionData = localStorage.getItem("data");
let parsedQuestionData = null;
try {
  if (questionData) parsedQuestionData = JSON.parse(questionData);
} catch (e) {}

const urlParams = new URLSearchParams(window.location.search);
const currentUrlMockId = urlParams.get("mockID") || sessionStorage.getItem("currentMockId") || localStorage.getItem("currentMockId") || "";

const needsRefresh = !parsedQuestionData ||
  !parsedQuestionData.reading ||
  Boolean(currentUrlMockId);

if (needsRefresh) {
  try {
    const xhr = new XMLHttpRequest();
    const apiUrl = currentUrlMockId ? `/api/mockTest?mockID=${encodeURIComponent(currentUrlMockId)}` : "/api/mockTest";
    xhr.open("GET", apiUrl, false);
    xhr.send(null);
    if (xhr.status === 200) {
      parsedQuestionData = JSON.parse(xhr.responseText);
      localStorage.setItem("data", JSON.stringify(parsedQuestionData));
      if (parsedQuestionData.mockNumber) {
        sessionStorage.setItem("currentMockId", parsedQuestionData.mockNumber);
        localStorage.setItem("currentMockId", parsedQuestionData.mockNumber);
      }
    }
  } catch (err) {
    console.error("Synchronous fallback for reading failed:", err);
  }
}

if (!parsedQuestionData || !parsedQuestionData.reading) {
  console.error("Reading questions could not be loaded!");
}

//insert from database
const passages = (parsedQuestionData && parsedQuestionData.reading && parsedQuestionData.reading.passages) || [];
const questions = (parsedQuestionData && parsedQuestionData.reading && parsedQuestionData.reading.questions) || [];
const instructions = (parsedQuestionData && parsedQuestionData.reading && parsedQuestionData.reading.instructions) || [];
const answers = (parsedQuestionData && parsedQuestionData.reading && parsedQuestionData.reading.answers) || {}; 
//insert from database


const part1Margin = document.getElementById('part-margin-1');
const part1QuestionSection = document.getElementById('question-section-1');
const part2Margin = document.getElementById('part-margin-2');
const part2QuestionSection = document.getElementById('question-section-2');
const part3Margin = document.getElementById('part-margin-3');
const part3QuestionSection = document.getElementById('question-section-3');

const questionContainer = document.getElementById("test-content");


const seenGroups = new Set();
const groupCounts = new Map();


//part-range logic
let part1IDS = [];
let part2IDS = [];
let part3IDS = [];
questions.forEach((part)=>{
  const flatIds = Array.isArray(part.id) ? part.id.flat(Infinity) : [part.id];
  if(part.part == 1){
    part1IDS.push(...flatIds);
  }
  if(part.part == 2){
    part2IDS.push(...flatIds);
  }
  if(part.part == 3){
    part3IDS.push(...flatIds);
  }
})
console.log(findHighest(part1IDS));
console.log(part2IDS);
console.log(part3IDS);

const part1Lowest = findLowest(part1IDS);
const part1Highest = findHighest(part1IDS);

const part2Lowest = findLowest(part2IDS);
const part2Highest = findHighest(part2IDS);

const part3Lowest = findLowest(part3IDS);
const part3Highest = findHighest(part3IDS);

//part-range logic

//passage logic
passages.forEach((passage)=>{
  if(passage.part == 1){
    const passageScroll = document.getElementById(`passage-scroll-${passage.part}`);

    const passageSection = document.getElementById(`passage-section-${passage.part}`)
    const title = document.createElement("h2");
    title.textContent = passage.title;
    passageScroll.appendChild(title);
    passage.paragraphs.forEach((paragraph, index)=>{
      const paraHeading = document.createElement("div");
      paraHeading.classList.add("para-heading");
      paraHeading.setAttribute("id", `para-heading-${paragraph}`);
      paraHeading.textContent = paragraph;
      passageScroll.appendChild(paraHeading);
      const rawPara1 = passage["paragraph-content"] ? passage["paragraph-content"][index] : "";
      const paraList1 = Array.isArray(rawPara1) ? rawPara1 : (rawPara1 ? [rawPara1] : []);
      paraList1.forEach((para)=>{
        const paraDIV = document.createElement("div");
        paraDIV.classList.add("para");
        paraDIV.setAttribute("id", `para-${paragraph}-${passage.part}`);
        paraDIV.innerHTML = para;
        passageScroll.appendChild(paraDIV);
      })
    })

    passageSection.appendChild(passageScroll);

    //part-header
    const partHeaderDIV = document.getElementById(`part-header-${passage.part}`);
    const partHeaderP = document.createElement("p");
    partHeaderP.classList.add("part-header-p");
    partHeaderP.textContent = `Read the text and answer questions ${part1Lowest} - ${part1Highest}`
    partHeaderDIV.appendChild(partHeaderP);
  }

  if(passage.part == 2){

    const passageScroll = document.getElementById(`passage-scroll-${passage.part}`);


    const passageSection = document.getElementById(`passage-section-${passage.part}`)
    const title = document.createElement("h2");
    title.textContent = passage.title;
    passageScroll.appendChild(title);
    passage.paragraphs.forEach((paragraph, index)=>{
      const paraHeading = document.createElement("div");
      paraHeading.classList.add("para-heading");
      paraHeading.setAttribute("id", `para-heading-${paragraph}`);
      paraHeading.textContent = paragraph;
      passageScroll.appendChild(paraHeading);
      const rawPara1 = passage["paragraph-content"] ? passage["paragraph-content"][index] : "";
      const paraList1 = Array.isArray(rawPara1) ? rawPara1 : (rawPara1 ? [rawPara1] : []);
      paraList1.forEach((para)=>{
        const paraDIV = document.createElement("div");
        paraDIV.classList.add("para");
        paraDIV.setAttribute("id", `para-${paragraph}-${passage.part}`);
        paraDIV.innerHTML = para;
        passageScroll.appendChild(paraDIV);
      })
    })

    passageSection.appendChild(passageScroll);


    //part-header
    const partHeaderDIV = document.getElementById(`part-header-${passage.part}`);
    const partHeaderP = document.createElement("p");
    partHeaderP.classList.add("part-header-p");
    partHeaderP.textContent = `Read the text and answer questions ${part2Lowest} - ${part2Highest}`
    partHeaderDIV.appendChild(partHeaderP);
  }

  if(passage.part == 3){

    const passageScroll = document.getElementById(`passage-scroll-${passage.part}`);


    const passageSection = document.getElementById(`passage-section-${passage.part}`)
    const title = document.createElement("h2");
    title.textContent = passage.title;
    passageScroll.appendChild(title);
    passage.paragraphs.forEach((paragraph, index)=>{
      const paraHeading = document.createElement("div");
      paraHeading.classList.add("para-heading");
      paraHeading.setAttribute("id", `para-heading-${paragraph}`);
      paraHeading.textContent = paragraph;
      passageScroll.appendChild(paraHeading);
      const rawPara1 = passage["paragraph-content"] ? passage["paragraph-content"][index] : "";
      const paraList1 = Array.isArray(rawPara1) ? rawPara1 : (rawPara1 ? [rawPara1] : []);
      paraList1.forEach((para)=>{
        const paraDIV = document.createElement("div");
        paraDIV.classList.add("para");
        paraDIV.setAttribute("id", `para-${paragraph}-${passage.part}`);
        paraDIV.innerHTML = para;
        passageScroll.appendChild(paraDIV);
      })
    })

    passageSection.appendChild(passageScroll);


    //part-header
    const partHeaderDIV = document.getElementById(`part-header-${passage.part}`);
    const partHeaderP = document.createElement("p");
    partHeaderP.classList.add("part-header-p");
    partHeaderP.textContent = `Read the text and answer questions ${part3Lowest} - ${part3Highest}`
    partHeaderDIV.appendChild(partHeaderP);
  }
})
//passage logic












//insert groups and question types for each part
questions.forEach((q)=>{
  groupCounts.set(q.group, (groupCounts.get(q.group) || 0) + 1);

  if(q.part == 1){
      if(!seenGroups.has(q.group)){
        const groupDiv = document.createElement("div");
        groupDiv.classList.add(`group-${q.group}`, "group");

        //specifically for reading
        const TFNotGivenContainer = document.createElement("div");
        TFNotGivenContainer.classList.add("True-false-notGiven");
        groupDiv.appendChild(TFNotGivenContainer);

        const YNNotgivenContainer = document.createElement("div");
        YNNotgivenContainer.classList.add("Yes-no-notGiven");
        groupDiv.appendChild(YNNotgivenContainer);

        const matchingInformationContainer = document.createElement("div");
        matchingInformationContainer.classList.add("matching-information-container");
        groupDiv.appendChild(matchingInformationContainer);


        const listOfHeadingsContainer = document.createElement("div");
        listOfHeadingsContainer.classList.add("list-of-headings-container");
        groupDiv.appendChild(listOfHeadingsContainer);

        const summaryWithListContainer = document.createElement("div");
        summaryWithListContainer.classList.add("summary-with-list-container");
        groupDiv.appendChild(summaryWithListContainer);


        const summaryCompletionContainer = document.createElement("div");
        summaryCompletionContainer.classList.add("summary-completion");
        groupDiv.appendChild(summaryCompletionContainer);

        //specifically for reading

        //add each type of container to each group to make life easier...
        //mcq(one Choice)
        const mcqContainerDiv = document.createElement("div");
        mcqContainerDiv.classList.add("mcq-container-one-choice");
        groupDiv.appendChild(mcqContainerDiv);
        //mcq(two Choice)

        const mcqContainerTwoDiv = document.createElement("div");
        mcqContainerTwoDiv.classList.add("mcq-container-two-choice");
        groupDiv.appendChild(mcqContainerTwoDiv);

        //table completion

        const tableDiv = document.createElement("div");
        tableDiv.classList.add("table-container");
        groupDiv.appendChild(tableDiv);

        //sentence completion

        const sentenceCompletionDiv = document.createElement("div");
        sentenceCompletionDiv.classList.add("sentence-completion-container");
        groupDiv.appendChild(sentenceCompletionDiv);
        
        //form completion

        const formDiv = document.createElement("div");
        formDiv.classList.add("form-container");
        groupDiv.appendChild(formDiv);

        //note completion

        const noteDiv = document.createElement("div");
        noteDiv.classList.add("note-container");
        groupDiv.appendChild(noteDiv);

        //flow chart completion

        const flowChartDiv = document.createElement("div");
        flowChartDiv.classList.add("flowchart-container");
        groupDiv.appendChild(flowChartDiv);
        

        //short answer questions

        const shortAnswerDiv = document.createElement("div");
        shortAnswerDiv.classList.add("short-answer-container");
        shortAnswerDiv.classList.add("question");
        groupDiv.appendChild(shortAnswerDiv);

        //matching questions

        const matchingContainer = document.createElement("div");
        matchingContainer.classList.add("matching-container");
        groupDiv.appendChild(matchingContainer);

        //diagram labelling

        const diagramLabelDiv=  document.createElement("div");
        diagramLabelDiv.classList.add("diagram-label-container");
        groupDiv.appendChild(diagramLabelDiv);


        const fullNoteCompletionContainer = document.createElement("div");
        fullNoteCompletionContainer.classList.add("full-note-completion-container");
        groupDiv.appendChild(fullNoteCompletionContainer);


        //matching table container

        const matchingTableContainer = document.createElement("div");
        matchingTableContainer.classList.add("matching-table-container");
        groupDiv.appendChild(matchingTableContainer);


        //add each type of container to each group to make life easier...
      
        part1QuestionSection.appendChild(groupDiv);
        seenGroups.add(q.group);
      }
    }
    
    if(q.part == 2){
      if(!seenGroups.has(q.group)){
        const groupDiv = document.createElement("div");
        groupDiv.classList.add(`group-${q.group}`, "group");

        //specifically for reading
        const TFNotGivenContainer = document.createElement("div");
        TFNotGivenContainer.classList.add("True-false-notGiven");
        groupDiv.appendChild(TFNotGivenContainer);

        const YNNotgivenContainer = document.createElement("div");
        YNNotgivenContainer.classList.add("Yes-no-notGiven");
        groupDiv.appendChild(YNNotgivenContainer);

        const matchingInformationContainer = document.createElement("div");
        matchingInformationContainer.classList.add("matching-information-container");
        groupDiv.appendChild(matchingInformationContainer);


        const listOfHeadingsContainer = document.createElement("div");
        listOfHeadingsContainer.classList.add("list-of-headings-container");
        groupDiv.appendChild(listOfHeadingsContainer);


        const summaryWithListContainer = document.createElement("div");
        summaryWithListContainer.classList.add("summary-with-list-container");
        groupDiv.appendChild(summaryWithListContainer);


        const summaryCompletionContainer = document.createElement("div");
        summaryCompletionContainer.classList.add("summary-completion");
        groupDiv.appendChild(summaryCompletionContainer);
        //specifically for reading

        
        //add each type of container to each group to make life easier...
        //mcq(one Choice)
        const mcqContainerDiv = document.createElement("div");
        mcqContainerDiv.classList.add("mcq-container-one-choice");
        groupDiv.appendChild(mcqContainerDiv);
        //mcq(two Choice)

        const mcqContainerTwoDiv = document.createElement("div");
        mcqContainerTwoDiv.classList.add("mcq-container-two-choice");
        groupDiv.appendChild(mcqContainerTwoDiv);

        //table completion

        const tableDiv = document.createElement("div");
        tableDiv.classList.add("table-container");
        groupDiv.appendChild(tableDiv);

        //sentence completion

        const sentenceCompletionDiv = document.createElement("div");
        sentenceCompletionDiv.classList.add("sentence-completion-container");
        groupDiv.appendChild(sentenceCompletionDiv);
        
        //form completion

        const formDiv = document.createElement("div");
        formDiv.classList.add("form-container");
        groupDiv.appendChild(formDiv);

        //note completion

        const noteDiv = document.createElement("div");
        noteDiv.classList.add("note-container");
        groupDiv.appendChild(noteDiv);

        //flow chart completion

        const flowChartDiv = document.createElement("div");
        flowChartDiv.classList.add("flowchart-container");
        groupDiv.appendChild(flowChartDiv);
        

        //short answer questions

        const shortAnswerDiv = document.createElement("div");
        shortAnswerDiv.classList.add("short-answer-container");
        groupDiv.appendChild(shortAnswerDiv);

        //matching questions

        const matchingContainer = document.createElement("div");
        matchingContainer.classList.add("matching-container");
        groupDiv.appendChild(matchingContainer);

        //diagram labelling

        const diagramLabelDiv=  document.createElement("div");
        diagramLabelDiv.classList.add("diagram-label-container");
        groupDiv.appendChild(diagramLabelDiv);

        const fullNoteCompletionContainer = document.createElement("div");
        fullNoteCompletionContainer.classList.add("full-note-completion-container");
        groupDiv.appendChild(fullNoteCompletionContainer);


        //matching table container

        const matchingTableContainer = document.createElement("div");
        matchingTableContainer.classList.add("matching-table-container");
        groupDiv.appendChild(matchingTableContainer);

        //add each type of container to each group to make life easier...




        part2QuestionSection.appendChild(groupDiv);
        seenGroups.add(q.group);
      }
    }

    if(q.part == 3){
      if(!seenGroups.has(q.group)){
        const groupDiv = document.createElement("div");
        groupDiv.classList.add(`group-${q.group}`, "group");

        //specifically for reading
        const TFNotGivenContainer = document.createElement("div");
        TFNotGivenContainer.classList.add("True-false-notGiven");
        groupDiv.appendChild(TFNotGivenContainer);

        const YNNotgivenContainer = document.createElement("div");
        YNNotgivenContainer.classList.add("Yes-no-notGiven");
        groupDiv.appendChild(YNNotgivenContainer);

        const matchingInformationContainer = document.createElement("div");
        matchingInformationContainer.classList.add("matching-information-container");
        groupDiv.appendChild(matchingInformationContainer);


        const listOfHeadingsContainer = document.createElement("div");
        listOfHeadingsContainer.classList.add("list-of-headings-container");
        groupDiv.appendChild(listOfHeadingsContainer);

        const summaryWithListContainer = document.createElement("div");
        summaryWithListContainer.classList.add("summary-with-list-container");
        groupDiv.appendChild(summaryWithListContainer);


        const summaryCompletionContainer = document.createElement("div");
        summaryCompletionContainer.classList.add("summary-completion");
        groupDiv.appendChild(summaryCompletionContainer);
        //specifically for reading


        //add each type of container to each group to make life easier...
        //mcq(one Choice)
        const mcqContainerDiv = document.createElement("div");
        mcqContainerDiv.classList.add("mcq-container-one-choice");
        groupDiv.appendChild(mcqContainerDiv);
        //mcq(two Choice)

        const mcqContainerTwoDiv = document.createElement("div");
        mcqContainerTwoDiv.classList.add("mcq-container-two-choice");
        groupDiv.appendChild(mcqContainerTwoDiv);

        //table completion

        const tableDiv = document.createElement("div");
        tableDiv.classList.add("table-container");
        groupDiv.appendChild(tableDiv);

        //sentence completion

        const sentenceCompletionDiv = document.createElement("div");
        sentenceCompletionDiv.classList.add("sentence-completion-container");
        groupDiv.appendChild(sentenceCompletionDiv);
        
        //form completion

        const formDiv = document.createElement("div");
        formDiv.classList.add("form-container");
        groupDiv.appendChild(formDiv);

        //note completion

        const noteDiv = document.createElement("div");
        noteDiv.classList.add("note-container");
        groupDiv.appendChild(noteDiv);

        //flow chart completion

        const flowChartDiv = document.createElement("div");
        flowChartDiv.classList.add("flowchart-container");
        groupDiv.appendChild(flowChartDiv);
        

        //short answer questions

        const shortAnswerDiv = document.createElement("div");
        shortAnswerDiv.classList.add("short-answer-container");
        groupDiv.appendChild(shortAnswerDiv);

        //matching questions

        const matchingContainer = document.createElement("div");
        matchingContainer.classList.add("matching-container");
        groupDiv.appendChild(matchingContainer);

        //diagram labelling

        const diagramLabelDiv=  document.createElement("div");
        diagramLabelDiv.classList.add("diagram-label-container");
        groupDiv.appendChild(diagramLabelDiv);

        const fullNoteCompletionContainer = document.createElement("div");
        fullNoteCompletionContainer.classList.add("full-note-completion-container");
        groupDiv.appendChild(fullNoteCompletionContainer);


        //matching table container

        const matchingTableContainer = document.createElement("div");
        matchingTableContainer.classList.add("matching-table-container");
        groupDiv.appendChild(matchingTableContainer);

        //add each type of container to each group to make life easier...


        part3QuestionSection.appendChild(groupDiv);
        seenGroups.add(q.group);
      }
    }
})

//insert passages at each part
const part1PassageSection = document.getElementById("passage-section-1");
const part2PassageSection = document.getElementById("passage-section-2");
const part3PassageSection = document.getElementById("passage-section-3");




//group header logic
let questionRangeStarter = 1;
let last = 0;
let index = 0;
groupCounts.forEach((value, group)=>{
    const groupDiv = document.querySelector(`.group-${group}`);
    if (!groupDiv) return;
    //trying instruction logic
    const groupHeader = document.createElement("div");
    groupHeader.classList.add("group-header");
    const instructionDiv = document.createElement("div");
    instructionDiv.classList.add("instructions");
    let instrHtml = (instructions && instructions[index] && instructions[index].instruction) || (questions && questions[index] && questions[index].instruction) || "";
    if (instrHtml) {
      instrHtml = String(instrHtml)
        .replace(/(<br\s*\/?>\s*){2,}/gi, "<br>")
        .replace(/(^\s*<br\s*\/?>\s*|\s*<br\s*\/?>\s*$)/gi, "");
      if (!/<[a-z][\s\S]*>/i.test(instrHtml)) {
        instrHtml = instrHtml.replace(/\r?\n+/g, "<br>");
      }
      instructionDiv.innerHTML = `<h3>${instrHtml}</h3>`;
      groupHeader.prepend(instructionDiv);
    }
    
    if (questions && questions[index] && questions[index].id) {
      const min = findLowest(questions[index].id);
      const max = findHighest(questions[index].id);
      if (!isNaN(min) && !isNaN(max) && isFinite(min) && isFinite(max)) {
        const groupRangeHeader = document.createElement("h3");
        groupRangeHeader.textContent = `Questions ${min} - ${max}`;
        groupHeader.prepend(groupRangeHeader); 
      }
    }

    last += value;
    questionRangeStarter += value;
    index += 1;  
    groupDiv.prepend(groupHeader);
})





document.addEventListener("DOMContentLoaded", ()=>{
  questions.forEach((q, index)=>{
    
    if(q.type == "mcq-two-choice-updated"){
      q.questions.forEach((question, index)=>{
        const checkBoxes = document.querySelectorAll(`input[type="checkbox"][name="q${q.id[index][0]}"]`);
        //console.log(index)

        //console.log(Array.from(checkBoxes));
        checkBoxes.forEach(checkBox =>{
        
        checkBox.addEventListener("change", ()=>{
        const checked = Array.from(checkBoxes).filter(cb=> cb.checked);
        checked.forEach((check, idx)=>{
          check.setAttribute("name", q.id[index][idx])
        })
        if(checked.length > 2) {
          checkBox.checked = false;
        }
      })
    })
      })
      
      

      
    }
  })
})


function findLowest(arr) {
  const flat =  arr.flat()
  return Math.min(...flat);
}

function findHighest(arr) {
  const flat = arr.flat()
  return Math.max(...flat);
}

//updating question section


function v2Escape(str) {
  return String(str == null ? "" : str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function v2UpgradeInlineInputs(container, ids) {
  const inputs = container.querySelectorAll("input");
  inputs.forEach((input, idx) => {
    const qid = ids[idx];
    input.setAttribute("placeholder", String(qid));
    input.setAttribute("data-question-id", String(qid));
    input.setAttribute("autocomplete", "off");
    input.classList.add("blank-input", "cd-gap-input");
  });
}

function v2BuildDragDropGroup(container, optionsList, itemsList, qIds, groupKey, dataClass, imageUrl) {
  if (imageUrl) {
    const imagingContainer = document.createElement("div");
    imagingContainer.classList.add("image-div");
    imagingContainer.innerHTML = `<img src="${v2Escape(imageUrl)}" alt="Diagram">`;
    container.appendChild(imagingContainer);
  }

  const grid = document.createElement("div");
  grid.className = "v2-dd-grid";
  grid.setAttribute("data-dd-group", String(groupKey));

  const itemsCol = document.createElement("div");
  itemsCol.className = "v2-dd-items-col";

  itemsList.forEach((labelText, index) => {
    const qid = qIds[index];
    const row = document.createElement("div");
    row.className = "v2-dd-item-row";
    row.innerHTML = `
      <div class="v2-dd-item-prompt">
        <span class="v2-qnum-badge">${v2Escape(qid)}</span>
        <span class="v2-q-text">${labelText}</span>
      </div>
      <div id="${v2Escape(qid)}" data-question-id="${v2Escape(qid)}" class="v2-dropzone box dropzone" data-class="${v2Escape(dataClass)}" data-dd-group="${v2Escape(groupKey)}" data-item="" data-initial="empty">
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

//question insert logic
questions.forEach((question)=>{
    const groupDiv = document.querySelector(`.group-${question.group}`);

  if(question.type === "T/F/NG"){
    const TFContainerDIV = groupDiv.querySelector(".True-false-notGiven");
    
    question.questions.forEach((q, index)=>{
      const qid = question.id[index];
      const TFContainer = document.createElement("div");
      TFContainer.classList.add("TF", "v2-q-item");
      TFContainer.innerHTML = `
        <div class="v2-q-prompt-row">
          <span class="v2-qnum-badge">${v2Escape(qid)}</span>
          <div class="v2-q-text">${q}</div>
        </div>
        <div class="v2-options-col">
          <label class="v2-option-label"><input type="radio" name="${v2Escape(qid)}" data-question-id="${v2Escape(qid)}" value="TRUE"><span class="v2-opt-text">TRUE</span></label>
          <label class="v2-option-label"><input type="radio" name="${v2Escape(qid)}" data-question-id="${v2Escape(qid)}" value="FALSE"><span class="v2-opt-text">FALSE</span></label>
          <label class="v2-option-label"><input type="radio" name="${v2Escape(qid)}" data-question-id="${v2Escape(qid)}" value="NOT GIVEN"><span class="v2-opt-text">NOT GIVEN</span></label>
        </div>`;
      TFContainerDIV.appendChild(TFContainer);
    })
  }

  if(question.type === "note-completion"){
    function renderTextWithInput(text){
      const htmlString = text.replaceAll("[blank]", `<input spellcheck="false" type="text" class="blank-input">`);
      const result  = `<p>${htmlString}</p>`
      return result; 
    }

    const fullNoteCompletionContainer = groupDiv.querySelector(".full-note-completion-container");
    const noteCard = document.createElement("div");
    noteCard.className = "v2-note-card";
    if (question.heading) {
      noteCard.innerHTML += `<p class="note-completion-title">${question.heading}</p>`;
    }
    if(!question.subheadings){
      question.paragraphs[0].forEach((paragraph)=>{
        noteCard.innerHTML += renderTextWithInput(paragraph);
      })
    } else{
      question.subheadings.forEach((subheading, index)=>{
        noteCard.innerHTML += `<p class="note-completion-subheading">${subheading}</p>`
        question.paragraphs[index].forEach((paragraph)=>{
          noteCard.innerHTML += renderTextWithInput(paragraph);
        })
      })
    }
    fullNoteCompletionContainer.appendChild(noteCard);
    v2UpgradeInlineInputs(fullNoteCompletionContainer, question.id);
  }

  if(question.type === "matching-information"){
    const matchingInformationContainer = groupDiv.querySelector(".matching-information-container");
    const paras = question.paragraphs || [];
    const useMatrix = paras.length > 0 && paras.length <= 12 && paras.every(p => String(p).trim().length <= 16);

    if (useMatrix) {
      const wrap = document.createElement("div");
      wrap.className = "v2-matrix-table-wrap";
      const table = document.createElement("table");
      table.className = "v2-matrix-table";

      const thead = document.createElement("thead");
      const headRow = document.createElement("tr");
      headRow.innerHTML = `<th style="text-align:left;padding-left:12px;">Statement</th>` +
        paras.map(p => `<th>${v2Escape(p)}</th>`).join("");
      thead.appendChild(headRow);

      const tbody = document.createElement("tbody");
      question.information.forEach((info, index) => {
        const qid = question.id[index];
        const tr = document.createElement("tr");
        tr.innerHTML = `
          <td class="v2-statement-cell">
            <div class="v2-matrix-statement-flex">
              <span class="v2-qnum-badge">${v2Escape(qid)}</span>
              <span>${info}</span>
            </div>
          </td>
        ` + paras.map(p => `
          <td>
            <label class="v2-matrix-cell-label" title="Question ${v2Escape(qid)} - ${v2Escape(p)}">
              <input type="radio" name="${v2Escape(qid)}" data-question-id="${v2Escape(qid)}" value="${v2Escape(p)}">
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
      question.information.forEach((info, index) => {
        const qid = question.id[index];
        const item = document.createElement("div");
        item.className = "v2-q-item";
        item.innerHTML = `
          <div class="v2-q-prompt-row">
            <span class="v2-qnum-badge">${v2Escape(qid)}</span>
            <div class="v2-q-text">${info}</div>
          </div>
          <div class="v2-options-col">
            ${paras.map(p => `<label class="v2-option-label"><input type="radio" name="${v2Escape(qid)}" data-question-id="${v2Escape(qid)}" value="${v2Escape(p)}"><span class="v2-opt-text">${v2Escape(p)}</span></label>`).join("")}
          </div>
        `;
        matchingInformationContainer.appendChild(item);
      });
    }
  }

  if(question.type === "sentence-completion"){
    function renderTextWithInput(text){
      const htmlString = text.replaceAll("[blank]", `<input spellcheck="false" type="text" class="blank-input">`);
      const result  = `<p>${htmlString}</p>`
      return result; 
    }
    const sentenceCompletionContainer = groupDiv.querySelector(".sentence-completion-container");

    const listElem = document.createElement("ul");
    listElem.className = "v2-sentence-list";
    question.sentences.forEach((sentence)=>{
      const liElem = document.createElement("li");
      liElem.className = "v2-sentence-item";
      liElem.innerHTML = renderTextWithInput(sentence);
      listElem.appendChild(liElem);
    })

    sentenceCompletionContainer.appendChild(listElem);
    v2UpgradeInlineInputs(sentenceCompletionContainer, question.id);
  }


  if(question.type === "feature-matching"){
    const matchingContainer = groupDiv.querySelector(".matching-container");
    v2BuildDragDropGroup(
      matchingContainer,
      question.options || [],
      question.features || [],
      question.id || [],
      `r-fm-${question.group}`,
      "feature-matching",
      null
    );
  }

  if(question.type === "mcq-one-choice"){
    const mcqContainerDiv = groupDiv.querySelector(".mcq-container-one-choice");
    question.questions.forEach((q, index)=>{
      const qid = question.id[index];
      const mcqContainer = document.createElement("div");
      mcqContainer.classList.add("mcq", "v2-q-item");
      const optsHtml = question.options[index].map((option, idx) => {
        const letter = String.fromCharCode(65 + idx);
        return `<label class="v2-option-label"><input type="radio" name="${v2Escape(qid)}" data-question-id="${v2Escape(qid)}" value="${idx+1}"><span class="v2-opt-letter">${letter}.</span><span class="v2-opt-text">${option}</span></label>`;
      }).join("");

      mcqContainer.innerHTML = `
        <div class="v2-q-prompt-row">
          <span class="v2-qnum-badge">${v2Escape(qid)}</span>
          <div class="v2-q-text">${q}</div>
        </div>
        <div class="v2-options-col">${optsHtml}</div>
      `;
      mcqContainerDiv.appendChild(mcqContainer);
    })
  }


  if(question.type === "Y/N/NG"){
    const YNContainerDIV = groupDiv.querySelector(".Yes-no-notGiven");

    question.questions.forEach((q, index)=>{
      const qid = question.id[index];
      const YNContainer = document.createElement("div");
      YNContainer.classList.add("YN", "v2-q-item");
      YNContainer.innerHTML = `
        <div class="v2-q-prompt-row">
          <span class="v2-qnum-badge">${v2Escape(qid)}</span>
          <div class="v2-q-text">${q}</div>
        </div>
        <div class="v2-options-col">
          <label class="v2-option-label"><input type="radio" name="${v2Escape(qid)}" data-question-id="${v2Escape(qid)}" value="YES"><span class="v2-opt-text">YES</span></label>
          <label class="v2-option-label"><input type="radio" name="${v2Escape(qid)}" data-question-id="${v2Escape(qid)}" value="NO"><span class="v2-opt-text">NO</span></label>
          <label class="v2-option-label"><input type="radio" name="${v2Escape(qid)}" data-question-id="${v2Escape(qid)}" value="NOT GIVEN"><span class="v2-opt-text">NOT GIVEN</span></label>
        </div>`;

      YNContainerDIV.appendChild(YNContainer);
    })
  }

  if(question.type === "diagram-labelling"){
    const diagramContainer = groupDiv.querySelector(".diagram-label-container");
    v2BuildDragDropGroup(
      diagramContainer,
      question.options || [],
      question.labels || [],
      question.id || [],
      `r-diag-${question.group}`,
      "diagram",
      question.image || null
    );
  }

  if(question.type === "feature-matching-drag-drop"){
    const matchingContainer = groupDiv.querySelector(".matching-container");
    v2BuildDragDropGroup(
      matchingContainer,
      question.options || [],
      question.features || [],
      question.id || [],
      `r-fmdd-${question.group}`,
      "feature-matching",
      null
    );
  }

  if (question.type === "list-of-headings") {
    const listContainer = groupDiv.querySelector(".list-of-headings-container");
    const passage = document.querySelector(`#passage-scroll-${question.part}`);

    const romanList = ['i', 'ii', 'iii', 'iv', 'v', 'vi', 'vii', 'viii', 'ix', 'x', 'xi', 'xii'];

    function parseHeadingItem(h, idx) {
      if (typeof h === 'object' && h !== null) {
        return {
          num: String(h.id || h.letter || romanList[idx] || (idx + 1)).toLowerCase(),
          text: h.text || h.title || ''
        };
      }
      const str = String(h || '').trim();
      const match = str.match(/^([ivxlcdm]+|\d+)[\.\:\-\s]+(.*)$/i);
      if (match) {
        return {
          num: match[1].toLowerCase(),
          text: match[2].trim()
        };
      }
      return {
        num: romanList[idx] || String(idx + 1),
        text: str
      };
    }

    const parsedHeadings = (question.headings || []).map((h, i) => parseHeadingItem(h, i));

    const wrapDiv = document.createElement("div");
    wrapDiv.className = "cr-headings-group-wrap";
    wrapDiv.innerHTML = `
      <div class="cr-heading-drag-instruction">
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" style="vertical-align: -2px; margin-right: 5px;"><path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7"/></svg>
        Drag and drop the headings to the correct paragraphs in the passage on the left, or click a heading card and then click a paragraph dropzone.
      </div>
      <div class="cr-headings-draggable-cards"></div>
    `;

    const cardsContainer = wrapDiv.querySelector(".cr-headings-draggable-cards");

    parsedHeadings.forEach((ph) => {
      const card = document.createElement("div");
      card.className = "cr-heading-card";
      card.setAttribute("draggable", "true");
      card.setAttribute("data-heading-id", ph.num);
      card.setAttribute("data-heading-text", ph.text);
      card.innerHTML = `
        <span class="cr-heading-card-roman">${ph.num}.</span>
        <span class="cr-heading-card-text">${escapeHtml(ph.text)}</span>
      `;

      card.addEventListener("dragstart", (e) => {
        if (typeof examLocked !== "undefined" && examLocked) { e.preventDefault(); return; }
        card.classList.add("dragging");
        window.__activeHeadingDrag = { num: ph.num, text: ph.text };
        e.dataTransfer.setData("text/plain", ph.num);
        e.dataTransfer.effectAllowed = "move";
      });

      card.addEventListener("dragend", () => {
        card.classList.remove("dragging");
        window.__activeHeadingDrag = null;
      });

      card.addEventListener("click", () => {
        if (typeof examLocked !== "undefined" && examLocked) return;
        if (window.__selectedHeadingCard === ph.num) {
          window.__selectedHeadingCard = null;
          document.querySelectorAll(".cr-heading-card").forEach(c => c.classList.remove("selected"));
        } else {
          window.__selectedHeadingCard = ph.num;
          document.querySelectorAll(".cr-heading-card").forEach(c => c.classList.remove("selected"));
          card.classList.add("selected");
        }
      });

      cardsContainer.appendChild(card);
    });

    listContainer.appendChild(wrapDiv);

    function updateHeadingCardsUsedState() {
      const usedIds = new Set();
      document.querySelectorAll(`.cr-heading-dropzone[data-part="${question.part}"]`).forEach(dz => {
        const val = dz.getAttribute("data-item");
        if (val) usedIds.add(String(val).toLowerCase());
      });

      document.querySelectorAll(`.cr-headings-draggable-cards .cr-heading-card`).forEach(c => {
        const hid = String(c.getAttribute("data-heading-id") || "").toLowerCase();
        if (usedIds.has(hid)) {
          c.classList.add("used");
        } else {
          c.classList.remove("used");
        }
      });
    }

    function assignHeadingToDropzone(dz, num, text) {
      if (typeof examLocked !== "undefined" && examLocked) return;
      if (!dz || !num) return;
      const qid = dz.getAttribute("data-question-id");

      document.querySelectorAll(`.cr-heading-dropzone[data-part="${question.part}"]`).forEach(otherDz => {
        if (otherDz !== dz && otherDz.getAttribute("data-item") === num) {
          clearDropzone(otherDz);
        }
      });

      dz.classList.add("filled");
      dz.setAttribute("data-item", num);
      dz.innerHTML = `
        <span class="cr-qnum-badge">${qid}</span>
        <span class="cr-heading-drop-text"><strong class="cr-heading-val">${num}.</strong> ${escapeHtml(text || "")}</span>
        <button type="button" class="cr-heading-remove-btn" title="Remove heading">✕</button>
      `;

      const rmBtn = dz.querySelector(".cr-heading-remove-btn");
      if (rmBtn) {
        rmBtn.addEventListener("click", (e) => {
          e.stopPropagation();
          clearDropzone(dz);
        });
      }

      answerArrayUpdated[qid] = [num];
      updateHeadingCardsUsedState();
      updateQNavState(qid);

      window.__selectedHeadingCard = null;
      document.querySelectorAll(".cr-heading-card").forEach(c => c.classList.remove("selected"));
    }

    function clearDropzone(dz) {
      if (typeof examLocked !== "undefined" && examLocked) return;
      if (!dz) return;
      const qid = dz.getAttribute("data-question-id");
      dz.classList.remove("filled");
      dz.setAttribute("data-item", "");
      dz.innerHTML = `
        <span class="cr-qnum-badge">${qid}</span>
        <span class="cr-heading-drop-text">Drop heading here</span>
      `;
      delete answerArrayUpdated[qid];
      updateHeadingCardsUsedState();
      updateQNavState(qid);
    }

    question.paragraphs.forEach((paragraph, idx) => {
      const qid = question.id[idx];
      const dropzone = document.createElement("div");
      dropzone.className = "cr-heading-dropzone";
      dropzone.id = `headingDrop-${qid}`;
      dropzone.setAttribute("data-qid", qid);
      dropzone.setAttribute("data-question-id", qid);
      dropzone.setAttribute("data-para", paragraph);
      dropzone.setAttribute("data-part", question.part);
      dropzone.setAttribute("data-class", "list-of-headings");
      dropzone.setAttribute("data-initial", "empty");
      dropzone.setAttribute("data-item", "");

      dropzone.innerHTML = `
        <span class="cr-qnum-badge">${qid}</span>
        <span class="cr-heading-drop-text">Drop heading here</span>
      `;

      dropzone.addEventListener("dragover", (e) => {
        if (typeof examLocked !== "undefined" && examLocked) return;
        e.preventDefault();
        e.dataTransfer.dropEffect = "move";
        dropzone.classList.add("dragover");
      });

      dropzone.addEventListener("dragleave", () => {
        dropzone.classList.remove("dragover");
      });

      dropzone.addEventListener("drop", (e) => {
        if (typeof examLocked !== "undefined" && examLocked) return;
        e.preventDefault();
        dropzone.classList.remove("dragover");
        const headingNum = window.__activeHeadingDrag?.num || e.dataTransfer.getData("text/plain");
        const headingText = window.__activeHeadingDrag?.text || (parsedHeadings.find(h => h.num === headingNum)?.text || "");
        if (headingNum) {
          assignHeadingToDropzone(dropzone, headingNum, headingText);
        }
      });

      dropzone.addEventListener("click", () => {
        if (typeof examLocked !== "undefined" && examLocked) return;
        if (window.__selectedHeadingCard) {
          const selectedHeading = parsedHeadings.find(h => h.num === window.__selectedHeadingCard);
          if (selectedHeading) {
            assignHeadingToDropzone(dropzone, selectedHeading.num, selectedHeading.text);
          }
        }
      });

      if (passage) {
        const paraEl = passage.querySelector(`#para-${paragraph}-${question.part}`) ||
                       passage.querySelector(`#para-heading-${paragraph}`) ||
                       passage.querySelector(`[id^="para-${paragraph}"]`);
        if (paraEl) {
          passage.insertBefore(dropzone, paraEl);
        } else {
          passage.appendChild(dropzone);
        }
      }
    });
  }

  if(question.type === "summary-completion"){
    function renderTextWithInput(text){
      const htmlString = text.replaceAll("[blank]", `<input spellcheck="false" type="text" class="blank-input">`);
      const result  = `<p>${htmlString}</p>`
      return result; 
    }

    const summaryContainer = groupDiv.querySelector(".summary-with-list-container");
    const noteCard = document.createElement("div");
    noteCard.className = "v2-note-card";

    if (question.title) {
      const summaryTitle = document.createElement("p");
      summaryTitle.classList.add("summary-title");
      summaryTitle.textContent = question.title;
      noteCard.appendChild(summaryTitle);
    }

    const summary = document.createElement("div");
    summary.classList.add("summary");
    const summaryText = Array.isArray(question.summary) ? (question.summary[0] || "") : String(question.summary || "");
    summary.innerHTML = renderTextWithInput(summaryText);
    noteCard.appendChild(summary);
    summaryContainer.appendChild(noteCard);

    v2UpgradeInlineInputs(summaryContainer, question.id);
  }

  if(question.type === "summary-with-list-of-words"){
    function renderTextWithInput(text){
      const htmlString = text.replaceAll("[blank]", `<input spellcheck="false" type="text" class="blank-input" placeholder="Drop or type">`);
      const result  = `<p>${htmlString}</p>`
      return result; 
    }
    const summaryContainer = groupDiv.querySelector(".summary-with-list-container");

    const wordBankCard = document.createElement("div");
    wordBankCard.className = "v2-word-bank-card";
    wordBankCard.innerHTML = `<div class="v2-word-bank-title">Word Bank (Drag or click to fill)</div><ul class="v2-word-chips-grid"></ul>`;
    const wordList = wordBankCard.querySelector(".v2-word-chips-grid");

    let selectedChipWord = null;
    const chipEls = [];
    (question["word-list"] || []).forEach((word)=>{
        const cleanVal = String(word || "").replace(/^[A-Z][\.\)]\s+/, "").trim();
        const li = document.createElement("li");
        li.className = "v2-word-chip";
        li.textContent = word;
        li.draggable = true;
        li.style.cursor = "grab";
        li.dataset.word = cleanVal;
        li.addEventListener("dragstart", (ev) => {
          ev.dataTransfer.setData("text/plain", cleanVal);
          selectedChipWord = cleanVal;
        });
        li.addEventListener("click", () => {
          chipEls.forEach(c => c.classList.remove("selected"));
          if (selectedChipWord === cleanVal) {
            selectedChipWord = null;
          } else {
            selectedChipWord = cleanVal;
            li.classList.add("selected");
          }
        });
        chipEls.push(li);
        wordList.appendChild(li);
    });
    summaryContainer.appendChild(wordBankCard);

    const noteCard = document.createElement("div");
    noteCard.className = "v2-note-card";
    if (question.title) {
      const summaryTitle = document.createElement("p");
      summaryTitle.classList.add("summary-title");
      summaryTitle.textContent = question.title;
      noteCard.appendChild(summaryTitle);
    }

    const summary = document.createElement("div");
    summary.classList.add("summary");
    const summaryText = Array.isArray(question.summary) ? (question.summary[0] || "") : String(question.summary || "");
    summary.innerHTML = renderTextWithInput(summaryText);
    noteCard.appendChild(summary);
    summaryContainer.appendChild(noteCard);

    v2UpgradeInlineInputs(summaryContainer, question.id);

    // Enable drag-and-drop & click-to-place onto every summary blank input
    summaryContainer.querySelectorAll("input.blank-input, input[type='text']").forEach((inp) => {
      inp.addEventListener("dragover", (ev) => {
        ev.preventDefault();
        inp.style.borderColor = "#1565c9";
        inp.style.background = "#eaf2fd";
      });
      inp.addEventListener("dragleave", () => {
        inp.style.borderColor = "";
        inp.style.background = "";
      });
      inp.addEventListener("drop", (ev) => {
        ev.preventDefault();
        inp.style.borderColor = "";
        inp.style.background = "";
        const val = ev.dataTransfer.getData("text/plain") || selectedChipWord;
        if (val) {
          inp.value = val;
          inp.dispatchEvent(new Event("input", { bubbles: true }));
          inp.dispatchEvent(new Event("change", { bubbles: true }));
          selectedChipWord = null;
          chipEls.forEach(c => c.classList.remove("selected"));
        }
      });
      inp.addEventListener("click", () => {
        if (selectedChipWord) {
          inp.value = selectedChipWord;
          inp.dispatchEvent(new Event("input", { bubbles: true }));
          inp.dispatchEvent(new Event("change", { bubbles: true }));
          selectedChipWord = null;
          chipEls.forEach(c => c.classList.remove("selected"));
        }
      });
    });
  }

  if(question.type === "table-completion"){
    function renderTextWithInput(text, rowIdx){
          const htmlString = text.replaceAll("[blank]", `<input spellcheck="false" type="text" class="blank-input cd-gap-input" placeholder="${index}">`)
          const result =  `<p style="text-align:${rowIdx === 0 ? "center" : "left"};margin:0;line-height:1.65;">${htmlString}</p>`;
          return result;
        }

    const tableContainer = groupDiv.querySelector(".table-container");
    const tableWrap = document.createElement("div");
    tableWrap.className = "v2-table-wrap";
    const table = document.createElement("table");

    question["table-structure"].forEach((count, index)=>{
      const tr = document.createElement("tr");

      for(let i=0; i<count; i++){
        const td = document.createElement("td");

        if(count == findLowest(question["table-structure"])){
          td.colSpan = findHighest(question["table-structure"]);
        }
        td.innerHTML += renderTextWithInput(question.cells[index][i], index);
        tr.appendChild(td);
      }
      table.appendChild(tr);
    })

    tableWrap.appendChild(table);
    tableContainer.appendChild(tableWrap);

    v2UpgradeInlineInputs(tableContainer, question.id);
  }

  if(question.type === "mcq-two-choice-updated"){
    const mcqTwoChoiceContainer = groupDiv.querySelector(".mcq-container-two-choice");
    question.questions.forEach((q, index)=>{
      const idA = question.id[index][0];
      const idB = question.id[index][1];
      const block = document.createElement("div");
      block.className = "v2-q-item";

      const optsHtml = question.options[index].map((option, idx) => {
        const letter = String.fromCharCode(65 + idx);
        return `<label class="v2-option-label"><input type="checkbox" name="q${v2Escape(idA)}" data-question-id="${v2Escape(idA)} ${v2Escape(idB)}" value="${idx + 1}"><span class="v2-opt-letter">${letter}.</span><span class="v2-opt-text">${option}</span></label>`;
      }).join("");

      block.innerHTML = `
        <div class="v2-two-choice-header">
          <span class="v2-num-pills">
            <span class="v2-num-pill">${v2Escape(idA)}</span>
            <span class="v2-num-pill">${v2Escape(idB)}</span>
          </span>
          <div class="v2-q-text">${q[0]}</div>
        </div>
        <div class="v2-options-col">${optsHtml}</div>
      `;
      mcqTwoChoiceContainer.appendChild(block);
    })
  }

  if(question.type === "matching-table-container"){
    const matchingTableContainer = groupDiv.querySelector(".matching-table-container");
    const wrap = document.createElement("div");
    wrap.className = "v2-matrix-table-wrap";
    const matchingTable = document.createElement("table");
    matchingTable.className = "v2-matrix-table";

    const thead = document.createElement("thead");
    const theadTr = document.createElement("tr");
    theadTr.innerHTML = `<th style="text-align:left;padding-left:12px;">Statement</th>` +
      question.paragraphs.map((para) => `<th>${v2Escape(para)}</th>`).join("");
    thead.appendChild(theadTr);

    const tbody = document.createElement("tbody");
    question.information.forEach((info, index)=>{
      const qid = question.id[index];
      const tbodyTr = document.createElement("tr");
      tbodyTr.setAttribute("data-info", `info-${index}`);

      tbodyTr.innerHTML = `
        <td class="v2-statement-cell">
          <div class="v2-matrix-statement-flex">
            <span class="v2-qnum-badge">${v2Escape(qid)}</span>
            <span>${info}</span>
          </div>
        </td>
      ` + question.paragraphs.map((para) => `
        <td>
          <label class="v2-matrix-cell-label">
            <input type="radio" name="${v2Escape(qid)}" data-question-id="${v2Escape(qid)}" value="${v2Escape(para)}" data-id="info${index}-${v2Escape(para)}" />
          </label>
        </td>
      `).join("");

      tbody.appendChild(tbodyTr);
    })


    




    matchingTable.appendChild(thead);
    matchingTable.appendChild(tbody);
    wrap.appendChild(matchingTable);
    matchingTableContainer.appendChild(wrap);
  }

})

//question insert logic



//font-change setting

const testContent = document.getElementById("test-content");
const fontSizeSelector = document.getElementById("font-size-selector")


fontSizeSelector.addEventListener("change", function (){

  const selectedValue = this.value;
  testContent.style.fontSize = selectedValue;
  //console.log("Selected value:", selectedValue);
  

})














//drag & drop

//learning drag and drop

var dragElement = null;
var items;

function handleDragStart(e){
  this.style.opacity = "0.4";
  dragElement = this;

  e.dataTransfer.effectAllowed = "move";
  e.dataTransfer.setData("item", this.innerHTML)
}

function handleDragOver(e){
  if(e.preventDefault){
    e.preventDefault();
  }

  e.dataTransfer.dropEffect = "move";
  return false;
}

function handleDragEnter(e){
  this.classList.add("dragover");
}

function handleDragLeave(e){
  this.classList.remove("dragover");
}

function handleDrop(e){
  if (e.stopPropagation) e.stopPropagation();

  if (dragElement !== this) {
    const draggedGroup = dragElement.getAttribute("data-class");
    const targetGroup = this.getAttribute("data-class");

    if(draggedGroup !== targetGroup){
      this.classList.add("invalid-drop");
      setTimeout(() => this.classList.remove("invalid-drop"), 1000);
      return false;
    } else{
    const draggedHTML = dragElement.innerHTML;
    const draggedItem = dragElement.getAttribute("data-item");

    const targetHTML = this.innerHTML;
    const targetItem = this.getAttribute("data-item");

    
    dragElement.innerHTML = targetHTML;
    dragElement.setAttribute("data-item", targetItem || "");

    this.innerHTML = draggedHTML;
    this.setAttribute("data-item", draggedItem || "");

    // Reapply
    addDragEvents(dragElement);
    addDragEvents(this);
    }

    
  }
}

function handleDragEnd(e){
  this.style.opacity = "1";
  items.forEach((item)=>{
    item.classList.remove("dragover");
  })
}

function addDragEvents(element) {
  const hasContent = element.textContent.trim() !== "";

  element.setAttribute("draggable", hasContent);

  //attach
  element.addEventListener("dragenter", handleDragEnter);
  element.addEventListener("dragover", handleDragOver);
  element.addEventListener("dragleave", handleDragLeave);
  element.addEventListener("drop", handleDrop);
  element.addEventListener("dragend", handleDragEnd);

  // Only attach dragstart if content is not empty
  if (hasContent) {
    element.addEventListener("dragstart", handleDragStart);
  }
}

document.addEventListener("DOMContentLoaded", (event)=>{
  items = document.querySelectorAll(".box:not(.v2-dd-card):not(.v2-dropzone)");

  items.forEach((item)=>{
    addDragEvents(item)
  })
})









// Legacy highlight logic removed for V2 floating highlighter


//scrolling while dragging
document.addEventListener("dragover", function (e) {
  const scrollMargin = 80; 
  const scrollSpeed = 500;  

  const y = e.clientY;
  const windowHeight = window.innerHeight;

  if (y < scrollMargin) {
    
    window.scrollBy(0, -scrollSpeed);
  } else if (y > windowHeight - scrollMargin) {
    
    window.scrollBy(0, scrollSpeed);
  }
});


/* ------------------ PART NAV: small question buttons & answered-state tracking ------------------ */

/*
  Creates small q-buttons for each part (beside Part label) and wires:
   - click -> scroll to question element with data-question-id
   - auto highlight when question becomes answered (text/radio/select/drop)
*/

// Utility: find question elements by numeric id. Questions in your render use data-question-id attributes.
function getQuestionElementById(qid) {
  // first try attribute selectors, heading dropzones, and ID
  return document.querySelector(`[data-question-id="${qid}"], #headingDrop-${qid}, [id="${qid}"]`);
}

// Check whether a given question id currently has an answer (text / radio / select / dropzones)
function isQuestionAnswered(qid) {
  // 1) text inputs: inputs with data-question-id or placeholder matching qid
  const textInput = document.querySelector(`input[type="text"][data-question-id="${qid}"], input[type="text"][placeholder="${qid}"]`);
  if (textInput && textInput.value.trim() !== "") return true;

  // 2) radio / checkbox: inputs with name === qid
  const inputsByName = document.querySelectorAll(`input[name="${qid}"]`);
  if (inputsByName && inputsByName.length > 0) {
    for (const el of inputsByName) {
      if (el.type === 'radio' || el.type === 'checkbox') {
        if (el.checked) return true;
      }
    }
  }

  // 3) select (matching-information sets the select id to the q.id earlier)
  const select = document.getElementById(qid) || document.querySelector(`select[data-question-id="${qid}"]`);
  if (select && select.value && select.value.trim() !== "") return true;

  // 4) dropzones / boxes / heading dropzones
  const dropzone = document.querySelector(`.v2-dropzone[id="${qid}"], .v2-dropzone[data-question-id="${qid}"], .dropzone[id="${qid}"], .drop-box[id="${qid}"], #headingDrop-${qid}, .cr-heading-dropzone[data-question-id="${qid}"]`);
  if (dropzone) {
    if (dropzone.classList.contains("filled")) return true;
    const itemVal = (dropzone.getAttribute && dropzone.getAttribute("data-item")) || (dropzone.dataset && dropzone.dataset.item) || "";
    if (itemVal.trim() !== "") return true;
    if (dropzone.classList.contains("v2-dropzone")) return false;
    const text = dropzone.textContent.trim();
    if (text !== "" && text.toLowerCase() !== "empty" && !text.includes("Drop heading here") && !text.includes("Drop here") && !text.includes("Drop or click option")) return true;
  }

  // 5) fallback: any input *inside* an element that carries the question id as parent (p tag with data-question-id etc)
  const questionParent = document.querySelector(`[data-question-id="${qid}"]`);
  if (questionParent) {
    const innerInputs = questionParent.querySelectorAll("input, select, textarea");
    for (const el of innerInputs) {
      if (el.type === "text" && el.value.trim() !== "") return true;
      if ((el.type === "radio" || el.type === "checkbox") && el.checked) return true;
      if (el.tagName.toLowerCase() === "select" && el.value && el.value.trim() !== "") return true;
    }
  }

  return false;
}

// Toggle state of qnav button for single question id
function updateQNavState(qid) {
  const btn = document.querySelector(`.qnav-btn[data-qid="${qid}"]`);
  if (!btn) return;
  if (isQuestionAnswered(qid)) {
    btn.classList.add("attempted");
  } else {
    btn.classList.remove("attempted");
  }
  updatePartSummaries();
}

// Build part -> question small buttons once DOM is ready
function createPartQuestionNavButtons() {
  for (let part = 1; part <= 4; part++) {
    const partEl = document.getElementById(`part-${part}`);
    if (!partEl) continue;

    // collect question ids inside this part
    const qEls = partEl.querySelectorAll("[data-question-id], [id]");
    const qIds = [];

    qEls.forEach(el => {
  const attr = el.getAttribute("data-question-id");
  if (!attr) return;

  // split by space to handle multiple ids
  const ids = attr.split(" ")
    .map(s => s.match(/\d+/)?.[0])
    .filter(Boolean);

  ids.forEach(idNum => {
    if (!qIds.includes(idNum)) qIds.push(idNum);
  });
});

    // Sort ids numerically
    qIds.sort((a, b) => Number(a) - Number(b));

    console.log(qIds);

    // find the bottom navbar's question-button-container for this part
    const container = document.querySelector(`.question-button-container[data-part="${part}"]`);
    if (!container) continue;

    // clear existing
    container.innerHTML = "";

    // create buttons
    qIds.forEach(qid => {
      const b = document.createElement("button");
      b.className = "qnav-btn cl-q-btn";
      b.type = "button";
      b.setAttribute("data-qid", qid);
      b.innerHTML = `<span class="cl-q-dash"></span><span class="cl-q-label">${qid}</span>`;

      // click -> navigate to question
      b.addEventListener("click", (ev) => {
        ev.stopPropagation();
        goToQuestion(qid);
      });

      container.appendChild(b);

      // initial state: set attempted if needed
      setTimeout(() => updateQNavState(qid), 10);
    });
  }
  // Focus initial question
  const firstQ = document.querySelector('.qnav-btn[data-qid="1"]');
  if (firstQ) firstQ.classList.add('current');
  updateNavArrows();
  updatePartSummaries();
}

// Add listeners for inputs (text, radio, selects) so qnav state updates live
function attachAnswerListeners() {
  // text inputs
  document.querySelectorAll('input[type="text"]').forEach(inp=>{
    // trigger on input
    inp.addEventListener('input', () => {
      const qid = inp.getAttribute('data-question-id') || inp.getAttribute('placeholder') || extractNumeric(inp);
      if (qid) updateQNavState(String(qid));
    });
  });

  // radio / checkbox groups -> on change
  document.querySelectorAll('input[type="radio"], input[type="checkbox"]').forEach(inp=>{
    inp.addEventListener('change', () => {
      const name = inp.name;
      if (name) {
        // if name contains digits, extract the first number
        const found = String(name).match(/\d+/);
        if (found) updateQNavState(found[0]);
        else updateQNavState(name);
      }
    });
  });

  // selects (matching-information)
  document.querySelectorAll('select').forEach(sel=>{
    sel.addEventListener('change', () => {
      const id = sel.id || (sel.getAttribute && sel.getAttribute('name'));
      if (id) updateQNavState(String(id));
    });
  });
}

// helper: try extract numeric id from element attributes
function extractNumeric(el) {
  if (!el) return null;
  const attrs = ['data-question-id','id','name','placeholder'];
  for (const a of attrs) {
    const v = el.getAttribute && el.getAttribute(a);
    if (!v) continue;
    const found = String(v).match(/\d+/);
    if (found) return found[0];
  }
  return null;
}

/* --- IMPORTANT: replace or augment your existing handleDrop to call updateQNavState on affected qids.
   If you already have a handleDrop function, replace it with the following version below.
*/

var __v2SelectedDdCard = null;
var __v2ActiveDrag = null;

function v2RefreshDdUsedStates(groupKey) {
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

function v2ClearDropzone(dz) {
  if (!dz || (typeof examLocked !== "undefined" && examLocked)) return;
  const qid = dz.getAttribute("data-question-id") || dz.id;
  const groupKey = dz.getAttribute("data-dd-group") || "";
  dz.setAttribute("data-item", "");
  dz.classList.remove("filled", "active-target", "dragover");
  dz.removeAttribute("draggable");
  dz.innerHTML = `<span class="v2-dz-placeholder">Drop or click option</span>`;
  v2RefreshDdUsedStates(groupKey);
  if (qid && typeof updateQNavState === "function") updateQNavState(String(qid));
}

function v2AssignDropzone(dz, val) {
  if (!dz || (typeof examLocked !== "undefined" && examLocked)) return;
  const cleanVal = String(val || "").trim();
  if (!cleanVal) {
    v2ClearDropzone(dz);
    return;
  }
  const qid = dz.getAttribute("data-question-id") || dz.id;
  const groupKey = dz.getAttribute("data-dd-group") || "";
  dz.setAttribute("data-item", cleanVal);
  dz.classList.add("filled");
  dz.classList.remove("active-target", "dragover");
  dz.setAttribute("draggable", "true");
  dz.innerHTML = `<span class="v2-dz-val">${v2Escape(cleanVal)}</span><button type="button" class="v2-dd-clear-btn" title="Remove">✕</button>`;

  const rmBtn = dz.querySelector(".v2-dd-clear-btn");
  if (rmBtn) {
    rmBtn.addEventListener("click", (ev) => {
      ev.stopPropagation();
      v2ClearDropzone(dz);
    });
  }
  v2RefreshDdUsedStates(groupKey);
  if (qid && typeof updateQNavState === "function") updateQNavState(String(qid));
}

function initV2ReadingDragDrop() {
  document.querySelectorAll(".v2-dd-card").forEach((card) => {
    card.addEventListener("dragstart", (e) => {
      __v2ActiveDrag = {
        type: "card",
        el: card,
        item: card.getAttribute("data-item") || card.textContent.trim(),
        ddClass: card.getAttribute("data-class") || "",
        groupKey: card.getAttribute("data-dd-group") || ""
      };
      card.style.opacity = "0.5";
      e.dataTransfer.effectAllowed = "copyMove";
      e.dataTransfer.setData("text/plain", __v2ActiveDrag.item);
    });

    card.addEventListener("dragend", () => {
      card.style.opacity = "1";
      __v2ActiveDrag = null;
      document.querySelectorAll(".v2-dropzone.dragover").forEach(z => z.classList.remove("dragover"));
    });

    card.addEventListener("click", () => {
      if (typeof examLocked !== "undefined" && examLocked) return;
      const wasSelected = card.classList.contains("selected");
      document.querySelectorAll(".v2-dd-card.selected").forEach(c => c.classList.remove("selected"));
      document.querySelectorAll(".v2-dropzone.active-target").forEach(z => z.classList.remove("active-target"));
      if (wasSelected) {
        __v2SelectedDdCard = null;
        return;
      }
      card.classList.add("selected");
      __v2SelectedDdCard = {
        el: card,
        item: card.getAttribute("data-item") || card.textContent.trim(),
        ddClass: card.getAttribute("data-class") || "",
        groupKey: card.getAttribute("data-dd-group") || ""
      };
      const gk = __v2SelectedDdCard.groupKey;
      document.querySelectorAll(gk ? `.v2-dropzone[data-dd-group="${gk}"]` : ".v2-dropzone").forEach(z => z.classList.add("active-target"));
    });
  });

  document.querySelectorAll(".v2-dropzone").forEach((dz) => {
    dz.addEventListener("dragstart", (e) => {
      const currentItem = (dz.getAttribute("data-item") || "").trim();
      if (!currentItem) {
        e.preventDefault();
        return;
      }
      __v2ActiveDrag = {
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
      if (!__v2ActiveDrag) return;

      const targetGroup = dz.getAttribute("data-dd-group") || "";
      const targetClass = dz.getAttribute("data-class") || "";
      if ((__v2ActiveDrag.groupKey && targetGroup && __v2ActiveDrag.groupKey !== targetGroup) ||
          (!__v2ActiveDrag.groupKey && __v2ActiveDrag.ddClass !== targetClass)) {
        dz.classList.add("invalid-drop");
        setTimeout(() => dz.classList.remove("invalid-drop"), 800);
        return;
      }

      if (__v2ActiveDrag.type === "dropzone" && __v2ActiveDrag.el !== dz) {
        const prevTargetVal = (dz.getAttribute("data-item") || "").trim();
        v2AssignDropzone(dz, __v2ActiveDrag.item);
        if (prevTargetVal) v2AssignDropzone(__v2ActiveDrag.el, prevTargetVal);
        else v2ClearDropzone(__v2ActiveDrag.el);
      } else {
        v2AssignDropzone(dz, __v2ActiveDrag.item);
      }
      __v2ActiveDrag = null;
    });

    dz.addEventListener("click", () => {
      if (!__v2SelectedDdCard) return;
      const targetGroup = dz.getAttribute("data-dd-group") || "";
      const targetClass = dz.getAttribute("data-class") || "";
      if ((__v2SelectedDdCard.groupKey && targetGroup && __v2SelectedDdCard.groupKey !== targetGroup) ||
          (!__v2SelectedDdCard.groupKey && __v2SelectedDdCard.ddClass !== targetClass)) {
        return;
      }
      v2AssignDropzone(dz, __v2SelectedDdCard.item);
      __v2SelectedDdCard = null;
      document.querySelectorAll(".v2-dd-card.selected").forEach(c => c.classList.remove("selected"));
      document.querySelectorAll(".v2-dropzone.active-target").forEach(z => z.classList.remove("active-target"));
    });
  });
}

document.addEventListener("DOMContentLoaded", () => {
  initV2ReadingDragDrop();
});

/* --- Setup: run on DOMContentLoaded so that dynamic questions are already rendered --- */
document.addEventListener("DOMContentLoaded", () => {
  // create the small buttons inside each Part nav
  createPartQuestionNavButtons();

  // attach listeners for text, radio, select changes
  attachAnswerListeners();

  // also attach a MutationObserver for dropzones or areas that may change content dynamically
  const observer = new MutationObserver(muts => {
    muts.forEach(m => {
      // when nodes change, try to update states for any question ids found in mutated subtree
      const el = m.target && m.target.nodeType === 1 ? m.target : (m.target && m.target.parentElement);
      if (!el || typeof el.querySelectorAll !== 'function') return;
      const ids = Array.from(el.querySelectorAll('[data-question-id], [id]')).map(x => {
        const idv = x.getAttribute('data-question-id') || x.getAttribute('id');
        const f = idv && String(idv).match(/\d+/);
        return f ? f[0] : null;
      }).filter(Boolean);
      ids.forEach(id => updateQNavState(id));
    });
  });

  // observe the whole test-content region (dropzones, inputs etc.)
  const observeRoot = document.getElementById('test-content') || document.body;
  observer.observe(observeRoot, { childList: true, subtree: true, characterData: true });

  // initial scan for all qnav states (in case some inputs are prefilled)
  document.querySelectorAll('.qnav-btn').forEach(b => {
    const qid = b.getAttribute('data-qid');
    updateQNavState(qid);
  });
});

/* Expose updateQNavState if you want to call it manually elsewhere */
window.updateQNavState = updateQNavState;

function scrollToTop() {
  window.scrollTo({
    top: 0,
    behavior: "smooth"
  });
}



document.addEventListener("wheel", function (e) {
  if (e.ctrlKey) {
    e.preventDefault();
  }
}, { passive: false });


document.addEventListener("keydown", function (e) {
  if (e.ctrlKey && (
    e.key === "+" ||
    e.key === "-" ||
    e.key === "=" ||
    e.key === "0"
  )) {
    e.preventDefault();
  }
});

// ==========================================
// AUTO-SAVE & DRAFT RECOVERY (3-MIN CLOUD + REALTIME LOCAL)
// ==========================================
// AUTO-SAVE & DRAFT RECOVERY (TEST-SPECIFIC ISOLATION)
// ==========================================
let readingAutoSaveTimer = null;

function getReadingTestId() {
  const urlParams = new URLSearchParams(window.location.search);
  return urlParams.get("mockID") ||
    (typeof mockID !== "undefined" && mockID) ||
    (typeof parsedQuestionData !== "undefined" && parsedQuestionData && parsedQuestionData.mockNumber) ||
    sessionStorage.getItem("currentMockId") ||
    localStorage.getItem("currentMockId") || "Academic-UKA-FINAL-1";
}

function autoSaveReadingDraft(isExit = false) {
  try {
    if ((typeof examLocked !== "undefined" && examLocked) || (typeof isSubmitting !== "undefined" && isSubmitting) || sessionStorage.getItem("readingIsCompleted") === "true") {
      return;
    }
    inputCheckUpdated();
    const testId = getReadingTestId();
    if (!testId) return;

    const u = JSON.parse(localStorage.getItem("user") || "null");
    const email = u && u.email ? u.email : "";

    const payload = JSON.stringify({
      testId,
      testType: testId.includes("Premium") ? "Premium Full Mock" : (testId.includes("General") ? "General Full Mock" : "Academic Full Mock"),
      module: "reading",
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
    console.warn("Reading auto-save notice:", e);
  }
}

function restoreReadingDraft() {
  try {
    const testId = getReadingTestId();
    if (!testId) return;

    // Purge legacy generic keys
    localStorage.removeItem("readingDraftAnswers");
    sessionStorage.removeItem("readingDraftAnswers");

    const draftKey = "ielts_draft_reading_" + testId;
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
      const id = input.placeholder;
      if (id && draft[id] && draft[id][0] !== undefined) {
        if (input.type === "text") {
          input.value = draft[id][0];
        }
      }
      if (input.name && draft[input.name] && draft[input.name][0] !== undefined) {
        if (input.value.trim() === draft[input.name][0]) {
          input.checked = true;
        }
      }
    });

    document.querySelectorAll("select").forEach((select) => {
      const id = select.name;
      if (id && draft[id] && draft[id][0] !== undefined) {
        select.value = draft[select.id][0];
      }
    });
    console.log("Reading draft restored successfully for " + testId);
  } catch (e) {
    console.warn("Reading draft restore notice:", e);
  }
}

// Start auto-save periodic loop (every 1 minute)
if (!readingAutoSaveTimer) {
  readingAutoSaveTimer = setInterval(autoSaveReadingDraft, 60 * 1000);
}

// Exit listeners for reliable autosave when candidate leaves or closes tab
window.addEventListener("pagehide", () => autoSaveReadingDraft(true));
window.addEventListener("beforeunload", () => autoSaveReadingDraft(true));

// Clean start: tests always start fresh with blank inputs per user requirement
// (Drafts are preserved securely in DB and visible on Candidate Dashboard)


// ==========================================================================
// OFFICIAL INSPERA / CAMBRIDGE V2 TEXT HIGHLIGHTING & NOTES ENGINE
// ==========================================================================
let activeTargetHighlight = null;
let savedSelectionRange = null;
const userNotesMap = new Map(); // noteId -> { id, partNum, excerpt, text, markEl }

function escapeHtml(str) {
  if (!str) return "";
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function initTextHighlighting() {
  const tooltip = document.getElementById("crHighlightTooltip");
  const actionsSelect = document.getElementById("crAdderActionsSelect");
  const actionsDelete = document.getElementById("crAdderActionsDelete");
  const doHlBtn = document.getElementById("crDoHighlightBtn");
  const doNoteBtn = document.getElementById("crDoNoteBtn");
  const doUnhlBtn = document.getElementById("crDoUnhighlightBtn");
  const sidebarCloseBtn = document.getElementById("crNotesSidebarCloseBtn");

  if (!tooltip) return;

  // Listen for text selection changes (mouse and keyboard)
  document.addEventListener("mouseup", handleSelectionChange);
  document.addEventListener("keyup", handleSelectionChange);

  // Right-click (Context Menu) Support like real CD-IELTS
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
      const contentWrap = document.querySelector(".content-container") || document.body;
      if (contentWrap.contains(range.commonAncestorContainer)) {
        e.preventDefault();
        savedSelectionRange = range.cloneRange();
        activeTargetHighlight = null;
        showSelectionTooltip(range.getBoundingClientRect());
      }
    }
  });

  // Listen for clicks on existing custom highlights or outside tooltip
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
  if (e && e.target && (e.target.closest("#crHighlightTooltip") || e.target.closest("#crNotesSidebar") || e.target.closest("#crMenuDrawer"))) return;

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
    const contentWrap = document.querySelector(".content-container") || document.body;
    if (!contentWrap.contains(range.commonAncestorContainer)) {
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
    mark.className = isNote ? "cr-user-hl cr-user-highlight cr-user-note-hl cl-user-highlight cl-user-note-hl" : "cr-user-hl cr-user-highlight cl-user-highlight";
    mark.title = isNote ? "Click to view / delete note" : "Click to delete highlight";
    if (isNote) mark.dataset.noteId = noteId;
    range.surroundContents(mark);
  } catch (e) {
    try {
      const fragment = range.extractContents();
      mark = document.createElement("mark");
      mark.className = isNote ? "cr-user-hl cr-user-highlight cr-user-note-hl cl-user-highlight cl-user-note-hl" : "cr-user-hl cr-user-highlight cl-user-highlight";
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
  const listEl = document.getElementById("crNotesList");
  if (!listEl) return;

  if (userNotesMap.size === 0) {
    listEl.innerHTML = `
      <div class="cl-notes-empty" id="crNotesEmpty">
        <p>No notes added yet.</p>
        <span>Select any text in the passage and click <strong>Note</strong> to create a note here.</span>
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
        <button type="button" class="cl-note-card-del-btn" onclick="window.deleteNote('${id}')">Delete</button>
      </div>
    `;

    const input = card.querySelector(".cl-note-card-input");
    input.addEventListener("input", (e) => {
      item.text = e.target.value;
    });

    listEl.appendChild(card);
  });
}

function openNotesSidebar(focusNoteId) {
  const sidebar = document.getElementById("crNotesSidebar");
  const backdrop = document.getElementById("crNotesBackdrop");
  if (!sidebar) return;

  sidebar.classList.add("open");
  if (backdrop && window.innerWidth <= 768) {
    backdrop.style.display = "block";
  }

  if (focusNoteId) {
    setTimeout(() => {
      const card = document.getElementById(`note-card-${focusNoteId}`);
      const input = document.getElementById(`note-input-${focusNoteId}`);
      if (card) {
        card.scrollIntoView({ behavior: "smooth", block: "nearest" });
        card.classList.add("highlighted");
        setTimeout(() => card.classList.remove("highlighted"), 1600);
      }
      if (input) input.focus();
    }, 100);
  }
}

function closeNotesSidebar() {
  const sidebar = document.getElementById("crNotesSidebar");
  const backdrop = document.getElementById("crNotesBackdrop");
  if (sidebar) sidebar.classList.remove("open");
  if (backdrop) backdrop.style.display = "none";
}

function toggleNotesSidebar() {
  const sidebar = document.getElementById("crNotesSidebar");
  if (!sidebar) return;
  if (sidebar.classList.contains("open")) {
    closeNotesSidebar();
  } else {
    openNotesSidebar();
  }
}

function deleteNote(noteId) {
  const item = userNotesMap.get(noteId);
  if (item && item.markEl) {
    removeUserHighlight(item.markEl);
  }
  userNotesMap.delete(noteId);
  renderNotesInSidebar();
  updateNotesBadge();
}

function updateNotesBadge() {
  const badge = document.getElementById("crNotesBadge");
  if (!badge) return;
  if (userNotesMap.size > 0) {
    badge.classList.add("has-notes");
  } else {
    badge.classList.remove("has-notes");
  }
}

function removeUserHighlight(markEl) {
  if (!markEl || !markEl.parentNode) return;
  const parent = markEl.parentNode;
  while (markEl.firstChild) {
    parent.insertBefore(markEl.firstChild, markEl);
  }
  parent.removeChild(markEl);
  parent.normalize();
  hideHighlightTooltip();
}

function removeHighlightsInSelection(range) {
  if (!range) return;
  const commonNode = range.commonAncestorContainer;
  const root = commonNode.nodeType === 1 ? commonNode : (commonNode.parentElement || document.body);
  const marks = root.querySelectorAll(".cr-user-hl, .cr-user-highlight");
  marks.forEach(m => {
    try {
      if (range.intersectsNode(m)) {
        if (m.dataset.noteId) {
          deleteNote(m.dataset.noteId);
        } else {
          removeUserHighlight(m);
        }
      }
    } catch (e) {
      removeUserHighlight(m);
    }
  });
  const sel = window.getSelection();
  if (sel) sel.removeAllRanges();
  savedSelectionRange = null;
  hideHighlightTooltip();
}

// Menu Drawer Toggle
function toggleTopMenu() {
  const drawer = document.getElementById("crMenuDrawer");
  const backdrop = document.getElementById("crMenuBackdrop");
  if (!drawer) return;
  if (drawer.classList.contains("open")) {
    drawer.classList.remove("open");
    drawer.style.display = "none";
    if (backdrop) backdrop.style.display = "none";
  } else {
    drawer.classList.add("open");
    drawer.style.display = "flex";
    if (backdrop) backdrop.style.display = "block";
  }
}

// Export functions to window
window.toggleNotesSidebar = toggleNotesSidebar;
window.openNotesSidebar = openNotesSidebar;
window.closeNotesSidebar = closeNotesSidebar;
window.deleteNote = deleteNote;
window.toggleTopMenu = toggleTopMenu;

// Initialize Annotator on page load
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initTextHighlighting);
} else {
  initTextHighlighting();
}




// ==========================================================================
// OFFICIAL CAMBRIDGE EXAM OPTIONS SYSTEM (CONTRAST & TEXT SIZE)
// ==========================================================================
let currentExamContrast = localStorage.getItem('exam_contrast_theme') || 'bow';
let currentExamTextSize = localStorage.getItem('exam_text_size') || 'regular';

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

  // Update checkmarks
  const checkBow = document.getElementById("checkContrast-bow");
  const checkWob = document.getElementById("checkContrast-wob");
  const checkYob = document.getElementById("checkContrast-yob");

  if (checkBow) checkBow.style.display = theme === "bow" ? "inline" : "none";
  if (checkWob) checkWob.style.display = theme === "wob" ? "inline" : "none";
  if (checkYob) checkYob.style.display = theme === "yob" ? "inline" : "none";

  // Update active row classes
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

  // Update checkmarks
  const checkReg = document.getElementById("checkSize-regular");
  const checkLrg = document.getElementById("checkSize-large");
  const checkXlrg = document.getElementById("checkSize-xlarge");

  if (checkReg) checkReg.style.display = size === "regular" ? "inline" : "none";
  if (checkLrg) checkLrg.style.display = size === "large" ? "inline" : "none";
  if (checkXlrg) checkXlrg.style.display = size === "xlarge" ? "inline" : "none";

  // Update active row classes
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
