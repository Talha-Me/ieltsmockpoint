const mongoose = require("mongoose");

const aiEvalLogSchema = new mongoose.Schema(
  {
    type: {
      type: String,
      enum: ["writing", "speaking", "transcribe"],
      required: true,
      index: true
    },
    status: {
      type: String,
      enum: ["success", "failed"],
      required: true,
      index: true
    },
    provider: { type: String, default: "" }, // groq | gemini | fallback
    model: { type: String, default: "" },
    durationMs: { type: Number, default: 0 },
    error: { type: String, default: "" },
    testId: { type: String, default: "" },
    part: { type: String, default: "" },
    userEmail: { type: String, default: "Guest" },
    createdAt: { type: Date, default: Date.now }
  },
  { timestamps: false }
);

// Auto-expire logs after 90 days to keep DB lean
aiEvalLogSchema.index({ createdAt: 1 }, { expireAfterSeconds: 90 * 24 * 60 * 60 });

module.exports = mongoose.models.AiEvalLog || mongoose.model("AiEvalLog", aiEvalLogSchema);
