const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const authenticate = require('../middleware/auth');
const { getPublicNotes, getPrivateNotes, createNoteWithUser, dbDelete } = require('../database');

// Configure multer for note file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadPath = path.join(__dirname, '../uploads/notes');
    if (!fs.existsSync(uploadPath)) {
      fs.mkdirSync(uploadPath, { recursive: true });
    }
    cb(null, uploadPath);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, 'note-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({
  storage: storage,
  limits: { fileSize: 100 * 1024 * 1024 }, // 100MB limit
});

// Create note
router.post('/', authenticate, upload.single('file'), async (req, res) => {
  try {
    // Debug: Log what we're receiving
    console.log('=== Note Creation Request ===');
    console.log('Request body:', req.body);
    console.log('Request file:', req.file ? {
      filename: req.file.filename,
      originalname: req.file.originalname,
      mimetype: req.file.mimetype,
      size: req.file.size
    } : 'No file');
    
    const { title, content, is_public } = req.body;
    let filePath = null;
    let fileType = null;

    if (req.file) {
      filePath = `/uploads/notes/${req.file.filename}`;
      const ext = path.extname(req.file.originalname).toLowerCase();
      
      if (['.jpg', '.jpeg', '.png', '.gif', '.webp'].includes(ext)) {
        fileType = 'image';
      } else if (['.mp4', '.avi', '.mov', '.webm'].includes(ext)) {
        fileType = 'video';
      } else if (['.mp3', '.wav', '.ogg', '.m4a'].includes(ext)) {
        fileType = 'audio';
      } else {
        fileType = 'other';
      }
    }

    // Handle is_public - it can come as string 'true'/'false' or boolean
    let isPublic = false;
    if (typeof is_public === 'string') {
      isPublic = is_public.toLowerCase() === 'true' || is_public === '1';
    } else {
      isPublic = Boolean(is_public);
    }
    
    console.log('Parsed values:', {
      title: title,
      content: content ? content.substring(0, 50) + '...' : '(empty)',
      is_public: is_public,
      isPublic: isPublic,
      filePath: filePath,
      fileType: fileType
    });

    const noteData = {
      user_id: req.user.id,
      title: title && title.trim() ? title.trim() : null,
      content: content && content.trim() ? content.trim() : null,
      file_path: filePath,
      file_type: fileType,
      is_public: isPublic
    };

    console.log('Note data to save:', {
      ...noteData,
      content: noteData.content ? noteData.content.substring(0, 50) + '...' : '(empty)'
    });

    const note = await createNoteWithUser(noteData);

    console.log('Note created successfully:', {
      id: note.id,
      is_public: note.is_public,
      content: note.content?.substring(0, 50),
      file_path: note.file_path
    });
    console.log('===========================\n');

    res.status(201).json({ success: true, message: 'Note created successfully', note });
  } catch (error) {
    console.error('Create note error:', error);
    res.status(500).json({ success: false, message: 'Failed to create note', error: error.message });
  }
});

// Get public notes (note wall)
router.get('/public', authenticate, async (req, res) => {
  try {
    const notes = await getPublicNotes();
    console.log('Public notes fetched:', notes.length);
    notes.forEach(note => {
      console.log(`Note ${note.id}: is_public=${note.is_public}, content="${note.content?.substring(0, 50)}..."`);
    });
    res.json({ success: true, notes: notes || [] });
  } catch (error) {
    console.error('Error fetching public notes:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch public notes', error: error.message });
  }
});

// Get user's private notes
router.get('/private', authenticate, async (req, res) => {
  try {
    const notes = await getPrivateNotes(req.user.id);
    console.log('Private notes fetched for user', req.user.id, ':', notes.length);
    notes.forEach(note => {
      console.log(`Note ${note.id}: is_public=${note.is_public}, content="${note.content?.substring(0, 50)}..."`);
    });
    res.json({ success: true, notes: notes || [] });
  } catch (error) {
    console.error('Error fetching private notes:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch private notes', error: error.message });
  }
});

// Get all user's notes (both public and private)
router.get('/my-notes', authenticate, async (req, res) => {
  try {
    const { dbAll } = require('../database');
    const notes = await dbAll('notes', { user_id: req.user.id });
    res.json({ success: true, notes: notes || [] });
  } catch (error) {
    console.error('Error fetching my notes:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch notes', error: error.message });
  }
});

// Delete note
router.delete('/:id', authenticate, async (req, res) => {
  try {
    const { dbGet } = require('../database');
    const note = await dbGet('notes', 'id', req.params.id);
    
    if (!note) {
      return res.status(404).json({ success: false, message: 'Note not found' });
    }

    if (note.user_id !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Not authorized to delete this note' });
    }

    // Delete associated file if exists
    if (note.file_path) {
      const filePath = path.join(__dirname, '..', note.file_path);
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
    }

    await dbDelete('notes', 'id', req.params.id);
    res.json({ success: true, message: 'Note deleted successfully' });
  } catch (error) {
    console.error('Delete note error:', error);
    res.status(500).json({ success: false, message: 'Failed to delete note', error: error.message });
  }
});

module.exports = router;
