const express = require("express");

const ImportReceipt = require("../models/ImportReceipt");
const Product = require("../models/Product");
const { applyInventoryChange } = require("../utils/inventory");
const { requireAuth } = require("../middlewares/auth");

const router = express.Router();

function createReceiptCode(prefix) {
  return `${prefix}-${Date.now()}`;
}

function buildVariantOptions(products) {
  return products.flatMap((product) =>
    (product.variants || []).map((variant) => ({
      productId: product._id.toString(),
      variantSku: variant.sku,
      size: variant.size,
      label: `${product.name} - ${variant.sku} - Size ${variant.size} - Ton: ${variant.quantity}`,
    }))
  );
}

router.get("/", requireAuth, async (req, res) => {
  const receipts = await ImportReceipt.find()
    .populate("product warehouse performedBy")
    .sort({ importDate: -1, createdAt: -1 })
    .lean();

  return res.render("imports/index", {
    title: "Lich su nhap kho",
    receipts,
  });
});

router.get("/new", requireAuth, async (req, res) => {
  const products = await Product.find().populate("warehouse").sort({ name: 1 }).lean();
  return res.render("imports/form", {
    title: "Tao phieu nhap kho",
    variantOptions: buildVariantOptions(products),
  });
});

router.post("/", requireAuth, async (req, res) => {
  const receiptCode = createReceiptCode("PNK");
  const [productId, variantSku] = String(req.body.productVariant || "").split("|");
  const product = await Product.findById(productId).populate("warehouse");
  const variant = product?.variants?.find((item) => item.sku === variantSku);

  await ImportReceipt.create({
    receiptCode,
    product: product._id,
    warehouse: product.warehouse._id,
    quantity: Number(req.body.quantity),
    size: variant.size,
    variantSku,
    importDate: req.body.importDate,
    note: req.body.note,
    performedBy: req.currentUser._id,
  });

  await applyInventoryChange({
    productId: product._id,
    actionType: "import",
    variantSku,
    quantity: Number(req.body.quantity),
    referenceCode: receiptCode,
    note: req.body.note,
    performedBy: req.currentUser._id,
  });

  req.session.successMessage = "Da tao phieu nhap kho.";
  return res.redirect("/imports");
});

module.exports = router;
