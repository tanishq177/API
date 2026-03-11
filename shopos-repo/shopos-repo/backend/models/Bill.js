const mongoose = require("mongoose");

const lineItemSchema = new mongoose.Schema({
  product: { type: String, required: true },
  qty:     { type: Number, required: true, min: 1 },
  price:   { type: Number, required: true, min: 0 },
  gst:     { type: Number, default: 18 },
}, { _id: false });

const billSchema = new mongoose.Schema({
  invoiceId:    { type: String, unique: true },
  customer:     { type: mongoose.Schema.Types.ObjectId, ref: "Customer" },
  customerName: { type: String, required: true },
  phone:        { type: String },
  items:        [lineItemSchema],
  discount:     { type: Number, default: 0, min: 0, max: 100 },
  paymentMode:  { type: String, enum: ["UPI","Cash","Card","Net Banking"], default: "UPI" },
  status:       { type: String, enum: ["Paid","Pending","Cancelled"],      default: "Paid" },
  subtotal:     { type: Number, default: 0 },
  gstAmount:    { type: Number, default: 0 },
  discountAmt:  { type: Number, default: 0 },
  total:        { type: Number, default: 0 },
  owner:        { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
}, { timestamps: true });

// Auto-generate invoice ID
billSchema.pre("save", async function (next) {
  if (!this.invoiceId) {
    const count = await this.constructor.countDocuments({ owner: this.owner });
    const year  = new Date().getFullYear();
    this.invoiceId = `INV-${year}-${String(count + 1).padStart(4, "0")}`;
  }
  // Calculate totals
  this.subtotal    = this.items.reduce((s,i) => s + i.price * i.qty, 0);
  this.gstAmount   = this.items.reduce((s,i) => s + i.price * i.qty * (i.gst/100), 0);
  this.discountAmt = this.subtotal * (this.discount / 100);
  this.total       = this.subtotal + this.gstAmount - this.discountAmt;
  next();
});

billSchema.index({ owner: 1, createdAt: -1 });
billSchema.index({ owner: 1, customerName: "text" });

module.exports = mongoose.model("Bill", billSchema);
