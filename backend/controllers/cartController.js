const asyncHandler = require('express-async-handler');
const Cart = require('../models/Cart');

// @desc    Get user cart
// @route   GET /api/cart
// @access  Private
const getCart = asyncHandler(async (req, res) => {
  let cart = await Cart.findOne({ userId: req.user._id }).populate('items.productId');

  if (!cart) {
    cart = await Cart.create({ userId: req.user._id, items: [] });
  }

  res.json(cart);
});

// @desc    Update cart items
// @route   POST /api/cart
// @access  Private
const updateCart = asyncHandler(async (req, res) => {
  const { items } = req.body; // Array of { productId, quantity }

  let cart = await Cart.findOne({ userId: req.user._id });

  if (cart) {
    cart.items = items;
    await cart.save();
  } else {
    cart = await Cart.create({ userId: req.user._id, items });
  }

  const updatedCart = await Cart.findById(cart._id).populate('items.productId');
  res.json(updatedCart);
});

// @desc    Clear cart
// @route   DELETE /api/cart
// @access  Private
const clearCart = asyncHandler(async (req, res) => {
  const cart = await Cart.findOne({ userId: req.user._id });

  if (cart) {
    cart.items = [];
    await cart.save();
    res.json({ message: 'Cart cleared' });
  } else {
    res.status(404);
    throw new Error('Cart not found');
  }
});

module.exports = { getCart, updateCart, clearCart };
