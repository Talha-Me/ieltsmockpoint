const mongoose = require("mongoose");

const dailyExamStartSchema = new mongoose.Schema(
  {
    dateKey: { type: String, required: true },
    track: {
      type: String,
      required: true,
      enum: ["academic-reading", "academic-listening", "gt-reading", "gt-listening"]
    },
    userEmail: { type: String, required: true, lowercase: true, trim: true },
    startedAt: { type: Date, default: Date.now, expires: 172800 } // auto-expire 48h after creation
  },
  { timestamps: false }
);

dailyExamStartSchema.index({ dateKey: 1, track: 1, userEmail: 1 }, { unique: true });

module.exports =
  mongoose.models.DailyExamStart ||
  mongoose.model("DailyExamStart", dailyExamStartSchema);
