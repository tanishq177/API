const express = require("express");
const Product = require("../models/Product");
const auth    = require("../middleware/auth");

const router = express.Router();
router.use(auth);

// GET all products
router.get("/", async (req, res) => {
  try {
    const { category, search } = req.query;
    const q = { owner: req.user.id, active: true };
    if (category && category !== "All") q.category = category;
    if (search) q.name = new RegExp(search, "i");
    const products = await Product.find(q).sort({ name: 1 });
    res.json(products);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// POST create
router.post("/", async (req, res) => {
  try {
    const product = await Product.create({ ...req.body, owner: req.user.id });
    res.status(201).json(product);
  } catch (err) { res.status(400).json({ error: err.message }); }
});

// PUT update
router.put("/:id", async (req, res) => {
  try {
    const product = await Product.findOneAndUpdate(
      { _id: req.params.id, owner: req.user.id },
      req.body,
      { new: true, runValidators: true }
    );
    if (!product) return res.status(404).json({ error: "Product not found" });
    res.json(product);
  } catch (err) { res.status(400).json({ error: err.message }); }
});

// DELETE (soft)
router.delete("/:id", async (req, res) => {
  try {
    await Product.findOneAndUpdate(
      { _id: req.params.id, owner: req.user.id },
      { active: false }
    );
    res.json({ message: "Product removed" });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

module.exports = router;
