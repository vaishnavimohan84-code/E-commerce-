const mongoose = require("mongoose");
const Product = require("../models/Product");
const sampleProducts = require("../data/products");

const getSampleProducts = (query) => {
  const keyword = query.keyword?.toLowerCase();
  const filtered = sampleProducts.filter((product) => {
    const matchesKeyword = !keyword || product.name.toLowerCase().includes(keyword);
    const matchesCategory = !query.category || product.category === query.category;
    return matchesKeyword && matchesCategory;
  });

  return filtered.map((product, index) => ({
    ...product,
    _id: `sample-${index + 1}`,
  }));
};

// @desc  Get all products (supports search, category filter & pagination)
// @route GET /api/products
const getProducts = async (req, res) => {
  try {
    const pageSize = Number(req.query.limit) || 12;
    const page = Number(req.query.page) || 1;

    if (mongoose.connection.readyState !== 1) {
      const fallbackProducts = getSampleProducts(req.query);
      const start = pageSize * (page - 1);
      const products = fallbackProducts.slice(start, start + pageSize);

      return res.json({
        products,
        page,
        pages: Math.ceil(fallbackProducts.length / pageSize),
        total: fallbackProducts.length,
      });
    }

    const keyword = req.query.keyword
      ? { name: { $regex: req.query.keyword, $options: "i" } }
      : {};

    const category = req.query.category ? { category: req.query.category } : {};

    const filter = { ...keyword, ...category };

    const count = await Product.countDocuments(filter);
    const products = await Product.find(filter)
      .limit(pageSize)
      .skip(pageSize * (page - 1))
      .sort({ createdAt: -1 });

    res.json({ products, page, pages: Math.ceil(count / pageSize), total: count });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc  Get single product by ID
// @route GET /api/products/:id
const getProductById = async (req, res) => {
  try {
    if (req.params.id.startsWith("sample-")) {
      const sampleProduct = getSampleProducts({}).find((product) => product._id === req.params.id);
      if (!sampleProduct) return res.status(404).json({ message: "Product not found" });
      return res.json(sampleProduct);
    }

    if (mongoose.connection.readyState !== 1) {
      return res.status(503).json({ message: "Product details require a database connection" });
    }

    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ message: "Product not found" });
    res.json(product);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc  Create a product (admin only)
// @route POST /api/products
const createProduct = async (req, res) => {
  try {
    const product = new Product(req.body);
    const created = await product.save();
    res.status(201).json(created);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc  Update a product (admin only)
// @route PUT /api/products/:id
const updateProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ message: "Product not found" });

    Object.assign(product, req.body);
    const updated = await product.save();
    res.json(updated);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc  Delete a product (admin only)
// @route DELETE /api/products/:id
const deleteProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ message: "Product not found" });

    await product.deleteOne();
    res.json({ message: "Product removed" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
};
