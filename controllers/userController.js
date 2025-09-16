const User = require("../models/User");
const fs = require("fs");
const path = require("path");

class UserController {
  // Listing all users (Admin only have access)
  static async listUsers(req, res) {
    try {
      const users = await User.find();
      res.render("users", { users });
    } catch (err) {
      req.flash("error_msg", err.message);
      res.redirect("/dashboard");
    }
  }

  // Delete user (Admin only have access)
  static async deleteUser(req, res) {
    try {
      const user = await User.findById(req.params.id);
      if (!user) throw new Error("User not found");

      // Remove profile image
      if (user.profileImage) {
        const filePath = path.join(
          __dirname,
          "../public/uploads/profiles/",
          user.profileImage
        );
        if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
      }

      await User.findByIdAndDelete(req.params.id);
      req.flash("success_msg", "User deleted successfully");
      res.redirect("/users");
    } catch (err) {
      req.flash("error_msg", err.message);
      res.redirect("/users");
    }
  }
}

module.exports = UserController;
