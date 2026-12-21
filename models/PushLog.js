const mongoose = require("mongoose");

const pushLogSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    body: { type: String, required: true, trim: true },
    url: { type: String, default: "/daily-exams", trim: true },
    total: { type: Number, default: 0 },
    sent: { type: Number, default: 0 },
    failed: { type: Number, default: 0 },
    removed: { type: Number, default: 0 },
    source: { type: String, default: "manual", trim: true } // "manual" or "auto"
  },
  { timestamps: true }
);

module.exports =
  mongoose.models.PushLog ||
  mongoose.model("PushLog", pushLogSchema);
