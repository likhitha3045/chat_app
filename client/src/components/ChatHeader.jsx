import { Box, Typography, Avatar } from '@mui/material';

const ChatHeader = ({ recipient, online }) => {
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', py: 2, px: 2, borderBottom: '1px solid #ddd' }}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
        <Avatar>{recipient?.name?.charAt(0) || 'U'}</Avatar>
        <Box>
          <Typography variant="h6">{recipient?.name || 'Select a user'}</Typography>
          <Typography variant="body2" color="text.secondary">
            {online ? 'Online' : `Last seen ${recipient?.lastSeen ? new Date(recipient.lastSeen).toLocaleString() : 'unknown'}`}
          </Typography>
        </Box>
      </Box>
      <Typography variant="caption" color="text.secondary">{recipient?.email || ''}</Typography>
    </Box>
  );
};

export default ChatHeader;
