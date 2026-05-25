import Message from '../models/Message.js';
import Group from '../models/Group.js';
import User from '../models/User.js';

const getUsers = async (req, res) => {
  try {
    const users = await User.find({ _id: { $ne: req.userId } }).select('name email online lastSeen');
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

const getMessages = async (req, res) => {
  const { userId } = req.query;
  try {
    const messages = await Message.find({
      $or: [
        { sender: req.userId, recipient: userId },
        { sender: userId, recipient: req.userId },
      ],
    })
      .sort({ createdAt: 1 })
      .populate('sender', 'name email')
      .populate('recipient', 'name email');
    res.json(messages);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

const getGroupMessages = async (req, res) => {
  const { groupId } = req.query;
  try {
    const messages = await Message.find({ group: groupId })
      .sort({ createdAt: 1 })
      .populate('sender', 'name email');
    res.json(messages);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

const createGroup = async (req, res) => {
  const { name, members } = req.body;
  try {
    const group = await Group.create({ name, members: [req.userId, ...members], admin: req.userId });
    res.status(201).json(group);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

const getGroups = async (req, res) => {
  try {
    const groups = await Group.find({ members: req.userId }).populate('members', 'name email');
    res.json(groups);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

const searchMessages = async (req, res) => {
  const { query } = req.query;
  try {
    const messages = await Message.find({
      $text: { $search: query },
      $or: [{ sender: req.userId }, { recipient: req.userId }],
    })
      .sort({ createdAt: -1 })
      .populate('sender', 'name');
    res.json(messages);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

const uploadFile = async (req, res) => {
  if (!req.file) return res.status(400).json({ message: 'No file uploaded' });
  const baseUrl = process.env.SERVER_URL || `http://localhost:${process.env.PORT || 5000}`;
  const fileUrl = `${baseUrl}/uploads/${req.file.filename}`;
  res.json({ fileUrl });
};

const markRead = async (req, res) => {
  const { senderId, groupId } = req.body;
  try {
    const query = groupId
      ? { group: groupId, chatType: 'group', isRead: false }
      : { sender: senderId, recipient: req.userId, isRead: false };
    await Message.updateMany(query, { isRead: true });
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

export { getUsers, getMessages, getGroupMessages, createGroup, getGroups, searchMessages, uploadFile, markRead };
