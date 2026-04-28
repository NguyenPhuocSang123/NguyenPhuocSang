const User = require("../models/User");
const Warehouse = require("../models/Warehouse");

async function ensureDefaultAdmin() {
  const admin = await User.findOne({ username: "admin" });
  if (!admin) {
    await User.create({
      fullName: "System Administrator",
      username: "admin",
      email: "admin@test.com",
      password: "admin123",
      role: "admin",
    });
  }

  const warehouse = await Warehouse.findOne({ code: "KTP-01" });
  if (!warehouse) {
    await Warehouse.create({
      name: "Kho thanh pham chinh",
      code: "KTP-01",
      location: "Tru so chinh",
      description: "Kho mac dinh duoc tao khi khoi dong he thong",
    });
  }
}

module.exports = ensureDefaultAdmin;
