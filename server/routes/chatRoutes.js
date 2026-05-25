import express from 'express';
import multer from 'multer';
import { getUsers, getMessages, getGroupMessages, createGroup, getGroups, searchMessages, uploadFile, markRead } from '../controllers/chatController.js';
import authMiddleware from '../middleware/authMiddleware.js';

const router = express.Router();
const upload = multer({ dest: 'uploads/' });

router.get('/users', authMiddleware, getUsers);
router.get('/messages', authMiddleware, getMessages);
router.get('/group-messages', authMiddleware, getGroupMessages);
router.post('/groups', authMiddleware, createGroup);
router.get('/groups', authMiddleware, getGroups);
router.get('/search', authMiddleware, searchMessages);
router.post('/upload', authMiddleware, upload.single('file'), uploadFile);
router.post('/mark-read', authMiddleware, markRead);

export default router;
