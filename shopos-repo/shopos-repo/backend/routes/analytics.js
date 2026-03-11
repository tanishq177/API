const express  = require("express");
const Bill     = require("../models/Bill");
const Customer = require("../models/Customer");
const Product  = require("../models/Product");
const auth     = require("../middleware/auth");

const router = express.Router();
router.use(auth);

// GET /api/analytics/summary
router.get("/summary", async (req, res) => {
  try {
    const ownerId = req.user.id;
    const [totalRevAgg, totalCustomers, totalProducts] = await Promise.all([
      Bill.aggregate([
        { $match: { owner: require("mongoose").Types.ObjectId.createFromHexString(ownerId) }},
        { $group: { _id: null, total: { $sum: "$total" }, count: { $sum: 1 } }},
      ]),
      Customer.countDocuments({ owner: ownerId }),
      Product.countDocuments({ owner: ownerId, active: true }),
    ]);

    res.json({
      totalRevenue:  totalRevAgg[0]?.total  || 0,
      totalOrders:   totalRevAgg[0]?.count  || 0,
      totalCustomers,
      totalProducts,
    });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// GET /api/analytics/monthly
router.get("/monthly", async (req, res) => {
  try {
    const ownerId = require("mongoose").Types.ObjectId.createFromHexString(req.user.id);
    const data = await Bill.aggregate([
      { $match: { owner: ownerId }},
      { $group: {
        _id:     { year: { $year:"$createdAt" }, month: { $month:"$createdAt" }},
        revenue: { $sum: "$total" },
        orders:  { $sum: 1 },
        profit:  { $sum: { $multiply: ["$total", 0.32] }},
      }},
      { $sort: { "_id.year":1, "_id.month":1 }},
    ]);
    res.json(data);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

module.exports = router;
