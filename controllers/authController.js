const User = require("../models/User");
const bcrypt = require("bcryptjs");

class AuthController {
  static registerPage(req, res) {
    res.render("auth/register");
  }

  static loginPage(req, res) {
    res.render("auth/login");
  }

  static async register(req, res) {
    try {
      const { name, email, password, role } = req.body;

      const existingUser = await User.findOne({ email });
      if (existingUser) throw new Error("Email already registered");

      const hashedPassword = await bcrypt.hash(password, 10);

      const user = await User.create({
        name,
        email,
        password: hashedPassword,
        role,
        profileImage: req.file ? req.file.filename : null,
      });

      req.flash("success_msg", "User registered successfully");
      res.redirect("/login");
    } catch (err) {
      req.flash("error_msg", err.message);
      res.redirect("/register");
    }
  }

  static async login(req, res) {
    try {
      const { email, password } = req.body;
      const user = await User.findOne({ email });
      if (!user) throw new Error("Invalid credentials");

      const isMatch = await bcrypt.compare(password, user.password);
      if (!isMatch) throw new Error("Invalid credentials");

      req.session.user = {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      };

      req.flash("success_msg", "Logged in successfully");
      res.redirect("/dashboard");
    } catch (err) {
      req.flash("error_msg", err.message);
      res.redirect("/login");
    }
  }

  static logout(req, res) {
    req.session.destroy(() => {
      res.redirect("/login");
    });
  }
}

module.exports = AuthController;
