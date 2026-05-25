import { useEffect, useState, useRef } from 'react';
import io from 'socket.io-client';
import axios from 'axios';
import { Box, Typography, TextField, IconButton, Paper, Button, List, ListItem, ListItemText, Avatar, Divider, InputAdornment } from '@mui/material';
import SendIcon from '@mui/icons-material/Send';
import SearchIcon from '@mui/icons-material/Search';
import UploadFileIcon from '@mui/icons-material/UploadFile';
import ChatHeader from './ChatHeader.jsx';
import { API_BASE_URL, SOCKET_URL } from '../config.js';

const socket = io(SOCKET_URL);

const Chat = ({ token }) => {
  const [user, setUser] = useState(null);
  const [users, setUsers] = useState([]);
  const [messages, setMessages] = useState([]);
  const [recipient, setRecipient] = useState(null);
  const [message, setMessage] = useState('');
  const [typing, setTyping] = useState('');
  const [activeUsers, setActiveUsers] = useState([]);
  const [search, setSearch] = useState('');
  const [filteredUsers, setFilteredUsers] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const messageEnd = useRef(null);

  const apiHeaders = { headers: { Authorization: `Bearer ${token}` } };

  useEffect(() => {
    const fetchUser = async () => {
      const response = await axios.get(`${API_BASE_URL}/api/auth/me`, apiHeaders);
      setUser(response.data);
      socket.emit('join', response.data._id);
    };

    const fetchUsers = async () => {
      const response = await axios.get(`${API_BASE_URL}/api/chat/users`, apiHeaders);
      setUsers(response.data);
      setFilteredUsers(response.data);
    };

    fetchUser();
    fetchUsers();

    socket.on('onlineUsers', setActiveUsers);
    socket.on('typing', (data) => setTyping(data));
    socket.on('message', (data) => {
      setMessages((prev) => [...prev, data]);
      if (data.sender !== user?._id) setUnreadCount((prev) => prev + 1);
    });
    socket.on('readReceipt', ({ senderId, groupId }) => {
      setMessages((prev) => prev.map((msg) => {
        if (groupId ? msg.group === groupId : msg.sender === senderId) {
          return { ...msg, isRead: true };
        }
        return msg;
      }));
    });

    return () => {
      socket.off('onlineUsers');
      socket.off('typing');
      socket.off('message');
      socket.off('readReceipt');
    };
  }, [token, user?._id]);

  useEffect(() => {
    if (search.trim()) {
      setFilteredUsers(users.filter((u) => u.name.toLowerCase().includes(search.toLowerCase())));
    } else {
      setFilteredUsers(users);
    }
  }, [search, users]);

  useEffect(() => {
    messageEnd.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSelectUser = async (userSelected) => {
    setRecipient(userSelected);
    setMessages([]);
    const response = await axios.get(`${API_BASE_URL}/api/chat/messages?userId=${userSelected._id}`, apiHeaders);
    setMessages(response.data);
    setUnreadCount(0);
  };

  const handleSend = async () => {
    if (!message.trim() || !recipient) return;
    const payload = {
      sender: user._id,
      recipient: recipient._id,
      content: message,
      createdAt: new Date().toISOString(),
      chatType: 'direct',
    };
    socket.emit('message', payload);
    setMessages((prev) => [...prev, payload]);
    setMessage('');
    axios.post(`${API_BASE_URL}/api/chat/mark-read`, { senderId: recipient._id }, apiHeaders).catch(() => {});
  };

  const handleTyping = (value) => {
    setMessage(value);
    socket.emit('typing', `${user?.name} is typing...`);
    clearTimeout(window.typingTimeout);
    window.typingTimeout = setTimeout(() => socket.emit('typing', ''), 800);
  };

  const uploadFile = async (event) => {
    const file = event.target.files[0];
    if (!file || !recipient) return;
    const formData = new FormData();
    formData.append('file', file);
    const response = await axios.post(`${API_BASE_URL}/api/chat/upload`, formData, {
      headers: {
        ...apiHeaders.headers,
        'Content-Type': 'multipart/form-data',
      },
    });
    const payload = {
      sender: user._id,
      recipient: recipient._id,
      content: file.name,
      attachments: [response.data.fileUrl],
      chatType: 'direct',
      createdAt: new Date().toISOString(),
    };
    socket.emit('message', payload);
    setMessages((prev) => [...prev, payload]);
  };

  return (
    <Box sx={{ display: 'flex', height: '100vh', p: 2, bgcolor: '#f4f6f8' }}>
      <Paper elevation={3} sx={{ width: 320, p: 2, mr: 2, display: 'flex', flexDirection: 'column' }}>
        <Typography variant="h6">Contacts</Typography>
        <TextField
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search users"
          size="small"
          sx={{ my: 2 }}
          InputProps={{
            startAdornment: <InputAdornment position="start"><SearchIcon /></InputAdornment>,
          }}
        />
        <List sx={{ overflowY: 'auto', flex: 1 }}>
          {filteredUsers.map((userItem) => {
            const isOnline = activeUsers.includes(userItem._id);
            return (
              <ListItem key={userItem._id} button onClick={() => handleSelectUser(userItem)} selected={recipient?._id === userItem._id}>
                <Avatar sx={{ bgcolor: isOnline ? '#4caf50' : '#9e9e9e', mr: 2 }}>{userItem.name.charAt(0)}</Avatar>
                <ListItemText primary={userItem.name} secondary={isOnline ? 'Online' : `Last seen ${new Date(userItem.lastSeen).toLocaleTimeString()}`} />
              </ListItem>
            );
          })}
        </List>
        <Divider sx={{ my: 2 }} />
        <Button variant="contained" fullWidth disabled={!recipient}>
          {unreadCount ? `Unread messages: ${unreadCount}` : 'No unread messages'}
        </Button>
      </Paper>

      <Paper elevation={3} sx={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
        <ChatHeader recipient={recipient} online={activeUsers.includes(recipient?._id)} />

        <Box sx={{ flex: 1, overflowY: 'auto', px: 3, py: 2 }}>
          {messages.map((msg, index) => (
            <Box key={index} sx={{ mb: 2, display: 'flex', justifyContent: msg.sender === user?._id ? 'flex-end' : 'flex-start' }}>
              <Paper sx={{ p: 1.5, maxWidth: '70%', bgcolor: msg.sender === user?._id ? '#1976d2' : '#eeeeee', color: msg.sender === user?._id ? '#fff' : '#000' }}>
                {msg.attachments?.length ? (
                  <Box>
                    <Typography variant="body2">Attachment:</Typography>
                    <a href={msg.attachments[0]} target="_blank" rel="noreferrer" style={{ color: msg.sender === user?._id ? '#bbdefb' : '#1976d2' }}>
                      {msg.content}
                    </a>
                  </Box>
                ) : (
                  msg.content
                )}
                <Typography variant="caption" display="block" sx={{ mt: 0.5, textAlign: 'right' }}>
                  {new Date(msg.createdAt).toLocaleTimeString()} {msg.isRead && msg.sender === user?._id ? '• Seen' : ''}
                </Typography>
              </Paper>
            </Box>
          ))}
          <div ref={messageEnd} />
        </Box>

        <Box sx={{ p: 2, borderTop: '1px solid #ddd', display: 'flex', gap: 1, alignItems: 'center' }}>
          <Button component="label" variant="outlined" startIcon={<UploadFileIcon />}>
            Upload
            <input type="file" hidden onChange={uploadFile} />
          </Button>
          <TextField
            fullWidth
            placeholder="Type a message..."
            value={message}
            onChange={(e) => handleTyping(e.target.value)}
          />
          <IconButton color="primary" onClick={handleSend}><SendIcon /></IconButton>
        </Box>
      </Paper>
    </Box>
  );
};

export default Chat;
