const express = require("express");

const Product = require("../models/Product");
const ImportReceipt = require("../models/ImportReceipt");
const ExportReceipt = require("../models/ExportReceipt");
const User = require("../models/User");
const InventoryLog = require("../models/InventoryLog");
const { requireAuth } = require("../middlewares/auth");

const router = express.Router();

function getLowestVariantStock(product) {
  const variants = product.variants || [];
  return variants.length ? Math.min(...variants.map((item) => item.quantity)) : 0;
}

router.get("/", requireAuth, async (req, res) => {
  const [productCount, importCount, exportCount, userCount, products, latestLogs] = await Promise.all([
    Product.countDocuments(),
    ImportReceipt.countDocuments(),
    ExportReceipt.countDocuments(),
    User.countDocuments(),
    Product.find().populate("warehouse").lean(),
    InventoryLog.find().sort({ createdAt: -1 }).limit(8).populate("product performedBy").lean(),
  ]);

  const lowStockProducts = products
    .map((product) => ({ ...product, lowestVariantStock: getLowestVariantStock(product) }))
    .sort((a, b) => a.lowestVariantStock - b.lowestVariantStock)
    .slice(0, 5);

  return res.render("dashboard/index", {
    title: "Tong quan he thong",
    stats: {
      productCount,
      importCount,
      exportCount,
      userCount,
    },
    lowStockProducts,
    latestLogs,
  });
});

module.exports = router;
