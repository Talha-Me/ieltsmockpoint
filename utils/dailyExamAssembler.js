const crypto = require("crypto");
const mongoose = require("mongoose");
const DailyExamEvent = require("../models/DailyExamEvent");

// Short in-memory cache so assembled daily exams aren't rebuilt on every request
const assembledCache = new Map();
const ASSEMBLED_CACHE_TTL_MS = 10 * 60 * 1000;
const ensuredDatesCache = new Map();
const ENSURED_CACHE_TTL_MS = 5 * 60 * 1000;

function seededRng(seedStr) {
  let h = crypto.createHash("sha256").update(String(seedStr)).digest();
  let idx = 0;
  return function nextFloat() {
    if (idx + 4 > h.length) {
      h = crypto.createHash("sha256").update(h).digest();
      idx = 0;
    }
    const val = h.readUInt32BE(idx);
    idx += 4;
    return val / 0xffffffff;
  };
}

function shuffleWithRng(arr, rng) {
  const copy = arr.slice();
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = copy[i];
    copy[i] = copy[j];
    copy[j] = tmp;
  }
  return copy;
}

function shiftUtcDateKey(dateKey, offsetDays) {
  const [y, m, d] = String(dateKey).split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + offsetDays));
  return dt.toISOString().slice(0, 10);
}

async function getPreviousDaySourceKeys(dateKey, track) {
  const prevDateKey = shiftUtcDateKey(dateKey, -1);
  const prevEv = await DailyExamEvent.findOne({ dateKey: prevDateKey, track })
    .select("sources")
    .lean();
  const used = new Set();
  if (prevEv && Array.isArray(prevEv.sources)) {
    prevEv.sources.forEach((s) => {
      if (s && s.book !== undefined && s.testNo !== undefined) {
        used.add(`${s.book}::${s.testNo}`);
      }
    });
  }
  return used;
}

function getGroupQuestionIdsServer(g) {
  if (!g || typeof g !== "object") return [];
  if (Array.isArray(g.questionIds) && g.questionIds.length) return g.questionIds.map(Number).filter(Boolean);
  if (Array.isArray(g.ids) && g.ids.length) return g.ids.map(Number).filter(Boolean);

  const ids = [];
  const sourceList = g.items || g.questions || [];
  if (Array.isArray(sourceList)) {
    sourceList.forEach((it) => {
      if (!it || typeof it !== "object") return;
      if (Array.isArray(it.ids)) {
        it.ids.forEach((id) => { if (Number(id)) ids.push(Number(id)); });
      } else {
        const val = it.id || it.questionNumber || it.qNo;
        if (Number(val)) ids.push(Number(val));
        if (Number(it.pairId)) ids.push(Number(it.pairId));
      }
    });
  }
  (g.features || []).forEach((f) => {
    const val = f && (f.id || f.questionNumber || f.qNo);
    if (Number(val)) ids.push(Number(val));
  });
  (g.statements || []).forEach((st) => {
    const val = st && (st.id || st.questionNumber || st.qNo);
    if (Number(val)) ids.push(Number(val));
  });
  (g.paragraphsMap || []).forEach((pm) => {
    const val = pm && (pm.id || pm.questionNumber || pm.qNo);
    if (Number(val)) ids.push(Number(val));
  });

  const scanText = (txt) => {
    const matches = String(txt || "").match(/\[(?:blank|drop):(\d+)\]/g) || [];
    matches.forEach((m) => {
      const n = Number(m.replace(/\D/g, ""));
      if (n) ids.push(n);
    });
  };

  (g.sentences || []).forEach(scanText);
  (g.steps || []).forEach(scanText);
  (g.paragraphs || []).forEach(scanText);
  (g.sections || []).forEach((sec) => {
    (sec && sec.points ? sec.points : []).forEach(scanText);
  });
  if (g.tableData && Array.isArray(g.tableData.rows)) {
    g.tableData.rows.forEach((row) => {
      (Array.isArray(row) ? row : []).forEach(scanText);
    });
  }
  if (ids.length === 0 && g.title) {
    const m = String(g.title).match(/(\d+)\s*[–—-]\s*(\d+)/);
    if (m) {
      for (let i = Number(m[1]); i <= Number(m[2]); i++) ids.push(i);
    }
  }
  return Array.from(new Set(ids)).sort((a, b) => a - b);
}

function getReadingPartQCount(doc, partNum) {
  const groups = (doc.questionGroups || []).filter(
    (g) => (Number(g.part) || Number(g.passage) || 1) === partNum
  );
  const qSet = new Set();
  groups.forEach((g) => getGroupQuestionIdsServer(g).forEach((id) => qSet.add(id)));
  return Array.from(qSet).sort((a, b) => a - b);
}

function remapTextPlaceholders(str, qMap) {
  if (typeof str !== "string") return str;
  return str.replace(/\[(blank|drop):(\d+)\]/g, (full, kind, rawNum) => {
    const mapped = qMap.get(Number(rawNum));
    return mapped ? `[${kind}:${mapped}]` : full;
  });
}

function remapReadingGroup(origGroup, qMap, targetPartNum, groupNumberVal) {
  const g = JSON.parse(JSON.stringify(origGroup));
  g.part = targetPartNum;
  if ("passage" in g) g.passage = targetPartNum;
  g.groupNumber = groupNumberVal;

  const mapId = (v) => {
    const n = Number(v);
    return qMap.has(n) ? qMap.get(n) : v;
  };

  if (Array.isArray(g.questionIds)) g.questionIds = g.questionIds.map(mapId);
  if (Array.isArray(g.ids)) g.ids = g.ids.map(mapId);

  ["items", "questions", "features", "statements", "paragraphsMap"].forEach((arrKey) => {
    if (!Array.isArray(g[arrKey])) return;
    g[arrKey].forEach((entry) => {
      if (!entry || typeof entry !== "object") return;
      if (Array.isArray(entry.ids)) entry.ids = entry.ids.map(mapId);
      if (entry.id !== undefined) entry.id = mapId(entry.id);
      if (entry.questionNumber !== undefined) entry.questionNumber = mapId(entry.questionNumber);
      if (entry.qNo !== undefined) entry.qNo = mapId(entry.qNo);
      if (entry.pairId !== undefined) entry.pairId = mapId(entry.pairId);
    });
  });

  if (Array.isArray(g.sentences)) g.sentences = g.sentences.map((s) => remapTextPlaceholders(s, qMap));
  if (Array.isArray(g.steps)) g.steps = g.steps.map((s) => remapTextPlaceholders(s, qMap));
  if (Array.isArray(g.paragraphs)) g.paragraphs = g.paragraphs.map((s) => remapTextPlaceholders(s, qMap));
  if (Array.isArray(g.sections)) {
    g.sections.forEach((sec) => {
      if (sec && Array.isArray(sec.points)) {
        sec.points = sec.points.map((p) => remapTextPlaceholders(p, qMap));
      }
    });
  }
  if (g.tableData && Array.isArray(g.tableData.rows)) {
    g.tableData.rows = g.tableData.rows.map((row) =>
      Array.isArray(row) ? row.map((cell) => remapTextPlaceholders(cell, qMap)) : row
    );
  }

  const newIds = getGroupQuestionIdsServer(g);
  if (newIds.length >= 2 && typeof g.title === "string") {
    g.title = `Questions ${newIds[0]}–${newIds[newIds.length - 1]}`;
  } else if (newIds.length === 1 && typeof g.title === "string") {
    g.title = `Question ${newIds[0]}`;
  }

  return g;
}

function buildMixedReadingDoc(sources, docsByKey, dateKey, track) {
  const isGT = track === "gt-reading";
  const passages = [];
  const questionGroups = [];
  const answers = {};
  const evidenceHighlights = {};
  const answerExplanations = {};
  const explanations = {};
  const traps = {};

  let nextQ = 1;
  let nextGroupNum = 1;

  for (let pIdx = 0; pIdx < 3; pIdx++) {
    const targetPart = pIdx + 1;
    const src = sources[pIdx];
    const srcDoc = docsByKey.get(`${src.book}::${src.testNo}`);
    if (!srcDoc) throw new Error(`Missing source reading doc ${src.book}::${src.testNo}`);

    const rawPassage =
      (srcDoc.passages || []).find((p) => Number(p.part) === Number(src.part)) ||
      (srcDoc.passages || [])[src.part - 1];
    if (!rawPassage) throw new Error(`Missing passage part ${src.part}`);

    const clonedPassage = JSON.parse(JSON.stringify(rawPassage));
    clonedPassage.part = targetPart;
    passages.push(clonedPassage);

    const partGroups = (srcDoc.questionGroups || []).filter(
      (g) => (Number(g.part) || Number(g.passage) || 1) === Number(src.part)
    );
    const oldQList = getReadingPartQCount(srcDoc, Number(src.part));
    const qMap = new Map();
    oldQList.forEach((oldQ) => {
      qMap.set(oldQ, nextQ++);
    });

    partGroups.forEach((g) => {
      questionGroups.push(remapReadingGroup(g, qMap, targetPart, nextGroupNum++));
    });

    qMap.forEach((newQ, oldQ) => {
      const oKey = String(oldQ);
      const nKey = String(newQ);
      if (srcDoc.answers && (srcDoc.answers[oKey] !== undefined || srcDoc.answers[oldQ] !== undefined)) {
        answers[nKey] = srcDoc.answers[oKey] !== undefined ? srcDoc.answers[oKey] : srcDoc.answers[oldQ];
      }
      if (srcDoc.evidenceHighlights && (srcDoc.evidenceHighlights[oKey] || srcDoc.evidenceHighlights[oldQ])) {
        const rawEv = srcDoc.evidenceHighlights[oKey] || srcDoc.evidenceHighlights[oldQ];
        const clonedEv = JSON.parse(JSON.stringify(rawEv));
        if (clonedEv && typeof clonedEv === "object") clonedEv.part = targetPart;
        evidenceHighlights[nKey] = clonedEv;
      }
      if (srcDoc.answerExplanations && (srcDoc.answerExplanations[oKey] || srcDoc.answerExplanations[oldQ])) {
        answerExplanations[nKey] = srcDoc.answerExplanations[oKey] || srcDoc.answerExplanations[oldQ];
      }
      if (srcDoc.explanations && (srcDoc.explanations[oKey] || srcDoc.explanations[oldQ])) {
        explanations[nKey] = srcDoc.explanations[oKey] || srcDoc.explanations[oldQ];
      }
      if (srcDoc.traps && (srcDoc.traps[oKey] || srcDoc.traps[oldQ])) {
        traps[nKey] = srcDoc.traps[oKey] || srcDoc.traps[oldQ];
      }
    });
  }

  return {
    book: isGT ? "gt-daily" : 2026,
    testNo: 0,
    dailyDateKey: dateKey,
    dailyTrack: track,
    isDailyExam: true,
    testType: isGT ? "GT" : "Academic",
    isGeneralTraining: isGT,
    title: `${isGT ? "Daily GT Reading" : "Daily Academic Reading"} (${dateKey} UTC)`,
    passages,
    questionGroups,
    answers,
    evidenceHighlights,
    answerExplanations,
    explanations,
    traps,
    dailySources: sources
  };
}

function buildListeningDocFromSources(sources, docsByKey, dateKey, track) {
  const isGT = track === "gt-listening";
  const partAudios = {};
  const transcripts = {};
  const questionGroups = [];
  const answers = {};
  const evidencePhrases = {};
  const detailedExplanations = {};
  const explanations = {};
  const traps = {};

  let firstAudioUrl = "";
  let nextGroupNum = 1;

  for (let p = 1; p <= 4; p++) {
    const src = sources[p - 1];
    const srcDoc = docsByKey.get(`${src.book}::${src.testNo}`);
    if (!srcDoc) throw new Error(`Missing listening source ${src.book}::${src.testNo}`);

    const srcPart = Number(src.part || p);
    const pAudio = (srcDoc.partAudios && srcDoc.partAudios[String(srcPart)]) || srcDoc.audioUrl || "";
    partAudios[String(p)] = pAudio;
    if (p === 1) firstAudioUrl = pAudio || srcDoc.audioUrl || "";

    if (srcDoc.transcripts && srcDoc.transcripts[String(srcPart)]) {
      transcripts[String(p)] = JSON.parse(JSON.stringify(srcDoc.transcripts[String(srcPart)]));
    }

    const partGroups = (srcDoc.questionGroups || []).filter((g) => Number(g.part) === srcPart);
    partGroups.forEach((g) => {
      const cg = JSON.parse(JSON.stringify(g));
      cg.groupNumber = nextGroupNum++;
      cg.audioUrl = pAudio || cg.audioUrl;
      questionGroups.push(cg);
    });

    const qStart = (p - 1) * 10 + 1;
    const qEnd = p * 10;
    for (let q = qStart; q <= qEnd; q++) {
      const k = String(q);
      if (srcDoc.answers && (srcDoc.answers[k] !== undefined || srcDoc.answers[q] !== undefined)) {
        answers[k] = srcDoc.answers[k] !== undefined ? srcDoc.answers[k] : srcDoc.answers[q];
      }
      if (srcDoc.evidencePhrases && (srcDoc.evidencePhrases[k] || srcDoc.evidencePhrases[q])) {
        evidencePhrases[k] = srcDoc.evidencePhrases[k] || srcDoc.evidencePhrases[q];
      }
      if (srcDoc.detailedExplanations && (srcDoc.detailedExplanations[k] || srcDoc.detailedExplanations[q])) {
        detailedExplanations[k] = srcDoc.detailedExplanations[k] || srcDoc.detailedExplanations[q];
      }
      if (srcDoc.explanations && (srcDoc.explanations[k] || srcDoc.explanations[q])) {
        explanations[k] = srcDoc.explanations[k] || srcDoc.explanations[q];
      }
      if (srcDoc.traps && (srcDoc.traps[k] || srcDoc.traps[q])) {
        traps[k] = srcDoc.traps[k] || srcDoc.traps[q];
      }
    }
  }

  return {
    book: isGT ? "gt-daily" : "ac-daily",
    testNo: 0,
    dailyDateKey: dateKey,
    dailyTrack: track,
    isDailyExam: true,
    testType: isGT ? "GT" : "Academic",
    isGeneralTraining: isGT,
    title: `${isGT ? "Daily GT Listening" : "Daily Academic Listening"} (${dateKey} UTC)`,
    audioUrl: firstAudioUrl,
    partAudios,
    transcripts,
    questionGroups,
    answers,
    evidencePhrases,
    detailedExplanations,
    explanations,
    traps,
    dailySources: sources
  };
}

function pickReading40Combo(pool, rng) {
  const s1 = shuffleWithRng(pool, rng);
  const s2 = shuffleWithRng(pool, rng);
  const s3 = shuffleWithRng(pool, rng);

  for (const d1 of s1) {
    const q1 = getReadingPartQCount(d1, 1).length;
    for (const d2 of s2) {
      if (d2.book === d1.book && d2.testNo === d1.testNo) continue;
      const q2 = getReadingPartQCount(d2, 2).length;
      for (const d3 of s3) {
        if ((d3.book === d1.book && d3.testNo === d1.testNo) || (d3.book === d2.book && d3.testNo === d2.testNo)) {
          continue;
        }
        const q3 = getReadingPartQCount(d3, 3).length;
        if (q1 + q2 + q3 === 40) {
          return {
            mode: "mixed",
            sources: [
              { collectionName: "cambridge_reading_v2", book: d1.book, testNo: d1.testNo, part: 1 },
              { collectionName: "cambridge_reading_v2", book: d2.book, testNo: d2.testNo, part: 2 },
              { collectionName: "cambridge_reading_v2", book: d3.book, testNo: d3.testNo, part: 3 }
            ]
          };
        }
      }
    }
  }
  return null;
}

async function selectReadingSourcesForDate(db, dateKey, track) {
  const isGT = track === "gt-reading";
  // Future-proof queries: automatically pick up 2026, 2027+ Recent tests and any gt-* books
  const filter = isGT
    ? { book: { $regex: /^gt-/i }, isPublished: { $ne: false } }
    : { book: { $gte: 2000 }, isPublished: { $ne: false } };

  const candidates = await db
    .collection("cambridge_reading_v2")
    .find(filter, { projection: { book: 1, testNo: 1, passages: 1, questionGroups: 1, answers: 1 } })
    .toArray();

  const valid = candidates.filter(
    (d) => (d.passages || []).length === 3 && Object.keys(d.answers || {}).length === 40
  );
  if (valid.length < 3) {
    throw new Error(`Not enough valid Reading docs for ${track}`);
  }

  const prevUsed = await getPreviousDaySourceKeys(dateKey, track);
  const freshPool = valid.filter((d) => !prevUsed.has(`${d.book}::${d.testNo}`));
  const rng = seededRng(`${dateKey}::${track}::v1`);

  // Try picking exclusively from tests NOT used yesterday first (zero back-to-back repeats)
  if (freshPool.length >= 3) {
    const freshPick = pickReading40Combo(freshPool, rng);
    if (freshPick) return freshPick;
  }

  const fullPick = pickReading40Combo(valid, rng);
  if (fullPick) return fullPick;

  const fallback = shuffleWithRng(freshPool.length ? freshPool : valid, rng)[0];
  return {
    mode: "full",
    sources: [1, 2, 3].map((part) => ({
      collectionName: "cambridge_reading_v2",
      book: fallback.book,
      testNo: fallback.testNo,
      part
    }))
  };
}

function hasDistinctPartAudios(doc) {
  return (
    doc &&
    doc.partAudios &&
    new Set([doc.partAudios["1"], doc.partAudios["2"], doc.partAudios["3"], doc.partAudios["4"]].filter(Boolean)).size === 4
  );
}

async function selectListeningSourcesForDate(db, dateKey, track) {
  const isGT = track === "gt-listening";
  const rng = seededRng(`${dateKey}::${track}::v1`);
  const prevUsed = await getPreviousDaySourceKeys(dateKey, track);

  if (!isGT) {
    // Future-proof queries: auto-include book >= 2000 (Recent 2026, 2027+) & Cambridge 12..1999
    const allAc = await db
      .collection("cambridge_listening_v2")
      .find({ book: { $gte: 12 }, isPublished: { $ne: false } }, { projection: { book: 1, testNo: 1, partAudios: 1, answers: 1 } })
      .toArray();

    const validAc = allAc.filter((d) => Object.keys(d.answers || {}).length === 40);
    const recentCombined = validAc.filter((d) => Number(d.book) >= 2000 && !hasDistinctPartAudios(d));
    // Auto-detect: any Recent 2026+ test with 4 separate part MP3s enters the Part-Mix pool alongside Cambridge books!
    const mixablePool = validAc.filter((d) => hasDistinctPartAudios(d));

    const dayNumber = Math.floor(Date.parse(dateKey + "T00:00:00Z") / 86400000);
    if (dayNumber % 3 === 2 && recentCombined.length > 0) {
      const freshRecent = recentCombined.filter((d) => !prevUsed.has(`${d.book}::${d.testNo}`));
      const picked = shuffleWithRng(freshRecent.length ? freshRecent : recentCombined, rng)[0];
      return {
        mode: "full",
        sources: [1, 2, 3, 4].map((part) => ({
          collectionName: "cambridge_listening_v2",
          book: picked.book,
          testNo: picked.testNo,
          part
        }))
      };
    }

    const freshMix = mixablePool.filter((d) => !prevUsed.has(`${d.book}::${d.testNo}`));
    const chosen = shuffleWithRng(freshMix.length >= 4 ? freshMix : mixablePool, rng).slice(0, 4);
    if (chosen.length === 4) {
      return {
        mode: "mixed",
        sources: chosen.map((d, idx) => ({
          collectionName: "cambridge_listening_v2",
          book: d.book,
          testNo: d.testNo,
          part: idx + 1
        }))
      };
    }
  }

  const gtPool = await db
    .collection("cambridge_listening_v2")
    .find({ book: { $regex: /^gt-/i }, isPublished: { $ne: false } }, { projection: { book: 1, testNo: 1, partAudios: 1, answers: 1 } })
    .toArray();
  const validGt = gtPool.filter(
    (d) => Object.keys(d.answers || {}).length === 40 && hasDistinctPartAudios(d)
  );
  const freshGt = validGt.filter((d) => !prevUsed.has(`${d.book}::${d.testNo}`));
  const chosenGt = shuffleWithRng(freshGt.length >= 4 ? freshGt : validGt, rng).slice(0, 4);
  if (chosenGt.length < 4) throw new Error("Not enough GT Listening docs");
  return {
    mode: "mixed",
    sources: chosenGt.map((d, idx) => ({
      collectionName: "cambridge_listening_v2",
      book: d.book,
      testNo: d.testNo,
      part: idx + 1
    }))
  };
}

async function ensureDailyEvent(dateKey, track) {
  const existing = await DailyExamEvent.findOne({ dateKey, track }).lean();
  if (existing && existing.status === "ready" && Array.isArray(existing.sources) && existing.sources.length >= 3) {
    return existing;
  }

  const db = mongoose.connection.db;
  const isReading = track.endsWith("-reading");
  const isGT = track.startsWith("gt-");
  const plan = isReading
    ? await selectReadingSourcesForDate(db, dateKey, track)
    : await selectListeningSourcesForDate(db, dateKey, track);

  const labelMap = {
    "academic-reading": "Daily Academic Reading",
    "academic-listening": "Daily Academic Listening",
    "gt-reading": "Daily General Training Reading",
    "gt-listening": "Daily General Training Listening"
  };

  const docData = {
    dateKey,
    track,
    title: `${labelMap[track]} — ${dateKey} UTC`,
    subtitle: isReading
      ? (isGT ? "40 Questions · 3 Mixed GT Sections" : "40 Questions · 3 Mixed Real Exam Passages")
      : (plan.mode === "full" ? "40 Questions · Full Real Exam Audio" : "40 Questions · 4 Mixed Studio Recordings"),
    skill: isReading ? "reading" : "listening",
    totalQuestions: 40,
    timeLimitSeconds: isReading ? 3600 : 2100,
    mode: plan.mode,
    sources: plan.sources,
    status: "ready"
  };

  await DailyExamEvent.updateOne(
    { dateKey, track },
    { $set: docData },
    { upsert: true }
  );

  return DailyExamEvent.findOne({ dateKey, track }).lean();
}

async function ensureDailyEventsWindow(dateKeys) {
  const tracks = ["academic-reading", "academic-listening", "gt-reading", "gt-listening"];
  // Process chronologically (oldest first) so yesterday's event exists before today's anti-repeat check!
  const chronological = dateKeys.slice().sort();
  const nowMs = Date.now();
  for (const dk of chronological) {
    const cachedTs = ensuredDatesCache.get(dk);
    if (cachedTs && nowMs - cachedTs < ENSURED_CACHE_TTL_MS) continue;
    await Promise.all(tracks.map((tr) => ensureDailyEvent(dk, tr)));
    ensuredDatesCache.set(dk, nowMs);
  }
}

async function getAssembledDailyExam(dateKey, track) {
  const cKey = `${dateKey}::${track}`;
  const cached = assembledCache.get(cKey);
  if (cached && Date.now() - cached.ts < ASSEMBLED_CACHE_TTL_MS) {
    return cached.data;
  }

  const eventDoc = await ensureDailyEvent(dateKey, track);
  const db = mongoose.connection.db;
  const colName = eventDoc.skill === "reading" ? "cambridge_reading_v2" : "cambridge_listening_v2";

  const uniqueKeys = new Map();
  eventDoc.sources.forEach((s) => {
    const k = `${s.book}::${s.testNo}`;
    if (!uniqueKeys.has(k)) uniqueKeys.set(k, { book: s.book, testNo: s.testNo });
  });

  const fetched = await db
    .collection(colName)
    .find({ $or: Array.from(uniqueKeys.values()) })
    .toArray();

  const docsByKey = new Map();
  fetched.forEach((d) => docsByKey.set(`${d.book}::${d.testNo}`, d));

  const assembled =
    eventDoc.skill === "reading"
      ? buildMixedReadingDoc(eventDoc.sources, docsByKey, dateKey, track)
      : buildListeningDocFromSources(eventDoc.sources, docsByKey, dateKey, track);

  assembledCache.set(cKey, { ts: Date.now(), data: assembled });
  return assembled;
}

function normListeningText(str) {
  return String(str || "")
    .trim()
    .toLowerCase()
    .replace(/[.,/#!$%^&*;:{}=\-_`~()]/g, "")
    .replace(/\s+/g, " ");
}

function isReadingAnswerCorrect(officialRaw, userValRaw) {
  if (officialRaw === undefined || officialRaw === null) return false;
  const uVal = String(userValRaw || "").trim().toLowerCase();
  if (!uVal) return false;

  const acceptable = Array.isArray(officialRaw)
    ? officialRaw.map((x) => String(x).trim().toLowerCase())
    : [String(officialRaw).trim().toLowerCase()];

  if (acceptable.includes("true")) acceptable.push("t");
  if (acceptable.includes("false")) acceptable.push("f");
  if (acceptable.includes("not given")) acceptable.push("ng");
  if (acceptable.includes("yes")) acceptable.push("y");
  if (acceptable.includes("no")) acceptable.push("n");

  return acceptable.includes(uVal);
}

function isListeningAnswerCorrect(officialRaw, userValRaw) {
  if (!userValRaw || officialRaw === undefined || officialRaw === null) return false;
  const uNorm = normListeningText(userValRaw);
  if (!uNorm) return false;

  const targets = Array.isArray(officialRaw) ? officialRaw : String(officialRaw).split("/");
  return targets.some((target) => {
    const tNorm = normListeningText(target);
    if (uNorm === tNorm) return true;
    const trimmed = String(target).trim();
    if (/^[a-z]$/i.test(trimmed)) {
      const targetLetter = trimmed.toUpperCase();
      const firstLetterMatch = String(userValRaw).trim().match(/^([A-Za-z])(?:[.\s\-:)]|$)/);
      if (firstLetterMatch && firstLetterMatch[1].toUpperCase() === targetLetter) return true;
    }
    return false;
  });
}

function calcReadingBand(correct, isGT) {
  if (isGT) {
    if (correct >= 40) return 9.0;
    if (correct >= 39) return 8.5;
    if (correct >= 37) return 8.0;
    if (correct >= 36) return 7.5;
    if (correct >= 34) return 7.0;
    if (correct >= 32) return 6.5;
    if (correct >= 30) return 6.0;
    if (correct >= 27) return 5.5;
    if (correct >= 23) return 5.0;
    if (correct >= 19) return 4.5;
    if (correct >= 15) return 4.0;
    if (correct >= 12) return 3.5;
    if (correct >= 9) return 3.0;
    if (correct >= 6) return 2.5;
    if (correct >= 4) return 2.0;
    if (correct >= 2) return 1.5;
    if (correct >= 1) return 1.0;
    return 0.0;
  }
  if (correct >= 39) return 9.0;
  if (correct >= 37) return 8.5;
  if (correct >= 35) return 8.0;
  if (correct >= 33) return 7.5;
  if (correct >= 30) return 7.0;
  if (correct >= 27) return 6.5;
  if (correct >= 23) return 6.0;
  if (correct >= 19) return 5.5;
  if (correct >= 15) return 5.0;
  if (correct >= 13) return 4.5;
  if (correct >= 10) return 4.0;
  if (correct >= 8) return 3.5;
  if (correct >= 6) return 3.0;
  if (correct >= 4) return 2.5;
  if (correct >= 2) return 2.0;
  if (correct >= 1) return 1.0;
  return 0.0;
}

function calcListeningBand(correct) {
  if (correct >= 39) return 9.0;
  if (correct >= 37) return 8.5;
  if (correct >= 35) return 8.0;
  if (correct >= 32) return 7.5;
  if (correct >= 30) return 7.0;
  if (correct >= 26) return 6.5;
  if (correct >= 23) return 6.0;
  if (correct >= 18) return 5.5;
  if (correct >= 16) return 5.0;
  if (correct >= 13) return 4.5;
  if (correct >= 10) return 4.0;
  if (correct >= 8) return 3.5;
  if (correct >= 6) return 3.0;
  if (correct >= 4) return 2.5;
  if (correct >= 2) return 2.0;
  if (correct >= 1) return 1.0;
  return 0.0;
}

function gradeDailyAnswers(track, officialAnswers, userAnswers) {
  const isReading = track.endsWith("-reading");
  const isGT = track.startsWith("gt-");
  const uObj = userAnswers || {};
  let score = 0;
  const list = [];

  for (let q = 1; q <= 40; q++) {
    const oRaw = officialAnswers[String(q)] !== undefined ? officialAnswers[String(q)] : officialAnswers[q];
    const uRaw = uObj[String(q)] !== undefined ? uObj[String(q)] : uObj[q];
    const ok = isReading
      ? isReadingAnswerCorrect(oRaw, uRaw)
      : isListeningAnswerCorrect(oRaw, uRaw);
    if (ok) score++;

    const uArr = Array.isArray(uRaw)
      ? uRaw.map((v) => String(v).trim()).filter(Boolean)
      : (uRaw !== undefined && uRaw !== null && String(uRaw).trim() !== "" ? [String(uRaw).trim()] : []);
    const oArr = Array.isArray(oRaw)
      ? oRaw.map((v) => String(v).trim()).filter(Boolean)
      : (oRaw !== undefined && oRaw !== null && String(oRaw).trim() !== "" ? [String(oRaw).trim()] : []);

    list.push({
      qNum: q,
      yourAns: uArr.length > 0 ? uArr.join(", ") : "(Not Answered)",
      officialAns: oArr.length > 0 ? oArr.join(" / ") : "--",
      isCorrect: ok
    });
  }

  const band = isReading ? calcReadingBand(score, isGT) : calcListeningBand(score);
  return { score, totalQuestions: 40, band, list };
}

module.exports = {
  ensureDailyEvent,
  ensureDailyEventsWindow,
  getAssembledDailyExam,
  gradeDailyAnswers
};
