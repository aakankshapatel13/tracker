const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");
const { getProducts, addProduct, deleteProduct } = require("../controllers/productController");

router.get("/", authMiddleware, getProducts);
router.post("/", authMiddleware, addProduct);
router.delete("/:id", authMiddleware, deleteProduct);

module.exports = router;
