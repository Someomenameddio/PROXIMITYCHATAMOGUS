// server.js - Simple signaling server using Node.js and Socket.IO
const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const path = require('path');

const app = express();
const server = http.createServer(app);
const io = socketIo(server);

// Serve static files (your HTML, CSS, JS)
app.use(express.static(path.join(__dirname)));

// Store active rooms and players
const activeRooms = new Map();

io.on('connection', (socket) => {
    console.log('User connected:', socket.id);

    socket.on('join-room', (roomCode, playerName) => {
        // Join the socket room
        socket.join(roomCode);
        
        // Store player info
        socket.roomCode = roomCode;
        socket.playerName = playerName;

        // Add to active rooms list
        if (!activeRooms.has(roomCode)) {
            activeRooms.set(roomCode, new Map());
        }
        activeRooms.get(roomCode).set(socket.id, playerName);

        // Notify others in the room
        socket.to(roomCode).emit('user-connected', socket.id, playerName);
        
        // Send list of current players to the new user
        const players = Array.from(activeRooms.get(roomCode).entries());
        socket.emit('current-players', players);

        console.log(`${playerName} joined room ${roomCode}`);
    });

    socket.on('disconnect', () => {
        if (socket.roomCode) {
            // Remove from active rooms
            if (activeRooms.has(socket.roomCode)) {
                activeRooms.get(socket.roomCode).delete(socket.id);
                
                // Clean up empty rooms
                if (activeRooms.get(socket.roomCode).size === 0) {
                    activeRooms.delete(socket.roomCode);
                }
            }
            
            // Notify others
            socket.to(socket.roomCode).emit('user-disconnected', socket.id);
            console.log(`${socket.playerName} left room ${socket.roomCode}`);
        }
    });

    // You'll add WebRTC signaling handlers here later
    // socket.on('offer', ...);
    // socket.on('answer', ...);
    // socket.on('ice-candidate', ...);
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
    console.log(`CrewVoice signaling server running on port ${PORT}`);
});