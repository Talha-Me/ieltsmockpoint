const mongoose = require("mongoose");

const dailyExamSubmissionSchema = new mongoose.Schema(
  {
    dateKey: { type: String, required: true, index: true }, // "YYYY-MM-DD" (UTC)
    track: {
      type: String,
      required: true,
      enum: ["academic-reading", "academic-listening", "gt-reading", "gt-listening"]
    },
    userEmail: { type: String, required: true, lowercase: true, trim: true, index: true },
    displayName: { type: String, required: true, trim: true },
    attemptType: { type: String, enum: ["official", "practice"], default: "official", index: true },
    score: { type: Number, required: true, min: 0, max: 40 },
    totalQuestions: { type: Number, default: 40 },
    band: { type: Number, required: true, min: 0, max: 9 },
    durationSeconds: { type: Number, required: true, min: 1 },
    startedAt: { type: Date, required: true },
    submittedAt: { type: Date, default: Date.now, index: true }
  },
  { timestamps: true }
);

// Only 1 official ranked attempt per user per track per UTC day
dailyExamSubmissionSchema.index(
  { dateKey: 1, track: 1, userEmail: 1 },
  {
    unique: true,
    partialFilterExpression: { attemptType: "official" }
  }
);

// Fast leaderboard lookup for daily & multi-day queries
dailyExamSubmissionSchema.index({
  dateKey: 1,
  track: 1,
  attemptType: 1,
  score: -1,
  durationSeconds: 1,
  submittedAt: 1
});

module.exports =
  mongoose.models.DailyExamSubmission ||
  mongoose.model("DailyExamSubmission", dailyExamSubmissionSchema);
