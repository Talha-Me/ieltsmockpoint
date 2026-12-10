const SystemSettings = require("../models/SystemSettings");
const Account = require("../models/Account");

let _guardSettingsCache = null;
let _guardSettingsCacheTime = 0;
const CACHE_TTL_MS = 15 * 1000; // 15s fast cache so admin 1-click switch takes effect immediately

async function getLiveSettings() {
  const now = Date.now();
  if (_guardSettingsCache && now - _guardSettingsCacheTime < CACHE_TTL_MS) {
    return _guardSettingsCache;
  }
  let settings = await SystemSettings.findOne({ key: "global_config" }).lean();
  if (!settings) {
    settings = {
      currentPhase: 1,
      freeAcademicMocksCount: 1,
      freePremiumMocksCount: 1,
      freeGeneralMocksCount: 1,
      freeFullMocksCount: 1,
      freeSpeakingTestsCount: 1,
      freeSpeakingPartsCount: 1,
      freeRecentTestsCount: 2,
      freePartsPerTest: 1,
      freeQuestionTypesPerTest: 0,
      freePracticeHubSets: 2,
      freeAiWritingPerDay: 3,
      cambridgeAlwaysFree: true
    };
  }
  _guardSettingsCache = settings;
  _guardSettingsCacheTime = now;
  return settings;
}

function invalidateSettingsCache() {
  _guardSettingsCache = null;
  _guardSettingsCacheTime = 0;
}

async function getVerifiedUserAccess(req) {
  const isAdmin = Boolean(req.session && (req.session.isAdmin || req.session.admin));
  if (isAdmin) return { isLoggedIn: true, isPremium: true, isAdmin: true };

  const sessUser = req.session && (req.session.user || req.session.candidate);
  const email = sessUser && sessUser.email ? String(sessUser.email).toLowerCase().trim() : "";
  if (!email || email === "guest@ieltsmockpoint.com") {
    return { isLoggedIn: false, isPremium: false, isAdmin: false };
  }

  // Always verify live premium status from MongoDB Account collection (cannot be spoofed via localStorage/cookies)
  let isPremium = false;
  try {
    const dbAccount = await Account.findOne({ email }, "isPremium premiumExpiresAt role plan").lean();
    if (dbAccount) {
      if (dbAccount.role === "admin") {
        isPremium = true;
      } else if (dbAccount.isPremium || (dbAccount.plan && dbAccount.plan !== "free")) {
        if (!dbAccount.premiumExpiresAt || new Date(dbAccount.premiumExpiresAt).getTime() > Date.now()) {
          isPremium = true;
        }
      }
    }
  } catch (err) {
    console.warn("[phaseGuard] DB account lookup error:", err.message);
  }

  return { isLoggedIn: true, isPremium, isAdmin: false };
}

function blockRequest(req, res, phase, reason) {
  const isApi = req.path.startsWith("/api/") || (req.headers.accept && req.headers.accept.includes("application/json") && !req.headers.accept.includes("text/html"));
  if (isApi) {
    return res.status(phase === 2 ? 401 : 403).json({
      success: false,
      locked: true,
      phase,
      reason,
      redirectUrl: phase === 2 ? `/login?redirect=${encodeURIComponent(req.originalUrl)}` : `/pricing?locked=1&reason=${encodeURIComponent(reason)}`,
      message: phase === 2
        ? "Please sign in to access this test."
        : "This content is locked in Pro Mode. Upgrade to unlock unlimited access."
    });
  }
  if (phase === 2) {
    return res.redirect(`/login?redirect=${encodeURIComponent(req.originalUrl)}`);
  }
  return res.redirect(`/pricing?locked=1&reason=${encodeURIComponent(reason)}&from=${encodeURIComponent(req.originalUrl)}`);
}

/**
 * High-security Express middleware that enforces Phase 2 & Phase 3 quotas
 * on direct test URLs so users cannot bypass locks by typing URLs directly.
 */
async function enforceDirectUrlPhaseGuard(req, res, next) {
  try {
    const settings = await getLiveSettings();
    const phase = Number(settings.currentPhase || 1);

    // Phase 1: Everything is 100% Free — zero restrictions
    if (phase <= 1) return next();

    const access = await getVerifiedUserAccess(req);
    if (access.isAdmin) return next();
    if (phase === 2 && access.isLoggedIn) return next();
    if (phase === 3 && access.isPremium) return next();

    const p = req.path.toLowerCase();
    const q = req.query || {};

    // Helper for Full Mock quota check (used by /test3, /test3.html, /api/mockTest, /api/full-mock-v2, /api/getWritingData)
    function isFullMockNumberBlocked(rawMockVal) {
      const rawMock = String(rawMockVal || "1").trim();
      const numMatch = rawMock.match(/(\d+)/);
      const mockNum = numMatch ? parseInt(numMatch[1], 10) : 1;
      let freeLimit = Number(settings.freeFullMocksCount ?? 1);
      if (/premium/i.test(rawMock)) {
        freeLimit = Number(settings.freePremiumMocksCount ?? freeLimit);
      } else if (/general|gt/i.test(rawMock)) {
        freeLimit = Number(settings.freeGeneralMocksCount ?? freeLimit);
      } else {
        freeLimit = Number(settings.freeAcademicMocksCount ?? freeLimit);
      }
      return mockNum > freeLimit;
    }

    // 1. Full Mock Tests (/test3, /test3.html, and Full Mock JSON APIs)
    if (p === "/test3" || p === "/test3.html" || p.startsWith("/test3/")) {
      if (isFullMockNumberBlocked(q.mockNumber || q.mock || "1")) {
        return blockRequest(req, res, phase, "full_mock_locked");
      }
      return next();
    }
    if (p === "/api/mocktest" || p === "/api/getwritingdata") {
      if (isFullMockNumberBlocked(q.mockNumber || q.mockID || q.mock || "1")) {
        return blockRequest(req, res, phase, "full_mock_locked");
      }
      return next();
    }
    const fullMockV2ApiMatch = p.match(/^\/api\/full-mock-v2\/([^/]+)\/[^/]+\/?$/i);
    if (fullMockV2ApiMatch) {
      if (isFullMockNumberBlocked(decodeURIComponent(fullMockV2ApiMatch[1] || "1"))) {
        return blockRequest(req, res, phase, "full_mock_locked");
      }
      return next();
    }

    // 2. Cambridge & Recent Reading / Listening / Writing V2 + Clean Writing Routes (Academic & GT)
    const cleanWritingMatch = p.match(/^\/cambridge\/(?:writing\/(?:(gt)\/)?|(gt)-writing\/)([^/]+)\/(\d+)\/?$/i);
    if (
      p === "/cambridge-reading-v2" ||
      p === "/cambridge-reading-test-v2" ||
      p === "/cambridge-listening-v2" ||
      p === "/cambridge-listening-test-v2" ||
      p === "/cambridge-writing-test" ||
      cleanWritingMatch
    ) {
      const book = cleanWritingMatch
        ? String(cleanWritingMatch[3] || "").trim().toLowerCase()
        : String(q.book || "").trim().toLowerCase();
      const testNo = cleanWritingMatch
        ? (parseInt(cleanWritingMatch[4], 10) || 1)
        : (parseInt(String(q.test || "1"), 10) || 1);
      const practice = String(q.practice || "").trim().toLowerCase();
      const partParam = String(q.part || q.task || "").trim();
      const sectionParam = String(q.section || "").trim();
      const setNum = parseInt(String(q.set || "1"), 10) || 1;

      // 2a. Practice Hub Question-Type Bank (?practice=bank&set=...)
      if (practice === "bank") {
        const freeSets = Number(settings.freePracticeHubSets ?? 2);
        if (setNum > freeSets) {
          return blockRequest(req, res, phase, "practice_hub_locked");
        }
        return next();
      }

      // 2b. Recent Actual Tests (book=2026 or recent) — check full test quota FIRST
      const isRecent = book === "2026" || book.includes("recent");
      if (isRecent) {
        const freeRecent = Number(settings.freeRecentTestsCount ?? 2);
        if (testNo > freeRecent) {
          return blockRequest(req, res, phase, "recent_test_locked");
        }
      }

      // 2c. Part-by-Part drill (?part=1..4 or ?task=1..2) -> respects exact Admin freePartsPerTest
      if (partParam) {
        const freeParts = Number(settings.freePartsPerTest ?? 1);
        const partMatch = partParam.match(/(\d+)/);
        const partNum = partMatch ? parseInt(partMatch[1], 10) : 1;
        if (freeParts <= 0 || partNum > freeParts) {
          return blockRequest(req, res, phase, "part_practice_locked");
        }
        return next();
      }

      // 2d. Question-Type section drill (?section=1-5, ?section=6-13) -> respects exact Admin freeQuestionTypesPerTest
      if (sectionParam) {
        const freeQTypes = Number(settings.freeQuestionTypesPerTest ?? 0);
        if (freeQTypes <= 0) {
          return blockRequest(req, res, phase, "question_type_locked");
        }
        const startQMatch = sectionParam.match(/^(\d+)/);
        const startQ = startQMatch ? parseInt(startQMatch[1], 10) : 1;
        // 1st question type starts at Q1; each extra allowed Q-type covers ~5 questions on average
        const maxAllowedStartQ = freeQTypes === 1 ? 1 : (freeQTypes * 5);
        if (startQ > maxAllowedStartQ) {
          return blockRequest(req, res, phase, "question_type_locked");
        }
        return next();
      }

      if (isRecent) return next();

      // 2e. Full Cambridge Books 12-21: Always free if cambridgeAlwaysFree is true
      if (settings.cambridgeAlwaysFree !== false) {
        return next();
      }
      return blockRequest(req, res, phase, "cambridge_locked");
    }

    // 3. Practice Hub Question-Type Runners & JSON Data APIs
    if (
      p === "/reading-practice" ||
      p === "/listening-practice" ||
      p === "/writing-practice" ||
      p === "/api/pracdatareading" ||
      p === "/api/pracdatalistening" ||
      p === "/api/pracdatawriting"
    ) {
      const rawPrac = String(q.pracNumber || q.set || q.practiceSet || "1").trim();
      const numMatch = rawPrac.match(/(\d+)/);
      const setNum = numMatch ? parseInt(numMatch[1], 10) : 1;
      const freeSets = Number(settings.freePracticeHubSets ?? 2);
      if (setNum > freeSets) {
        return blockRequest(req, res, phase, "practice_hub_locked");
      }
      return next();
    }

    // 4. Direct JSON Data APIs for Recent Tests (prevent scraping locked test JSON)
    const apiDataMatch = p.match(/^\/api\/(?:cambridge-reading-v2|cambridge-listening-v2|cambridge-writing-test-data)\/([^/]+)\/(\d+)\/?$/i);
    if (apiDataMatch) {
      const book = String(apiDataMatch[1] || "").trim().toLowerCase();
      const testNo = parseInt(apiDataMatch[2], 10) || 1;
      const isRecent = book === "2026" || book.includes("recent");
      if (isRecent) {
        const freeRecent = Number(settings.freeRecentTestsCount ?? 2);
        if (testNo > freeRecent) {
          return blockRequest(req, res, phase, "recent_test_locked");
        }
      } else if (settings.cambridgeAlwaysFree === false) {
        return blockRequest(req, res, phase, "cambridge_locked");
      }
      return next();
    }

    // 5. Speaking Mock Tests (/speaking-test & /speaking-practice)
    if (p === "/speaking-test" || p === "/speaking-practice") {
      const idNum = parseInt(String(q.id || "1"), 10) || 1;
      const freeSpeaking = Number(settings.freeSpeakingTestsCount ?? 1);
      if (idNum > freeSpeaking) {
        return blockRequest(req, res, phase, "speaking_locked");
      }
      if (q.part) {
        const partNum = parseInt(String(q.part), 10) || 1;
        const freeSpParts = Number(settings.freeSpeakingPartsCount ?? 1);
        if (partNum > freeSpParts) {
          return blockRequest(req, res, phase, "speaking_part_locked");
        }
      }
      return next();
    }

    return next();
  } catch (err) {
    console.error("[phaseGuard] Guard error:", err.message);
    return next(); // Fail-open only on unexpected DB outage so site never crashes
  }
}

module.exports = {
  getLiveSettings,
  invalidateSettingsCache,
  getVerifiedUserAccess,
  enforceDirectUrlPhaseGuard
};
