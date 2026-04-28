const express = require("express");

const Product = require("../models/Product");
const Warehouse = require("../models/Warehouse");
const { requireAuth } = require("../middlewares/auth");
const upload = require("../middlewares/upload");
const { buildProductPayload, ensureUniqueVariantSkus, mapProductForForm } = require("../utils/product");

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
  return res.render("products/index", {
    title: "Quan ly san pham",
    products,
    keyword,
  });
});

router.get("/new", requireAuth, async (req, res) => {
  const warehouses = await Warehouse.find().sort({ name: 1 }).lean();
  return res.render("products/form", {
    title: "Them san pham",
    product: mapProductForForm(null),
    warehouses,
    formAction: "/products",
    submitLabel: "Luu san pham",
  });
});

router.post("/", requireAuth, upload.fields([{ name: "image", maxCount: 1 }, { name: "galleryImages", maxCount: 10 }]), async (req, res) => {
  const uploadedImages = (req.files?.galleryImages || []).map((file) => `/uploads/${file.filename}`);
  const imageUrl = req.files?.image?.[0] ? `/uploads/${req.files.image[0].filename}` : "";
  const payload = buildProductPayload(req.body, imageUrl);
  payload.galleryImages = [...payload.galleryImages, ...uploadedImages];

  await ensureUniqueVariantSkus(Product, payload.variants);
  await Product.create(payload);
  req.session.successMessage = "Da them san pham moi.";
  return res.redirect("/products");
});

router.get("/:id", requireAuth, async (req, res) => {
  const product = await Product.findById(req.params.id).populate("warehouse").lean();
  return res.render("products/show", {
    title: product?.name || "Chi tiet san pham",
    product,
  });
});

router.get("/:id/edit", requireAuth, async (req, res) => {
  const [product, warehouses] = await Promise.all([
    Product.findById(req.params.id).lean(),
    Warehouse.find().sort({ name: 1 }).lean(),
  ]);

  return res.render("products/form", {
    title: "Cap nhat san pham",
    product: mapProductForForm(product),
    warehouses,
    formAction: `/products/${req.params.id}?_method=PUT`,
    submitLabel: "Cap nhat",
  });
});

router.put("/:id", requireAuth, upload.fields([{ name: "image", maxCount: 1 }, { name: "galleryImages", maxCount: 10 }]), async (req, res) => {
  const uploadedImages = (req.files?.galleryImages || []).map((file) => `/uploads/${file.filename}`);
  const imageUrl = req.files?.image?.[0] ? `/uploads/${req.files.image[0].filename}` : req.body.existingImageUrl;
  const payload = buildProductPayload(req.body, imageUrl);
  payload.galleryImages = [...payload.galleryImages, ...uploadedImages];

  await ensureUniqueVariantSkus(Product, payload.variants, req.params.id);
  await Product.findByIdAndUpdate(req.params.id, payload, { runValidators: true });
  req.session.successMessage = "Da cap nhat san pham.";
  return res.redirect("/products");
});

router.delete("/:id", requireAuth, async (req, res) => {
  await Product.findByIdAndDelete(req.params.id);
  req.session.successMessage = "Da xoa san pham.";
  return res.redirect("/products");
});

module.exports = router;
