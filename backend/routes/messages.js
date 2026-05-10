const express = require('express');
const router = express.Router();
const messageController = require('../controllers/messageController');

// Rotas
router.get('/', messageController.getMessages);
router.delete('/:messageId', messageController.deleteMessage);
router.get('/stats', messageController.getRoomStats);

module.exports = router;
