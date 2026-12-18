const fs = require('fs');
const path = require('path');
const cloudinary = require('cloudinary').v2;

// Cloudinary is used when its credentials are set; otherwise files stay on local disk (handy for development).
const enabled = Boolean(
  process.env.CLOUDINARY_URL ||
    (process.env.CLOUDINARY_CLOUD_NAME && process.env.CLOUDINARY_API_KEY && process.env.CLOUDINARY_API_SECRET)
);

if (enabled) {
  if (!process.env.CLOUDINARY_URL) {
    cloudinary.config({
      cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
      api_key: process.env.CLOUDINARY_API_KEY,
      api_secret: process.env.CLOUDINARY_API_SECRET,
    });
  }
  cloudinary.config({ secure: true });
  console.log('Media storage: Cloudinary');
} else {
  console.log('Media storage: local disk (set CLOUDINARY_* variables to use Cloudinary)');
}

exports.enabled = enabled;

// Saves an uploaded multer file and returns { url, publicId }.
exports.saveFile = async (file, { folder = 'posts', kind } = {}) => {
  if (!enabled) return { url: `/uploads/${file.filename}`, publicId: '' };

  const isVideo = file.mimetype.startsWith('video/');
  const options = { folder: `playstream/${folder}`, resource_type: isVideo ? 'video' : 'image' };
  if (kind === 'avatar') {
    options.transformation = [{ width: 256, height: 256, crop: 'fill', gravity: 'face' }];
  }

  try {
    // Plain upload handles files up to our 100 MB limit, videos included
    const result = await cloudinary.uploader.upload(file.path, options);

    let url = result.secure_url;
    if (kind !== 'avatar') {
      if (isVideo) {
        // .mov / HEVC files don't play in most browsers, so convert anything that isn't mp4
        if (result.format !== 'mp4') {
          url = url.replace('/upload/', '/upload/f_mp4,vc_h264/').replace(/\.[a-z0-9]+$/i, '.mp4');
        }
      } else {
        url = url.replace('/upload/', '/upload/f_auto,q_auto/');
      }
    }

    return { url, publicId: result.public_id };
  } catch (err) {
    const detail = err?.message || err?.error?.message || String(err);
    console.error('Cloudinary upload failed:', detail);
    const e = new Error(`Upload failed: ${detail}`);
    e.status = 502;
    throw e;
  } finally {
    fs.unlink(file.path, () => {}); // remove the temporary copy
  }
};

// Deletes a previously saved file. Never throws.
exports.removeFile = async ({ url, publicId, type }) => {
  try {
    if (!url) return;
    if (publicId && enabled) {
      await cloudinary.uploader.destroy(publicId, { resource_type: type === 'video' ? 'video' : 'image' });
    } else if (url.startsWith('/uploads/')) {
      fs.unlink(path.join(__dirname, '..', url), () => {});
    }
  } catch (err) {
    console.error('Could not delete file:', err.message || err);
  }
};