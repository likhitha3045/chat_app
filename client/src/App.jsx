import { Routes, Route, Navigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import Login from './components/Login.jsx';
import Register from './components/Register.jsx';
import Chat from './components/Chat.jsx';

function App() {
  const [token, setToken] = useState(localStorage.getItem('chat_token'));

  useEffect(() => {
    localStorage.setItem('chat_token', token || '');
  }, [token]);

  return (
    <Routes>
      <Route path="/login" element={<Login onAuth={setToken} />} />
      <Route path="/register" element={<Register onAuth={setToken} />} />
      <Route path="/chat" element={token ? <Chat token={token} /> : <Navigate to="/login" />} />
      <Route path="*" element={<Navigate to={token ? '/chat' : '/login'} />} />
    </Routes>
  );
}

export default App;
