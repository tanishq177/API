const express  = require("express");
const Bill     = require("../models/Bill");
const Customer = require("../models/Customer");
const auth     = require("../middleware/auth");

const router = express.Router();
router.use(auth);

router.get("/", async (req, res) => {
  try {
    const { search, page = 1, limit = 50 } = req.query;
    const q = { owner: req.user.id };
    if (search) q.$or = [
      { customerName: new RegExp(search, "i") },
      { invoiceId:    new RegExp(search, "i") },
    ];
    const bills = await Bill.find(q)
      .sort({ createdAt: -1 })
      .limit(+limit)
      .skip((+page - 1) * +limit);
    res.json(bills);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

router.post("/", async (req, res) => {
  try {
    const bill = await Bill.create({ ...req.body, owner: req.user.id });

    // Update customer stats
    await Customer.findOneAndUpdate(
      { phone: req.body.phone, owner: req.user.id },
      {
        $inc: { totalSpent: bill.total, orders: 1 },
        $set: { lastPurchase: new Date() },
        $setOnInsert: { name: req.body.customerName, owner: req.user.id },
      },
      { upsert: true }
    );

    res.status(201).json(bill);
  } catch (err) { res.status(400).json({ error: err.message }); }
});

router.get("/:id", async (req, res) => {
  try {
    const bill = await Bill.findOne({ _id: req.params.id, owner: req.user.id });
    if (!bill) return res.status(404).json({ error: "Invoice not found" });
    res.json(bill);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

module.exports = router;
