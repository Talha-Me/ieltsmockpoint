const mongoose = require("../config/db");

const paymentSettingsSchema = new mongoose.Schema(
  {
    key: { type: String, default: "default", unique: true },
    bkashNumber: { type: String, default: "", trim: true },
    bkashQrUrl: { type: String, default: "", trim: true },
    nagadNumber: { type: String, default: "", trim: true },
    nagadQrUrl: { type: String, default: "", trim: true },
    enableBkash: { type: Boolean, default: true },
    enableNagad: { type: Boolean, default: false },
    enableCard: { type: Boolean, default: true },
    instructions: {
      type: String,
      default: "Send Money to our bKash or Nagad number below (or scan the QR code), then submit your Sender Phone Number & Transaction ID (TrxID). Your course will be unlocked within 5 minutes after verification.",
      trim: true
    },
    globalPayUrl: { type: String, default: "", trim: true }
  },
  { timestamps: true }
);

module.exports =
  mongoose.models.PaymentSettings || mongoose.model("PaymentSettings", paymentSettingsSchema);
