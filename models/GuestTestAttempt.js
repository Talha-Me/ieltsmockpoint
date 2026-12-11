const mongoose = require("mongoose");

const guestTestAttemptSchema = new mongoose.Schema(
  {
    sessionKey: { type: String, default: "guest", index: true },
    testType: { type: String, default: "full-mock" },
    module: { type: String, default: null },
    testId: { type: String, default: "" },
    title: { type: String, default: "IELTS Test" },
    listeningBand: { type: Number, default: null },
    readingBand: { type: Number, default: null },
    writingBand: { type: Number, default: null },
    speakingBand: { type: Number, default: null },
    overallBand: { type: Number, default: null },
    status: { type: String, default: "completed" },
    completedAt: { type: Date, default: Date.now, index: true }
  },
  { timestamps: true }
);

module.exports =
  mongoose.models.GuestTestAttempt ||
  mongoose.model("GuestTestAttempt", guestTestAttemptSchema);
