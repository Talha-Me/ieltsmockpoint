const mongoose = require("mongoose");

const dailyExamSourceSchema = new mongoose.Schema(
  {
    collectionName: { type: String, default: "cambridge_reading_v2" },
    book: { type: mongoose.Schema.Types.Mixed, required: true },
    testNo: { type: Number, required: true },
    part: { type: Number, required: true }
  },
  { _id: false }
);

const dailyExamEventSchema = new mongoose.Schema(
  {
    dateKey: { type: String, required: true, index: true }, // "YYYY-MM-DD" (UTC)
    track: {
      type: String,
      required: true,
      enum: ["academic-reading", "academic-listening", "gt-reading", "gt-listening"]
    },
    title: { type: String, required: true },
    subtitle: { type: String, default: "" },
    skill: { type: String, required: true, enum: ["reading", "listening"] },
    totalQuestions: { type: Number, default: 40 },
    timeLimitSeconds: { type: Number, default: 3600 },
    mode: { type: String, enum: ["mixed", "full"], default: "mixed" },
    sources: { type: [dailyExamSourceSchema], default: [] },
    status: { type: String, enum: ["pending", "ready"], default: "pending" }
  },
  { timestamps: true }
);

dailyExamEventSchema.index({ dateKey: 1, track: 1 }, { unique: true });
dailyExamEventSchema.index({ createdAt: 1 }, { expireAfterSeconds: 7776000 }); // auto-prune event pointers after 90 days

module.exports =
  mongoose.models.DailyExamEvent ||
  mongoose.model("DailyExamEvent", dailyExamEventSchema);
