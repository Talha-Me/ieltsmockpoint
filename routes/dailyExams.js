const express = require("express");
const router = express.Router();
const DailyExamEvent = require("../models/DailyExamEvent");
const DailyExamSubmission = require("../models/DailyExamSubmission");
const DailyExamStart = require("../models/DailyExamStart");
const SystemSettings = require("../models/SystemSettings");
const Account = require("../models/Account");
const StudentTestRecord = require("../models/StudentTestRecord");
const {
  ensureDailyEventsWindow,
  getAssembledDailyExam,
  gradeDailyAnswers
} = require("../utils/dailyExamAssembler");

const TRACK_CONFIG = [
  {
    track: "academic-reading",
    label: "Academic Reading",
    shortLabel: "Academic R",
    badge: "Academic",
    skill: "reading",
    durationMinutes: 60,
    totalQuestions: 40,
    description: "40 questions across 3 freshly paired 2026 Academic passages with evidence highlights & trap review."
  },
  {
    track: "academic-listening",
    label: "Academic Listening",
    shortLabel: "Academic L",
    badge: "Academic",
    skill: "listening",
    durationMinutes: 35,
    totalQuestions: 40,
    description: "40 questions across 4 recordings with studio audio, audioscripts, and instant band evaluation."
  },
  {
    track: "gt-reading",
    label: "General Training Reading",
    shortLabel: "GT Reading",
    badge: "General Training",
    skill: "reading",
    durationMinutes: 60,
    totalQuestions: 40,
    description: "40 questions across Sections 1, 2 & 3 covering everyday, workplace, and general passages."
  },
  {
    track: "gt-listening",
    label: "General Training Listening",
    shortLabel: "GT Listening",
    badge: "General Training",
    skill: "listening",
    durationMinutes: 35,
    totalQuestions: 40,
    description: "40 questions across 4 IELTS Listening sections tuned for General Training candidates."
  }
];

const VALID_TRACKS = new Set(TRACK_CONFIG.map((t) => t.track));
const LB_CACHE_TTL_MS = 30 * 1000;
const lbCache = new Map();

function getUtcDateKey(offsetDays = 0, now = new Date()) {
  const d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + offsetDays));
  return d.toISOString().slice(0, 10);
}

function getNextUtcMidnightIso(now = new Date()) {
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 1, 0, 0, 0)).toISOString();
}

function formatUtcDateShort(dateKey) {
  const [y, m, d] = dateKey.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  const mon = dt.toLocaleString("en-US", { month: "short", timeZone: "UTC" });
  const day = dt.getUTCDate();
  const wk = dt.toLocaleString("en-US", { weekday: "short", timeZone: "UTC" });
  return { shortDate: `${mon} ${day}`, weekday: wk };
}

function formatUtcDateFull(dateKey) {
  const [y, m, d] = dateKey.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return dt.toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC"
  }) + " (UTC)";
}

function getSignedInUser(req) {
  const sess = (req.session && (req.session.user || req.session.candidate)) || null;
  if (!sess || !sess.email) return null;
  const email = String(sess.email).toLowerCase().trim();
  if (!email || email === "guest@ieltsmockpoint.com") return null;
  return {
    email,
    name: sess.name || sess.username || email.split("@")[0]
  };
}

function sanitizeDisplayName(name) {
  const clean = String(name || "").trim();
  if (!clean) return "Candidate";
  if (clean.includes("@")) {
    const local = clean.split("@")[0];
    return local.length > 2 ? local.slice(0, 2) + "***" : local + "***";
  }
  return clean.slice(0, 32);
}

function formatDuration(seconds) {
  const s = Math.max(0, Math.round(Number(seconds) || 0));
  const mins = Math.floor(s / 60);
  const rem = s % 60;
  return `${String(mins).padStart(2, "0")}m ${String(rem).padStart(2, "0")}s`;
}

function isAllowedDailyDate(dateKey, now = new Date()) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(dateKey || ""))) return false;
  const oldestAllowed = getUtcDateKey(-7, now);
  const todayKey = getUtcDateKey(0, now);
  return dateKey >= oldestAllowed && dateKey <= todayKey;
}

async function getDailyPhaseState(req, signedUser) {
  const settings = (await SystemSettings.findOne({ key: "global_config" }).lean()) || {};
  const phase = Number(settings.currentPhase) || 1;
  const freeTracksCount = settings.freeFullMocksCount !== undefined
    ? Number(settings.freeFullMocksCount)
    : (settings.freeAcademicMocksCount !== undefined ? Number(settings.freeAcademicMocksCount) : 1);

  let isPremium = false;
  const sess = (req.session && (req.session.user || req.session.candidate || req.session.account)) || null;
  if (sess && (sess.isPremium || sess.role === "admin" || sess.plan === "premium")) {
    isPremium = true;
  } else if (signedUser && signedUser.email) {
    try {
      const acc = await Account.findOne({ email: signedUser.email }).select("isPremium plan role").lean();
      if (acc && (acc.isPremium || acc.role === "admin" || acc.plan === "premium")) {
        isPremium = true;
      }
    } catch (_) {}
  }

  return {
    phase,
    freeTracksCount: Math.max(0, freeTracksCount),
    isSignedIn: Boolean(signedUser),
    isPremium
  };
}

function getDailyTrackGate({ phase, freeTracksCount, trackIndex, isToday, isSignedIn, isPremium }) {
  if (phase === 1) return { locked: false, reason: null };
  if (phase === 2) {
    if (isSignedIn) return { locked: false, reason: null };
    if (!isToday || trackIndex >= freeTracksCount) {
      return {
        locked: true,
        reason: "login",
        status: 401,
        message: "Please sign in with your free candidate account to unlock all Daily Exams & 7-Day Archive."
      };
    }
    return { locked: false, reason: null };
  }
  if (phase === 3) {
    if (isPremium) return { locked: false, reason: null };
    if (!isToday || trackIndex >= freeTracksCount) {
      return {
        locked: true,
        reason: "premium",
        status: 403,
        message: "Upgrade to IELTS Mockpoint VIP Pass to unlock all 4 Daily Exam tracks & the 7-Day Archive."
      };
    }
    return { locked: false, reason: null };
  }
  return { locked: false, reason: null };
}

async function syncDailyAttemptToDashboard({ signedUser, cfg, dateKey, isOfficial, graded, userAnswers, now }) {
  if (!signedUser || !signedUser.email || !cfg) return null;
  try {
    const skill = cfg.skill; // "reading" | "listening"
    const testId = isOfficial
      ? `daily-${dateKey}-${cfg.track}`
      : `daily-${dateKey}-${cfg.track}-practice`;
    const testType = isOfficial ? "Daily Exam" : "Daily Exam Practice";
    const title = `${isOfficial ? "Daily Exam" : "Daily Exam Practice"} · ${cfg.label} (${dateKey})`;

    const updateDoc = {
      userEmail: signedUser.email,
      status: "completed",
      testType,
      module: skill,
      testId,
      title,
      totalQuestions: graded.totalQuestions || 40,
      overallBand: Number(graded.band) || 0,
      lastSavedAt: now,
      completedAt: now,
      [`answers.${skill}`]: userAnswers || {},
      [`mistakes.${skill}`]: Array.isArray(graded.list) ? graded.list : []
    };

    if (skill === "reading") {
      updateDoc.readingScore = Number(graded.score) || 0;
      updateDoc.readingBand = Number(graded.band) || 0;
    } else {
      updateDoc.listeningScore = Number(graded.score) || 0;
      updateDoc.listeningBand = Number(graded.band) || 0;
    }

    const saved = await StudentTestRecord.findOneAndUpdate(
      { userEmail: signedUser.email, testId },
      { $set: updateDoc },
      { upsert: true, new: true }
    );
    return saved ? saved._id : null;
  } catch (err) {
    console.warn("Daily Exam StudentTestRecord sync warning:", err.message);
    return null;
  }
}

router.get("/api/daily-exams/overview", async (req, res) => {
  try {
    res.set("Cache-Control", "no-store");
    const now = new Date();
    const utcDateKey = getUtcDateKey(0, now);
    const utcDateLabel = formatUtcDateFull(utcDateKey);
    const closesAtIso = getNextUtcMidnightIso(now);

    const recentDateKeys = [];
    for (let i = 1; i <= 7; i++) {
      recentDateKeys.push(getUtcDateKey(-i, now));
    }
    const allDateKeys = [utcDateKey, ...recentDateKeys];

    await ensureDailyEventsWindow(allDateKeys);

    const [events, participantAgg] = await Promise.all([
      DailyExamEvent.find({ dateKey: { $in: allDateKeys } })
        .select("dateKey track title subtitle totalQuestions timeLimitSeconds status")
        .lean(),
      DailyExamSubmission.aggregate([
        { $match: { dateKey: utcDateKey, attemptType: "official" } },
        { $group: { _id: "$track", count: { $sum: 1 } } }
      ])
    ]);

    const eventMap = new Map();
    events.forEach((ev) => {
      eventMap.set(`${ev.dateKey}::${ev.track}`, ev);
    });

    const participantMap = new Map();
    participantAgg.forEach((row) => {
      participantMap.set(row._id, row.count);
    });

    const signedUser = getSignedInUser(req);
    const phaseState = await getDailyPhaseState(req, signedUser);
    const userAttemptMap = new Map();
    if (signedUser) {
      const userSubs = await DailyExamSubmission.find({
        dateKey: utcDateKey,
        userEmail: signedUser.email,
        attemptType: "official"
      })
        .select("track score totalQuestions band durationSeconds submittedAt")
        .lean();
      userSubs.forEach((s) => userAttemptMap.set(s.track, s));
    }

    const recent7DaysMeta = recentDateKeys.map((dk) => {
      const fmt = formatUtcDateShort(dk);
      return { dateKey: dk, shortDate: fmt.shortDate, weekday: fmt.weekday };
    });

    const tracks = TRACK_CONFIG.map((cfg, idx) => {
      const todayEv = eventMap.get(`${utcDateKey}::${cfg.track}`);
      const myAttempt = userAttemptMap.get(cfg.track) || null;
      const todayGate = getDailyTrackGate({ ...phaseState, trackIndex: idx, isToday: true });
      const archiveGate = getDailyTrackGate({ ...phaseState, trackIndex: idx, isToday: false });
      return {
        ...cfg,
        dateKey: utcDateKey,
        examTitle: (todayEv && todayEv.title) || `Today's ${cfg.label} Test`,
        status: (todayEv && todayEv.status) || "ready",
        participantsCount: participantMap.get(cfg.track) || 0,
        isLockedToday: todayGate.locked,
        isArchiveLocked: archiveGate.locked,
        userAttempt: myAttempt
          ? {
              score: myAttempt.score,
              totalQuestions: myAttempt.totalQuestions,
              band: myAttempt.band,
              durationSeconds: myAttempt.durationSeconds,
              durationFormatted: formatDuration(myAttempt.durationSeconds)
            }
          : null,
        recentDays: recent7DaysMeta.map((d) => {
          const ev = eventMap.get(`${d.dateKey}::${cfg.track}`);
          return {
            ...d,
            status: (ev && ev.status) || "ready"
          };
        })
      };
    });

    res.json({
      success: true,
      serverNowIso: now.toISOString(),
      utcDateKey,
      utcDateLabel,
      closesAtIso,
      isSignedIn: Boolean(signedUser),
      phaseAccess: phaseState,
      tracks
    });
  } catch (err) {
    console.error("Daily exam overview error:", err);
    res.status(500).json({ success: false, message: "Failed to load daily exams overview." });
  }
});

router.get("/api/daily-exams/exam", async (req, res) => {
  try {
    res.set("Cache-Control", "no-store");
    const now = new Date();
    const todayUtc = getUtcDateKey(0, now);
    const track = String(req.query.track || "").trim();
    const dateKey = String(req.query.date || todayUtc).trim();
    const requestedMode = String(req.query.mode || "").trim().toLowerCase();

    if (!VALID_TRACKS.has(track)) {
      return res.status(400).json({ success: false, message: "Invalid daily exam track." });
    }
    if (!isAllowedDailyDate(dateKey, now)) {
      return res.status(400).json({ success: false, message: "Daily exam date is outside the active 7-day window." });
    }

    const isToday = dateKey === todayUtc;
    const isOfficialRequested = isToday && requestedMode !== "practice";
    const signedUser = getSignedInUser(req);
    const phaseState = await getDailyPhaseState(req, signedUser);
    const trackIndex = TRACK_CONFIG.findIndex((t) => t.track === track);
    const gate = getDailyTrackGate({ ...phaseState, trackIndex, isToday });

    if (gate.locked) {
      return res.status(gate.status || 403).json({
        success: false,
        requireLogin: gate.reason === "login",
        requirePremium: gate.reason === "premium",
        phase: phaseState.phase,
        message: gate.message
      });
    }

    if (isOfficialRequested && !signedUser) {
      return res.status(401).json({
        success: false,
        requireLogin: true,
        message: "Please sign in with your free account to take today's official Daily Exam and appear on the leaderboard."
      });
    }

    const cfg = TRACK_CONFIG.find((t) => t.track === track);
    const timeLimitSeconds = (cfg ? cfg.durationMinutes : 60) * 60;

    let previousAttempt = null;
    if (signedUser && isToday) {
      const sub = await DailyExamSubmission.findOne({
        dateKey,
        track,
        userEmail: signedUser.email,
        attemptType: "official"
      })
        .select("score totalQuestions band durationSeconds submittedAt")
        .lean();
      if (sub) {
        previousAttempt = {
          score: sub.score,
          totalQuestions: sub.totalQuestions,
          band: sub.band,
          durationSeconds: sub.durationSeconds,
          durationFormatted: formatDuration(sub.durationSeconds)
        };
      }
    }

    let officialStartedAtIso = null;
    let attemptMode = "practice";

    if (isOfficialRequested && !previousAttempt && signedUser) {
      attemptMode = "official";
      const startDoc = await DailyExamStart.findOneAndUpdate(
        { dateKey, track, userEmail: signedUser.email },
        { $setOnInsert: { dateKey, track, userEmail: signedUser.email, startedAt: now } },
        { upsert: true, new: true }
      ).lean();
      officialStartedAtIso = startDoc && startDoc.startedAt ? new Date(startDoc.startedAt).toISOString() : now.toISOString();
    } else if (previousAttempt) {
      attemptMode = "practice";
    }

    const assembled = await getAssembledDailyExam(dateKey, track);

    res.json({
      success: true,
      data: assembled,
      meta: {
        track,
        trackLabel: cfg ? cfg.label : track,
        dateKey,
        isToday,
        attemptMode,
        alreadyAttemptedOfficial: Boolean(previousAttempt),
        previousAttempt,
        officialStartedAtIso,
        serverNowIso: now.toISOString(),
        timeLimitSeconds
      }
    });
  } catch (err) {
    console.error("Daily exam fetch error:", err);
    res.status(500).json({ success: false, message: "Failed to assemble daily exam." });
  }
});

router.post("/api/daily-exams/submit", async (req, res) => {
  try {
    const signedUser = getSignedInUser(req);
    if (!signedUser) {
      return res.status(401).json({
        success: false,
        requireLogin: true,
        message: "Sign in required — guest attempts are not recorded on Daily Exam leaderboards."
      });
    }

    const now = new Date();
    const todayUtc = getUtcDateKey(0, now);
    const track = String(req.body.track || "").trim();
    const dateKey = String(req.body.dateKey || todayUtc).trim();
    const mode = String(req.body.mode || "official").trim().toLowerCase();
    const userAnswers = req.body.answers || {};
    const clientElapsed = Math.max(1, Math.round(Number(req.body.clientElapsedSeconds) || 0));

    if (!VALID_TRACKS.has(track)) {
      return res.status(400).json({ success: false, message: "Invalid daily exam track." });
    }
    if (!isAllowedDailyDate(dateKey, now)) {
      return res.status(400).json({ success: false, message: "Invalid daily exam date." });
    }

    const assembled = await getAssembledDailyExam(dateKey, track);
    const graded = gradeDailyAnswers(track, assembled.answers || {}, userAnswers);
    const cfg = TRACK_CONFIG.find((t) => t.track === track);
    const timeLimitSeconds = (cfg ? cfg.durationMinutes : 60) * 60;

    const isOfficialAttempt = dateKey === todayUtc && mode !== "practice";
    if (!isOfficialAttempt) {
      const recordId = await syncDailyAttemptToDashboard({
        signedUser,
        cfg,
        dateKey,
        isOfficial: false,
        graded,
        userAnswers,
        now
      });
      return res.json({
        success: true,
        ranked: false,
        recordId,
        score: graded.score,
        totalQuestions: graded.totalQuestions,
        band: graded.band,
        durationSeconds: clientElapsed,
        durationFormatted: formatDuration(clientElapsed),
        message: "Practice attempt completed and saved to your Dashboard (unranked)."
      });
    }

    const existingOfficial = await DailyExamSubmission.findOne({
      dateKey,
      track,
      userEmail: signedUser.email,
      attemptType: "official"
    }).lean();

    if (existingOfficial) {
      return res.json({
        success: true,
        ranked: false,
        alreadyAttemptedOfficial: true,
        score: graded.score,
        totalQuestions: graded.totalQuestions,
        band: graded.band,
        officialAttempt: {
          score: existingOfficial.score,
          band: existingOfficial.band,
          durationFormatted: formatDuration(existingOfficial.durationSeconds)
        },
        message: "You already recorded today's official ranked attempt for this track."
      });
    }

    const startDoc = await DailyExamStart.findOne({
      dateKey,
      track,
      userEmail: signedUser.email
    }).lean();

    let durationSeconds = clientElapsed || 1;
    let startedAt = new Date(now.getTime() - durationSeconds * 1000);
    if (startDoc && startDoc.startedAt) {
      startedAt = new Date(startDoc.startedAt);
      const serverElapsed = Math.round((now.getTime() - startedAt.getTime()) / 1000);
      durationSeconds = Math.max(1, Math.min(timeLimitSeconds + 300, serverElapsed));
    }

    try {
      await DailyExamSubmission.create({
        dateKey,
        track,
        userEmail: signedUser.email,
        displayName: sanitizeDisplayName(signedUser.name),
        attemptType: "official",
        score: graded.score,
        totalQuestions: graded.totalQuestions,
        band: graded.band,
        durationSeconds,
        startedAt,
        submittedAt: now
      });
    } catch (dupErr) {
      if (dupErr && dupErr.code === 11000) {
        return res.json({
          success: true,
          ranked: false,
          alreadyAttemptedOfficial: true,
          score: graded.score,
          totalQuestions: graded.totalQuestions,
          band: graded.band,
          message: "Today's official attempt was already recorded."
        });
      }
      throw dupErr;
    }

    await DailyExamStart.deleteOne({ dateKey, track, userEmail: signedUser.email }).catch(() => {});
    lbCache.clear();

    const recordId = await syncDailyAttemptToDashboard({
      signedUser,
      cfg,
      dateKey,
      isOfficial: true,
      graded,
      userAnswers,
      now
    });

    const [higherCount, totalParticipants] = await Promise.all([
      DailyExamSubmission.countDocuments({
        dateKey,
        track,
        attemptType: "official",
        $or: [
          { score: { $gt: graded.score } },
          { score: graded.score, durationSeconds: { $lt: durationSeconds } },
          { score: graded.score, durationSeconds, submittedAt: { $lt: now } }
        ]
      }),
      DailyExamSubmission.countDocuments({ dateKey, track, attemptType: "official" })
    ]);

    res.json({
      success: true,
      ranked: true,
      recordId,
      score: graded.score,
      totalQuestions: graded.totalQuestions,
      band: graded.band,
      durationSeconds,
      durationFormatted: formatDuration(durationSeconds),
      rank: higherCount + 1,
      totalParticipants
    });
  } catch (err) {
    console.error("Daily exam submit error:", err);
    res.status(500).json({ success: false, message: "Failed to submit daily exam." });
  }
});

router.get("/api/daily-exams/leaderboard", async (req, res) => {
  try {
    const now = new Date();
    const period = ["today", "weekly", "monthly", "all-time"].includes(req.query.period)
      ? req.query.period
      : "today";
    const track = VALID_TRACKS.has(req.query.track) ? req.query.track : "all";
    const utcDateKey = getUtcDateKey(0, now);

    const cacheKey = `${utcDateKey}::${period}::${track}`;
    const cachedEntry = lbCache.get(cacheKey);
    const signedUser = getSignedInUser(req);

    if (cachedEntry && Date.now() - cachedEntry.ts < LB_CACHE_TTL_MS && !signedUser) {
      return res.json(cachedEntry.payload);
    }

    const matchStage = { attemptType: "official" };
    if (track !== "all") matchStage.track = track;

    if (period === "today") {
      matchStage.dateKey = utcDateKey;
    } else if (period === "weekly") {
      matchStage.dateKey = { $gte: getUtcDateKey(-6, now), $lte: utcDateKey };
    } else if (period === "monthly") {
      matchStage.dateKey = { $gte: getUtcDateKey(-29, now), $lte: utcDateKey };
    }

    let entries = [];
    let totalParticipants = 0;

    if (period === "today") {
      const [rows, totalCount] = await Promise.all([
        DailyExamSubmission.find(matchStage)
          .sort({ score: -1, durationSeconds: 1, submittedAt: 1 })
          .limit(50)
          .select("track displayName userEmail score totalQuestions band durationSeconds submittedAt")
          .lean(),
        DailyExamSubmission.countDocuments(matchStage)
      ]);
      totalParticipants = totalCount;
      entries = rows.map((r, idx) => ({
        rank: idx + 1,
        isCurrentUser: Boolean(signedUser && r.userEmail === signedUser.email),
        displayName: sanitizeDisplayName(r.displayName),
        track: r.track,
        trackLabel: (TRACK_CONFIG.find((t) => t.track === r.track) || {}).shortLabel || r.track,
        score: r.score,
        totalQuestions: r.totalQuestions || 40,
        band: Number(r.band || 0).toFixed(1),
        durationSeconds: r.durationSeconds,
        durationFormatted: formatDuration(r.durationSeconds),
        examsCount: 1
      }));
    } else {
      const [aggRows, countRows] = await Promise.all([
        DailyExamSubmission.aggregate([
          { $match: matchStage },
          {
            $group: {
              _id: "$userEmail",
              displayName: { $last: "$displayName" },
              totalPoints: { $sum: "$score" },
              examsCount: { $sum: 1 },
              avgBand: { $avg: "$band" },
              avgDuration: { $avg: "$durationSeconds" },
              bestScore: { $max: "$score" }
            }
          },
          { $sort: { totalPoints: -1, examsCount: -1, avgDuration: 1 } },
          { $limit: 50 }
        ]),
        DailyExamSubmission.distinct("userEmail", matchStage)
      ]);
      totalParticipants = countRows.length;
      entries = aggRows.map((r, idx) => ({
        rank: idx + 1,
        isCurrentUser: Boolean(signedUser && r._id === signedUser.email),
        displayName: sanitizeDisplayName(r.displayName),
        track,
        trackLabel:
          track === "all"
            ? `${r.examsCount} ${r.examsCount === 1 ? "exam" : "exams"}`
            : ((TRACK_CONFIG.find((t) => t.track === track) || {}).shortLabel || track) + ` (${r.examsCount}x)`,
        score: r.totalPoints,
        totalQuestions: r.examsCount * 40,
        band: (Math.round((r.avgBand || 0) * 2) / 2).toFixed(1),
        durationSeconds: Math.round(r.avgDuration || 0),
        durationFormatted: formatDuration(r.avgDuration || 0),
        examsCount: r.examsCount
      }));
    }

    const payload = {
      success: true,
      utcDateKey,
      period,
      track,
      totalParticipants,
      entries
    };

    if (!signedUser) {
      lbCache.set(cacheKey, { ts: Date.now(), payload });
    }

    res.json(payload);
  } catch (err) {
    console.error("Daily exam leaderboard error:", err);
    res.status(500).json({ success: false, message: "Failed to load leaderboard." });
  }
});

module.exports = router;
