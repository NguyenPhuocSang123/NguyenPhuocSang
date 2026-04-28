function normalizeVariants(variants) {
  return (variants || [])
    .map((item) => ({
      size: String(item.size || "").trim(),
      sku: String(item.sku || "").trim(),
      quantity: Number(item.quantity || 0),
    }))
    .filter((item) => item.size && item.sku);
}

function syncProductTotalsFromVariants(productLike) {
  const variants = normalizeVariants(productLike.variants);
  productLike.variants = variants;
  productLike.size = variants.map((item) => item.size).join(", ");
  productLike.quantityInStock = variants.reduce((total, item) => total + item.quantity, 0);
  return productLike;
}

function parseVariantsText(text) {
  return String(text || "")
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const [size, sku, quantity] = line.split("|").map((value) => value.trim());
      return {
        size,
        sku,
        quantity: Number(quantity || 0),
      };
    })
    .filter((item) => item.size && item.sku);
}

function buildProductPayload(body, imageUrl) {
  const existingGalleryImages = String(body.existingGalleryImages || "")
    .split("\n")
    .map((item) => item.trim())
    .filter(Boolean);

  const payload = {
    sku: body.sku,
    name: body.name,
    unit: body.unit,
    category: body.category,
    brand: body.brand,
    color: body.color,
    gender: body.gender,
    material: body.material,
    season: body.season,
    warehouse: body.warehouse,
    price: Number(body.price || 0),
    imageUrl: imageUrl || body.existingImageUrl || "",
    galleryImages: existingGalleryImages,
    variants: parseVariantsText(body.variantsText),
    description: body.description,
  };

  return syncProductTotalsFromVariants(payload);
}

function mapProductForForm(product) {
  if (!product) {
    return { variantsText: "" };
  }

  return {
    ...product,
    variantsText: (product.variants || []).map((item) => `${item.size}|${item.sku}|${item.quantity}`).join("\n"),
    existingGalleryImagesText: (product.galleryImages || []).join("\n"),
  };
}

async function ensureUniqueVariantSkus(Product, variants, excludeProductId) {
  const variantSkus = variants.map((item) => item.sku);
  if (!variantSkus.length) {
    throw new Error("San pham phai co it nhat mot bien the.");
  }

  const duplicateProduct = await Product.findOne({
    _id: excludeProductId ? { $ne: excludeProductId } : { $exists: true },
    "variants.sku": { $in: variantSkus },
  }).lean();

  if (duplicateProduct) {
    throw new Error("SKU con da ton tai o san pham khac.");
  }
}

module.exports = {
  buildProductPayload,
  ensureUniqueVariantSkus,
  mapProductForForm,
  syncProductTotalsFromVariants,
};
