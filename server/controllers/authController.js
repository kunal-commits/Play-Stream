const jwt = require('jsonwebtoken');
const User = require('../models/User');
const asyncHandler = require('../utils/asyncHandler');

const sign = (id) => jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '30d' });

const publicUser = (u) => ({
  _id: u._id,
  username: u.username,
  email: u.email,
  fullName: u.fullName,
  bio: u.bio,
  avatar: u.avatar,
});

exports.register = asyncHandler(async (req, res) => {
  const { username, email, password, fullName } = req.body;
  if (!username || !email || !password) {
    return res.status(400).json({ message: 'Username, email and password are required' });
  }
  if (password.length < 6) {
    return res.status(400).json({ message: 'Password must be at least 6 characters' });
  }
  const exists = await User.findOne({
    $or: [{ email: email.toLowerCase() }, { username: username.toLowerCase() }],
  });
  if (exists) return res.status(409).json({ message: 'That username or email is already taken' });

  const user = await User.create({ username, email, password, fullName });
  res.status(201).json({ token: sign(user._id), user: publicUser(user) });
});

exports.login = asyncHandler(async (req, res) => {
  const { identifier, password } = req.body; // email or username
  if (!identifier || !password) {
    return res.status(400).json({ message: 'Enter your email or username and password' });
  }
  const id = identifier.toLowerCase().trim();
  const user = await User.findOne({ $or: [{ email: id }, { username: id }] }).select('+password');
  if (!user || !(await user.matchPassword(password))) {
    return res.status(401).json({ message: 'Incorrect email/username or password' });
  }
  res.json({ token: sign(user._id), user: publicUser(user) });
});

exports.me = asyncHandler(async (req, res) => {
  res.json({ user: publicUser(req.user) });
});
