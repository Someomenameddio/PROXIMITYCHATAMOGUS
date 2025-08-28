// script.js - Main client-side logic
class CrewVoiceClient {
    constructor() {
        this.socket = null;
        this.localStream = null;
        this.peerConnections = {};
        this.roomCode = null;
        this.playerName = null;
        this.isMuted = false;
        this.isDeafened = false;

        this.initializeEventListeners();
    }

    initializeEventListeners() {
        // Join room button
        document.getElementById('join-room-btn').addEventListener('click', () => this.joinRoom());

        // Mute/Deafen buttons
        document.getElementById('mute-btn').addEventListener('click', () => this.toggleMute());
        document.getElementById('deafen-btn').addEventListener('click', () => this.toggleDeafen());

        // Volume slider
        document.getElementById('volume-slider').addEventListener('input', (e) => {
            this.setMasterVolume(parseInt(e.target.value) / 100);
        });
    }

    async joinRoom() {
        this.playerName = document.getElementById('player-name-input').value.trim();
        this.roomCode = document.getElementById('room-code-input').value.trim().toUpperCase();

        if (!this.playerName || !this.roomCode) {
            alert("Please enter both a name and a room code!");
            return;
        }

        try {
            // Get microphone access
            this.localStream = await navigator.mediaDevices.getUserMedia({ audio: true });
            this.updateStatus("Microphone access granted. Connecting...");

            // Connect to signaling server
            this.connectToSignalingServer();

        } catch (error) {
            console.error("Error accessing microphone:", error);
            this.updateStatus("Error: Could not access microphone. Check permissions.");
        }
    }

    connectToSignalingServer() {
        // Connect to the Node.js server we'll create
        this.socket = io(); // Connects to the same host

        this.socket.on('connect', () => {
            this.updateStatus("Connected to server. Joining room...");
            this.socket.emit('join-room', this.roomCode, this.playerName);
        });

        this.socket.on('user-connected', (userId, userName) => {
            this.addPlayerToList(userId, userName);
            this.setupPeerConnection(userId);
        });

        this.socket.on('user-disconnected', (userId) => {
            this.removePlayerFromList(userId);
            this.closePeerConnection(userId);
        });

        // You'll add more WebRTC signaling handlers here later
        // for offers, answers, and ICE candidates
    }

    addPlayerToList(userId, userName) {
        const list = document.getElementById('players-connected');
        const item = document.createElement('li');
        item.id = `player-${userId}`;
        item.textContent = userName;
        list.appendChild(item);
    }

    removePlayerFromList(userId) {
        const item = document.getElementById(`player-${userId}`);
        if (item) item.remove();
    }

    setupPeerConnection(userId) {
        // This is where you would create a WebRTC peer connection
        // and set up audio streams with the other player
        console.log(`Setting up connection with ${userId}`);
        // WebRTC setup code would go here
    }

    toggleMute() {
        this.isMuted = !this.isMuted;
        const btn = document.getElementById('mute-btn');
        btn.textContent = this.isMuted ? "Unmute" : "Mute";
        btn.style.background = this.isMuted ? "#666" : "#ff4655";
        
        if (this.localStream) {
            this.localStream.getAudioTracks().forEach(track => {
                track.enabled = !this.isMuted;
            });
        }
    }

    toggleDeafen() {
        this.isDeafened = !this.isDeafened;
        const btn = document.getElementById('deafen-btn');
        btn.textContent = this.isDeafened ? "Undeafen" : "Deafen";
        btn.style.background = this.isDeafened ? "#666" : "#ff4655";
        
        // This would mute all incoming audio from other players
        this.setMasterVolume(this.isDeafened ? 0 : 0.8);
    }

    setMasterVolume(volume) {
        // This would adjust the volume of all remote audio streams
        console.log(`Setting master volume to: ${volume}`);
    }

    updateStatus(text) {
        document.getElementById('status-text').textContent = `Status: ${text}`;
    }
}

// Initialize the application when the page loads
document.addEventListener('DOMContentLoaded', () => {
    window.crewVoiceApp = new CrewVoiceClient();
});