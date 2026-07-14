const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Interest = require('../models/Interest');
const Message = require('../models/Message');

module.exports = function initSocket(io) {
  // Auth middleware for socket connections
  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth?.token;
      if (!token) return next(new Error('No token'));
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      socket.user = await User.findById(decoded.id).select('-password');
      if (!socket.user) return next(new Error('User not found'));
      next();
    } catch {
      next(new Error('Unauthorized'));
    }
  });

  io.on('connection', (socket) => {
    console.log(`Socket connected: ${socket.user.name} (${socket.user._id})`);

    // Join a chat room identified by interestId
    socket.on('join_room', async ({ interestId }) => {
      const interest = await Interest.findById(interestId);
      if (!interest || interest.status !== 'accepted') {
        return socket.emit('error', { message: 'Cannot join room' });
      }

      const uid = socket.user._id.toString();
      const isMember = interest.tenant.toString() === uid || interest.owner.toString() === uid;
      if (!isMember) return socket.emit('error', { message: 'Access denied' });

      socket.join(interestId);
      socket.emit('joined', { interestId });
    });

    socket.on('send_message', async ({ interestId, text }) => {
      if (!text?.trim()) return;

      const interest = await Interest.findById(interestId);
      if (!interest || interest.status !== 'accepted') return;

      const uid = socket.user._id.toString();
      const isMember = interest.tenant.toString() === uid || interest.owner.toString() === uid;
      if (!isMember) return;

      const message = await Message.create({
        interest: interestId,
        sender: socket.user._id,
        text: text.trim(),
        readBy: [socket.user._id],
      });

      await message.populate('sender', 'name role');

      // Broadcast to all in the room
      io.to(interestId).emit('new_message', message);
    });

    socket.on('disconnect', () => {
      console.log(`Socket disconnected: ${socket.user.name}`);
    });
  });
};
