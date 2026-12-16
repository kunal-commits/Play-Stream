const multer = require('multer');
const path = require('path');
const crypto = require('crypto');
const os = require('os');
const { enabled: cloudinaryOn } = require('../utils/storage');

const storage = multer.diskStorage({
  destination: cloudinaryOn ? os.tmpdir() : path.join(__dirname, '..', 'uploads'),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    cb(null, `${Date.now()}-${crypto.randomBytes(6).toString('hex')}${ext}`);
  },
});

const make = (maxMB, allowVideo) =>
  multer({
    storage,
    limits: { fileSize: maxMB * 1024 * 1024 },
    fileFilter: (req, file, cb) => {
      const ok =
        file.mimetype.startsWith('image/') || (allowVideo && file.mimetype.startsWith('video/'));
      if (!ok) return cb(new Error(allowVideo ? 'Only images and videos are allowed' : 'Only images are allowed'));
      cb(null, true);
    },
  });

exports.uploadMedia = make(100, true).single('media');
exports.uploadAvatar = make(5, false).single('avatar');