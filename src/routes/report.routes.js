const express = require("express");

const Product = require("../models/Product");
const ImportReceipt = require("../models/ImportReceipt");
const ExportReceipt = require("../models/ExportReceipt");
const InventoryLog = require("../models/InventoryLog");
const { requireAuth } = require("../middlewares/auth");

const router = express.Router();

function getVariantSummary(product) {
  return (product.variants || []).map((item) => `${item.sku} (${item.size}): ${item.quantity}`).join(", ");
}

router.get("/", requireAuth, async (req, res) => {
  const now = new Date();
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
  const dayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());

  const [products, dailyImports, monthlyImports, dailyExports, monthlyExports, latestLogs] = await Promise.all([
    Product.find().populate("warehouse").sort({ quantityInStock: -1 }).lean(),
    ImportReceipt.countDocuments({ importDate: { $gte: dayStart } }),
    ImportReceipt.countDocuments({ importDate: { $gte: monthStart } }),
    ExportReceipt.countDocuments({ exportDate: { $gte: dayStart } }),
    ExportReceipt.countDocuments({ exportDate: { $gte: monthStart } }),
    InventoryLog.find().sort({ createdAt: -1 }).limit(10).populate("product performedBy").lean(),
  ]);

  const inventory = products.map((product) => ({
    ...product,
    variantSummary: getVariantSummary(product),
  }));

  return res.render("reports/index", {
    title: "Bao cao va thong ke",
    inventory,
    dailyImports,
    monthlyImports,
    dailyExports,
    monthlyExports,
    latestLogs,
  });
});

module.exports = router;
