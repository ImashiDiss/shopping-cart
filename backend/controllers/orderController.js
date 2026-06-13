const asyncHandler = require('express-async-handler');
const Order = require('../models/Order');
const Product = require('../models/Product');
const Cart = require('../models/Cart');

// @desc    Place a new order
// @route   POST /api/orders
// @access  Private
const placeOrder = asyncHandler(async (req, res) => {
  const { items } = req.body;

  if (!items || items.length === 0) {
    res.status(400);
    throw new Error('No order items');
  }

  // ── Phase 1: Validate all items ──────────────────────────────
  const orderItems = [];
  let totalPrice = 0;

  for (const item of items) {
    const product = await Product.findById(item.productId);

    if (!product) {
      res.status(404);
      throw new Error(`Product not found: ${item.productId}`);
    }

    if (product.stock < item.quantity) {
      res.status(400);
      throw new Error(`Insufficient stock for product "${product.name}". Available: ${product.stock}, requested: ${item.quantity}`);
    }

    orderItems.push({
      productId: product._id,
      name: product.name,
      image: product.image,
      price: product.price,
      quantity: item.quantity,
    });

    totalPrice += product.price * item.quantity;
  }

  totalPrice = Math.round(totalPrice * 100) / 100;

  // ── Phase 2: Create order (no stock change yet) ─────────────
  const order = await Order.create({
    userId: req.user._id,
    items: orderItems,
    totalPrice,
  });

  // ── Phase 3: Deduct stock atomically for all items ──────────
  const deducted = [];

  try {
    for (const item of orderItems) {
      const updated = await Product.findOneAndUpdate(
        { _id: item.productId, stock: { $gte: item.quantity } },
        { $inc: { stock: -item.quantity } },
        { new: true }
      );

      if (!updated) {
        throw new Error(`Failed to reserve stock for "${item.name}". It may have just sold out.`);
      }

      deducted.push(item.productId.toString());
    }
  } catch (err) {
    // Rollback: restore stock for every item that was deducted
    for (const item of orderItems) {
      if (deducted.includes(item.productId.toString())) {
        await Product.updateOne(
          { _id: item.productId },
          { $inc: { stock: item.quantity } }
        );
      }
    }

    // Mark the order as cancelled since stock could not be reserved
    order.status = 'cancelled';
    await order.save();

    res.status(400);
    throw new Error(err.message);
  }

  // ── Phase 4: Clear cart ─────────────────────────────────────
  await Cart.findOneAndUpdate(
    { userId: req.user._id },
    { $set: { items: [] } }
  );

  res.status(201).json(order);
});

// @desc    Get logged-in user's orders
// @route   GET /api/orders
// @access  Private
const getUserOrders = asyncHandler(async (req, res) => {
  const orders = await Order.find({ userId: req.user._id }).sort('-createdAt');
  res.json(orders);
});

// @desc    Get order by ID
// @route   GET /api/orders/:id
// @access  Private
const getOrderById = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id);

  if (!order) {
    res.status(404);
    throw new Error('Order not found');
  }

  if (order.userId.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
    res.status(401);
    throw new Error('Not authorized to view this order');
  }

  res.json(order);
});

module.exports = { placeOrder, getUserOrders, getOrderById };
