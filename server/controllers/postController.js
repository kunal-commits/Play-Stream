const User = require('../models/User');
const Post = require('../models/Post');
const Comment = require('../models/Comment');
const asyncHandler = require('../utils/asyncHandler');
const { saveFile, removeFile } = require('../utils/storage');

const PAGE_SIZE = 10;

const format = (p, uid) => {
  const { likes, mediaPublicId, ...rest } = p;
  return {
    ...rest,
    likesCount: likes.length,
    likedByMe: likes.some((l) => String(l) === String(uid)),
  };
};

const listPosts = async (filter, req, res, limit = PAGE_SIZE) => {
  const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
  const posts = await Post.find(filter)
    .sort({ createdAt: -1 })
    .skip((page - 1) * limit)
    .limit(limit + 1)
    .populate('user', 'username fullName avatar')
    .lean();
  const hasMore = posts.length > limit;
  if (hasMore) posts.pop();
  res.json({ posts: posts.map((p) => format(p, req.user._id)), hasMore });
};

exports.createPost = asyncHandler(async (req, res) => {
  const caption = (req.body.caption || '').trim();
  if (!req.file && !caption) {
    return res.status(400).json({ message: 'Add a video, a photo or some text to post' });
  }
  let mediaUrl = '';
  let mediaPublicId = '';
  let mediaType = 'none';
  if (req.file) {
    const saved = await saveFile(req.file, { folder: 'posts' });
    mediaUrl = saved.url;
    mediaPublicId = saved.publicId;
    mediaType = req.file.mimetype.startsWith('video/') ? 'video' : 'image';
  }
  const post = await Post.create({ user: req.user._id, caption, mediaUrl, mediaPublicId, mediaType });
  const populated = await Post.findById(post._id).populate('user', 'username fullName avatar').lean();
  res.status(201).json({ post: format(populated, req.user._id) });
});

exports.getFeed = asyncHandler(async (req, res) => {
  const following = req.user.following;
  // New accounts follow nobody yet, so show everything until they do.
  const filter = following.length ? { user: { $in: [...following, req.user._id] } } : {};
  await listPosts(filter, req, res);
});

exports.getStreams = asyncHandler(async (req, res) => {
  await listPosts({ mediaType: 'video' }, req, res, 5);
});

exports.getExplore = asyncHandler(async (req, res) => {
  await listPosts({ mediaType: { $in: ['video', 'image'] } }, req, res, 18);
});

exports.getUserPosts = asyncHandler(async (req, res) => {
  const user = await User.findOne({ username: req.params.username.toLowerCase() }).select('_id');
  if (!user) return res.status(404).json({ message: 'User not found' });
  await listPosts({ user: user._id }, req, res, 18);
});

exports.getPost = asyncHandler(async (req, res) => {
  const post = await Post.findById(req.params.id).populate('user', 'username fullName avatar').lean();
  if (!post) return res.status(404).json({ message: 'Post not found' });
  res.json({ post: format(post, req.user._id) });
});

exports.deletePost = asyncHandler(async (req, res) => {
  const post = await Post.findById(req.params.id);
  if (!post) return res.status(404).json({ message: 'Post not found' });
  if (String(post.user) !== String(req.user._id)) {
    return res.status(403).json({ message: 'You can only delete your own posts' });
  }
  await removeFile({ url: post.mediaUrl, publicId: post.mediaPublicId, type: post.mediaType });
  await Comment.deleteMany({ post: post._id });
  await post.deleteOne();
  res.json({ message: 'Post deleted' });
});

exports.toggleLike = asyncHandler(async (req, res) => {
  const post = await Post.findById(req.params.id).select('likes');
  if (!post) return res.status(404).json({ message: 'Post not found' });
  const liked = post.likes.some((l) => String(l) === String(req.user._id));
  const update = liked ? { $pull: { likes: req.user._id } } : { $addToSet: { likes: req.user._id } };
  const updated = await Post.findByIdAndUpdate(req.params.id, update, { new: true }).select('likes');
  res.json({ liked: !liked, likesCount: updated.likes.length });
});