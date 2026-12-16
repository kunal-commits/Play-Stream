const User = require('../models/User');
const Post = require('../models/Post');
const asyncHandler = require('../utils/asyncHandler');
const { saveFile, removeFile } = require('../utils/storage');

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

exports.getProfile = asyncHandler(async (req, res) => {
  const user = await User.findOne({ username: req.params.username.toLowerCase() }).lean();
  if (!user) return res.status(404).json({ message: 'User not found' });

  const postsCount = await Post.countDocuments({ user: user._id });
  res.json({
    user: {
      _id: user._id,
      username: user.username,
      fullName: user.fullName,
      bio: user.bio,
      avatar: user.avatar,
      createdAt: user.createdAt,
      followersCount: user.followers.length,
      followingCount: user.following.length,
      postsCount,
      isFollowing: user.followers.some((f) => String(f) === String(req.user._id)),
      isMe: String(user._id) === String(req.user._id),
    },
  });
});

exports.updateProfile = asyncHandler(async (req, res) => {
  const { fullName, bio } = req.body;
  const user = req.user;
  if (fullName !== undefined) user.fullName = fullName;
  if (bio !== undefined) user.bio = bio;
    if (req.file) {
    const old = { url: user.avatar, publicId: user.avatarPublicId, type: 'image' };
    const saved = await saveFile(req.file, { folder: 'avatars', kind: 'avatar' });
    user.avatar = saved.url;
    user.avatarPublicId = saved.publicId;
    await removeFile(old);
  }
  await user.save();
  res.json({
    user: {
      _id: user._id,
      username: user.username,
      email: user.email,
      fullName: user.fullName,
      bio: user.bio,
      avatar: user.avatar,
    },
  });
});

exports.toggleFollow = asyncHandler(async (req, res) => {
  const targetId = req.params.id;
  if (String(targetId) === String(req.user._id)) {
    return res.status(400).json({ message: "You can't follow yourself" });
  }
  const target = await User.findById(targetId);
  if (!target) return res.status(404).json({ message: 'User not found' });

  const already = target.followers.some((f) => String(f) === String(req.user._id));
  if (already) {
    await User.updateOne({ _id: targetId }, { $pull: { followers: req.user._id } });
    await User.updateOne({ _id: req.user._id }, { $pull: { following: targetId } });
  } else {
    await User.updateOne({ _id: targetId }, { $addToSet: { followers: req.user._id } });
    await User.updateOne({ _id: req.user._id }, { $addToSet: { following: targetId } });
  }
  const updated = await User.findById(targetId).select('followers');
  res.json({ following: !already, followersCount: updated.followers.length });
});

exports.search = asyncHandler(async (req, res) => {
  const q = (req.query.q || '').trim();
  if (!q) return res.json({ users: [] });
  const rx = new RegExp(escapeRegex(q), 'i');
  const users = await User.find({ $or: [{ username: rx }, { fullName: rx }] })
    .select('username fullName avatar')
    .limit(15)
    .lean();
  res.json({ users });
});

exports.suggestions = asyncHandler(async (req, res) => {
  const exclude = [...req.user.following, req.user._id];
  const users = await User.find({ _id: { $nin: exclude } })
    .select('username fullName avatar')
    .sort({ createdAt: -1 })
    .limit(5)
    .lean();
  res.json({ users });
});
