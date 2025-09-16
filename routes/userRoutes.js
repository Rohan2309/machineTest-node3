const express = require("express");
const router = express.Router();
const UserController = require("../controllers/userController");
const { ensureAuth, ensureAdmin } = require("../middlewares/authMiddleware");

router.use(ensureAuth);
router.use(ensureAdmin);

router.get("/", UserController.listUsers);
router.get("/delete/:id", UserController.deleteUser);

module.exports = router;
