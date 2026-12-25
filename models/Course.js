const mongoose = require("mongoose");

const lessonSchema = new mongoose.Schema(
  {
    id: { type: String, required: true },
    title: { type: String, required: true, trim: true },
    moduleTitle: { type: String, default: "", trim: true },
    skill: { type: String, default: "Full Course", trim: true },
    lang: { type: String, default: "English", trim: true },
    duration: { type: String, default: "Lesson", trim: true },
    instructor: { type: String, default: "", trim: true },
    summary: { type: String, default: "", trim: true },
    tips: { type: [String], default: [] },
    practiceUrl: { type: String, default: "/mocks", trim: true },
    practiceLabel: { type: String, default: "Practice Now →", trim: true },
    ytUrl: { type: String, default: "", trim: true },
    r2Key: { type: String, default: "", trim: true },
    materials: {
      type: [
        {
          title: { type: String, required: true, trim: true },
          r2Key: { type: String, default: "", trim: true },
          url: { type: String, default: "", trim: true }
        }
      ],
      default: []
    }
  },
  { _id: false }
);

const courseSchema = new mongoose.Schema(
  {
    slug: { type: String, required: true, unique: true, trim: true },
    title: { type: String, required: true, trim: true },
    instructor: { type: String, default: "IELTS Mockpoint", trim: true },
    desc: { type: String, default: "", trim: true },
    skill: { type: String, default: "Full Course", trim: true },
    lang: { type: String, default: "English", trim: true },
    level: { type: String, default: "All Levels", trim: true },
    type: { type: String, enum: ["free", "paid"], default: "free" },
    badge: { type: String, default: "FREE", trim: true },
    grad: { type: String, default: "g-navy", trim: true },
    priceLabel: { type: String, default: "Free", trim: true },
    priceSub: { type: String, default: "", trim: true },
    url: { type: String, default: "", trim: true },
    globalPayUrl: { type: String, default: "", trim: true },
    thumbnail: { type: String, default: "", trim: true },
    ytEmbed: { type: String, default: "", trim: true },
    lessonCountLabel: { type: String, default: "", trim: true },
    featured: { type: Boolean, default: false },
    inTheater: { type: Boolean, default: false },
    isActive: { type: Boolean, default: true },
    sortOrder: { type: Number, default: 100 },
    clicks: { type: Number, default: 0 },
    lessons: { type: [lessonSchema], default: [] }
  },
  { timestamps: true }
);

module.exports = mongoose.models.Course || mongoose.model("Course", courseSchema);
