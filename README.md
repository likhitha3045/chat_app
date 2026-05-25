# Chat App

Real-time chat application built with React, Node.js, Express, MongoDB, and Socket.IO.

## Structure

```text
chat_app/
  client/  # React frontend
  server/  # Express backend
```

## Run locally

1. Install dependencies:
   - `cd server && npm install`
   - `cd ../client && npm install`
2. Copy env files:
   - `copy server\.env.example server\.env`
   - `copy client\.env.example client\.env`
3. Start the backend:
   - `cd server && npm run dev`
4. Start the frontend:
   - `cd client && npm run dev`

## Deploy

Deploy the backend first, then add its public URL to the frontend env vars.

### Backend

Use Render, Railway, or another Node host.

- Root directory: `server`
- Build command: `npm install`
- Start command: `npm start`
- Required env vars:
  - `MONGO_URI`
  - `JWT_SECRET`
  - `CLIENT_URL`
  - `SERVER_URL`

`CLIENT_URL` must be your deployed frontend URL. `SERVER_URL` must be your deployed backend URL.

### Frontend

Use Vercel, Netlify, or another static frontend host.

- Root directory: `client`
- Build command: `npm run build`
- Publish directory: `dist`
- Required env vars:
  - `VITE_API_BASE_URL`
  - `VITE_SOCKET_URL`

Both frontend env vars should usually be the same backend URL, for example `https://your-chat-api.onrender.com`.
