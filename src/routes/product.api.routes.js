const express = require("express");

const Product = require("../models/Product");
const { requireAuth } = require("../middlewares/auth");

const router = express.Router();

router.get("/", requireAuth, async (req, res) => {
  const keyword = req.query.keyword?.trim() || "";
  const filter = keyword
    ? {
        $or: [
          { name: { $regex: keyword, $options: "i" } },
          { sku: { $regex: keyword, $options: "i" } },
          { category: { $regex: keyword, $options: "i" } },
          { brand: { $regex: keyword, $options: "i" } },
          { color: { $regex: keyword, $options: "i" } },
          { size: { $regex: keyword, $options: "i" } },
          { gender: { $regex: keyword, $options: "i" } },
          { material: { $regex: keyword, $options: "i" } },
          { season: { $regex: keyword, $options: "i" } },
          { "variants.sku": { $regex: keyword, $options: "i" } },
        ],
      }
    : {};

  const products = await Product.find(filter).populate("warehouse").sort({ createdAt: -1 }).lean();
  return res.json(products);
});

router.get("/:id", requireAuth, async (req, res) => {
  const product = await Product.findById(req.params.id).populate("warehouse").lean();
  if (!product) {
    return res.status(404).json({ message: "San pham khong ton tai" });
  }

  return res.json(product);
});

router.post("/", requireAuth, async (req, res) => {
  const product = await Product.create(req.body);
  return res.status(201).json(product);
});

router.put("/:id", requireAuth, async (req, res) => {
  const product = await Product.findByIdAndUpdate(req.params.id, req.body, {
    runValidators: true,
    new: true,
  });

  if (!product) {
    return res.status(404).json({ message: "San pham khong ton tai" });
  }

  return res.json(product);
});

router.delete("/:id", requireAuth, async (req, res) => {
  const product = await Product.findByIdAndDelete(req.params.id);
  if (!product) {
    return res.status(404).json({ message: "San pham khong ton tai" });
  }

  return res.json({ message: "Da xoa san pham" });
});

module.exports = router;
