require("dotenv").config();
const express = require("express");
const session = require("express-session");
const flash = require("connect-flash");
const path = require("path");
const expressLayouts = require("express-ejs-layouts");

const Blog = require("./models/Blog");
const User = require("./models/User");
const connectDB = require("./config/dbCon");
const authRoutes = require("./routes/authRoutes");
const userRoutes = require("./routes/userRoutes");
const blogRoutes = require("./routes/blogRoutes");

connectDB();

const app = express();

// Middleware
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));
app.use(
  session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
  })
);
app.use(flash());

// express-ejs-layouts
app.use(expressLayouts);
app.set("view engine", "ejs");
app.set("layout", "layouts/main");

// Global Flash & User Middleware
app.use((req, res, next) => {
  res.locals.success_msg = req.flash("success_msg");
  res.locals.error_msg = req.flash("error_msg");
  res.locals.user = req.session.user || null;
  next();
});

// Home Page - List latest blogs
app.get("/", async (req, res) => {
  try {
    const blogs = await Blog.find({ isDeleted: false })
      .populate("author")
      .sort({ createdAt: -1 })
      .limit(6);

    res.render("home", { blogs });
  } catch (err) {
    req.flash("error_msg", err.message);
    res.redirect("/dashboard");
  }
});

// Dashboard
app.get("/dashboard", async (req, res) => {
  if (!req.session.user) return res.redirect("/login");

  const user = req.session.user;
  let totalUsers = 0,
    totalBlogs = 0,
    myBlogs = 0;

  if (user.role === "admin") {
    totalUsers = await User.countDocuments({ role: { $ne: "admin" } });
    totalBlogs = await Blog.countDocuments();
  } else {
    myBlogs = await Blog.countDocuments({ author: user._id, isDeleted: false });
  }

  res.render("dashboard", {
    totalUsers,
    totalBlogs,
    myBlogs,
    active: "dashboard",
  });
});

// Routes
app.use("/", authRoutes);
app.use("/users", userRoutes);
app.use("/blogs", blogRoutes);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () =>
  console.log(`Server running at http://localhost:${PORT}`)
);
