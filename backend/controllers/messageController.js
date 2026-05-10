const Message = require('../models/Message');

// Obter todas as mensagens de uma sala
exports.getMessages = async (req, res) => {
  try {
    const { chatRoom } = req.query;
    
    if (!chatRoom) {
      return res.status(400).json({ error: 'chatRoom é obrigatório' });
    }

    const messages = await Message.find({ chatRoom })
      .sort({ createdAt: 1 })
      .limit(100);

    res.json({ success: true, messages });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Deletar uma mensagem
exports.deleteMessage = async (req, res) => {
  try {
    const { messageId } = req.params;
    
    await Message.findByIdAndDelete(messageId);
    
    res.json({ success: true, message: 'Mensagem deletada' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Obter estatísticas de uma sala
exports.getRoomStats = async (req, res) => {
  try {
    const { chatRoom } = req.query;
    
    if (!chatRoom) {
      return res.status(400).json({ error: 'chatRoom é obrigatório' });
    }

    const totalMessages = await Message.countDocuments({ chatRoom });
    const uniqueUsers = await Message.distinct('userName', { chatRoom });

    res.json({
      success: true,
      chatRoom,
      totalMessages,
      uniqueUsers: uniqueUsers.length,
      users: uniqueUsers
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
