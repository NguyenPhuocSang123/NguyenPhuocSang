const InventoryLog = require("../models/InventoryLog");
const Product = require("../models/Product");
const { syncProductTotalsFromVariants } = require("./product");

async function applyInventoryChange({ productId, actionType, variantSku, quantity, referenceCode, note, performedBy }) {
  const product = await Product.findById(productId);

  if (!product) {
    throw new Error("San pham khong ton tai.");
  }

  const normalizedVariantSku = String(variantSku || "").trim();
  if (!normalizedVariantSku) {
    throw new Error("Vui long chon bien the san pham.");
  }

  const variant = product.variants.find((item) => item.sku === normalizedVariantSku);
  if (!variant) {
    throw new Error("Khong tim thay bien the ton kho can xu ly.");
  }

  const quantityBefore = variant.quantity;
  const quantityAfter = actionType === "import" ? quantityBefore + quantity : quantityBefore - quantity;

  if (quantityAfter < 0) {
    throw new Error("So luong ton kho khong du de xuat.");
  }

  variant.quantity = quantityAfter;
  syncProductTotalsFromVariants(product);
  await product.save();

  await InventoryLog.create({
    product: product._id,
    warehouse: product.warehouse,
    actionType,
    size: variant.size,
    variantSku: variant.sku,
    quantity,
    quantityBefore,
    quantityAfter,
    referenceCode,
    note,
    performedBy,
  });

  return product;
}

module.exports = {
  applyInventoryChange,
};
