import express from 'express';
import http from 'http';
import path from 'path';
import { fileURLToPath } from 'url';
import { Server } from 'socket.io';
import dotenv from 'dotenv';
import cors from 'cors';
import connectDB from './config/db.js';
import authRoutes from './routes/authRoutes.js';
import chatRoutes from './routes/chatRoutes.js';
import User from './models/User.js';
import Message from './models/Message.js';

dotenv.config();
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: process.env.CLIENT_URL || 'http://localhost:5173',
    methods: ['GET', 'POST'],
  },
});

connectDB();

app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:5173', credentials: true }));
app.use(express.json());
app.use('/uploads', express.static('uploads'));

app.use('/api/auth', authRoutes);
app.use('/api/chat', chatRoutes);

if (process.env.NODE_ENV === 'production') {
  const clientDistPath = path.join(__dirname, '..', 'client', 'dist');

  app.use(express.static(clientDistPath));
  app.get('*', (req, res) => {
    res.sendFile(path.join(clientDistPath, 'index.html'));
  });
}

const onlineUsers = new Map();
const socketUsers = new Map();

io.on('connection', (socket) => {
  socket.on('join', async (userId) => {
    onlineUsers.set(userId, socket.id);
    socketUsers.set(socket.id, userId);
    await User.findByIdAndUpdate(userId, { online: true });
    io.emit('onlineUsers', Array.from(onlineUsers.keys()));
  });

  socket.on('typing', (data) => {
    socket.broadcast.emit('typing', data);
  });

  socket.on('message', async (message) => {
    try {
      const savedMessage = await Message.create({
        sender: message.sender,
        recipient: message.recipient,
        group: message.group,
        content: message.content,
        attachments: message.attachments || [],
        chatType: message.chatType || 'direct',
        isRead: false,
      });

      const payload = {
        ...savedMessage.toObject(),
        sender: message.sender,
        recipient: message.recipient,
      };

      if (message.group) {
        io.emit('message', payload);
      } else {
        const recipientSocketId = onlineUsers.get(message.recipient);
        if (recipientSocketId) {
          socket.to(recipientSocketId).emit('message', payload);
        }
        socket.emit('message', payload);
      }
    } catch (error) {
      console.error('Error saving socket message:', error.message);
    }
  });

  socket.on('markRead', async ({ senderId, groupId }) => {
    const query = groupId
      ? { group: groupId, chatType: 'group', isRead: false }
      : { sender: senderId, recipient: socketUsers.get(socket.id), isRead: false };
    await Message.updateMany(query, { isRead: true });
    socket.broadcast.emit('readReceipt', { senderId, groupId });
  });

  socket.on('disconnect', async () => {
    const userId = socketUsers.get(socket.id);
    if (userId) {
      onlineUsers.delete(userId);
      socketUsers.delete(socket.id);
      await User.findByIdAndUpdate(userId, { online: false, lastSeen: new Date() });
      io.emit('onlineUsers', Array.from(onlineUsers.keys()));
    }
  });
});

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
