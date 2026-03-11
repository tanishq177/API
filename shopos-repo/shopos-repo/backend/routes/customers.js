const express  = require("express");
const Customer = require("../models/Customer");
const auth     = require("../middleware/auth");

const router = express.Router();
router.use(auth);

router.get("/", async (req, res) => {
  try {
    const { search } = req.query;
    const q = { owner: req.user.id };
    if (search) q.$or = [
      { name: new RegExp(search, "i") },
      { phone: new RegExp(search, "i") },
      { email: new RegExp(search, "i") },
    ];
    const customers = await Customer.find(q).sort({ totalSpent: -1 });
    res.json(customers);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

router.get("/:id", async (req, res) => {
  try {
    const c = await Customer.findOne({ _id: req.params.id, owner: req.user.id });
    if (!c) return res.status(404).json({ error: "Customer not found" });
    res.json(c);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

router.post("/", async (req, res) => {
  try {
    const customer = await Customer.create({ ...req.body, owner: req.user.id });
    res.status(201).json(customer);
  } catch (err) { res.status(400).json({ error: err.message }); }
});

router.put("/:id", async (req, res) => {
  try {
    const c = await Customer.findOneAndUpdate(
      { _id: req.params.id, owner: req.user.id },
      req.body,
      { new: true }
    );
    if (!c) return res.status(404).json({ error: "Customer not found" });
    res.json(c);
  } catch (err) { res.status(400).json({ error: err.message }); }
});

router.delete("/:id", async (req, res) => {
  try {
    await Customer.findOneAndDelete({ _id: req.params.id, owner: req.user.id });
    res.json({ message: "Customer deleted" });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

module.exports = router;
