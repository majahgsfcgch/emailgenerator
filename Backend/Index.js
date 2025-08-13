// Backend/Index.js
import { Sequelize, DataTypes } from 'sequelize';
import dotenv from 'dotenv';
import express from 'express';
import cors from 'cors';
import Email from './Components/Email.js';
import Excel from './Components/Excel.js';
import studentsRoute from './Components/Student.js';

import http from 'http';
import { WebSocketServer } from 'ws';
import { setBroadcaster } from './routes/student.js'; // This will be called later

dotenv.config();

const app = express();
const email = Email();

app.use(cors());
app.use(express.json());

// REST routes
app.use('/email', email);
app.use('/excel', Excel());
app.use('/students', studentsRoute);

// Create HTTP + WebSocket server
const server = http.createServer(app);
const wss = new WebSocketServer({ server });
const clients = new Set();

// --- WebSocket Broadcast Function ---
const broadcast = (data) => {
    const message = JSON.stringify(data);
    clients.forEach(client => {
        if (client.readyState === client.OPEN) {
            client.send(message);
        }
    });
};

// Provide broadcast function to the student route
setBroadcaster(broadcast);

// Handle WebSocket Connections
wss.on('connection', (ws) => {
    console.log('New client connected');
    clients.add(ws);

    ws.on('close', () => {
        console.log('Client disconnected');
        clients.delete(ws);
    });

    ws.on('message', (message) => {
        console.log('Received from client:', message);
        // Handle client messages if needed
    });
});

// Optional: Emit dummy messages every 10s
setInterval(() => {
    const notification = {
        subject: 'New Update',
        message: 'You have a new announcement!',
        timestamp: new Date().toISOString()
    };
    broadcast(notification);
}, 10000);

// Start the server
const port = process.env.PORT || 3000;
server.listen(port, () => {
    console.log(`Server is running on port ${port}`);
});
