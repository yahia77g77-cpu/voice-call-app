const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const path = require('path');
const crypto = require('crypto');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: '*' }
});

// Serve static files
app.use(express.static(path.join(__dirname, 'public')));

// Store active rooms
const rooms = new Map();

app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Generate a random room code
app.get('/api/new-room', (req, res) => {
  const roomCode = crypto.randomBytes(3).toString('hex').toUpperCase();
  res.json({ roomCode });
});

io.on('connection', (socket) => {
  console.log(`User connected: ${socket.id}`);

  // Join a room
  socket.on('join-room', (roomCode) => {
    const room = rooms.get(roomCode) || { users: [] };
    
    if (room.users.length >= 2) {
      socket.emit('room-full');
      return;
    }

    room.users.push(socket.id);
    rooms.set(roomCode, room);
    socket.join(roomCode);
    socket.roomCode = roomCode;

    console.log(`User ${socket.id} joined room ${roomCode} (${room.users.length}/2)`);

    if (room.users.length === 2) {
      // Notify both users that the room is ready
      io.to(roomCode).emit('room-ready');
      // Tell the second user to initiate the call
      socket.emit('initiate-call');
    } else {
      socket.emit('waiting-for-peer');
    }
  });

  // WebRTC signaling
  socket.on('offer', (data) => {
    socket.to(socket.roomCode).emit('offer', data);
  });

  socket.on('answer', (data) => {
    socket.to(socket.roomCode).emit('answer', data);
  });

  socket.on('ice-candidate', (data) => {
    socket.to(socket.roomCode).emit('ice-candidate', data);
  });

  // Handle mute/unmute notifications
  socket.on('mute-status', (isMuted) => {
    socket.to(socket.roomCode).emit('peer-mute-status', isMuted);
  });

  // Handle disconnect
  socket.on('disconnect', () => {
    console.log(`User disconnected: ${socket.id}`);
    
    if (socket.roomCode) {
      const room = rooms.get(socket.roomCode);
      if (room) {
        room.users = room.users.filter(id => id !== socket.id);
        if (room.users.length === 0) {
          rooms.delete(socket.roomCode);
        } else {
          rooms.set(socket.roomCode, room);
          io.to(socket.roomCode).emit('peer-disconnected');
        }
      }
    }
  });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, '0.0.0.0', () => {
  console.log(`\n🎙️  Voice Call Server running on port ${PORT}`);
  console.log(`📱 Local: http://localhost:${PORT}`);
  console.log(`🌐 Open on your phone using your local IP address\n`);
});
