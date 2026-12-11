//part vars
let totalParts = 2;
let currentPart = 1;
const nextButton = document.getElementById("next-button");
const prevButton = document.getElementById("previous-button");

// "Finish & Back to Home" বাটন এখানে যাবে (দরকার হলে শুধু এই লাইন বদলাও)
const HOME_URL = "/mocks";

// Test lock / double-submit guard
let isSubmitting = false;
let examLocked = false;
let writingMinuteInterval = null;
let writingSecondsInterval = null;

// ==========================================
// BRITISH COUNCIL STYLE (BLUE + RED) RESULT SCREEN
// ==========================================
function escapeHtml(str) {
  return String(str).replace(/[&<>"']/g, (c) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  }[c]));
}

function getCefrLevel(band) {
  const b = parseFloat(band);
  if (isNaN(b) || b <= 0) return "";
  if (b >= 8.5) return "CEFR C2 · Expert";
  if (b >= 7.0) return "CEFR C1 · Advanced";
  if (b >= 5.5) return "CEFR B2 · Upper-Int";
  if (b >= 4.0) return "CEFR B1 · Intermediate";
  return "CEFR A2 · Elementary";
}

function injectBcStyles() {
  if (document.getElementById("bc-writing-styles")) return;
  const style = document.createElement("style");
  style.id = "bc-writing-styles";
  style.textContent = `
    .bc-btn { display: inline-flex; align-items: center; justify-content: center; gap: 7px; padding: 10px 18px; border-radius: 10px; font-size: 13.5px; font-weight: 700; cursor: pointer; border: 1.5px solid transparent; transition: all .18s ease; font-family: inherit; text-decoration: none; white-space: nowrap; }
    .bc-btn-blue { background: #ffffff; color: #0f294d; border-color: #cbd5e1; }
    .bc-btn-blue:hover { background: #f1f5f9; border-color: #94a3b8; color: #0b2b52; }
    .bc-btn-navy { background: #0b2b52; color: #ffffff; border-color: #0b2b52; }
    .bc-btn-navy:hover { background: #1565c9; border-color: #1565c9; }
    .bc-btn-red { background: #d52b1e; color: #ffffff; border-color: #d52b1e; }
    .bc-btn-red:hover { background: #b91c1c; border-color: #b91c1c; }
    .bc-btn:disabled { opacity: .55; cursor: not-allowed; }

    .bc-result { position: fixed; inset: 0; z-index: 100001; background: #f4f7fb; overflow-y: auto; font-family: "Inter", "Segoe UI", system-ui, -apple-system, sans-serif; color: #0f172a; -webkit-font-smoothing: antialiased; }

    /* Sticky Glass Topbar */
    .bc-topbar { position: sticky; top: 0; z-index: 50; background: rgba(255, 255, 255, 0.92); backdrop-filter: blur(12px); -webkit-backdrop-filter: blur(12px); border-bottom: 1px solid #e2e8f0; }
    .bc-topbar-inner { max-width: 1040px; margin: 0 auto; padding: 12px 20px; display: flex; align-items: center; justify-content: space-between; gap: 14px; flex-wrap: wrap; }
    .bc-topbar-left { display: flex; align-items: center; gap: 12px; min-width: 0; }
    .bc-brand-logo { height: 34px; width: auto; object-fit: contain; display: block; flex-shrink: 0; }
    .bc-topbar-divider { width: 1px; height: 26px; background: #e2e8f0; flex-shrink: 0; }
    .bc-topbar-title { margin: 0; font-size: 15.5px; font-weight: 800; color: #0b2b52; letter-spacing: -0.2px; line-height: 1.2; }
    .bc-topbar-sub { font-size: 12px; color: #64748b; margin-top: 2px; font-weight: 500; }
    .bc-topbar-actions { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }

    .bc-result-wrap { max-width: 1040px; margin: 24px auto 48px; padding: 0 20px; }

    /* Unified TRF-Style Hero Card */
    .bc-hero-card { background: #ffffff; border-radius: 20px; border: 1px solid #e2e8f0; box-shadow: 0 10px 30px rgba(15, 23, 42, 0.05); padding: 20px 24px 22px; margin-bottom: 18px; display: flex; flex-direction: column; gap: 16px; }
    .bc-trf-brand-bar { display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: wrap; padding-bottom: 14px; border-bottom: 1px solid #f1f5f9; }
    .bc-trf-brand-left { display: flex; align-items: center; gap: 10px; }
    .bc-trf-logo { height: 28px; width: auto; object-fit: contain; display: block; }
    .bc-trf-tag { font-size: 11.5px; font-weight: 800; text-transform: uppercase; letter-spacing: 0.7px; color: #0b2b52; background: #eff6ff; border: 1px solid #dbeafe; padding: 3px 10px; border-radius: 999px; }
    .bc-trf-url { font-size: 12px; font-weight: 700; color: #64748b; letter-spacing: 0.2px; }

    /* Sign-In Required Popup */
    .bc-auth-popup-backdrop { position: fixed; inset: 0; z-index: 100020; background: rgba(15, 23, 42, 0.56); backdrop-filter: blur(4px); -webkit-backdrop-filter: blur(4px); display: flex; align-items: center; justify-content: center; padding: 16px; animation: bcFadeIn 0.2s ease; }
    .bc-auth-popup { background: #ffffff; border-radius: 18px; max-width: 440px; width: 100%; padding: 26px 24px 22px; box-shadow: 0 24px 60px rgba(15, 23, 42, 0.28); border: 1px solid #e2e8f0; text-align: center; font-family: inherit; }
    .bc-auth-popup-icon { width: 52px; height: 52px; border-radius: 14px; background: #eff6ff; color: #1565c9; display: inline-flex; align-items: center; justify-content: center; margin-bottom: 14px; border: 1px solid #dbeafe; }
    .bc-auth-popup h3 { margin: 0 0 8px; font-size: 18px; font-weight: 800; color: #0b2b52; letter-spacing: -0.2px; }
    .bc-auth-popup p { margin: 0 0 14px; font-size: 13.5px; color: #475569; line-height: 1.6; }
    .bc-auth-popup-note { background: #fffbeb; border: 1px solid #fde68a; border-radius: 10px; padding: 10px 12px; font-size: 12.5px; color: #92400e; line-height: 1.5; margin-bottom: 18px; text-align: left; }
    .bc-auth-popup-actions { display: flex; gap: 10px; justify-content: center; flex-wrap: wrap; }
    .bc-auth-popup-actions .bc-btn { flex: 1; min-width: 140px; }
    .bc-hero-top { display: grid; grid-template-columns: 220px 1fr; gap: 20px; align-items: stretch; }
    .bc-overall-box { background: linear-gradient(155deg, #071c4c 0%, #0b2b52 55%, #1565c9 100%); color: #ffffff !important; border-radius: 16px; padding: 22px 18px; text-align: center; display: flex; flex-direction: column; justify-content: center; align-items: center; position: relative; overflow: hidden; box-shadow: 0 10px 24px rgba(11, 43, 82, 0.22); }
    .bc-overall-box *, .bc-overall-score, .bc-overall-score * { color: #ffffff !important; }
    .bc-overall-box::after { content: ""; position: absolute; width: 150px; height: 150px; border-radius: 50%; background: radial-gradient(circle, rgba(255,255,255,0.14) 0%, rgba(255,255,255,0) 70%); top: -55px; right: -45px; pointer-events: none; }
    .bc-overall-label { font-size: 11px; font-weight: 800; letter-spacing: 1.3px; text-transform: uppercase; opacity: 0.85; }
    .bc-overall-score { font-size: 52px; font-weight: 900; line-height: 1.05; letter-spacing: -1px; margin: 8px 0 6px; min-height: 54px; display: flex; align-items: center; justify-content: center; }
    .bc-cefr-pill { display: inline-flex; align-items: center; padding: 4px 11px; border-radius: 999px; background: rgba(255,255,255,0.16); border: 1px solid rgba(255,255,255,0.25); font-size: 11px; font-weight: 700; letter-spacing: 0.3px; margin-bottom: 6px; }
    .bc-overall-sub { font-size: 11.5px; opacity: 0.78; font-weight: 500; }

    /* 3 Module Cards inside Hero */
    .bc-module-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 14px; }
    .bc-mod-card { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 16px; padding: 16px 18px; display: flex; flex-direction: column; justify-content: space-between; gap: 10px; cursor: pointer; transition: all .18s ease; }
    .bc-mod-card:hover { background: #ffffff; border-color: #93c5fd; transform: translateY(-2px); box-shadow: 0 8px 20px rgba(15, 23, 42, 0.06); }
    .bc-mod-head { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
    .bc-mod-title { display: inline-flex; align-items: center; gap: 8px; font-size: 13px; font-weight: 800; color: #334155; text-transform: uppercase; letter-spacing: 0.5px; }
    .bc-mod-icon { width: 30px; height: 30px; border-radius: 8px; display: inline-flex; align-items: center; justify-content: center; flex-shrink: 0; }
    .bc-mod-listening .bc-mod-icon { background: #dbeafe; color: #1d4ed8; }
    .bc-mod-reading .bc-mod-icon { background: #dcfce7; color: #15803d; }
    .bc-mod-writing .bc-mod-icon { background: #fee2e2; color: #b91c1c; }
    .bc-mod-band-row { display: flex; align-items: baseline; justify-content: space-between; gap: 8px; }
    .bc-mod-band { font-size: 28px; font-weight: 900; letter-spacing: -0.5px; line-height: 1.1; }
    .bc-mod-listening .bc-mod-band { color: #1d4ed8; }
    .bc-mod-reading .bc-mod-band { color: #15803d; }
    .bc-mod-writing .bc-mod-band { color: #b91c1c; }
    .bc-mod-raw { font-size: 12.5px; font-weight: 700; color: #475569; }
    .bc-progress-track { width: 100%; height: 6px; border-radius: 999px; background: #e2e8f0; overflow: hidden; }
    .bc-progress-fill { height: 100%; border-radius: 999px; transition: width 0.6s ease; }
    .bc-mod-listening .bc-progress-fill { background: linear-gradient(90deg, #2563eb, #3b82f6); }
    .bc-mod-reading .bc-progress-fill { background: linear-gradient(90deg, #16a34a, #22c55e); }
    .bc-mod-writing .bc-progress-fill { background: linear-gradient(90deg, #dc2626, #ef4444); }
    .bc-mod-meta { display: flex; align-items: center; gap: 10px; font-size: 11.5px; font-weight: 600; color: #64748b; flex-wrap: wrap; }
    .bc-meta-ok { color: #15803d; }
    .bc-meta-bad { color: #dc2626; }

    .bc-hero-foot { display: flex; align-items: center; justify-content: space-between; gap: 14px; flex-wrap: wrap; padding-top: 14px; border-top: 1px solid #f1f5f9; font-size: 12.5px; color: #64748b; }
    .bc-hero-note { display: flex; align-items: center; gap: 8px; line-height: 1.45; }

    /* Slim Live AI Status Bar */
    .bc-eval-strip { background: #ffffff; border: 1px solid #bfdbfe; border-left: 4px solid #1565c9; border-radius: 12px; padding: 12px 16px; margin-bottom: 16px; display: flex; align-items: center; gap: 12px; box-shadow: 0 2px 10px rgba(21, 101, 201, 0.05); transition: all 0.25s ease; }
    .bc-eval-strip.done { background: #f0fdf4; border-color: #86efac; border-left-color: #16a34a; }
    .bc-eval-strip.error { background: #fef2f2; border-color: #fca5a5; border-left-color: #dc2626; }

    /* Dashboard Full Review Callout */
    .bc-dash-banner { background: linear-gradient(135deg, #0b2b52 0%, #1565c9 100%); color: #ffffff; border-radius: 14px; padding: 14px 20px; margin-bottom: 20px; display: flex; align-items: center; justify-content: space-between; gap: 14px; flex-wrap: wrap; box-shadow: 0 6px 20px rgba(11, 43, 82, 0.14); }
    .bc-dash-banner-txt { display: flex; align-items: center; gap: 12px; }
    .bc-dash-banner h4 { margin: 0; font-size: 14px; font-weight: 800; color: #ffffff; }
    .bc-dash-banner p { margin: 2px 0 0; font-size: 12px; color: rgba(255,255,255,0.86); }
    .bc-dash-cta { background: #ffffff; color: #0b2b52; border: none; padding: 9px 18px; border-radius: 999px; font-size: 12.5px; font-weight: 800; cursor: pointer; display: inline-flex; align-items: center; gap: 6px; transition: transform 0.18s ease, box-shadow 0.18s ease; box-shadow: 0 2px 8px rgba(0,0,0,0.14); white-space: nowrap; font-family: inherit; }
    .bc-dash-cta:hover { transform: translateY(-1px); box-shadow: 0 4px 12px rgba(0,0,0,0.2); }

    /* Modern Segmented Pill Tabs */
    .bc-module-tabs { display: inline-flex; gap: 6px; padding: 5px; background: #e2e8f0; border-radius: 12px; margin: 0 0 18px; width: 100%; box-sizing: border-box; }
    .bc-module-tab { flex: 1; padding: 10px 14px; font-size: 13.5px; font-weight: 700; cursor: pointer; border: none; border-radius: 8px; background: transparent; color: #475569; transition: all .18s ease; font-family: inherit; display: inline-flex; align-items: center; justify-content: center; gap: 8px; }
    .bc-module-tab:hover { color: #0f172a; }
    .bc-module-tab.active { background: #ffffff; color: #0b2b52; box-shadow: 0 2px 8px rgba(15, 23, 42, 0.08); }
    .bc-tab-count { font-size: 11px; font-weight: 800; padding: 2px 7px; border-radius: 999px; background: #e2e8f0; color: #334155; }
    .bc-module-tab.active .bc-tab-count { background: #dbeafe; color: #1d4ed8; }

    /* Answer Review Header & 2-Column Grid */
    .bc-review-title { display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 10px; margin: 0 0 14px; }
    .bc-review-title h3 { margin: 0; font-size: 16px; font-weight: 800; color: #0b2b52; }
    .bc-tabs { display: flex; gap: 6px; flex-wrap: wrap; }
    .bc-tab { padding: 6px 14px; border-radius: 999px; border: 1px solid #cbd5e1; background: #ffffff; color: #475569; font-weight: 700; font-size: 12.5px; cursor: pointer; font-family: inherit; transition: all 0.15s ease; }
    .bc-tab:hover { border-color: #94a3b8; color: #0f172a; }
    .bc-tab.active { background: #0b2b52; border-color: #0b2b52; color: #ffffff; }

    #bc-review-list { display: grid; grid-template-columns: repeat(2, 1fr); gap: 10px; }
    .bc-review-item { display: flex; align-items: center; gap: 12px; background: #ffffff; border-radius: 12px; padding: 11px 14px; border: 1px solid #e2e8f0; border-left: 4px solid #16a34a; transition: box-shadow 0.15s ease; }
    .bc-review-item:hover { box-shadow: 0 4px 12px rgba(15, 23, 42, 0.05); }
    .bc-review-item.bad { border-left-color: #dc2626; background: #fffcfc; }
    .bc-q-num { width: 32px; height: 32px; border-radius: 8px; background: #ecfdf5; color: #15803d; display: flex; align-items: center; justify-content: center; font-weight: 800; font-size: 13px; flex-shrink: 0; }
    .bc-review-item.bad .bc-q-num { background: #fef2f2; color: #dc2626; }
    .bc-review-body { flex: 1; display: grid; grid-template-columns: 1fr 1fr; gap: 4px 12px; font-size: 13px; min-width: 0; }
    .bc-lbl { display: block; font-size: 10px; font-weight: 700; text-transform: uppercase; letter-spacing: .5px; color: #94a3b8; margin-bottom: 1px; }
    .bc-val { font-weight: 700; word-break: break-word; }
    .bc-val.wrong { color: #dc2626; }
    .bc-val.right { color: #0f172a; }
    .bc-val.empty { color: #94a3b8; font-style: italic; font-weight: 500; }
    .bc-mark { width: 24px; height: 24px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 13px; font-weight: 900; flex-shrink: 0; background: #dcfce7; color: #15803d; }
    .bc-review-item.bad .bc-mark { background: #fee2e2; color: #dc2626; }
    .bc-empty-note { grid-column: 1 / -1; background: #ffffff; border-radius: 12px; padding: 20px; text-align: center; color: #64748b; border: 1.5px dashed #cbd5e1; font-size: 13.5px; }

    /* Writing Task Cards */
    .bc-task-card { background: #ffffff; border-radius: 16px; border: 1px solid #e2e8f0; box-shadow: 0 4px 16px rgba(15, 23, 42, 0.04); margin-bottom: 18px; overflow: hidden; }
    .bc-task-head { display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 10px; padding: 14px 18px; background: #f8fafc; border-bottom: 1px solid #e2e8f0; }
    .bc-task-head h4 { margin: 0; font-size: 15.5px; font-weight: 800; color: #0b2b52; }
    .bc-wc { padding: 4px 11px; border-radius: 999px; font-size: 12px; font-weight: 700; }
    .bc-wc.ok { background: #dcfce7; color: #15803d; }
    .bc-wc.low { background: #fee2e2; color: #dc2626; }
    .bc-task-q { margin: 14px 18px 0; font-size: 13px; color: #475569; }
    .bc-task-q summary { cursor: pointer; font-weight: 700; color: #1565c9; list-style: none; display: inline-flex; align-items: center; gap: 5px; }
    .bc-task-q div { margin-top: 8px; padding: 12px 14px; background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 10px; white-space: pre-wrap; line-height: 1.6; }
    .bc-essay { margin: 12px 18px; padding: 14px 16px; background: #fbfdff; border: 1px solid #e2e8f0; border-radius: 12px; white-space: pre-wrap; word-break: break-word; max-height: 220px; overflow-y: auto; font-size: 14px; line-height: 1.7; color: #1e293b; }
    .bc-essay.empty { color: #94a3b8; font-style: italic; }
    .bc-task-actions { display: flex; gap: 8px; flex-wrap: wrap; padding: 0 18px 16px; }
    .bc-task-ai-slot { padding: 0 18px 18px; }
    .bc-task-ai-slot:empty { display: none; }

    .bc-act { padding: 7px 13px; border-radius: 8px; font-size: 12.5px; font-weight: 700; cursor: pointer; border: 1px solid #cbd5e1; background: #ffffff; color: #334155; transition: all .15s ease; font-family: inherit; }
    .bc-act:hover { background: #f1f5f9; border-color: #94a3b8; color: #0f172a; }
    .bc-act.primary { background: #0b2b52; border-color: #0b2b52; color: #ffffff; }
    .bc-act.primary:hover { background: #1565c9; border-color: #1565c9; }
    .bc-act:disabled { opacity: .45; cursor: not-allowed; }

    /* Collapsible External AI Prompt Bar */
    .bc-ext-ai { background: #ffffff; border: 1px solid #e2e8f0; border-radius: 14px; padding: 14px 18px; margin-top: 6px; }
    .bc-ext-ai summary { cursor: pointer; font-size: 13.5px; font-weight: 700; color: #334155; display: flex; align-items: center; justify-content: space-between; list-style: none; }
    .bc-ext-ai summary::-webkit-details-marker { display: none; }
    .bc-ext-ai-body { margin-top: 12px; padding-top: 12px; border-top: 1px solid #f1f5f9; }
    .bc-ext-ai-body p { margin: 0 0 12px; font-size: 13px; color: #64748b; line-height: 1.55; }
    .bc-both-actions { display: flex; gap: 8px; flex-wrap: wrap; }

    /* AI Score & Feedback Card */
    .bc-ai-loading { text-align: center; padding: 26px 20px; background: #f8fafc; border: 1px dashed #cbd5e1; border-radius: 12px; color: #0b2b52; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 10px; }
    .bc-ai-spinner { width: 28px; height: 28px; border: 3px solid rgba(11, 43, 82, 0.14); border-top-color: #1565c9; border-right-color: #d52b1e; border-radius: 50%; animation: bcAiSpin 0.85s linear infinite; flex-shrink: 0; }
    @keyframes bcAiSpin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }
    .bc-ai-loading-title { font-size: 14px; font-weight: 700; color: #0b2b52; margin: 0; }
    .bc-ai-loading-sub { font-size: 12px; color: #64748b; margin: 0; max-width: 460px; line-height: 1.5; }

    .bc-ai-card { background: #fbfdff; border-radius: 14px; border: 1px solid #dbeafe; padding: 18px; }
    .bc-ai-head { display: flex; align-items: center; justify-content: space-between; border-bottom: 1px solid #e2e8f0; padding-bottom: 12px; margin-bottom: 14px; flex-wrap: wrap; gap: 10px; }
    .bc-ai-score-pill { background: linear-gradient(135deg, #0b2b52, #1565c9); color: #ffffff; font-size: 14px; font-weight: 800; padding: 5px 14px; border-radius: 999px; }
    .bc-ai-criteria { display: grid; grid-template-columns: repeat(2, 1fr); gap: 10px; margin-bottom: 14px; }
    .bc-crit-box { background: #ffffff; border: 1px solid #e2e8f0; border-radius: 10px; padding: 12px; }
    .bc-crit-box b { color: #0b2b52; font-size: 13px; }
    .bc-crit-box span.score { float: right; color: #1565c9; font-weight: 800; font-size: 13.5px; background: #eff6ff; padding: 1px 8px; border-radius: 999px; }
    .bc-crit-box p { margin: 6px 0 0; font-size: 12.5px; color: #475569; line-height: 1.5; }
    .bc-ai-tips { background: #fffbeb; border: 1px solid #fde68a; border-radius: 10px; padding: 12px 16px; }
    .bc-ai-tips h5 { margin: 0 0 6px; color: #92400e; font-size: 13px; font-weight: 800; }
    .bc-ai-tips ul { margin: 0; padding-left: 18px; font-size: 12.5px; color: #78350f; line-height: 1.55; }

    .bc-pulse-text { animation: bcPulse 1.5s infinite ease-in-out; }
    @keyframes bcPulse { 0%, 100% { opacity: 1; } 50% { opacity: 0.45; } }
    .bc-fade-in { animation: bcFadeIn 0.35s ease; }
    @keyframes bcFadeIn { from { opacity: 0; transform: scale(0.9); } to { opacity: 1; transform: scale(1); } }

    @media (max-width: 820px) {
      .bc-hero-top { grid-template-columns: 1fr; }
      .bc-module-grid { grid-template-columns: 1fr; }
      #bc-review-list { grid-template-columns: 1fr; }
      .bc-ai-criteria { grid-template-columns: 1fr; }
    }
    @media (max-width: 600px) {
      .bc-topbar-inner { padding: 10px 14px; }
      .bc-topbar-actions { width: 100%; }
      .bc-topbar-actions .bc-btn { flex: 1; padding: 8px 10px; font-size: 12px; }
      .bc-result-wrap { padding: 0 12px; margin: 16px auto 32px; }
      .bc-hero-card { padding: 16px; border-radius: 16px; }
      .bc-module-tabs { flex-direction: column; }
      .bc-review-body { grid-template-columns: 1fr; }
    }
    @media print {
      .bc-topbar-actions, .bc-dash-banner, .bc-module-tabs, .bc-task-actions, .bc-ext-ai, .bc-tabs { display: none !important; }
      .bc-result { position: static; background: #ffffff; overflow: visible; }
      .bc-hero-card, .bc-task-card, .bc-review-item { box-shadow: none !important; break-inside: avoid; }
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


function calculateListeningBand(correct) {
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

function calculateReadingBand(correct, isGT = false) {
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

function calculateOverallBand(lBand, rBand, wBand) {
  const l = parseFloat(lBand) || 0;
  const r = parseFloat(rBand) || 0;
  const w = parseFloat(wBand) || 0;
  const avg = (l + r + w) / 3;
  const floor = Math.floor(avg);
  const diff = avg - floor;
  if (diff < 0.25) return (floor).toFixed(1);
  if (diff < 0.75) return (floor + 0.5).toFixed(1);
  return (floor + 1.0).toFixed(1);
}

function buildScoreCardHtml(title, results, total, moduleBand, icon) {
  const hasData = results.length > 0;
  const correct = results.filter((r) => r.isCorrect).length;
  const unanswered = results.filter((r) => !r.answered).length;
  const incorrect = Math.max(0, results.length - correct - unanswered);
  const deg = hasData ? Math.round((correct / total) * 360) : 0;
  const bandStr = hasData && moduleBand !== undefined ? moduleBand.toFixed(1) : "N/A";
  return `
    <div class="bc-score-card">
      <div class="bc-ring" style="background: conic-gradient(#0a2a6e 0deg ${deg}deg, #f3c9c6 ${deg}deg 360deg);">
        <div class="bc-ring-inner">
          <div class="bc-ring-score">${hasData ? correct : "N/A"}</div>
          <div class="bc-ring-total">out of ${total}</div>
        </div>
      </div>
      <div class="bc-score-info">
        <div style="display:flex; align-items:center; justify-content:space-between; gap:8px; margin-bottom:8px;">
          <h3 style="margin:0; font-size:18px;">${icon || ""} ${title}</h3>
          ${hasData ? `<span class="bc-band-badge">Band ${bandStr}</span>` : ""}
        </div>
        <div class="bc-stats">
          <div class="bc-stat bc-stat-ok"><b>${hasData ? correct : "-"}</b><span>Correct</span></div>
          <div class="bc-stat bc-stat-bad"><b>${hasData ? incorrect : "-"}</b><span>Wrong</span></div>
          <div class="bc-stat bc-stat-skip"><b>${hasData ? unanswered : "-"}</b><span>Empty</span></div>
        </div>
      </div>
    </div>`;
}

function stripHtml(html) {
  if (!html) return "";
  const prepared = String(html)
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/p>/gi, "\n");
  const d = document.createElement("div");
  d.innerHTML = prepared;
  return (d.textContent || "").trim();
}

function countWords(text) {
  const t = String(text || "").trim();
  return t === "" ? 0 : t.split(/\s+/).length;
}

function legacyCopy(text) {
  try {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.top = "-1000px";
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand("copy");
    ta.remove();
    return ok;
  } catch (e) {
    return false;
  }
}

function copyText(text) {
  if (navigator.clipboard && window.isSecureContext) {
    return navigator.clipboard.writeText(text).then(() => true).catch(() => legacyCopy(text));
  }
  return Promise.resolve(legacyCopy(text));
}

// প্রতিটা Task এর তথ্য: লেখা, প্রশ্ন, word count
function getWritingTasks(writingData) {
  let task1Text = "";
  let task2Text = "";

  if (typeof writingData === "object" && writingData !== null) {
    task1Text = writingData["part-1"] || writingData.task1 || writingData[0] || "";
    task2Text = writingData["part-2"] || writingData.task2 || writingData[1] || "";
  } else if (typeof writingData === "string") {
    task1Text = writingData;
  }

  let q1 = "";
  let q2 = "";
  try {
    const wq = (parsedQuestions && parsedQuestions.writing && parsedQuestions.writing.questions) || [];
    wq.forEach((q) => {
      if (q.part == 1) q1 = stripHtml(q.question);
      if (q.part == 2) q2 = stripHtml(q.question);
    });
  } catch (e) {
    console.warn("Could not read writing questions:", e);
  }

  const t1 = String(task1Text || "").trim();
  const t2 = String(task2Text || "").trim();

  return [
    { no: 1, essay: t1, question: q1, words: countWords(t1), min: 150 },
    { no: 2, essay: t2, question: q2, words: countWords(t2), min: 250 }
  ];
}

function buildTaskBlockLines(t) {
  const lines = [];
  lines.push("===== WRITING TASK " + t.no + " =====");
  if (t.question) {
    lines.push("TASK QUESTION:");
    lines.push(t.question);
    if (t.no === 1) {
      lines.push("(Note: the original chart/diagram image is not included here. Judge mainly on language, structure and clarity of reporting, and tell me if you need to see the visual.)");
    }
    lines.push("");
  }
  lines.push("MY RESPONSE (" + t.words + " words; minimum required: " + t.min + "):");
  lines.push('"""');
  lines.push(t.essay || "(No response written)");
  lines.push('"""');
  lines.push("");
  return lines;
}

function buildSinglePrompt(t) {
  const criteria = t.no === 1
    ? "Task Achievement, Coherence and Cohesion, Lexical Resource, Grammatical Range and Accuracy"
    : "Task Response, Coherence and Cohesion, Lexical Resource, Grammatical Range and Accuracy";

  const lines = [];
  lines.push("You are an expert IELTS Academic Writing examiner. Please assess my IELTS Writing Task " + t.no + " response strictly using the official IELTS band descriptors (" + criteria + ").");
  lines.push("");
  buildTaskBlockLines(t).forEach((l) => lines.push(l));
  lines.push("Please reply with:");
  lines.push("1. A band score (0-9, half bands allowed) for EACH of the four criteria, with 2-3 lines of justification each.");
  lines.push("2. My estimated overall band score for this task (and mention if the word count is too low).");
  lines.push("3. My most important grammar, vocabulary and spelling mistakes: quote the original sentence, give the corrected version, and briefly explain why.");
  lines.push("4. Specific ways to improve my structure, coherence and ideas.");
  lines.push("5. A rewritten Band 8+ version of my response that keeps my ideas.");
  lines.push("6. Three priority tips to raise my score next time.");
  lines.push("");
  lines.push("At the end, add a short summary of the feedback in Bengali (বাংলা).");
  return lines.join("\n");
}

function buildBothPrompt(tasks) {
  const lines = [];
  lines.push("You are an expert IELTS Academic Writing examiner. Please assess BOTH of my IELTS Writing responses below strictly using the official IELTS band descriptors. Remember that Task 2 carries twice the weight of Task 1 in the final Writing band.");
  lines.push("");
  tasks.forEach((t) => buildTaskBlockLines(t).forEach((l) => lines.push(l)));
  lines.push("For EACH task, please reply with:");
  lines.push("1. A band score (0-9, half bands allowed) for each of the four criteria (Task 1: Task Achievement; Task 2: Task Response; plus Coherence and Cohesion, Lexical Resource, Grammatical Range and Accuracy), with 2-3 lines of justification each.");
  lines.push("2. The estimated overall band for that task (mention if the word count is too low).");
  lines.push("3. My most important grammar, vocabulary and spelling mistakes: quote the original sentence, give the corrected version, and briefly explain why.");
  lines.push("4. A rewritten Band 8+ version of my response that keeps my ideas.");
  lines.push("");
  lines.push("Then give me:");
  lines.push("- My estimated overall Writing band (Task 2 counts double).");
  lines.push("- Three priority tips to improve my Writing score next time.");
  lines.push("");
  lines.push("At the end, add a short summary of the feedback in Bengali (বাংলা).");
  return lines.join("\n");
}

function buildTaskCardHtml(t) {
  const hasText = t.essay !== "";
  const low = t.words < t.min;
  const essayHtml = hasText
    ? `<div class="bc-essay">${escapeHtml(t.essay)}</div>`
    : `<div class="bc-essay empty">No answer was written for this task.</div>`;
  const questionHtml = t.question
    ? `<details class="bc-task-q"><summary>▸ View task prompt</summary><div>${escapeHtml(t.question)}</div></details>`
    : "";
  const dis = hasText ? "" : "disabled";

  return `
    <div class="bc-task-card" id="task-card-${t.no}">
      <div class="bc-task-head">
        <h4>Writing Task ${t.no}</h4>
        <span class="bc-wc ${low ? "low" : "ok"}">${t.words} words · min ${t.min}</span>
      </div>
      ${questionHtml}
      ${essayHtml}
      <div class="bc-task-actions">
        <button type="button" class="bc-act primary" data-act="auto-ai" data-task="${t.no}" ${dis}>Re-Evaluate with AI</button>
        <button type="button" class="bc-act" data-act="essay" data-task="${t.no}" ${dis}>Copy Essay</button>
        <button type="button" class="bc-act" data-act="prompt" data-task="${t.no}" ${dis}>Copy Prompt</button>
      </div>
      <div class="bc-task-ai-slot" id="ai-result-task-${t.no}"></div>
    </div>`;
}

function buildWritingPanelHtml(tasks) {
  const anyText = tasks.some((t) => t.essay !== "");
  const dis = anyText ? "" : "disabled";
  return `
    ${tasks.map(buildTaskCardHtml).join("")}

    <details class="bc-ext-ai">
      <summary>
        <span>External AI Tools (Copy Prompt for ChatGPT / Gemini)</span>
        <span style="font-size:12px; color:#64748b; font-weight:600;">Optional ▾</span>
      </summary>
      <div class="bc-ext-ai-body">
        <p>Want a second opinion? Copy both tasks together with an examiner prompt and paste directly into ChatGPT or Gemini.</p>
        <div class="bc-both-actions">
          <button type="button" class="bc-act primary" data-act="prompt" data-task="both" ${dis}>Copy Both with Prompt</button>
          <button type="button" class="bc-act" data-act="chatgpt" data-task="both" ${dis}>Copy &amp; Open ChatGPT</button>
          <button type="button" class="bc-act" data-act="gemini" data-task="both" ${dis}>Copy &amp; Open Gemini</button>
        </div>
      </div>
    </details>
  `;
}

// ফাইনাল ফুল মক কমপ্রিহেনসিভ রেজাল্ট (Listening + Reading + Writing)
function showFinalComprehensiveResultModal(writingData, reason) {
  injectBcStyles();
  const existingModal = document.getElementById("instant-result-modal");
  if (existingModal) existingModal.remove();

  const TOTAL = 40;

  // ---- Listening data (stored by listening.js) ----
  const listeningOfficial = (parsedQuestions && parsedQuestions.listening && parsedQuestions.listening.answers) || {};
  const listeningMistakes = normalizeMistakes(readStoredJSON("listeningMistakes"));
  const listeningAnswers = readStoredJSON("listeningAnswers");
  const hasListeningData = !!(listeningMistakes || listeningAnswers);
  const listeningResults = hasListeningData
    ? buildModuleResults(listeningOfficial, listeningMistakes, listeningAnswers)
    : [];

  // ---- Reading data (stored by reading.js) ----
  const readingOfficial = (parsedQuestions && parsedQuestions.reading && parsedQuestions.reading.answers) || {};
  const readingMistakes = normalizeMistakes(readStoredJSON("readingMistakes"));
  const readingAnswers = readStoredJSON("readingAnswers");
  const hasReadingData = !!(readingMistakes || readingAnswers);
  const readingResults = hasReadingData
    ? buildModuleResults(readingOfficial, readingMistakes, readingAnswers)
    : [];

  const listeningCorrect = listeningResults.filter((r) => r.isCorrect).length;
  const listeningSkipped = listeningResults.filter((r) => !r.answered).length;
  const listeningWrong = Math.max(0, listeningResults.length - listeningCorrect - listeningSkipped);

  const readingCorrect = readingResults.filter((r) => r.isCorrect).length;
  const readingSkipped = readingResults.filter((r) => !r.answered).length;
  const readingWrong = Math.max(0, readingResults.length - readingCorrect - readingSkipped);

  // Compute Module Bands
  const activeMockIdForBand = (parsedQuestions && parsedQuestions.mockNumber) || (typeof currentMockId !== 'undefined' ? currentMockId : '') || sessionStorage.getItem("currentMockId") || localStorage.getItem("currentMockId") || '';
  const isGenMockBand = /General/i.test(activeMockIdForBand);
  const isPremMock = /Premium/i.test(activeMockIdForBand);
  const mockDisplayTitle = activeMockIdForBand
    ? (isPremMock
        ? activeMockIdForBand.replace(/-UKA-FINAL-/i, " Premium Mock ")
        : (isGenMockBand
            ? activeMockIdForBand.replace(/^General-UKA-FINAL-/i, "General Training Mock ")
            : activeMockIdForBand.replace(/-UKA-FINAL-/i, " Academic Mock ")))
    : "IELTS Full Mock Test";

  const listeningBand = hasListeningData ? calculateListeningBand(listeningCorrect) : 0;
  const readingBand = hasReadingData ? calculateReadingBand(readingCorrect, isGenMockBand) : 0;
  const listeningPct = hasListeningData ? Math.round((listeningCorrect / TOTAL) * 100) : 0;
  const readingPct = hasReadingData ? Math.round((readingCorrect / TOTAL) * 100) : 0;

  // ---- Writing data ----
  const tasks = getWritingTasks(writingData);

  const username = (document.getElementById("userID") && document.getElementById("userID").textContent.trim()) || "";
  const dateStr = new Date().toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
  const subtitle = reason === "timeup"
    ? "Time ended · Auto-submitted"
    : `${dateStr}${username ? " · " + username : ""}`;

  const html = `
    <div id="instant-result-modal" class="bc-result">
      <div id="mpResultNavbarMount"></div>
      <aside class="sidebar" id="sb" aria-hidden="true"></aside>
      <div class="overlay" id="ov"></div>
      <!-- Score Report Action Sub-bar -->
      <header class="bc-topbar" style="position:relative;top:0;z-index:20;">
        <div class="bc-topbar-inner">
          <div class="bc-topbar-left">
            <div>
              <h1 class="bc-topbar-title">${escapeHtml(mockDisplayTitle)} — Score Report</h1>
              <div class="bc-topbar-sub">${escapeHtml(subtitle)}</div>
            </div>
          </div>
          <div class="bc-topbar-actions">
            <button id="bc-open-dashboard-btn" class="bc-btn bc-btn-navy" type="button">
              Full Review &amp; Highlights &rarr;
            </button>
            <button id="finish-mock-home-btn" class="bc-btn bc-btn-red" type="button">
              Back to Mocks
            </button>
          </div>
        </div>
      </header>

      <div class="bc-result-wrap">
        <!-- UNIFIED TRF HERO CARD -->
        <section class="bc-hero-card">
          <div class="bc-trf-brand-bar">
            <div class="bc-trf-brand-left">
              <img src="/Brandlogo.png" alt="IELTS Mockpoint" class="bc-trf-logo">
              <span class="bc-trf-tag">Official Mock Score Report</span>
            </div>
            <span class="bc-trf-url">ieltsmockpoint.com</span>
          </div>
          <div class="bc-hero-top">
            <!-- Overall Band -->
            <div class="bc-overall-box">
              <div class="bc-overall-label">OVERALL BAND</div>
              <div id="bc-hero-overall-score" class="bc-overall-score">
                <div class="bc-ai-spinner" style="width:26px; height:26px; border-width:3px; border-color:rgba(255,255,255,0.25); border-top-color:#ffffff;"></div>
              </div>
              <div id="bc-hero-cefr-pill" class="bc-cefr-pill">Calculating AI Band…</div>
              <div class="bc-overall-sub">3-Module Average (L · R · W)</div>
            </div>

            <!-- 3 Module Score Cards (clickable to switch tab) -->
            <div class="bc-module-grid">
              <!-- Listening -->
              <div class="bc-mod-card bc-mod-listening" data-jump-module="listening" role="button" tabindex="0">
                <div class="bc-mod-head">
                  <span class="bc-mod-title">
                    <span class="bc-mod-icon"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M3 18v-6a9 9 0 0 1 18 0v6"/><path d="M21 19a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3zM3 19a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2H3z"/></svg></span>
                    Listening
                  </span>
                  <span class="bc-mod-raw">${hasListeningData ? `${listeningCorrect}/${TOTAL}` : "—"}</span>
                </div>
                <div class="bc-mod-band-row">
                  <div class="bc-mod-band">${hasListeningData ? listeningBand.toFixed(1) : "N/A"}</div>
                  <span style="font-size:11.5px; color:#64748b; font-weight:700;">${listeningPct}%</span>
                </div>
                <div class="bc-progress-track"><div class="bc-progress-fill" style="width:${listeningPct}%;"></div></div>
                <div class="bc-mod-meta">
                  <span class="bc-meta-ok">✓ ${listeningCorrect}</span>
                  <span class="bc-meta-bad">✕ ${listeningWrong}</span>
                  <span>– ${listeningSkipped}</span>
                </div>
              </div>

              <!-- Reading -->
              <div class="bc-mod-card bc-mod-reading" data-jump-module="reading" role="button" tabindex="0">
                <div class="bc-mod-head">
                  <span class="bc-mod-title">
                    <span class="bc-mod-icon"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg></span>
                    Reading
                  </span>
                  <span class="bc-mod-raw">${hasReadingData ? `${readingCorrect}/${TOTAL}` : "—"}</span>
                </div>
                <div class="bc-mod-band-row">
                  <div class="bc-mod-band">${hasReadingData ? readingBand.toFixed(1) : "N/A"}</div>
                  <span style="font-size:11.5px; color:#64748b; font-weight:700;">${readingPct}%</span>
                </div>
                <div class="bc-progress-track"><div class="bc-progress-fill" style="width:${readingPct}%;"></div></div>
                <div class="bc-mod-meta">
                  <span class="bc-meta-ok">✓ ${readingCorrect}</span>
                  <span class="bc-meta-bad">✕ ${readingWrong}</span>
                  <span>– ${readingSkipped}</span>
                </div>
              </div>

              <!-- Writing -->
              <div class="bc-mod-card bc-mod-writing" data-jump-module="writing" role="button" tabindex="0">
                <div class="bc-mod-head">
                  <span class="bc-mod-title">
                    <span class="bc-mod-icon"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/></svg></span>
                    Writing
                  </span>
                  <span id="bc-writing-band-pill" class="bc-mod-raw">AI</span>
                </div>
                <div class="bc-mod-band-row">
                  <div id="bc-hero-writing-band" class="bc-mod-band" style="font-size:16px; display:inline-flex; align-items:center; gap:7px;">
                    <div class="bc-ai-spinner" style="width:16px; height:16px; border-width:2.5px;"></div>
                    <span class="bc-pulse-text">Scoring…</span>
                  </div>
                </div>
                <div class="bc-progress-track"><div id="bc-writing-progress-fill" class="bc-progress-fill" style="width:20%;"></div></div>
                <div class="bc-mod-meta">
                  <span>T1: ${tasks[0].words}w</span>
                  <span>·</span>
                  <span>T2: ${tasks[1].words}w</span>
                </div>
              </div>
            </div>
          </div>

          <div class="bc-hero-foot">
            <div class="bc-hero-note">
              <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="#d97706" stroke-width="2.2" style="flex-shrink:0;"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>
              <span>Overall Band averages Listening, Reading &amp; Writing (Speaking is assessed separately). Click any module card to jump to its detailed report.</span>
            </div>
            <span style="font-weight:700; color:#0b2b52; white-space:nowrap;">L + R Raw: ${listeningCorrect + readingCorrect} / ${(hasListeningData ? TOTAL : 0) + (hasReadingData ? TOTAL : 0)}</span>
          </div>
        </section>

        <!-- Slim Live AI Evaluation Status Strip -->
        <div id="bc-eval-status-banner" class="bc-eval-strip">
          <div class="bc-ai-spinner" style="width:22px; height:22px; border-width:2.5px;"></div>
          <div style="flex:1; font-size:13px; color:#334155; line-height:1.45;">
            <strong style="color:#0b2b52;">AI Examiner Assessment in Progress…</strong>
            Scoring Task 1 &amp; Task 2 against official IELTS band descriptors (typically 12–20 seconds).
          </div>
        </div>

        <!-- Direct Bridge to Dashboard Full Passage/Transcript Review -->
        <div class="bc-dash-banner">
          <div class="bc-dash-banner-txt">
            <div style="width:38px; height:38px; border-radius:10px; background:rgba(255,255,255,0.16); display:flex; align-items:center; justify-content:center; flex-shrink:0;">
              <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="#ffffff" stroke-width="2.2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
            </div>
            <div>
              <h4>Want Passage Highlights, Transcript Evidence &amp; Explanations?</h4>
              <p>Your attempt is auto-saved to your Dashboard with Q1–Q40 highlighted passages, trap alerts &amp; full examiner feedback.</p>
            </div>
          </div>
          <button id="bc-dash-banner-btn" type="button" class="bc-dash-cta">Open Full Dashboard Review &rarr;</button>
        </div>

        <!-- Segmented Pill Tabs -->
        <div class="bc-module-tabs" role="tablist">
          <button type="button" class="bc-module-tab active" data-module="writing" role="tab">
            Writing &amp; AI Feedback
          </button>
          <button type="button" class="bc-module-tab" data-module="listening" role="tab">
            Listening Answers <span class="bc-tab-count">${listeningCorrect}/${TOTAL}</span>
          </button>
          <button type="button" class="bc-module-tab" data-module="reading" role="tab">
            Reading Answers <span class="bc-tab-count">${readingCorrect}/${TOTAL}</span>
          </button>
        </div>

        <div class="bc-review-title" id="bc-review-title">
          <h3 id="bc-review-heading">Listening Answer Key</h3>
          <div class="bc-tabs">
            <button type="button" class="bc-tab active" data-filter="all">All (${TOTAL})</button>
            <button type="button" class="bc-tab" data-filter="correct">Correct</button>
            <button type="button" class="bc-tab" data-filter="wrong">Wrong</button>
          </div>
        </div>

        <div id="bc-review-list">
          ${buildReviewItemsHtml(listeningResults, "listening")}
          ${buildReviewItemsHtml(readingResults, "reading")}
        </div>

        <div id="bc-writing-panel">
          ${buildWritingPanelHtml(tasks)}
        </div>
      </div>
      <div id="mpResultFooterMount"></div>
    </div>
  `;

  document.body.insertAdjacentHTML("beforeend", html);

  const root = document.getElementById("instant-result-modal");
  const reviewList = document.getElementById("bc-review-list");
  const reviewTitle = document.getElementById("bc-review-title");
  const writingPanel = document.getElementById("bc-writing-panel");
  let activeModule = "writing";
  let activeFilter = "all";

  function applyView() {
    const isWriting = activeModule === "writing";
    reviewList.style.display = isWriting ? "none" : "grid";
    reviewTitle.style.display = isWriting ? "none" : "flex";
    writingPanel.style.display = isWriting ? "" : "none";

    if (!isWriting) {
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
      if (heading) heading.textContent = activeModule === "listening" ? "Listening Answer Key (1–40)" : "Reading Answer Key (1–40)";
    }
  }

  function setModule(name) {
    activeModule = name;
    root.querySelectorAll(".bc-module-tab").forEach((t) => {
      t.classList.toggle("active", t.getAttribute("data-module") === name);
    });
    applyView();
  }

  root.querySelectorAll(".bc-module-tab").forEach((tab) => {
    tab.addEventListener("click", () => setModule(tab.getAttribute("data-module")));
  });

  root.querySelectorAll("[data-jump-module]").forEach((card) => {
    card.addEventListener("click", () => {
      const mod = card.getAttribute("data-jump-module");
      setModule(mod);
      const targetEl = mod === "writing" ? writingPanel : reviewTitle;
      if (targetEl) targetEl.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  });

  root.querySelectorAll(".bc-tab").forEach((tab) => {
    tab.addEventListener("click", () => {
      root.querySelectorAll(".bc-tab").forEach((t) => t.classList.remove("active"));
      tab.classList.add("active");
      activeFilter = tab.getAttribute("data-filter");
      applyView();
    });
  });

  applyView();

  // Mount main website Navbar & Footer cleanly inside Full Mock Result Report
  (async function mountSiteNavAndFooter() {
    try {
      const [navRes, footRes] = await Promise.all([
        fetch("/navbar").then(r => r.ok ? r.text() : ""),
        fetch("/footer").then(r => r.ok ? r.text() : "")
      ]);
      const navMount = document.getElementById("mpResultNavbarMount");
      if (navMount && navRes) {
        navMount.innerHTML = `<header id="hd">${navRes}</header>`;
      }
      const footMount = document.getElementById("mpResultFooterMount");
      if (footMount && footRes) {
        footMount.innerHTML = footRes;
      }
      if (!document.getElementById("mp-shared-nav-script")) {
        const s = document.createElement("script");
        s.id = "mp-shared-nav-script";
        s.src = "/shared-layout.js";
        s.onload = () => {
          if (!document.getElementById("mp-auth-nav-script")) {
            const a = document.createElement("script");
            a.id = "mp-auth-nav-script";
            a.src = "/auth-nav.js";
            document.body.appendChild(a);
          }
        };
        document.head.appendChild(s);
      }
    } catch (e) {}
  })();

  // Sign-In Required Popup helper for guest review clicks
  function showSignInReviewPopup() {
    const existing = document.getElementById("bc-signin-review-popup");
    if (existing) existing.remove();
    const popupHtml = `
      <div id="bc-signin-review-popup" class="bc-auth-popup-backdrop" role="dialog" aria-modal="true" aria-labelledby="bc-auth-popup-title">
        <div class="bc-auth-popup">
          <div class="bc-auth-popup-icon">
            <svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
          </div>
          <h3 id="bc-auth-popup-title">Sign In Required for Full Review</h3>
          <p>
            You completed this exam without signing in. Without signing in before taking the exam, detailed <strong>Passage &amp; Transcript Highlights</strong>, <strong>Explanations</strong>, and <strong>Dashboard Review</strong> cannot be saved or viewed.
          </p>
          <div class="bc-auth-popup-note">
            <strong>Tip:</strong> Sign in or create a free <strong>IELTS Mockpoint</strong> account before your next mock test to save your full Q1–Q40 review and track band progress.
          </div>
          <div class="bc-auth-popup-actions">
            <button type="button" id="bc-auth-popup-close" class="bc-btn bc-btn-blue">Stay on Result</button>
            <a href="/login" class="bc-btn bc-btn-navy">Sign In / Register &rarr;</a>
          </div>
        </div>
      </div>
    `;
    document.body.insertAdjacentHTML("beforeend", popupHtml);
    const backdrop = document.getElementById("bc-signin-review-popup");
    const closeBtn = document.getElementById("bc-auth-popup-close");
    if (closeBtn) closeBtn.addEventListener("click", () => backdrop && backdrop.remove());
    if (backdrop) {
      backdrop.addEventListener("click", (e) => {
        if (e.target === backdrop) backdrop.remove();
      });
    }
  }

  // Open Full Review in Dashboard (with Sign-In check)
  const openDash = () => {
    let signedIn = false;
    try {
      const u = JSON.parse(localStorage.getItem("user") || "null");
      signedIn = !!(u && (u.email || u.name));
    } catch (e) {}
    if (!signedIn) {
      showSignInReviewPopup();
      return;
    }
    sessionStorage.clear();
    localStorage.removeItem("listeningScore");
    localStorage.removeItem("listeningMistakes");
    localStorage.removeItem("listeningAnswers");
    localStorage.removeItem("readingScore");
    localStorage.removeItem("readingMistakes");
    localStorage.removeItem("readingAnswers");
    window.location.href = "/candidate-dashboard";
  };
  const topDashBtn = document.getElementById("bc-open-dashboard-btn");
  const bannerDashBtn = document.getElementById("bc-dash-banner-btn");
  if (topDashBtn) topDashBtn.addEventListener("click", openDash);
  if (bannerDashBtn) bannerDashBtn.addEventListener("click", openDash);

// AI Evaluation এবং Copy বাটন হ্যান্ডলার
  writingPanel.addEventListener("click", async (ev) => {
    const btn = ev.target.closest("button[data-act]");
    if (!btn || btn.disabled) return;

    const act = btn.getAttribute("data-act");
    const key = btn.getAttribute("data-task");

    // ১. সাইটের ভেতরেই সরাসরি AI দিয়ে মূল্যায়নের লজিক
    if (act === "auto-ai") {
      const t = tasks.find((x) => String(x.no) === key);
      if (!t || !t.essay) return;

      const resultContainer = document.getElementById(`ai-result-task-${t.no}`);
      btn.disabled = true;
      const originalText = btn.innerHTML;
      btn.textContent = "Evaluating with AI...";

      resultContainer.innerHTML = `
        <div class="bc-ai-loading">
          <div class="bc-ai-spinner"></div>
          <div class="bc-ai-loading-title">Evaluating Task ${t.no} with IELTS Examiner AI...</div>
          <div class="bc-ai-loading-sub">Analyzing Task ${Number(t.no) === 1 ? "Achievement" : "Response"}, Coherence &amp; Cohesion, Lexical Resource, and Grammatical Accuracy against official IDP/British Council standards. (Estimated: 12-20s)</div>
        </div>`;

      try {
        const response = await fetch("/evaluate-essay", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            topic: t.question || `IELTS Writing Task ${t.no}`,
            essay: t.essay,
            taskType: Number(t.no) === 1 ? "task1" : "task2"
          })
        });

        const resData = await response.json();
        if (!resData.success) throw new Error(resData.message || "Failed");

        const data = resData.data;
        const crit1Label = Number(t.no) === 1 ? "Task Achievement" : "Task Response";
        const strengthsList = Array.isArray(data.strengths) ? data.strengths.filter(Boolean) : [];
        const correctionsList = Array.isArray(data.corrections) ? data.corrections.filter(c => c && (c.original || c.improved)) : [];

        const strengthsHtml = strengthsList.length
          ? `<div style="background:#f0fdf4; border:1px solid #bbf7d0; border-radius:8px; padding:10px 14px; margin:12px 0;">
              <b style="color:#15803d; font-size:13px; display:block; margin-bottom:4px;">✓ What You Did Well:</b>
              <ul style="margin:0; padding-left:18px; font-size:12.5px; color:#166534; line-height:1.5;">
                ${strengthsList.map(s => `<li>${escapeHtml(s)}</li>`).join("")}
              </ul>
            </div>`
          : "";

        const correctionsHtml = correctionsList.length
          ? `<div style="background:#f8fafc; border:1px solid #e2e8f0; border-radius:8px; padding:11px 14px; margin:12px 0;">
              <b style="color:#0a2a6e; font-size:13px; display:block; margin-bottom:8px;">Sentence Corrections & Band 8+ Upgrades:</b>
              <div style="display:flex; flex-direction:column; gap:8px;">
                ${correctionsList.map(c => `
                  <div style="background:#ffffff; border:1px solid #e2e8f0; border-radius:6px; padding:8px 10px; font-size:12.5px; line-height:1.45;">
                    ${c.original ? `<div style="color:#b91c1c; margin-bottom:3px;"><b>Original:</b> <span style="text-decoration:line-through; opacity:0.9;">${escapeHtml(c.original)}</span></div>` : ""}
                    ${c.improved ? `<div style="color:#15803d; margin-bottom:3px;"><b>Band 8+ Upgrade:</b> ${escapeHtml(c.improved)}</div>` : ""}
                    ${c.reason ? `<div style="color:#64748b; font-size:11.5px;"><i>Why:</i> ${escapeHtml(c.reason)}</div>` : ""}
                  </div>
                `).join("")}
              </div>
            </div>`
          : "";

        const band9Html = data.band_9_model
          ? `<div class="mp-b9-card" style="background:#ffffff; border:1.5px solid #dbeafe; border-radius:10px; margin:12px 0; overflow:hidden; box-shadow:0 3px 10px rgba(11,43,82,0.05);">
              <div style="background:#0a2a6e; color:#ffffff; padding:10px 14px; display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
                <div style="display:flex; align-items:center; gap:8px;">
                  <span style="background:#d52b1e; color:#ffffff; font-size:11px; font-weight:800; padding:2px 8px; border-radius:4px; text-transform:uppercase;">Examiner Benchmark</span>
                  <b style="font-size:13px; font-family:'Sora',sans-serif;">⭐ Band 9 Model Rewrite</b>
                </div>
                <button type="button" onclick="const b=this.closest('.mp-b9-card').querySelector('.mp-b9-body'); if(b){ navigator.clipboard.writeText(b.innerText).then(()=>{ this.textContent='Copied! ✓'; setTimeout(()=>this.textContent='Copy Model Answer', 2000); }); }" style="background:rgba(255,255,255,0.18); border:1px solid rgba(255,255,255,0.3); color:#ffffff; font-size:11.5px; font-weight:700; padding:4px 10px; border-radius:5px; cursor:pointer;">
                  Copy Model Answer
                </button>
              </div>
              <div class="mp-b9-body" style="padding:14px; font-size:12.5px; color:#1e293b; line-height:1.65; white-space:pre-line; background:#fbfdff;">${escapeHtml(data.band_9_model)}</div>
            </div>`
          : "";

        const lexicalList = Array.isArray(data.lexical_upgrades) ? data.lexical_upgrades.filter(Boolean) : [];
        const lexicalHtml = lexicalList.length
          ? `<div style="background:#f8fafc; border:1px solid #e2e8f0; border-radius:10px; padding:12px 14px; margin:12px 0;">
              <div style="display:flex; align-items:center; gap:6px; margin-bottom:10px;">
                <span style="color:#d52b1e; font-size:14px;">💎</span>
                <b style="color:#0a2a6e; font-size:12.5px;">High-Band Topic Vocabulary &amp; Collocations:</b>
              </div>
              <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(220px, 1fr)); gap:8px;">
                ${lexicalList.map(item => `
                  <div style="background:#ffffff; border:1px solid #e2e8f0; border-left:3px solid #1565c9; border-radius:6px; padding:8px 10px;">
                    <div style="color:#0a2a6e; font-weight:800; font-size:12px; margin-bottom:2px;">
                      ${escapeHtml(item.phrase || item.term)}
                    </div>
                    ${item.meaning ? `<div style="color:#64748b; font-size:11px; margin-bottom:4px; line-height:1.35;"><i>${escapeHtml(item.meaning)}</i></div>` : ""}
                    ${item.example ? `<div style="color:#334155; font-size:11px; line-height:1.35; background:#f1f5f9; padding:3px 6px; border-radius:4px;">&ldquo;${escapeHtml(item.example)}&rdquo;</div>` : ""}
                  </div>
                `).join("")}
              </div>
            </div>`
          : "";

        resultContainer.innerHTML = `
          <div class="bc-ai-card">
            <div class="bc-ai-head">
              <h4 style="margin:0; color:#0a2a6e; font-size:18px;">AI Examiner Evaluation (Task ${t.no})</h4>
              <span class="bc-ai-score-pill">Band Score: ${data.overall_band}</span>
            </div>
            
            <p style="font-size:14px; color:#333; line-height:1.6; margin-bottom:15px;">
              <b>Examiner Summary:</b> ${escapeHtml(data.summary_feedback)}
            </p>

            <div class="bc-ai-criteria">
              <div class="bc-crit-box">
                <b>${crit1Label}</b> <span class="score">${data.task_response.score}</span>
                <p>${escapeHtml(data.task_response.comment)}</p>
              </div>
              <div class="bc-crit-box">
                <b>Coherence & Cohesion</b> <span class="score">${data.coherence_cohesion.score}</span>
                <p>${escapeHtml(data.coherence_cohesion.comment)}</p>
              </div>
              <div class="bc-crit-box">
                <b>Lexical Resource</b> <span class="score">${data.lexical_resource.score}</span>
                <p>${escapeHtml(data.lexical_resource.comment)}</p>
              </div>
              <div class="bc-crit-box">
                <b>Grammatical Accuracy</b> <span class="score">${data.grammar.score}</span>
                <p>${escapeHtml(data.grammar.comment)}</p>
              </div>
            </div>

            ${strengthsHtml}
            ${correctionsHtml}
            ${band9Html}
            ${lexicalHtml}

            <div class="bc-ai-tips">
              <h5>Priority Improvement Tips:</h5>
              <ul>
                ${(data.key_improvements || []).map(tip => `<li>${escapeHtml(tip)}</li>`).join("")}
              </ul>
            </div>
          </div>
        `;
      } catch (err) {
        resultContainer.innerHTML = `
          <div class="bc-empty-note" style="border-color:#d52b1e; color:#d52b1e; margin-top:10px;">
            AI Evaluation failed: ${escapeHtml(err.message || "Server error")}. Please try again.
          </div>`;
      } finally {
        btn.disabled = false;
        btn.innerHTML = originalText;
      }
      return;
    }

    // ২. আগের কপি ও ChatGPT/Gemini ওপেন করার লজিক (অপরিবর্তিত)
    let text = "";
    if (key === "both") {
      text = buildBothPrompt(tasks);
    } else {
      const t = tasks.find((x) => String(x.no) === key);
      if (!t) return;
      text = act === "essay" ? t.essay : buildSinglePrompt(t);
    }

    const ok = await copyText(text);

    if (!btn.dataset.label) btn.dataset.label = btn.innerHTML;
    btn.textContent = ok ? "Copied! \u2713" : "Copy failed";
    clearTimeout(btn._resetTimer);
    btn._resetTimer = setTimeout(() => { btn.innerHTML = btn.dataset.label; }, 2000);

    if (ok && act === "chatgpt") window.open("https://chatgpt.com/", "_blank", "noopener");
    if (ok && act === "gemini") window.open("https://gemini.google.com/app", "_blank", "noopener");
  });

  // Finish & Back to Home
  document.getElementById("finish-mock-home-btn").addEventListener("click", () => {
    sessionStorage.clear();
    localStorage.removeItem("listeningScore");
    localStorage.removeItem("listeningMistakes");
    localStorage.removeItem("listeningAnswers");
    localStorage.removeItem("readingScore");
    localStorage.removeItem("readingMistakes");
    localStorage.removeItem("readingAnswers");
    window.location.href = HOME_URL;
  });
  function syncFullMockToDashboardRecord(evalPayload) {
    try {
      const uObj = JSON.parse(localStorage.getItem("user") || "null");
      const uEmail = uObj && uObj.email ? uObj.email : "";
      const mId = (parsedQuestions && parsedQuestions.mockNumber) || (typeof currentMockId !== "undefined" ? currentMockId : "") || sessionStorage.getItem("currentMockId") || localStorage.getItem("currentMockId") || "Full-Mock";
      const isPrem = mId.includes("Premium");
      const isGen = mId.includes("General");
      const mTitle = isPrem
        ? mId.replace(/-UKA-FINAL-/i, " Premium Mock ")
        : (isGen ? mId.replace(/^General-UKA-FINAL-/i, "General IELTS Mock ") : mId.replace(/-UKA-FINAL-/i, " Academic Mock "));

      const lBand = typeof listeningBand !== "undefined" ? listeningBand : (typeof calculateListeningBand === "function" ? calculateListeningBand(listeningCorrect) : 6.0);
      const rBand = typeof readingBand !== "undefined" ? readingBand : (typeof calculateReadingBand === "function" ? calculateReadingBand(readingCorrect, isGenMockBand) : 6.0);
      const hasEval = evalPayload && evalPayload.final_band !== undefined && evalPayload.final_band !== null;
      const parsedEvalW = hasEval ? parseFloat(evalPayload.final_band) : NaN;
      const wBandNum = Number.isFinite(parsedEvalW) ? parsedEvalW : null;
      const overallVal = wBandNum !== null ? (parseFloat(calculateOverallBand(lBand, rBand, wBandNum)) || 0) : null;

      fetch("/api/student/record-test", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          recordId: window._fullMockRecordId || null,
          testType: isPrem ? "Premium Full Mock" : (isGen ? "General Full Mock" : "Academic Full Mock"),
          testId: mId,
          title: mTitle,
          email: uEmail,
          totalQuestions: 80,
          listeningScore: typeof listeningCorrect !== "undefined" ? listeningCorrect : null,
          readingScore: typeof readingCorrect !== "undefined" ? readingCorrect : null,
          writingScore: wBandNum,
          listeningBand: lBand,
          readingBand: rBand,
          writingBand: wBandNum,
          overallBand: overallVal,
          totalWords: (tasks[0]?.words || 0) + (tasks[1]?.words || 0),
          feedback: hasEval ? {
            task1: evalPayload.task1 || null,
            task2: evalPayload.task2 || null,
            final_band: evalPayload.final_band || wBandNum,
            tasksData: tasks
          } : { tasksData: tasks },
          mistakes: {
            listening: listeningResults || [],
            reading: readingResults || []
          },
          answers: {
            listening: listeningAnswers || {},
            reading: readingAnswers || {},
            writing: writingData || {}
          }
        })
      }).then(() => {
        try {
          localStorage.removeItem("writingDraftAnswers");
          sessionStorage.removeItem("writingDraftAnswers");
        } catch (e) {}
      }).catch((err) => console.warn("Dashboard sync error:", err));
    } catch (e) {
      console.warn("Record test error:", e);
    }
  }

  (async function triggerAutoEvaluation() {
    const badge = document.getElementById("bc-writing-total-badge");
    const container1 = document.getElementById("ai-result-task-1");
    const container2 = document.getElementById("ai-result-task-2");

    const makeLoadingCard = (taskNo) => `
      <div class="bc-ai-loading">
        <div class="bc-ai-spinner"></div>
        <div class="bc-ai-loading-title">Evaluating Task ${taskNo} with IELTS Examiner AI...</div>
        <div class="bc-ai-loading-sub">Analyzing Task ${taskNo === 1 ? "Achievement" : "Response"}, Coherence, Vocabulary range, and Grammar against Cambridge &amp; IDP marking standards. (Estimated: 12-20s)</div>
      </div>`;

    if (container1) container1.innerHTML = makeLoadingCard(1);
    if (container2) container2.innerHTML = makeLoadingCard(2);

    try {
      const res = await fetch("/evaluate-writing-all", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          task1: { question: tasks[0].question, essay: tasks[0].essay },
          task2: { question: tasks[1].question, essay: tasks[1].essay }
        })
      });

      const json = await res.json();
      if (!json.success) throw new Error(json.message);

      const { final_band, task1, task2 } = json.data;
      const parsedW = parseFloat(final_band);
      const wBandNum = Number.isFinite(parsedW) ? parsedW : 0;

      if (badge) {
        badge.textContent = `Writing Band: ${final_band}`;
        badge.style.background = "#d52b1e";
      }

      // Hero Card Writing Band
      const heroWritingBandEl = document.getElementById("bc-hero-writing-band");
      if (heroWritingBandEl) {
        heroWritingBandEl.innerHTML = `<span class="bc-fade-in">${wBandNum.toFixed(1)}</span>`;
        heroWritingBandEl.style.fontSize = "28px";
      }

      // Writing Card Progress & Pill
      const writingProgEl = document.getElementById("bc-writing-progress-fill");
      if (writingProgEl) {
        writingProgEl.style.width = `${Math.min(100, Math.round((wBandNum / 9) * 100))}%`;
      }
      const writingCardBandEl = document.getElementById("bc-writing-band-pill");
      if (writingCardBandEl) {
        writingCardBandEl.textContent = `Band ${final_band}`;
      }

      // Calculate & update Overall Band Score across 3 modules
      const lBand = typeof listeningBand !== "undefined" ? listeningBand : (typeof calculateListeningBand === "function" ? calculateListeningBand(listeningCorrect) : 6.0);
      const rBand = typeof readingBand !== "undefined" ? readingBand : (typeof calculateReadingBand === "function" ? calculateReadingBand(readingCorrect, isGenMockBand) : 6.0);
      const overall = calculateOverallBand(lBand, rBand, wBandNum);
      const overallEl = document.getElementById("bc-hero-overall-score");
      if (overallEl) {
        overallEl.innerHTML = `<span class="bc-fade-in">${overall}</span>`;
      }
      const cefrEl = document.getElementById("bc-hero-cefr-pill");
      if (cefrEl) {
        cefrEl.textContent = getCefrLevel(overall) || `Band ${overall}`;
      }

      // Update Slim Top Status Strip on completion
      const evalBanner = document.getElementById("bc-eval-status-banner");
      if (evalBanner) {
        evalBanner.classList.add("done");
        evalBanner.innerHTML = `
          <div style="width:26px; height:26px; border-radius:50%; background:#dcfce7; color:#15803d; display:inline-flex; align-items:center; justify-content:center; font-size:14px; font-weight:900; flex-shrink:0;">✓</div>
          <div style="flex:1; font-size:13px; color:#166534; line-height:1.45;">
            <strong style="color:#15803d;">AI Examiner Evaluation Complete</strong> — Writing <b>Band ${final_band}</b> · Overall <b>Band ${overall}</b>. Detailed criteria, corrections &amp; Band 9 model answers are ready below.
          </div>
        `;
      }

      // Auto-record full test results with 1-40 review & AI evaluation to student dashboard
      syncFullMockToDashboardRecord({ final_band, task1, task2 });

      // ২. নিচের টাস্ক কার্ডে বিস্তারিত ফলাফল
      const renderTaskResult = (container, data, taskNo) => {
        if (!container) return;
        if (data && data.not_submitted) {
          container.innerHTML = `
            <div class="bc-ai-card" style="border-style:dashed; border-color:#cbd5e1;">
              <div class="bc-ai-head">
                <h4 style="margin:0; color:#0a2a6e; font-size:17px;">Task ${taskNo} Assessment</h4>
                <span class="bc-ai-score-pill" style="background:#94a3b8;">Not Submitted</span>
              </div>
              <p style="font-size:13.5px; color:#64748b; margin:0;">
                ${escapeHtml(data.summary_feedback || "No response was submitted for this task.")}
              </p>
            </div>
          `;
          return;
        }

        const crit1Label = taskNo === 1 ? "Task Achievement" : "Task Response";
        const strengthsList = Array.isArray(data.strengths) ? data.strengths.filter(Boolean) : [];
        const correctionsList = Array.isArray(data.corrections) ? data.corrections.filter(c => c && (c.original || c.improved)) : [];

        const strengthsHtml = strengthsList.length
          ? `<div style="background:#f0fdf4; border:1px solid #bbf7d0; border-radius:8px; padding:10px 14px; margin:12px 0;">
              <b style="color:#15803d; font-size:13px; display:block; margin-bottom:4px;">✓ What You Did Well:</b>
              <ul style="margin:0; padding-left:18px; font-size:12.5px; color:#166534; line-height:1.5;">
                ${strengthsList.map(s => `<li>${escapeHtml(s)}</li>`).join("")}
              </ul>
            </div>`
          : "";

        const correctionsHtml = correctionsList.length
          ? `<div style="background:#f8fafc; border:1px solid #e2e8f0; border-radius:8px; padding:11px 14px; margin:12px 0;">
              <b style="color:#0a2a6e; font-size:13px; display:block; margin-bottom:8px;">Sentence Corrections & Band 8+ Upgrades:</b>
              <div style="display:flex; flex-direction:column; gap:8px;">
                ${correctionsList.map(c => `
                  <div style="background:#ffffff; border:1px solid #e2e8f0; border-radius:6px; padding:8px 10px; font-size:12.5px; line-height:1.45;">
                    ${c.original ? `<div style="color:#b91c1c; margin-bottom:3px;"><b>Original:</b> <span style="text-decoration:line-through; opacity:0.9;">${escapeHtml(c.original)}</span></div>` : ""}
                    ${c.improved ? `<div style="color:#15803d; margin-bottom:3px;"><b>Band 8+ Upgrade:</b> ${escapeHtml(c.improved)}</div>` : ""}
                    ${c.reason ? `<div style="color:#64748b; font-size:11.5px;"><i>Why:</i> ${escapeHtml(c.reason)}</div>` : ""}
                  </div>
                `).join("")}
              </div>
            </div>`
          : "";

        const band9Html = data.band_9_model
          ? `<div class="mp-b9-card" style="background:#ffffff; border:1.5px solid #dbeafe; border-radius:10px; margin:12px 0; overflow:hidden; box-shadow:0 3px 10px rgba(11,43,82,0.05);">
              <div style="background:#0a2a6e; color:#ffffff; padding:10px 14px; display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
                <div style="display:flex; align-items:center; gap:8px;">
                  <span style="background:#d52b1e; color:#ffffff; font-size:11px; font-weight:800; padding:2px 8px; border-radius:4px; text-transform:uppercase;">Examiner Benchmark</span>
                  <b style="font-size:13px; font-family:'Sora',sans-serif;">⭐ Band 9 Model Rewrite</b>
                </div>
                <button type="button" onclick="const b=this.closest('.mp-b9-card').querySelector('.mp-b9-body'); if(b){ navigator.clipboard.writeText(b.innerText).then(()=>{ this.textContent='Copied! ✓'; setTimeout(()=>this.textContent='Copy Model Answer', 2000); }); }" style="background:rgba(255,255,255,0.18); border:1px solid rgba(255,255,255,0.3); color:#ffffff; font-size:11.5px; font-weight:700; padding:4px 10px; border-radius:5px; cursor:pointer;">
                  Copy Model Answer
                </button>
              </div>
              <div class="mp-b9-body" style="padding:14px; font-size:12.5px; color:#1e293b; line-height:1.65; white-space:pre-line; background:#fbfdff;">${escapeHtml(data.band_9_model)}</div>
            </div>`
          : "";

        const lexicalList = Array.isArray(data.lexical_upgrades) ? data.lexical_upgrades.filter(Boolean) : [];
        const lexicalHtml = lexicalList.length
          ? `<div style="background:#f8fafc; border:1px solid #e2e8f0; border-radius:10px; padding:12px 14px; margin:12px 0;">
              <div style="display:flex; align-items:center; gap:6px; margin-bottom:10px;">
                <span style="color:#d52b1e; font-size:14px;">💎</span>
                <b style="color:#0a2a6e; font-size:12.5px;">High-Band Topic Vocabulary &amp; Collocations:</b>
              </div>
              <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(220px, 1fr)); gap:8px;">
                ${lexicalList.map(item => `
                  <div style="background:#ffffff; border:1px solid #e2e8f0; border-left:3px solid #1565c9; border-radius:6px; padding:8px 10px;">
                    <div style="color:#0a2a6e; font-weight:800; font-size:12px; margin-bottom:2px;">
                      ${escapeHtml(item.phrase || item.term)}
                    </div>
                    ${item.meaning ? `<div style="color:#64748b; font-size:11px; margin-bottom:4px; line-height:1.35;"><i>${escapeHtml(item.meaning)}</i></div>` : ""}
                    ${item.example ? `<div style="color:#334155; font-size:11px; line-height:1.35; background:#f1f5f9; padding:3px 6px; border-radius:4px;">&ldquo;${escapeHtml(item.example)}&rdquo;</div>` : ""}
                  </div>
                `).join("")}
              </div>
            </div>`
          : "";

        container.innerHTML = `
          <div class="bc-ai-card">
            <div class="bc-ai-head">
              <h4 style="margin:0; color:#0a2a6e; font-size:17px;">Task ${taskNo} Assessment</h4>
              <span class="bc-ai-score-pill">Band: ${data.overall_band}</span>
            </div>
            <p style="font-size:13.5px; color:#333; line-height:1.5; margin-bottom:12px;">
              <b>Examiner Summary:</b> ${escapeHtml(data.summary_feedback)}
            </p>
            <div class="bc-ai-criteria">
              <div class="bc-crit-box">
                <b>${crit1Label}</b> <span class="score">${data.task_response.score}</span>
                <p>${escapeHtml(data.task_response.comment)}</p>
              </div>
              <div class="bc-crit-box">
                <b>Coherence & Cohesion</b> <span class="score">${data.coherence_cohesion.score}</span>
                <p>${escapeHtml(data.coherence_cohesion.comment)}</p>
              </div>
              <div class="bc-crit-box">
                <b>Lexical Resource</b> <span class="score">${data.lexical_resource.score}</span>
                <p>${escapeHtml(data.lexical_resource.comment)}</p>
              </div>
              <div class="bc-crit-box">
                <b>Grammatical Accuracy</b> <span class="score">${data.grammar.score}</span>
                <p>${escapeHtml(data.grammar.comment)}</p>
              </div>
            </div>
            ${strengthsHtml}
            ${correctionsHtml}
            ${band9Html}
            ${lexicalHtml}
            <div class="bc-ai-tips">
              <h5>Priority Improvement Tips:</h5>
              <ul>
                ${(data.key_improvements || []).map(tip => `<li>${escapeHtml(tip)}</li>`).join("")}
              </ul>
            </div>
          </div>
        `;
      };

      renderTaskResult(container1, task1, 1);
      renderTaskResult(container2, task2, 2);

    } catch (err) {
      console.error("Auto AI eval error:", err);
      const heroWritingBandEl = document.getElementById("bc-hero-writing-band");
      if (heroWritingBandEl) {
        heroWritingBandEl.textContent = "—";
        heroWritingBandEl.style.fontSize = "28px";
      }
      const overallEl = document.getElementById("bc-hero-overall-score");
      if (overallEl) {
        overallEl.textContent = "—";
      }
      const cefrEl = document.getElementById("bc-hero-cefr-pill");
      if (cefrEl) cefrEl.textContent = "Retry AI Writing Below";
      const evalBanner = document.getElementById("bc-eval-status-banner");
      if (evalBanner) {
        evalBanner.classList.add("error");
        evalBanner.innerHTML = `
          <div style="width:26px; height:26px; border-radius:50%; background:#fee2e2; color:#dc2626; display:inline-flex; align-items:center; justify-content:center; font-size:14px; font-weight:900; flex-shrink:0;">!</div>
          <div style="flex:1; font-size:13px; color:#991b1b; line-height:1.45;">
            <strong style="color:#b91c1c;">AI Evaluation Paused</strong> — Click <b>Re-Evaluate with AI</b> on each task card below to retry.
          </div>
        `;
      }
      if (container1) container1.innerHTML = `<div class="bc-empty-note">Task 1 evaluation paused — click "Re-Evaluate with AI" above to retry.</div>`;
      if (container2) container2.innerHTML = `<div class="bc-empty-note">Task 2 evaluation paused — click "Re-Evaluate with AI" above to retry.</div>`;
      syncFullMockToDashboardRecord(null);
    }
  })();
}

// Test shesh hole answer lock kora (textarea disable)
function lockExam() {
  injectBcStyles();
  document.body.classList.add("exam-locked");
  document.querySelectorAll("textarea, input").forEach((el) => { el.disabled = true; });
}

// রাইটিং সাবমিট ফাংশন (Finish দিলে বা টাইম শেষ হলে সরাসরি ফুল রেজাল্ট আসবে)
async function submitTest(reason) {
  if (isSubmitting) return;
  isSubmitting = true;
  examLocked = true;

  clearInterval(writingMinuteInterval);
  clearInterval(writingSecondsInterval);
  if (submitModal) submitModal.style.display = "none";
  if (fullscreenModal) fullscreenModal.style.display = "none";

  if (reason === "timeup") {
    const minutesEl = document.getElementById("minutes");
    const secondsEl = document.getElementById("seconds");
    if (minutesEl) minutesEl.textContent = "00";
    if (secondsEl) secondsEl.textContent = "00";
  }

  sessionStorage.setItem("writingIsCompleted", "true");
  const writingInputToSend = typeof gatherInput === "function" ? gatherInput(inputs) : {};
  lockExam();

  try {
    const activeMockId = (typeof parsedQuestions !== "undefined" && parsedQuestions && parsedQuestions.mockNumber)
      || (typeof currentMockId !== "undefined" ? currentMockId : "")
      || sessionStorage.getItem("currentMockId")
      || localStorage.getItem("currentMockId")
      || "";
    const updRes = await fetch('/api/update-mock-info', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ writingInputs: writingInputToSend, mod: "writing", testId: activeMockId })
    });
    const updData = await updRes.json().catch(() => null);
    if (updData && updData.recordId) window._fullMockRecordId = updData.recordId;
  } catch (err) {
    console.error("Writing submission error:", err);
  }

  // রেজাল্ট দেখার সময় fullscreen থেকে বের হয়ে যাবে (কপি ও নতুন ট্যাব খোলার সুবিধার জন্য)
  if (document.fullscreenElement && document.exitFullscreen) {
    document.exitFullscreen().catch(() => {});
  }

  showFinalComprehensiveResultModal(writingInputToSend, reason);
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

function gatherInput(inputs) {
  const inputObj = {};
  inputs.forEach((input, index) => {
    inputObj[`part-${index + 1}`] = input.value;
  });
  return inputObj;
}

const submitBtn = document.getElementById("finishBtn");
const submitModal = document.getElementById("submit-warning-modal");
if (submitBtn) {
  submitBtn.addEventListener("click", async function (e) {
    e.preventDefault();
    if (examLocked) return;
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

if (fullscreenStayBtn) {
  fullscreenStayBtn.onclick = function () {
    if (fullscreenModal) fullscreenModal.style.display = "none";
    document.documentElement.requestFullscreen().catch(() => {});
  };
}

// Popup settings logic
const popupSettings = document.getElementById("popup-settings");
const popupNote = document.getElementById("popup-note");
function settingsMenu() {
  popupSettings.classList.toggle("menu-visible");
}

function closeSettings() {
  popupSettings.classList.remove("menu-visible");
  popupNote.classList.remove("menu-visible");
}

function openNotes() {
  popupNote.classList.toggle("menu-visible");
}

// Popup to start writing
function openListeningPopup() {
  const overlay = document.getElementById("listeningOverlay");
  if (overlay) overlay.style.display = "flex";
  document.body.classList.add("listening-popup-active");
}

function closeListeningPopup() {
  const overlay = document.getElementById("listeningOverlay");
  overlay.style.display = "none";
  document.body.classList.remove("listening-popup-active");

  const elem = document.documentElement;
  if (elem.requestFullscreen) {
    elem.requestFullscreen().catch((err) => console.warn("Fullscreen blocked:", err));
  }

  //timer logic (timer blunt)
  const timer = document.getElementById("timer");
  let minutesRemaining = parseInt(timer.textContent) || 60;

  const interval = setInterval(async () => {
    minutesRemaining -= 1;

    if (minutesRemaining <= 10) {
      const timerBlunt = document.querySelector(".timer-blunt");
      const timerSpecific = document.querySelector(".timer-specific");
      if (timerSpecific) {
        timerSpecific.style.opacity = 1;
        timerSpecific.style.color = "red";
      }
      if (timerBlunt) timerBlunt.style.opacity = 0;
    }
    if (minutesRemaining <= 0) {
      timer.textContent = '0';
      clearInterval(interval);
      await submitTest("timeup");
    } else {
      timer.textContent = minutesRemaining;
    }
  }, 1 * 60 * 1000);
  writingMinuteInterval = interval;

  //timer logic (timer specific)
  const minutesDisplay = document.getElementById("minutes");
  const secondsDisplay = document.getElementById("seconds");
  let timerSpecific;
  let totalSeconds = 60 * 60;
  function updateTimerDisplay() {
    let minutes = Math.floor(totalSeconds / 60);
    let seconds = totalSeconds % 60;
    minutesDisplay.textContent = String(minutes).padStart(2, "0");
    secondsDisplay.textContent = String(seconds).padStart(2, "0");
  }

  function startTimer() {
    timerSpecific = setInterval(function () {
      if (totalSeconds <= 0) {
        clearInterval(timerSpecific);
      } else {
        totalSeconds--;
        updateTimerDisplay();
      }
    }, 1000);
  }

  startTimer();
  writingSecondsInterval = timerSpecific;
}
openListeningPopup();
//popup to start writing


//part logic
function showPart(part){
  for (let i=1; i <= totalParts; i++){
    document.getElementById(`part-${i}`).style.display = i === part ?
    "block" : "none";
  }
  currentPart = part;
  
}



function showNext(event){
  event.preventDefault();
  if(currentPart < totalParts){
    currentPart++;
    showPart(currentPart);
  }
}

function showPrevious(event){
  event.preventDefault()
  if(currentPart > 1){
    currentPart--;
    showPart(currentPart);
  }
}

function update(){
  if(currentPart == 2){
    nextButton.classList.add("bton-grey");
    nextButton.classList.remove("next");
    //console.log(currentPart);
  }else{
    nextButton.classList.add("next");
  }
  if(currentPart == 1){
    prevButton.classList.add("bton-grey");
    prevButton.classList.remove("prev");
  }else{
    prevButton.classList.add("prev");
  }
}

setInterval(update, 1);





//word count logic

    //part 1
    const textarea = document.getElementById('writer-1');
    const wordCountDisplay = document.getElementById('wordCount-1');

    textarea.addEventListener('input', () => {
      const text = textarea.value.trim();
      const wordCount = text === '' ? 0 : text.split(/\s+/).length;
      wordCountDisplay.textContent = `Word Count: ${wordCount}`;
    });


    //part 2

    const textArea2 = document.getElementById('writer-2');
    const wordCountDisplay2 = document.getElementById("wordCount-2");

    textArea2.addEventListener('input', () => {
      const text = textArea2.value.trim();
      const wordCount = text === '' ? 0 : text.split(/\s+/).length;
      wordCountDisplay2.textContent = `Word Count: ${wordCount}`;
    });

let questionData = localStorage.getItem("data");
let parsedQuestions = null;
try {
  if (questionData) parsedQuestions = JSON.parse(questionData);
} catch (e) {}

const urlParams = new URLSearchParams(window.location.search);
const mockID = urlParams.get("mockID") || sessionStorage.getItem("currentMockId") || localStorage.getItem("currentMockId") || "";

const needsWritingRefresh = !parsedQuestions ||
  !parsedQuestions.writing ||
  (mockID && parsedQuestions.mockNumber !== mockID) ||
  (mockID && Array.isArray(parsedQuestions.writing.questions) && parsedQuestions.writing.questions.some(q => q.part === 1 && !Array.isArray(q.image)));

if (needsWritingRefresh) {
  try {
    const xhr = new XMLHttpRequest();
    const apiUrl = mockID ? `/api/mockTest?mockID=${encodeURIComponent(mockID)}` : "/api/mockTest";
    xhr.open("GET", apiUrl, false);
    xhr.send(null);
    if (xhr.status === 200) {
      parsedQuestions = JSON.parse(xhr.responseText);
      localStorage.setItem("data", JSON.stringify(parsedQuestions));
    }
  } catch (err) {
    console.error("Synchronous fallback for writing failed:", err);
  }
}

const activeMockNum = (parsedQuestions && parsedQuestions.mockNumber) || mockID || "";
if (String(activeMockNum).toLowerCase().includes("general")) {
  const navTitleEl = document.querySelector(".cr-test-title-text");
  if (navTitleEl) navTitleEl.textContent = "General Training Writing Test";
}

const questions = (parsedQuestions && parsedQuestions.writing && parsedQuestions.writing.questions) || [];



questions.forEach((q, index)=>{
    if(q.part == 1){
        const infoPanel = document.getElementById("info-panel-1");
        if (!infoPanel) return;

        const rawImg = q.image;
        const imgList = (Array.isArray(rawImg) ? rawImg : (rawImg ? [rawImg] : []))
          .map(img => String(img || "").trim())
          .filter(Boolean);

        const qText = q.question || q.prompt || "";
        infoPanel.innerHTML += `
                            <p>${qText}</p>
        `;
        if (imgList.length > 0) {
          const imageContainer = document.createElement("div");
          imageContainer.classList.add("image-container");
          imgList.forEach((img)=>{
              imageContainer.innerHTML += `<img src="${img}">`;
          });
          infoPanel.appendChild(imageContainer);
        }
    }

    if(q.part == 2){
        const infoPanel = document.getElementById("info-panel-2");
        if (!infoPanel) return;
        const qText = q.question || q.prompt || "";
        infoPanel.innerHTML += `
                        <p>${qText}</p>
        `
    }
})


const inputs = document.querySelectorAll(".write-input")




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
// AUTO-SAVE & DRAFT RECOVERY (TEST-SPECIFIC ISOLATION)
// ==========================================
let writingAutoSaveTimer = null;

function getWritingTestId() {
  const urlParams = new URLSearchParams(window.location.search);
  return urlParams.get("mockID") ||
    (parsedQuestions && parsedQuestions.mockNumber) ||
    (typeof currentMockId !== "undefined" ? currentMockId : "") ||
    sessionStorage.getItem("currentMockId") ||
    localStorage.getItem("currentMockId") || "Academic-UKA-FINAL-1";
}

function autoSaveWritingDraft(isExit = false) {
  try {
    if ((typeof examLocked !== "undefined" && examLocked) || (typeof isSubmitting !== "undefined" && isSubmitting) || sessionStorage.getItem("writingIsCompleted") === "true") {
      return;
    }
    const testId = getWritingTestId();
    if (!testId) return;

    const writingInputs = typeof gatherInput === "function" ? gatherInput(inputs) : {};
    const u = JSON.parse(localStorage.getItem("user") || "null");
    const email = u && u.email ? u.email : "";

    const payload = JSON.stringify({
      testId,
      testType: testId.includes("Premium") ? "Premium Full Mock" : (testId.includes("General") ? "General Full Mock" : "Academic Full Mock"),
      module: "writing",
      title: testId.includes("General") ? testId.replace(/^General-UKA-FINAL-/i, "General IELTS Mock ") : testId.replace(/-UKA-FINAL-/i, " Mock Test ").replace(/[-_]/g, " "),
      answers: writingInputs,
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
    console.warn("Writing auto-save notice:", e);
  }
}

function restoreWritingDraft() {
  try {
    const testId = getWritingTestId();
    if (!testId) return;

    localStorage.removeItem("writingDraftAnswers");
    sessionStorage.removeItem("writingDraftAnswers");

    const draftKey = "ielts_draft_writing_" + testId;
    const raw = localStorage.getItem(draftKey) || sessionStorage.getItem(draftKey);
    if (!raw) return;

    const parsed = JSON.parse(raw);
    if (!parsed || parsed.testId !== testId || !parsed.answers) {
      return;
    }

    const draft = parsed.answers;
    if (!draft || typeof draft !== "object") return;

    inputs.forEach((input, index) => {
      const val = draft[`part-${index + 1}`];
      if (val && !input.value) {
        input.value = val;
        input.dispatchEvent(new Event("input"));
      }
    });
    console.log("Writing draft restored successfully for " + testId);
  } catch (e) {
    console.warn("Writing draft restore notice:", e);
  }
}

// Start auto-save periodic loop (every 1 minute)
if (!writingAutoSaveTimer) {
  writingAutoSaveTimer = setInterval(autoSaveWritingDraft, 60 * 1000);
}

// Exit listeners for reliable autosave when candidate leaves or closes tab
window.addEventListener("pagehide", () => autoSaveWritingDraft(true));
window.addEventListener("beforeunload", () => autoSaveWritingDraft(true));

// Clean start: tests always start fresh with blank text inputs per user requirement
// (Drafts are preserved securely in DB and visible on Candidate Dashboard)
