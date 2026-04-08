const Product = require("../models/Product");

// GET /api/products
exports.getProducts = async (req, res) => {
  try {
    const products = await Product.find({ user: req.user.id });

    return res.status(200).json(products);
  } catch (err) {
    console.error("Get products error:", err);
    return res.status(500).json({ message: "Server error fetching products" });
  }
};

// POST /api/products
exports.addProduct = async (req, res) => {
  try {
    const { name, category, openedDate, pao } = req.body;

    const product = new Product({
      user: req.user.id,
      name,
      category,
      openedDate,
      pao,
    });

    await product.save();

    return res.status(201).json(product);
  } catch (err) {
    console.error("Add product error:", err);
    return res.status(500).json({ message: "Server error creating product" });
  }
};

// DELETE /api/products/:id
exports.deleteProduct = async (req, res) => {
  try {
    await Product.findByIdAndDelete(req.params.id);

    return res.status(200).json({ message: "Product deleted successfully" });
  } catch (err) {
    console.error("Delete product error:", err);
    return res.status(500).json({ message: "Server error deleting product" });
  }
};
