import mongoose from 'mongoose';

const messageSchema = new mongoose.Schema(
  {
    sender: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    recipient: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    group: { type: mongoose.Schema.Types.ObjectId, ref: 'Group' },
    content: { type: String, trim: true },
    attachments: [{ type: String }],
    isRead: { type: Boolean, default: false },
    chatType: { type: String, enum: ['direct', 'group'], default: 'direct' },
  },
  { timestamps: true }
);

messageSchema.index({ content: 'text' });

const Message = mongoose.model('Message', messageSchema);
export default Message;
