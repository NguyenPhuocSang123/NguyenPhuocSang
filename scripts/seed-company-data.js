require("dotenv").config();

const connectDatabase = require("../src/config/db");
const User = require("../src/models/User");
const Warehouse = require("../src/models/Warehouse");
const Product = require("../src/models/Product");
const ImportReceipt = require("../src/models/ImportReceipt");
const ExportReceipt = require("../src/models/ExportReceipt");
const InventoryLog = require("../src/models/InventoryLog");
const { applyInventoryChange } = require("../src/utils/inventory");
const { syncProductTotalsFromVariants } = require("../src/utils/product");

const MONGODB_URI = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/warehouse_management";

function daysAgo(days) {
  const date = new Date();
  date.setDate(date.getDate() - days);
  date.setHours(8, 0, 0, 0);
  return date;
}

async function resetCollections() {
  await Promise.all([
    InventoryLog.deleteMany({}),
    ImportReceipt.deleteMany({}),
    ExportReceipt.deleteMany({}),
    Product.deleteMany({}),
    Warehouse.deleteMany({}),
    User.deleteMany({}),
  ]);
}

async function createUsers() {
  const users = await User.create(
    [
      { fullName: "Nguyen Van Quan", username: "admin", email: "admin@test.com", password: "admin123", role: "admin", isActive: true },
      { fullName: "Tran Thi Lan", username: "qlkho", email: "qlkho@test.com", password: "manager123", role: "manager", isActive: true },
      { fullName: "Le Minh Hung", username: "nhapkho", email: "nhapkho@test.com", password: "staff123", role: "staff", isActive: true },
      { fullName: "Pham Thu Ha", username: "xuatkho", email: "xuatkho@test.com", password: "staff123", role: "staff", isActive: true },
      { fullName: "Do Quoc Bao", username: "kiemsoat", email: "kiemsoat@test.com", password: "staff123", role: "staff", isActive: true },
    ]
  );

  return {
    admin: users[0],
    manager: users[1],
    importStaff: users[2],
    exportStaff: users[3],
    controller: users[4],
  };
}

async function createWarehouses() {
  const warehouses = await Warehouse.insertMany([
    {
      name: "Kho thanh pham trung tam",
      code: "KTP-TT",
      location: "Khu cong nghiep Song Than, Binh Duong",
      description: "Kho chinh luu tru thanh pham da hoan tat dong goi",
    },
    {
      name: "Kho thanh pham mien Bac",
      code: "KTP-MB",
      location: "Gia Lam, Ha Noi",
      description: "Kho trung chuyen giao hang khu vuc mien Bac",
    },
  ]);

  return { central: warehouses[0], north: warehouses[1] };
}

async function createProducts(warehouseMap) {
  const productSeeds = [
    {
      sku: "GIAY-RS-001",
      name: "Giay the thao Runner S1",
      unit: "doi",
      category: "Giay the thao",
      brand: "An Phu Footwear",
      color: "Den trang",
      gender: "Nam",
      material: "Vai luoi, de cao su",
      season: "Quanh nam",
      price: 890000,
      imageUrl: "/uploads/runner-s1.svg",
      galleryImages: ["/uploads/runner-s1.svg"],
      variants: [
        { size: "39", sku: "GIAY-RS-001-39", quantity: 0 },
        { size: "40", sku: "GIAY-RS-001-40", quantity: 0 },
        { size: "41", sku: "GIAY-RS-001-41", quantity: 0 },
        { size: "42", sku: "GIAY-RS-001-42", quantity: 0 },
        { size: "43", sku: "GIAY-RS-001-43", quantity: 0 },
      ],
      description: "Mau giay the thao nam, chat lieu vai luoi, mau den trang",
      warehouse: warehouseMap.central._id,
    },
    {
      sku: "GIAY-CS-002",
      name: "Giay casual Street C2",
      unit: "doi",
      category: "Giay casual",
      brand: "An Phu Footwear",
      color: "Nau kem",
      gender: "Unisex",
      material: "Da PU, de cao su",
      season: "Thu dong",
      price: 760000,
      imageUrl: "/uploads/street-c2.svg",
      galleryImages: ["/uploads/street-c2.svg"],
      variants: [
        { size: "38", sku: "GIAY-CS-002-38", quantity: 0 },
        { size: "39", sku: "GIAY-CS-002-39", quantity: 0 },
        { size: "40", sku: "GIAY-CS-002-40", quantity: 0 },
        { size: "41", sku: "GIAY-CS-002-41", quantity: 0 },
        { size: "42", sku: "GIAY-CS-002-42", quantity: 0 },
      ],
      description: "Mau giay di pho, de cao su, mau nau kem",
      warehouse: warehouseMap.north._id,
    },
  ];

  const products = await Product.insertMany(productSeeds.map((seed) => syncProductTotalsFromVariants({ ...seed })));
  return Object.fromEntries(products.map((product) => [product.sku, product]));
}

async function createImportData(productMap, warehouseMap, userMap) {
  const importPlan = [
    ["PNK-240401", "GIAY-RS-001", warehouseMap.central, "GIAY-RS-001-39", 38, 21, "Nhap thanh pham tu chuyen may de giay dot 1"],
    ["PNK-240402", "GIAY-RS-001", warehouseMap.central, "GIAY-RS-001-40", 42, 19, "Nhap tiep lo Runner S1 size 40"],
    ["PNK-240403", "GIAY-RS-001", warehouseMap.central, "GIAY-RS-001-41", 40, 17, "Nhap tiep lo Runner S1 size 41"],
    ["PNK-240404", "GIAY-RS-001", warehouseMap.central, "GIAY-RS-001-42", 35, 15, "Nhap tiep lo Runner S1 size 42"],
    ["PNK-240405", "GIAY-RS-001", warehouseMap.central, "GIAY-RS-001-43", 25, 12, "Nhap bo sung size 43 cho kenh online"],
    ["PNK-240406", "GIAY-CS-002", warehouseMap.north, "GIAY-CS-002-38", 28, 19, "Nhap lo giay casual giao ve kho mien Bac"],
    ["PNK-240407", "GIAY-CS-002", warehouseMap.north, "GIAY-CS-002-39", 35, 16, "Nhap size 39 phuc vu dai ly trung tam"],
    ["PNK-240408", "GIAY-CS-002", warehouseMap.north, "GIAY-CS-002-40", 30, 13, "Nhap size 40 sau khi hoan tat QC"],
    ["PNK-240409", "GIAY-CS-002", warehouseMap.north, "GIAY-CS-002-41", 25, 10, "Nhap size 41 cho dot giao thu dong"],
    ["PNK-240410", "GIAY-CS-002", warehouseMap.north, "GIAY-CS-002-42", 22, 8, "Nhap size 42 bo sung ton cuoi ky"],
  ];

  for (const [receiptCode, sku, warehouse, variantSku, quantity, days, note] of importPlan) {
    const importDate = daysAgo(days);
    const product = productMap[sku];
    const variant = product.variants.find((item) => item.sku === variantSku);

    await ImportReceipt.create({
      receiptCode,
      product: product._id,
      warehouse: warehouse._id,
      quantity,
      size: variant.size,
      variantSku,
      importDate,
      note,
      performedBy: userMap.importStaff._id,
    });

    await applyInventoryChange({
      productId: product._id,
      actionType: "import",
      variantSku,
      quantity,
      referenceCode: receiptCode,
      note,
      performedBy: userMap.importStaff._id,
    });
  }
}

async function createExportData(productMap, warehouseMap, userMap) {
  const exportPlan = [
    ["PXK-240501", "GIAY-RS-001", warehouseMap.central, "GIAY-RS-001-39", 10, 7, "Xuat giao cua hang flagship TP.HCM"],
    ["PXK-240502", "GIAY-RS-001", warehouseMap.central, "GIAY-RS-001-40", 12, 6, "Xuat tiep size 40 cho don sieu thi the thao"],
    ["PXK-240503", "GIAY-RS-001", warehouseMap.central, "GIAY-RS-001-41", 8, 3, "Xuat don online san thuong mai dien tu"],
    ["PXK-240504", "GIAY-RS-001", warehouseMap.central, "GIAY-RS-001-42", 10, 2, "Xuat bo sung cho cua hang cuoi tuan"],
    ["PXK-240505", "GIAY-RS-001", warehouseMap.central, "GIAY-RS-001-43", 5, 1, "Xuat le cho don hang size lon"],
    ["PXK-240506", "GIAY-CS-002", warehouseMap.north, "GIAY-CS-002-38", 6, 6, "Xuat cho dai ly giay khu vuc Ha Noi"],
    ["PXK-240507", "GIAY-CS-002", warehouseMap.north, "GIAY-CS-002-39", 7, 4, "Xuat size 39 cho cua hang trung tam"],
    ["PXK-240508", "GIAY-CS-002", warehouseMap.north, "GIAY-CS-002-40", 8, 3, "Xuat bo sung kenh thuong mai"],
    ["PXK-240509", "GIAY-CS-002", warehouseMap.north, "GIAY-CS-002-41", 5, 2, "Xuat cho chuong trinh khuyen mai"],
    ["PXK-240510", "GIAY-CS-002", warehouseMap.north, "GIAY-CS-002-42", 5, 1, "Xuat bo sung cua hang ban le cuoi tuan"],
  ];

  for (const [receiptCode, sku, warehouse, variantSku, quantity, days, note] of exportPlan) {
    const exportDate = daysAgo(days);
    const product = productMap[sku];
    const variant = product.variants.find((item) => item.sku === variantSku);

    await applyInventoryChange({
      productId: product._id,
      actionType: "export",
      variantSku,
      quantity,
      referenceCode: receiptCode,
      note,
      performedBy: userMap.exportStaff._id,
    });

    await ExportReceipt.create({
      receiptCode,
      product: product._id,
      warehouse: warehouse._id,
      quantity,
      size: variant.size,
      variantSku,
      exportDate,
      note,
      performedBy: userMap.exportStaff._id,
    });
  }
}

async function main() {
  await connectDatabase(MONGODB_URI);
  await resetCollections();

  const userMap = await createUsers();
  const warehouseMap = await createWarehouses();
  const productMap = await createProducts(warehouseMap);

  await createImportData(productMap, warehouseMap, userMap);
  await createExportData(productMap, warehouseMap, userMap);

  const [userCount, warehouseCount, productCount, importCount, exportCount, logCount] = await Promise.all([
    User.countDocuments(),
    Warehouse.countDocuments(),
    Product.countDocuments(),
    ImportReceipt.countDocuments(),
    ExportReceipt.countDocuments(),
    InventoryLog.countDocuments(),
  ]);

  console.log("Da seed xong du lieu mau cong ty:");
  console.log({ database: MONGODB_URI, userCount, warehouseCount, productCount, importCount, exportCount, logCount });
  process.exit(0);
}

main().catch((error) => {
  console.error("Seed that bai", error);
  process.exit(1);
});
