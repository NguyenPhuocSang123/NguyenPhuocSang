const mongoose = require("mongoose");

const productSchema = new mongoose.Schema(
  {
    sku: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    unit: {
      type: String,
      required: true,
      trim: true,
    },
    category: {
      type: String,
      trim: true,
    },
    brand: {
      type: String,
      trim: true,
    },
    color: {
      type: String,
      trim: true,
    },
    size: {
      type: String,
      trim: true,
    },
    gender: {
      type: String,
      trim: true,
    },
    material: {
      type: String,
      trim: true,
    },
    season: {
      type: String,
      trim: true,
    },
    price: {
      type: Number,
      min: 0,
      default: 0,
    },
    imageUrl: {
      type: String,
      trim: true,
    },
    galleryImages: [
      {
        type: String,
        trim: true,
      },
    ],
    variants: [
      {
        sku: {
          type: String,
          required: true,
          trim: true,
        },
        size: {
          type: String,
          required: true,
          trim: true,
        },
        quantity: {
          type: Number,
          required: true,
          min: 0,
          default: 0,
        },
      },
    ],
    description: {
      type: String,
      trim: true,
    },
    quantityInStock: {
      type: Number,
      default: 0,
      min: 0,
    },
    warehouse: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Warehouse",
      required: true,
    },
  },
  { timestamps: true }
);

productSchema.pre("validate", function validateVariantSkus() {
  const variantSkus = (this.variants || []).map((item) => String(item.sku || "").trim()).filter(Boolean);
  if (new Set(variantSkus).size !== variantSkus.length) {
    this.invalidate("variants", "SKU con trong cung mot san pham khong duoc trung nhau.");
  }
});

module.exports = mongoose.model("Product", productSchema);
