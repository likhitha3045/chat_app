# Chat App Server

## Setup

1. Install dependencies:
   - `npm install`
2. Create a MongoDB database and update `.env`.
3. Start the server:
   - `npm run dev`

## API Endpoints

- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/auth/me`
- `GET /api/chat/messages?userId=...`
- `POST /api/chat/groups`
- `GET /api/chat/groups`
- `GET /api/chat/search?query=...`
