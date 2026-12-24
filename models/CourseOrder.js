const mongoose = require("../config/db");

const courseOrderSchema = new mongoose.Schema(
  {
    accountId: { type: mongoose.Schema.Types.ObjectId, ref: "Account", required: true, index: true },
    userEmail: { type: String, required: true, lowercase: true, trim: true, index: true },
    userName: { type: String, default: "", trim: true },
    courseSlug: { type: String, required: true, trim: true, index: true },
    courseTitle: { type: String, required: true, trim: true },
    amountLabel: { type: String, default: "", trim: true },
    method: { type: String, enum: ["bkash", "nagad", "manual", "gumroad"], required: true },
    senderPhone: { type: String, default: "", trim: true },
    trxId: { type: String, required: true, uppercase: true, trim: true, unique: true },
    status: { type: String, enum: ["pending", "approved", "rejected", "revoked"], default: "pending", index: true },
    adminNote: { type: String, default: "", trim: true },
    reviewedAt: { type: Date, default: null }
  },
  { timestamps: true }
);

module.exports =
  mongoose.models.CourseOrder || mongoose.model("CourseOrder", courseOrderSchema);
