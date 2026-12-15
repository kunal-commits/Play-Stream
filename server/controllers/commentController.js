const Comment = require('../models/Comment');
const Post = require('../models/Post');
const asyncHandler = require('../utils/asyncHandler');

exports.getComments = asyncHandler(async (req, res) => {
  const comments = await Comment.find({ post: req.params.id })
    .sort({ createdAt: -1 })
    .limit(100)
    .populate('user', 'username avatar')
    .lean();
  res.json({ comments });
});

exports.addComment = asyncHandler(async (req, res) => {
  const text = (req.body.text || '').trim();
  if (!text) return res.status(400).json({ message: 'Write something before posting' });
  const post = await Post.findById(req.params.id).select('_id');
  if (!post) return res.status(404).json({ message: 'Post not found' });

  const comment = await Comment.create({ post: post._id, user: req.user._id, text });
  await Post.updateOne({ _id: post._id }, { $inc: { commentsCount: 1 } });
  const populated = await Comment.findById(comment._id).populate('user', 'username avatar').lean();
  res.status(201).json({ comment: populated });
});

exports.deleteComment = asyncHandler(async (req, res) => {
  const comment = await Comment.findById(req.params.id);
  if (!comment) return res.status(404).json({ message: 'Comment not found' });
  const post = await Post.findById(comment.post).select('user');
  const isOwner = String(comment.user) === String(req.user._id);
  const isPostOwner = post && String(post.user) === String(req.user._id);
  if (!isOwner && !isPostOwner) {
    return res.status(403).json({ message: "You can't delete this comment" });
  }
  await comment.deleteOne();
  await Post.updateOne({ _id: comment.post, commentsCount: { $gt: 0 } }, { $inc: { commentsCount: -1 } });
  res.json({ message: 'Comment deleted' });
});
