const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const multer = require('multer');

const uploadDirectory = path.join(__dirname, '..', 'uploads', 'returns');
const MIME_TYPES = {
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp'
};

fs.mkdirSync(uploadDirectory, { recursive: true });

const storage = multer.diskStorage({
  destination: uploadDirectory,
  filename(req, file, callback) {
    const extension = path.extname(file.originalname).toLowerCase();
    callback(null, `${Date.now()}-${crypto.randomBytes(16).toString('hex')}${extension}`);
  }
});

const returnUpload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024, files: 1, parts: 4 },
  fileFilter(req, file, callback) {
    const extension = path.extname(file.originalname).toLowerCase();
    if (!MIME_TYPES[extension] || MIME_TYPES[extension] !== file.mimetype) {
      return callback(new Error('Upload a JPG, PNG, or WebP image.'));
    }
    callback(null, true);
  }
});

module.exports = { returnUpload, uploadDirectory };
