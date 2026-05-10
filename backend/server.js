const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const cors = require('cors');
const dotenv = require('dotenv');
const mongoose = require('mongoose');

dotenv.config();

const app = express();
const server = http.createServer(app);
const io = socketIo(server, {
  cors: {
    origin: process.env.FRONTEND_URL || 'http://localhost:3000',
    methods: ['GET', 'POST']
  }
});

// Middleware
app.use(cors());
app.use(express.json());

// Conectar ao MongoDB
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/lovable-chat')
  .then(() => console.log('✅ Conectado ao MongoDB'))
  .catch(err => console.error('❌ Erro ao conectar MongoDB:', err));

// Importar models e rotas
const Message = require('./models/Message');
const messageRoutes = require('./routes/messages');

// Rotas HTTP
app.use('/api/messages', messageRoutes);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date() });
});

// Socket.io - Conexões em tempo real
io.on('connection', (socket) => {
  console.log(`✅ Novo usuário conectado: ${socket.id}`);

  // Carregar mensagens anteriores
  socket.on('load-messages', async (data, callback) => {
    try {
      const messages = await Message.find({ chatRoom: data.chatRoom })
        .sort({ createdAt: 1 })
        .limit(50);
      callback({ success: true, messages });
    } catch (error) {
      callback({ success: false, error: error.message });
    }
  });

  // Entrar em uma sala de chat
  socket.on('join-room', (data) => {
    socket.join(data.chatRoom);
    console.log(`👤 ${data.userName} entrou na sala: ${data.chatRoom}`);
    io.to(data.chatRoom).emit('user-joined', {
      message: `${data.userName} entrou no chat`,
      userName: 'Sistema',
      timestamp: new Date()
    });
  });

  // Enviar mensagem
  socket.on('send-message', async (data) => {
    try {
      const newMessage = new Message({
        chatRoom: data.chatRoom,
        userName: data.userName,
        userEmail: data.userEmail,
        message: data.message,
        timestamp: new Date()
      });

      await newMessage.save();

      // Emitir para todos na sala
      io.to(data.chatRoom).emit('receive-message', {
        id: newMessage._id,
        chatRoom: data.chatRoom,
        userName: data.userName,
        message: data.message,
        timestamp: newMessage.createdAt
      });

      // Enviar SMS via Twilio (opcional)
      if (data.sendSMS && data.phoneNumber) {
        sendTwilioSMS(data.phoneNumber, `${data.userName}: ${data.message}`);
      }
    } catch (error) {
      socket.emit('error', { message: 'Erro ao enviar mensagem', error: error.message });
    }
  });

  // Usuário está digitando
  socket.on('typing', (data) => {
    socket.broadcast.to(data.chatRoom).emit('user-typing', {
      userName: data.userName
    });
  });

  // Desconexão
  socket.on('disconnect', () => {
    console.log(`❌ Usuário desconectado: ${socket.id}`);
  });
});

// Função para enviar SMS via Twilio
function sendTwilioSMS(phoneNumber, message) {
  const twilio = require('twilio');
  const client = twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);

  client.messages.create({
    body: message,
    from: process.env.TWILIO_PHONE_NUMBER,
    to: phoneNumber
  })
  .then(msg => console.log(`📱 SMS enviado: ${msg.sid}`))
  .catch(err => console.error('❌ Erro ao enviar SMS:', err));
}

// Iniciar servidor
const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`🚀 Servidor rodando em http://localhost:${PORT}`);
});
