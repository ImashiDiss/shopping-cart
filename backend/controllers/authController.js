const asyncHandler = require('express-async-handler');
const { OAuth2Client } = require('google-auth-library');
const User = require('../models/User');
const jwt = require('jsonwebtoken');

const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: '30d',
  });
};

const registerUser = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;

  const userExists = await User.findOne({ email });
  if (userExists) {
    res.status(400);
    throw new Error('User already exists');
  }

  const adminEmails = process.env.ADMIN_EMAILS ? process.env.ADMIN_EMAILS.split(',').map(e => e.trim().toLowerCase()) : [];
  const isAdminEmail = adminEmails.includes(email.trim().toLowerCase());

  const user = await User.create({
    name,
    email,
    password,
    role: isAdminEmail ? 'admin' : 'user',
  });

  if (user) {
    res.status(201).json({
      _id: user._id,
      name: user.name,
      email: user.email,
      profilePicture: user.profilePicture,
      phoneNumber: user.phoneNumber,
      address: user.address,
      role: user.role,
      token: generateToken(user._id),
    });
  } else {
    res.status(400);
    throw new Error('Invalid user data');
  }
});

const loginUser = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email });

  if (user && (!user.googleId || user.matchPassword(password))) {
    res.json({
      _id: user._id,
      name: user.name,
      email: user.email,
      profilePicture: user.profilePicture,
      phoneNumber: user.phoneNumber,
      address: user.address,
      role: user.role,
      token: generateToken(user._id),
    });
  } else {
    res.status(401);
    throw new Error('Invalid email or password');
  }
});

// @desc    Auth user & get token (Google)
// @route   POST /api/auth/google
// @access  Public
const googleLogin = asyncHandler(async (req, res) => {
  const { idToken } = req.body;
  const googleClientId = process.env.GOOGLE_CLIENT_ID ? process.env.GOOGLE_CLIENT_ID.trim() : '';

  const client = new OAuth2Client(googleClientId);

  const ticket = await client.verifyIdToken({
    idToken,
    audience: googleClientId,
  });

  const { name, email, picture, sub } = ticket.getPayload();

  let user = await User.findOne({ email });

  const adminEmails = process.env.ADMIN_EMAILS ? process.env.ADMIN_EMAILS.split(',').map(e => e.trim().toLowerCase()) : [];
  const isAdminEmail = adminEmails.includes(email.trim().toLowerCase());

  if (user) {
    user.googleId = sub;
    user.profilePicture = picture;
    if (isAdminEmail) user.role = 'admin';
    await user.save();
  } else {
    user = await User.create({
      name,
      email,
      profilePicture: picture,
      googleId: sub,
      role: isAdminEmail ? 'admin' : 'user',
    });
  }

  res.json({
    _id: user._id,
    name: user.name,
    email: user.email,
    profilePicture: user.profilePicture,
    phoneNumber: user.phoneNumber,
    address: user.address,
    role: isAdminEmail ? 'admin' : user.role,
    token: generateToken(user._id),
  });
});

// @desc    Get current user profile
// @route   GET /api/auth/profile
// @access  Private
const getUserProfile = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);

  if (user) {
    res.json({
      _id: user._id,
      name: user.name,
      email: user.email,
      profilePicture: user.profilePicture,
      phoneNumber: user.phoneNumber,
      address: user.address,
      role: user.role,
    });
  } else {
    res.status(404);
    throw new Error('User not found');
  }
});

const updateUserProfile = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);

  if (!user) {
    res.status(404);
    throw new Error('User not found');
  }

  user.name = req.body.name || user.name;
  user.email = req.body.email || user.email;
  user.phoneNumber = req.body.phoneNumber !== undefined ? req.body.phoneNumber : user.phoneNumber;

  if (req.body.address) {
    user.address = {
      street: req.body.address.street || user.address?.street || '',
      city: req.body.address.city || user.address?.city || '',
      state: req.body.address.state || user.address?.state || '',
      zipCode: req.body.address.zipCode || user.address?.zipCode || '',
      country: req.body.address.country || user.address?.country || '',
    };
  }

  const updatedUser = await user.save();

  res.json({
    _id: updatedUser._id,
    name: updatedUser.name,
    email: updatedUser.email,
    profilePicture: updatedUser.profilePicture,
    phoneNumber: updatedUser.phoneNumber,
    address: updatedUser.address,
    role: updatedUser.role,
    token: generateToken(updatedUser._id),
  });
});

module.exports = { registerUser, loginUser, googleLogin, getUserProfile, updateUserProfile };
