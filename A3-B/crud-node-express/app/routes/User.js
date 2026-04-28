const express = require("express");
const UserController = require("../controllers/User");

const router = express.Router();

router.get("/", UserController.findAll);
router.get("/:id", UserController.findOne);
router.post("/", UserController.create);
router.post("/register", UserController.create);
router.post("/login", UserController.login);
router.patch("/:id", UserController.update);
router.delete("/:id", UserController.destroy);

module.exports = router;
