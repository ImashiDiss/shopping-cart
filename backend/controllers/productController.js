const asyncHandler = require('express-async-handler');
const Product = require('../models/Product');

// @desc    Fetch all products
// @route   GET /api/products
// @access  Public
const getProducts = asyncHandler(async (req, res) => {
  const pageSize = req.query.pageNumber ? 8 : 1000;
  const page = Number(req.query.pageNumber) || 1;
  const category = req.query.category || '';
  const keyword = req.query.keyword
    ? {
        name: {
          $regex: req.query.keyword,
          $options: 'i',
        },
      }
    : {};

  const filter = { ...keyword };
  if (category) {
    filter.categoryId = category;
  }

  const count = await Product.countDocuments({ ...filter });
  const products = await Product.find({ ...filter })
    .limit(pageSize)
    .skip(pageSize * (page - 1))
    .populate('categoryId', 'name');

  res.json({ products, page, pages: Math.ceil(count / pageSize) });
});

// @desc    Fetch single product
// @route   GET /api/products/:id
// @access  Public
const getProductById = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id).populate('categoryId', 'name');

  if (product) {
    res.json(product);
  } else {
    res.status(404);
    throw new Error('Product not found');
  }
});

// @desc    Delete a product
// @route   DELETE /api/products/:id
// @access  Private/Admin
const deleteProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);

  if (product) {
    await product.deleteOne();
    res.json({ message: 'Product removed' });
  } else {
    res.status(404);
    throw new Error('Product not found');
  }
});

// @desc    Create a product
// @route   POST /api/products
// @access  Private/Admin
const createProduct = asyncHandler(async (req, res) => {
  const { name, price, description, image, categoryId } = req.body;

  const product = new Product({
    name,
    price,
    description,
    image,
    categoryId,
  });

  const createdProduct = await product.save();
  res.status(201).json(createdProduct);
});

// @desc    Update a product
// @route   PUT /api/products/:id
// @access  Private/Admin
const updateProduct = asyncHandler(async (req, res) => {
  const { name, price, description, image, categoryId } = req.body;

  const product = await Product.findById(req.params.id);

  if (product) {
    product.name = name || product.name;
    product.price = price || product.price;
    product.description = description || product.description;
    product.image = image || product.image;
    product.categoryId = categoryId || product.categoryId;

    const updatedProduct = await product.save();
    res.json(updatedProduct);
  } else {
    res.status(404);
    throw new Error('Product not found');
  }
});

// @desc    Check stock for multiple products
// @route   POST /api/products/check-stock
// @access  Public
const checkStock = asyncHandler(async (req, res) => {
  const { items } = req.body;

  if (!items || !Array.isArray(items) || items.length === 0) {
    res.status(400);
    throw new Error('No items provided');
  }

  const results = await Promise.all(
    items.map(async (item) => {
      const product = await Product.findById(item.productId).select('name stock');
      if (!product) {
        return { productId: item.productId, name: 'Unknown', stock: 0, available: false, requested: item.quantity };
      }
      return {
        productId: product._id,
        name: product.name,
        stock: product.stock,
        available: product.stock >= item.quantity,
        requested: item.quantity,
      };
    })
  );

  res.json(results);
});

module.exports = {
  getProducts,
  getProductById,
  deleteProduct,
  createProduct,
  updateProduct,
  checkStock,
};
