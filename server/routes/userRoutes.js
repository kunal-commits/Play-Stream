const router = require('express').Router();
const { protect } = require('../middleware/auth');
const { uploadAvatar } = require('../middleware/upload');
const u = require('../controllers/userController');

router.use(protect);
router.get('/search', u.search);
router.get('/suggestions', u.suggestions);
router.put('/me', uploadAvatar, u.updateProfile);
router.post('/:id/follow', u.toggleFollow);
router.get('/:username', u.getProfile);

module.exports = router;
