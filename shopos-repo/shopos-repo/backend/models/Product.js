const mongoose = require("mongoose");

const productSchema = new mongoose.Schema({
  name:     { type: String, required: true, trim: true },
  category: { type: String, required: true, enum: ["Clothing","Footwear","Accessories","Electronics","Other"] },
  price:    { type: Number, required: true, min: 0 },
  stock:    { type: Number, default: 0, min: 0 },
  minStock: { type: Number, default: 5 },
  gst:      { type: Number, default: 18, enum: [0, 5, 12, 18, 28] },
  sku:      { type: String, trim: true },
  emoji:    { type: String, default: "📦" },
  active:   { type: Boolean, default: true },
  owner:    { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
}, { timestamps: true });

productSchema.index({ owner: 1, name: 1 });
productSchema.index({ owner: 1, category: 1 });

module.exports = mongoose.model("Product", productSchema);
