const multer = require("multer");
const path = require("path");
const fs = require("fs");

const createDir = (dir) => {
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
};

// Profile Upload
createDir("./public/uploads/profiles");
const profileStorage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, "./public/uploads/profiles"),
  filename: (req, file, cb) =>
    cb(null, Date.now() + path.extname(file.originalname)),
});
const profileUpload = multer({ storage: profileStorage });

// Blog Upload
createDir("./public/uploads/blogs");
const blogStorage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, "./public/uploads/blogs"),
  filename: (req, file, cb) =>
    cb(null, Date.now() + path.extname(file.originalname)),
});
const blogUpload = multer({ storage: blogStorage });

module.exports = { profileUpload, blogUpload };
