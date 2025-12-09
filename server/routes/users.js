const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const authenticate = require('../middleware/auth');
const { dbGet, dbUpdate } = require('../database');

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadPath = path.join(__dirname, '../uploads/profiles');
    if (!fs.existsSync(uploadPath)) {
      fs.mkdirSync(uploadPath, { recursive: true });
    }
    cb(null, uploadPath);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, 'profile-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({
  storage: storage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB limit
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|gif/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);
    
    if (mimetype && extname) {
      return cb(null, true);
    } else {
      cb(new Error('Only image files are allowed'));
    }
  }
});

// Get user profile
router.get('/profile', authenticate, async (req, res) => {
  try {
    const user = await dbGet('users', 'id', req.user.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }
    
    // Remove password from response
    const { password, ...userWithoutPassword } = user;
    res.json({ success: true, user: userWithoutPassword });
  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch profile', error: error.message });
  }
});

// Update user profile
router.put('/profile', authenticate, upload.single('profile_picture'), async (req, res) => {
  try {
    const { phone, email, nationality } = req.body;
    let profilePicture = req.user.profile_picture;

    // If new profile picture uploaded
    if (req.file) {
      // Delete old profile picture if exists
      if (profilePicture) {
        const oldPath = path.join(__dirname, '../uploads/profiles', path.basename(profilePicture));
        if (fs.existsSync(oldPath)) {
          fs.unlinkSync(oldPath);
        }
      }
      profilePicture = `/uploads/profiles/${req.file.filename}`;
    }

    const updates = {
      phone: phone || req.user.phone,
      email: email || req.user.email,
      nationality: nationality || req.user.nationality,
      profile_picture: profilePicture
    };

    const updatedUser = await dbUpdate('users', 'id', req.user.id, updates);

    // Remove password from response
    const { password, ...userWithoutPassword } = updatedUser;

    res.json({ success: true, message: 'Profile updated successfully', user: userWithoutPassword });
  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({ success: false, message: 'Failed to update profile', error: error.message });
  }
});

// Get all users (for note wall display) - MUST come before /:id route
router.get('/all', authenticate, async (req, res) => {
  try {
    const { dbAll } = require('../database');
    const users = await dbAll('users', {});
    
    // Remove passwords from response
    const usersWithoutPasswords = users.map(({ password, ...user }) => user);
    
    res.json({ success: true, users: usersWithoutPasswords });
  } catch (error) {
    console.error('Get all users error:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch users', error: error.message });
  }
});

// Get user by ID - MUST come after /all route
router.get('/:id', authenticate, async (req, res) => {
  try {
    const user = await dbGet('users', 'id', req.params.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }
    
    // Remove password from response
    const { password, ...userWithoutPassword } = user;
    res.json({ success: true, user: userWithoutPassword });
  } catch (error) {
    console.error('Get user by ID error:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch user', error: error.message });
  }
});

module.exports = router;
