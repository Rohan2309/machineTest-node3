const Blog = require("../models/Blog");
const fs = require("fs");
const path = require("path");

class BlogController {
  // List all blogs (public)
  static async listBlogs(req, res) {
    try {
      const blogs = await Blog.find({ isDeleted: false }).populate("author");
      res.render("blogs/index", { blogs });
    } catch (err) {
      req.flash("error_msg", err.message);
      res.redirect("/dashboard");
    }
  }

  // View single blog (public)
  static async viewBlog(req, res) {
    try {
      const blog = await Blog.findById(req.params.id).populate("author");
      if (!blog || blog.isDeleted) throw new Error("Blog not found");
      res.render("blogs/view", { blog });
    } catch (err) {
      req.flash("error_msg", err.message);
      res.redirect("/blogs");
    }
  }

  // Show create form
  static createBlogPage(req, res) {
    res.render("blogs/create");
  }

  // Create blog (user/admin)
  static async createBlog(req, res) {
    try {
      const { title, content } = req.body;

      const blog = await Blog.create({
        title,
        content,
        author: req.session.user._id,
        image: req.file ? req.file.filename : null,
      });

      req.flash("success_msg", "Blog created successfully");
      res.redirect("/blogs");
    } catch (err) {
      req.flash("error_msg", err.message);
      res.redirect("/blogs/create");
    }
  }

  // Show edit form
  static async editBlogPage(req, res) {
    try {
      const blog = await Blog.findById(req.params.id);
      if (!blog || blog.isDeleted) throw new Error("Blog not found");

      // Only admin or owner
      if (
        req.session.user.role !== "admin" &&
        blog.author.toString() !== req.session.user._id
      ) {
        req.flash("error_msg", "Access denied");
        return res.redirect("/blogs");
      }

      res.render("blogs/edit", { blog });
    } catch (err) {
      req.flash("error_msg", err.message);
      res.redirect("/blogs");
    }
  }

  // Update blog
  static async updateBlog(req, res) {
    try {
      const blog = await Blog.findById(req.params.id);
      if (!blog || blog.isDeleted) throw new Error("Blog not found");

      // Only admin or owner
      if (
        req.session.user.role !== "admin" &&
        blog.author.toString() !== req.session.user._id
      ) {
        req.flash("error_msg", "Access denied");
        return res.redirect("/blogs");
      }

      const { title, content } = req.body;

      // Remove old image if replaced
      if (req.file && blog.image) {
        const oldPath = path.join(
          __dirname,
          "../public/uploads/blogs/",
          blog.image
        );
        if (fs.existsSync(oldPath)) fs.unlinkSync(oldPath);
      }

      blog.title = title;
      blog.content = content;
      if (req.file) blog.image = req.file.filename;

      await blog.save();

      req.flash("success_msg", "Blog updated successfully");
      res.redirect("/blogs");
    } catch (err) {
      req.flash("error_msg", err.message);
      res.redirect(`/blogs/edit/${req.params.id}`);
    }
  }

  // Delete blog
  static async deleteBlog(req, res) {
    try {
      const blog = await Blog.findById(req.params.id);
      if (!blog) throw new Error("Blog not found");

      // Admin can hard delete any blog
      if (req.session.user.role === "admin") {
        if (blog.image) {
          const filePath = path.join(
            __dirname,
            "../public/uploads/blogs/",
            blog.image
          );
          if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
        }
        await Blog.findByIdAndDelete(req.params.id);
      } else {
        // User can only soft delete their own blog
        if (blog.author.toString() !== req.session.user._id) {
          req.flash("error_msg", "Access denied");
          return res.redirect("/blogs");
        }
        blog.isDeleted = true;
        await blog.save();
      }

      req.flash("success_msg", "Blog deleted successfully");
      res.redirect("/blogs");
    } catch (err) {
      req.flash("error_msg", err.message);
      res.redirect("/blogs");
    }
  }
}

module.exports = BlogController;
