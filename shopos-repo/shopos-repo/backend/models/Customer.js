const mongoose = require("mongoose");

const chatMessageSchema = new mongoose.Schema({
  role:      { type: String, enum: ["user","ai"], required: true },
  text:      { type: String, required: true },
  timestamp: { type: Date, default: Date.now },
}, { _id: false });

const customerSchema = new mongoose.Schema({
  name:         { type: String, required: true, trim: true },
  phone:        { type: String, required: true, trim: true },
  email:        { type: String, trim: true, lowercase: true },
  address:      { type: String, trim: true },
  tags:         [{ type: String }],
  preferences:  [{ type: String }],
  totalSpent:   { type: Number, default: 0 },
  orders:       { type: Number, default: 0 },
  lastPurchase: { type: Date },
  chatHistory:  [chatMessageSchema],
  owner:        { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
}, { timestamps: true });

customerSchema.index({ owner: 1, phone: 1 }, { unique: true });
customerSchema.index({ owner: 1, name: "text" });

module.exports = mongoose.model("Customer", customerSchema);
