const express = require("express");
const router = express.Router();
const BlogController = require("../controllers/blogController");
const { ensureAuth } = require("../middlewares/authMiddleware");
const { blogUpload } = require("../middlewares/uploadMiddleware");

router.get("/create", ensureAuth, BlogController.createBlogPage);

router.post(
  "/create",
  ensureAuth,
  blogUpload.single("image"),
  BlogController.createBlog
);

router.get("/edit/:id", ensureAuth, BlogController.editBlogPage);
router.post(
  "/edit/:id",
  ensureAuth,
  blogUpload.single("image"),
  BlogController.updateBlog
);

router.get("/delete/:id", ensureAuth, BlogController.deleteBlog);

router.get("/", BlogController.listBlogs);

router.get("/:id", BlogController.viewBlog);
module.exports = router;
