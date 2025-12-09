const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const authenticate = require('../middleware/auth');
const { getGalleryImages, createGalleryImageWithUser, dbDelete, dbGet } = require('../database');

// Configure multer for gallery image uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadPath = path.join(__dirname, '../uploads/gallery');
    if (!fs.existsSync(uploadPath)) {
      fs.mkdirSync(uploadPath, { recursive: true });
    }
    cb(null, uploadPath);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, 'gallery-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({
  storage: storage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB limit for images
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|gif|webp/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);
    
    if (mimetype && extname) {
      return cb(null, true);
    } else {
      cb(new Error('Only image files are allowed!'));
    }
  }
});

// Upload gallery image
router.post('/', authenticate, upload.single('image'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'No image file provided' });
    }

    const { caption } = req.body;
    const imagePath = `/uploads/gallery/${req.file.filename}`;

    const imageData = {
      user_id: req.user.id,
      image_path: imagePath,
      caption: caption && caption.trim() ? caption.trim() : null
    };

    const image = await createGalleryImageWithUser(imageData);

    res.status(201).json({ success: true, message: 'Image uploaded successfully', image });
  } catch (error) {
    console.error('Upload gallery image error:', error);
    res.status(500).json({ success: false, message: 'Failed to upload image', error: error.message });
  }
});

// Get all gallery images
router.get('/', authenticate, async (req, res) => {
  try {
    const images = await getGalleryImages();
    res.json({ success: true, images: images || [] });
  } catch (error) {
    console.error('Error fetching gallery images:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch gallery images', error: error.message });
  }
});

// Delete gallery image
router.delete('/:id', authenticate, async (req, res) => {
  try {
    const image = await dbGet('gallery', 'id', req.params.id);
    
    if (!image) {
      return res.status(404).json({ success: false, message: 'Image not found' });
    }

    if (image.user_id !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Not authorized to delete this image' });
    }

    // Delete associated file if exists
    if (image.image_path) {
      const filePath = path.join(__dirname, '..', image.image_path);
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
    }

    await dbDelete('gallery', 'id', req.params.id);
    res.json({ success: true, message: 'Image deleted successfully' });
  } catch (error) {
    console.error('Delete gallery image error:', error);
    res.status(500).json({ success: false, message: 'Failed to delete image', error: error.message });
  }
});

module.exports = router;

