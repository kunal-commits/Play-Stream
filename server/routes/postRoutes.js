const router = require('express').Router();
const { protect } = require('../middleware/auth');
const { uploadMedia } = require('../middleware/upload');
const p = require('../controllers/postController');
const c = require('../controllers/commentController');

router.use(protect);
router.post('/', uploadMedia, p.createPost);
router.get('/feed', p.getFeed);
router.get('/streams', p.getStreams);
router.get('/explore', p.getExplore);
router.get('/user/:username', p.getUserPosts);
router.get('/:id', p.getPost);
router.delete('/:id', p.deletePost);
router.post('/:id/like', p.toggleLike);
router.get('/:id/comments', c.getComments);
router.post('/:id/comments', c.addComment);

module.exports = router;
