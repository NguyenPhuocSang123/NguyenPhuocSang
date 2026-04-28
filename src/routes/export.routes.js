const express = require("express");

const ExportReceipt = require("../models/ExportReceipt");
const Product = require("../models/Product");
const { applyInventoryChange } = require("../utils/inventory");
const { requireAuth } = require("../middlewares/auth");

const router = express.Router();

function createReceiptCode(prefix) {
  return `${prefix}-${Date.now()}`;
}

function buildVariantOptions(products) {
  return products.flatMap((product) =>
    (product.variants || [])
      .filter((variant) => variant.quantity > 0)
      .map((variant) => ({
        productId: product._id.toString(),
        variantSku: variant.sku,
        size: variant.size,
        label: `${product.name} - ${variant.sku} - Size ${variant.size} - Ton: ${variant.quantity}`,
      }))
  );
}

router.get("/", requireAuth, async (req, res) => {
  const receipts = await ExportReceipt.find()
    .populate("product warehouse performedBy")
    .sort({ exportDate: -1, createdAt: -1 })
    .lean();

  return res.render("exports/index", {
    title: "Lich su xuat kho",
    receipts,
  });
});

router.get("/new", requireAuth, async (req, res) => {
  const products = await Product.find().populate("warehouse").sort({ name: 1 }).lean();
  return res.render("exports/form", {
    title: "Tao phieu xuat kho",
    variantOptions: buildVariantOptions(products),
  });
});

router.post("/", requireAuth, async (req, res) => {
  const receiptCode = createReceiptCode("PXK");
  const [productId, variantSku] = String(req.body.productVariant || "").split("|");
  const product = await Product.findById(productId).populate("warehouse");
  const variant = product?.variants?.find((item) => item.sku === variantSku);
  const quantity = Number(req.body.quantity);

  await applyInventoryChange({
    productId: product._id,
    actionType: "export",
    variantSku,
    quantity,
    referenceCode: receiptCode,
    note: req.body.note,
    performedBy: req.currentUser._id,
  });

  await ExportReceipt.create({
    receiptCode,
    product: product._id,
    warehouse: product.warehouse._id,
    quantity,
    size: variant.size,
    variantSku,
    exportDate: req.body.exportDate,
    note: req.body.note,
    performedBy: req.currentUser._id,
  });

  req.session.successMessage = "Da tao phieu xuat kho.";
  return res.redirect("/exports");
});

module.exports = router;
