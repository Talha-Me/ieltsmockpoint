const mongoose = require("../config/db");

const courseVisitSchema = new mongoose.Schema(
  {
    dateKey: { type: String, required: true, unique: true, trim: true }, // YYYY-MM-DD (BD UTC+6)
    pageViews: { type: Number, default: 0 },
    courseClicks: { type: Number, default: 0 },
    previewPlays: { type: Number, default: 0 },
    checkoutOpens: { type: Number, default: 0 },
    countries: { type: mongoose.Schema.Types.Mixed, default: {} }
  },
  { timestamps: true }
);

module.exports =
  mongoose.models.CourseVisit || mongoose.model("CourseVisit", courseVisitSchema);
