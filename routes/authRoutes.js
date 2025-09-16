const express = require("express");
const router = express.Router();
const AuthController = require("../controllers/authController");
const { profileUpload } = require("../middlewares/uploadMiddleware");

router.get("/register", AuthController.registerPage);
router.post(
  "/register",
  profileUpload.single("profileImage"),
  AuthController.register
);

router.get("/login", AuthController.loginPage);
router.post("/login", AuthController.login);

router.get("/logout", AuthController.logout);

module.exports = router;
