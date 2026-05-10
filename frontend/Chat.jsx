import React, { useState, useEffect, useRef } from 'react';
import io from 'socket.io-client';
import './chatStyles.css';

const Chat = ({ chatRoom = 'general', userName = 'Anonymous' }) => {
  const [messages, setMessages] = useState([]);
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [typingUser, setTypingUser] = useState('');
  const [userEmail, setUserEmail] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [sendSMS, setSendSMS] = useState(false);
  const socketRef = useRef(null);
  const messagesEndRef = useRef(null);
  const typingTimeoutRef = useRef(null);

  // Conectar ao servidor Socket.io
  useEffect(() => {
    socketRef.current = io(process.env.REACT_APP_SOCKET_URL || 'http://localhost:5000', {
      reconnection: true,
      reconnectionDelay: 1000,
      reconnectionDelayMax: 5000,
      reconnectionAttempts: 5
    });

    // Entrar na sala de chat
    socketRef.current.emit('join-room', { chatRoom, userName });

    // Carregar mensagens anteriores
    socketRef.current.emit('load-messages', { chatRoom }, (response) => {
      if (response.success) {
        setMessages(response.messages);
      }
    });

    // Receber mensagens
    socketRef.current.on('receive-message', (data) => {
      setMessages(prev => [...prev, data]);
    });

    // Notificação de usuário entrando
    socketRef.current.on('user-joined', (data) => {
      setMessages(prev => [...prev, data]);
    });

    // Indicador de digitação
    socketRef.current.on('user-typing', (data) => {
      setTypingUser(data.userName);
      setTimeout(() => setTypingUser(''), 3000);
    });

    // Erro
    socketRef.current.on('error', (data) => {
      console.error('Erro:', data.message);
    });

    return () => {
      socketRef.current.disconnect();
    };
  }, [chatRoom, userName]);

  // Auto-scroll para a última mensagem
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Enviar mensagem
  const handleSendMessage = (e) => {
    e.preventDefault();

    if (!inputValue.trim()) return;

    socketRef.current.emit('send-message', {
      chatRoom,
      userName,
      userEmail,
      message: inputValue,
      phoneNumber,
      sendSMS
    });

    setInputValue('');
    setIsTyping(false);
  };

  // Indicar que está digitando
  const handleInputChange = (e) => {
    setInputValue(e.target.value);
    setIsTyping(true);

    socketRef.current.emit('typing', { chatRoom, userName });

    clearTimeout(typingTimeoutRef.current);
    typingTimeoutRef.current = setTimeout(() => {
      setIsTyping(false);
    }, 3000);
  };

  return (
    <div className="chat-container">
      <div className="chat-header">
        <h2>💬 Chat - {chatRoom}</h2>
        <p>Usuário: {userName}</p>
      </div>

      <div className="chat-messages">
        {messages.map((msg, index) => (
          <div
            key={index}
            className={`message ${msg.userName === userName ? 'sent' : 'received'}`}
          >
            <div className="message-info">
              <strong>{msg.userName}</strong>
              <span className="message-time">
                {new Date(msg.timestamp).toLocaleTimeString()}
              </span>
            </div>
            <p className="message-text">{msg.message}</p>
          </div>
        ))}
        {typingUser && (
          <div className="message received">
            <div className="message-info">
              <strong>{typingUser}</strong>
            </div>
            <p className="message-text typing">está digitando...</p>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      <form onSubmit={handleSendMessage} className="chat-form">
        <div className="input-group">
          <input
            type="email"
            placeholder="Seu email (opcional)"
            value={userEmail}
            onChange={(e) => setUserEmail(e.target.value)}
            className="chat-input-field"
          />
        </div>

        <div className="input-group">
          <input
            type="tel"
            placeholder="Seu telefone para SMS (opcional)"
            value={phoneNumber}
            onChange={(e) => setPhoneNumber(e.target.value)}
            className="chat-input-field"
          />
        </div>

        <div className="input-group checkbox">
          <input
            type="checkbox"
            checked={sendSMS}
            onChange={(e) => setSendSMS(e.target.checked)}
            id="sms-checkbox"
          />
          <label htmlFor="sms-checkbox">Enviar notificação SMS</label>
        </div>

        <div className="input-group">
          <input
            type="text"
            placeholder="Digite sua mensagem..."
            value={inputValue}
            onChange={handleInputChange}
            className="chat-input"
          />
          <button type="submit" className="chat-button">📤 Enviar</button>
        </div>
      </form>
    </div>
  );
};

export default Chat;
