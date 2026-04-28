const path = require("path");
const multer = require("multer");

const storage = multer.diskStorage({
  destination: path.join(process.cwd(), "public", "uploads"),
  filename(req, file, cb) {
    const extension = path.extname(file.originalname || "");
    const safeName = path.basename(file.originalname || "image", extension).replace(/[^a-zA-Z0-9-_]/g, "-");
    cb(null, `${Date.now()}-${safeName}${extension}`);
  },
});

module.exports = multer({ storage });
