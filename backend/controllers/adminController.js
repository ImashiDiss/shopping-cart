const asyncHandler = require('express-async-handler');
const Product = require('../models/Product');
const Category = require('../models/Category');
const User = require('../models/User');
const Order = require('../models/Order');

// @desc    Get admin statistics
// @route   GET /api/admin/stats
// @access  Private/Admin
const getStats = asyncHandler(async (req, res) => {
  const totalProducts = await Product.countDocuments({});
  const totalCategories = await Category.countDocuments({});
  const totalUsers = await User.countDocuments({});

  res.json({ totalProducts, totalCategories, totalUsers });
});

// @desc    Get admin dashboard data (single call)
// @route   GET /api/admin/dashboard
// @access  Private/Admin
const getDashboard = asyncHandler(async (req, res) => {
  const totalProducts = await Product.countDocuments({});
  const totalCategories = await Category.countDocuments({});
  const totalUsers = await User.countDocuments({});
  const lowStockCount = await Product.countDocuments({ stock: { $gte: 1, $lte: 5 } });
  const outOfStockCount = await Product.countDocuments({ stock: 0 });

  const recentProducts = await Product.find({})
    .populate('categoryId', 'name')
    .sort('-createdAt')
    .limit(5);

  const lowStockProducts = await Product.find({ stock: { $lte: 5 } })
    .populate('categoryId', 'name')
    .sort('stock');

  res.json({
    totalProducts,
    totalCategories,
    totalUsers,
    lowStockCount,
    outOfStockCount,
    recentProducts,
    lowStockProducts,
  });
});

// ─── Admin Product CRUD ─────────────────────────────────────────

// @desc    Get all products (admin) with search, category, and stock filter
// @route   GET /api/admin/products
// @access  Private/Admin
const adminGetProducts = asyncHandler(async (req, res) => {
  const { keyword, category, stockFilter } = req.query;
  const query = {};

  if (keyword) {
    query.name = { $regex: keyword, $options: 'i' };
  }

  if (category) {
    query.categoryId = category;
  }

  if (stockFilter === 'low-stock') {
    query.stock = { $lte: 5 };
  } else if (stockFilter === 'low') {
    query.stock = { $gte: 1, $lte: 5 };
  } else if (stockFilter === 'out') {
    query.stock = 0;
  } else if (stockFilter === 'in') {
    query.stock = { $gt: 5 };
  }

  const products = await Product.find(query).populate('categoryId', 'name').sort('-createdAt');
  res.json(products);
});

// @desc    Create a product (admin)
// @route   POST /api/admin/products
// @access  Private/Admin
const adminCreateProduct = asyncHandler(async (req, res) => {
  const { name, price, description, image, categoryId, stock } = req.body;

  if (!name || !price || !description || !image || !categoryId) {
    res.status(400);
    throw new Error('Please provide all required fields');
  }

  const product = await Product.create({
    name,
    price,
    description,
    image,
    categoryId,
    stock: stock !== undefined && stock !== '' ? Number(stock) : 0,
  });

  const populated = await product.populate('categoryId', 'name');
  res.status(201).json(populated);
});

// @desc    Update a product (admin)
// @route   PUT /api/admin/products/:id
// @access  Private/Admin
const adminUpdateProduct = asyncHandler(async (req, res) => {
  const { name, price, description, image, categoryId, stock } = req.body;

  const product = await Product.findById(req.params.id);
  if (!product) {
    res.status(404);
    throw new Error('Product not found');
  }

  product.name = name ?? product.name;
  product.price = price ?? product.price;
  product.description = description ?? product.description;
  product.image = image ?? product.image;
  product.categoryId = categoryId ?? product.categoryId;
  product.stock = stock !== undefined && stock !== '' ? Number(stock) : product.stock;

  const updated = await product.save();
  const populated = await updated.populate('categoryId', 'name');
  res.json(populated);
});

// @desc    Delete a product (admin)
// @route   DELETE /api/admin/products/:id
// @access  Private/Admin
const adminDeleteProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) {
    res.status(404);
    throw new Error('Product not found');
  }
  await product.deleteOne();
  res.json({ message: 'Product removed' });
});

// ─── Admin Category CRUD ───────────────────────────────────────

// @desc    Get all categories (admin)
// @route   GET /api/admin/categories
// @access  Private/Admin
const adminGetCategories = asyncHandler(async (req, res) => {
  const categories = await Category.find({}).sort('-createdAt');
  res.json(categories);
});

// @desc    Create a category (admin)
// @route   POST /api/admin/categories
// @access  Private/Admin
const adminCreateCategory = asyncHandler(async (req, res) => {
  const { name, image } = req.body;

  if (!name || !image) {
    res.status(400);
    throw new Error('Please provide name and image');
  }

  const exists = await Category.findOne({ name });
  if (exists) {
    res.status(400);
    throw new Error('Category already exists');
  }

  const category = await Category.create({ name, image });
  res.status(201).json(category);
});

// @desc    Update a category (admin)
// @route   PUT /api/admin/categories/:id
// @access  Private/Admin
const adminUpdateCategory = asyncHandler(async (req, res) => {
  const { name, image } = req.body;
  const category = await Category.findById(req.params.id);

  if (!category) {
    res.status(404);
    throw new Error('Category not found');
  }

  category.name = name ?? category.name;
  category.image = image ?? category.image;
  const updated = await category.save();
  res.json(updated);
});

// @desc    Delete a category (admin)
// @route   DELETE /api/admin/categories/:id
// @access  Private/Admin
const adminDeleteCategory = asyncHandler(async (req, res) => {
  const category = await Category.findById(req.params.id);
  if (!category) {
    res.status(404);
    throw new Error('Category not found');
  }

  const productsUsing = await Product.countDocuments({ categoryId: req.params.id });
  if (productsUsing > 0) {
    res.status(400);
    throw new Error(`Cannot delete category: ${productsUsing} product(s) are using it`);
  }

  await category.deleteOne();
  res.json({ message: 'Category removed' });
});

// @desc    Get recent products (latest 5)
// @route   GET /api/admin/recent-products
// @access  Private/Admin
const getRecentProducts = asyncHandler(async (req, res) => {
  const products = await Product.find({})
    .populate('categoryId', 'name')
    .sort('-createdAt')
    .limit(5);
  res.json(products);
});

// @desc    Get low stock products count
// @route   GET /api/admin/low-stock
// @access  Private/Admin
const getLowStockProducts = asyncHandler(async (req, res) => {
  const count = await Product.countDocuments({ stock: { $lte: 5 } });
  const products = await Product.find({ stock: { $lte: 5 } })
    .populate('categoryId', 'name')
    .sort('stock');
  res.json({ count, products });
});

// @desc    Get all users
// @route   GET /api/admin/users
// @access  Private/Admin
const getUsers = asyncHandler(async (req, res) => {
  const users = await User.find({}).select('-password').sort('-createdAt');
  res.json(users);
});

// @desc    Toggle user role (admin/user)
// @route   PUT /api/admin/users/:id/toggle-role
// @access  Private/Admin
const toggleUserRole = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) {
    res.status(404);
    throw new Error('User not found');
  }
  if (user._id.toString() === req.user._id.toString()) {
    res.status(400);
    throw new Error('Cannot change your own role');
  }
  user.role = user.role === 'admin' ? 'user' : 'admin';
  const updated = await user.save();
  res.json({ _id: updated._id, name: updated.name, email: updated.email, role: updated.role });
});

// ─── Admin Order Management ─────────────────────────────────────

// @desc    Get all orders (admin)
// @route   GET /api/admin/orders
// @access  Private/Admin
const getOrders = asyncHandler(async (req, res) => {
  const { status } = req.query;
  const query = {};
  if (status && ['pending', 'processing', 'shipped', 'delivered', 'cancelled'].includes(status)) {
    query.status = status;
  }
  const orders = await Order.find(query)
    .populate('userId', 'name email')
    .sort('-createdAt');
  res.json(orders);
});

// @desc    Update order status (admin)
// @route   PUT /api/admin/orders/:id/status
// @access  Private/Admin
const updateOrderStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;
  if (!status || !['pending', 'processing', 'shipped', 'delivered', 'cancelled'].includes(status)) {
    res.status(400);
    throw new Error('Invalid status value');
  }
  const order = await Order.findById(req.params.id);
  if (!order) {
    res.status(404);
    throw new Error('Order not found');
  }
  order.status = status;
  order.updatedAt = Date.now();
  const updated = await order.save();
  res.json(updated);
});

module.exports = {
  getStats,
  getDashboard,
  adminGetProducts,
  adminCreateProduct,
  adminUpdateProduct,
  adminDeleteProduct,
  adminGetCategories,
  adminCreateCategory,
  adminUpdateCategory,
  adminDeleteCategory,
  getRecentProducts,
  getLowStockProducts,
  getUsers,
  toggleUserRole,
  getOrders,
  updateOrderStatus,
};
