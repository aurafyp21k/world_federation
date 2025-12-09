const express = require('express');
const router = express.Router();
const authenticate = require('../middleware/auth');
const { getChatMessages, createChatMessageWithUser } = require('../database');

// Get chat messages
router.get('/messages', authenticate, async (req, res) => {
  try {
    const messages = await getChatMessages();
    res.json({ success: true, messages: messages || [] });
  } catch (error) {
    console.error('Get messages error:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch messages', error: error.message });
  }
});

// Save chat message
router.post('/save', authenticate, async (req, res) => {
  try {
    const { message } = req.body;
    
    const messageData = {
      user_id: req.user.id,
      message: message
    };

    const savedMessage = await createChatMessageWithUser(messageData);

    res.json({ success: true, message: savedMessage });
  } catch (error) {
    console.error('Save message error:', error);
    res.status(500).json({ success: false, message: 'Failed to save message', error: error.message });
  }
});

module.exports = router;
