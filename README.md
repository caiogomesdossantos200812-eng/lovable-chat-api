# 💬 Lovable Chat API

API de **Chat em Tempo Real** com Socket.io, Express.js, MongoDB e integração com Twilio para notificações SMS.

## 🚀 Recursos

✅ Chat em tempo real com Socket.io  
✅ Armazenamento de mensagens em MongoDB  
✅ Notificações SMS via Twilio  
✅ Indicador de digitação  
✅ Componente React pronto para usar  
✅ API RESTful para gerenciar mensagens  
✅ Suporte a múltiplas salas de chat  

---

## 📋 Pré-requisitos

- Node.js 14+
- MongoDB (local ou Atlas)
- Conta Twilio (para SMS)
- npm ou yarn

---

## 🔧 Instalação

### 1. Clonar o repositório

```bash
git clone https://github.com/caiogomesdossantos200812-eng/lovable-chat-api.git
cd lovable-chat-api
```

### 2. Instalar dependências do backend

```bash
cd backend
npm install
```

### 3. Configurar variáveis de ambiente

```bash
cp .env.example .env
```

Edite o arquivo `.env` com suas credenciais:

```env
MONGODB_URI=mongodb+srv://seu_usuario:sua_senha@cluster.mongodb.net/lovable-chat
TWILIO_ACCOUNT_SID=ACxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
TWILIO_AUTH_TOKEN=your_auth_token
TWILIO_PHONE_NUMBER=+1234567890
PORT=5000
FRONTEND_URL=http://localhost:3000
```

### 4. Obter credenciais Twilio

1. Acesse [twilio.com](https://twilio.com)
2. Crie uma conta gratuita
3. Copie seu `Account SID` e `Auth Token`
4. Compre um número de telefone (ou use o trial)

### 5. Obter credenciais MongoDB

1. Acesse [mongodb.com/cloud/atlas](https://mongodb.com/cloud/atlas)
2. Crie um cluster gratuito
3. Copie a string de conexão

---

## ▶️ Executar o Projeto

### Backend

```bash
cd backend
npm run dev
```

Você verá:
```
✅ Conectado ao MongoDB
🚀 Servidor rodando em http://localhost:5000
```

### Frontend (React/Lovable)

1. Integre o arquivo `frontend/Chat.jsx` no seu projeto Lovable
2. Instale a dependência Socket.io no seu React:

```bash
npm install socket.io-client
```

3. Importe o componente:

```jsx
import Chat from './components/Chat';

function App() {
  return (
    <Chat 
      chatRoom="general" 
      userName="João" 
    />
  );
}

export default App;
```

---

## 📡 API Endpoints

### GET `/api/messages`
Obter todas as mensagens de uma sala

```bash
curl "http://localhost:5000/api/messages?chatRoom=general"
```

**Response:**
```json
{
  "success": true,
  "messages": [
    {
      "_id": "id123",
      "chatRoom": "general",
      "userName": "João",
      "message": "Olá!",
      "timestamp": "2024-05-10T10:30:00Z"
    }
  ]
}
```

### DELETE `/api/messages/:messageId`
Deletar uma mensagem

```bash
curl -X DELETE "http://localhost:5000/api/messages/id123"
```

### GET `/api/messages/stats`
Obter estatísticas de uma sala

```bash
curl "http://localhost:5000/api/messages/stats?chatRoom=general"
```

**Response:**
```json
{
  "success": true,
  "chatRoom": "general",
  "totalMessages": 42,
  "uniqueUsers": 5,
  "users": ["João", "Maria", "Pedro", "Ana", "Carlos"]
}
```

---

## 🔌 Socket.io Events

### Client → Server

#### `join-room`
Entrar em uma sala de chat
```javascript
socket.emit('join-room', { chatRoom: 'general', userName: 'João' });
```

#### `send-message`
Enviar uma mensagem
```javascript
socket.emit('send-message', {
  chatRoom: 'general',
  userName: 'João',
  userEmail: 'joao@email.com',
  message: 'Olá pessoal!',
  phoneNumber: '+55999999999',
  sendSMS: true
});
```

#### `typing`
Notificar que está digitando
```javascript
socket.emit('typing', { chatRoom: 'general', userName: 'João' });
```

#### `load-messages`
Carregar mensagens anteriores
```javascript
socket.emit('load-messages', { chatRoom: 'general' }, (response) => {
  console.log(response.messages);
});
```

### Server → Client

#### `receive-message`
Receber uma mensagem
```javascript
socket.on('receive-message', (data) => {
  console.log(`${data.userName}: ${data.message}`);
});
```

#### `user-joined`
Notificação de usuário entrando
```javascript
socket.on('user-joined', (data) => {
  console.log(data.message);
});
```

#### `user-typing`
Notificação de usuário digitando
```javascript
socket.on('user-typing', (data) => {
  console.log(`${data.userName} está digitando...`);
});
```

---

## 🛠️ Estrutura do Projeto

```
lovable-chat-api/
├── backend/
│   ├── server.js                 # Servidor Express + Socket.io
│   ├── package.json              # Dependências
│   ├── .env.example              # Template de variáveis
│   ├── models/
│   │   └── Message.js            # Schema MongoDB
│   ├── controllers/
│   │   └── messageController.js  # Lógica de mensagens
│   └── routes/
│       └── messages.js           # Rotas REST
├── frontend/
│   ├── Chat.jsx                  # Componente React
│   └── chatStyles.css            # Estilos
└── README.md                     # Este arquivo
```

---

## 🎨 Customização

### Mudar cores do chat
Edite `frontend/chatStyles.css`:
```css
.chat-container {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}
```

### Limite de mensagens
Edite `backend/server.js` e `backend/controllers/messageController.js`:
```javascript
const messages = await Message.find({ chatRoom })
  .sort({ createdAt: -1 })
  .limit(100);  // Mudar número
```

### Expiração de mensagens
Edite `backend/models/Message.js`:
```javascript
// TTL Index - Deletar após 30 dias
messageSchema.index({ createdAt: 1 }, { expireAfterSeconds: 2592000 });
```

---

## 🚀 Deploy

### Heroku (Backend)

```bash
# Instalar Heroku CLI
npm install -g heroku

# Login
heroku login

# Criar app
heroku create seu-chat-api

# Adicionar variáveis de ambiente
heroku config:set MONGODB_URI=sua_uri
heroku config:set TWILIO_ACCOUNT_SID=seu_sid
heroku config:set TWILIO_AUTH_TOKEN=seu_token
heroku config:set TWILIO_PHONE_NUMBER=seu_numero

# Deploy
git push heroku main
```

### Vercel (Frontend React)

```bash
# Build
npm run build

# Deploy
vercel
```

---

## 📝 Exemplo de Uso Completo

```jsx
import React from 'react';
import Chat from './components/Chat';
import './App.css';

function App() {
  return (
    <div className="App">
      <Chat 
        chatRoom="suporte" 
        userName="Cliente123"
      />
    </div>
  );
}

export default App;
```

---

## 🐛 Troubleshooting

### Erro: "Cannot find module 'socket.io'"
```bash
cd backend && npm install
```

### Erro: "MongoDB connection failed"
- Verifique sua string de conexão `.env`
- Certifique-se que o IP está na whitelist do MongoDB Atlas

### Erro: "Twilio credentials invalid"
- Copie novamente as credenciais do console Twilio
- Verifique se o número de telefone tem o formato correto: `+55999999999`

### Chat não conecta
- Verifique se o backend está rodando: `http://localhost:5000/api/health`
- Verifique CORS em `server.js`
- Verifique a URL do Socket.io no componente React

---

## 📚 Recursos Úteis

- [Socket.io Documentation](https://socket.io/docs/)
- [Express.js Guide](https://expressjs.com/)
- [Mongoose Docs](https://mongoosejs.com/)
- [Twilio SMS API](https://www.twilio.com/docs/sms)
- [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)

---

## 📄 Licença

MIT License - sinta-se livre para usar em seus projetos!

---

## 💡 Contribuições

Contribuições são bem-vindas! Abra uma pull request com melhorias.

---

**Desenvolvido com ❤️ para Lovable**
