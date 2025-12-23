import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import cors from 'cors';
import { F1TelemetryClient, constants } from '@racehub-io/f1-telemetry-client';

const app = express();
const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST']
  }
});

app.use(cors());
app.use(express.static('client/dist'));

const { PACKETS } = constants;

// Create F1 telemetry client (UDP port 20777 is default for F1 games)
const f1Client = new F1TelemetryClient({
  port: 20777,
  bigintEnabled: false
});

let connectedClients = 0;
let latestTelemetry = {
  carTelemetry: null,
  carStatus: null,
  lapData: null,
  participants: null,
  session: null,
  carDamage: null
};

// Handle WebSocket connections
io.on('connection', (socket) => {
  connectedClients++;
  console.log(`Client connected. Total clients: ${connectedClients}`);

  // Send the latest data immediately upon connection
  socket.emit('telemetry:update', latestTelemetry);

  socket.on('disconnect', () => {
    connectedClients--;
    console.log(`Client disconnected. Total clients: ${connectedClients}`);
  });
});

// Listen to F1 telemetry events
f1Client.on(PACKETS.carTelemetry, (data) => {
  latestTelemetry.carTelemetry = data;
  io.emit('telemetry:carTelemetry', data);
});

f1Client.on(PACKETS.carStatus, (data) => {
  latestTelemetry.carStatus = data;
  io.emit('telemetry:carStatus', data);
});

f1Client.on(PACKETS.lapData, (data) => {
  latestTelemetry.lapData = data;
  io.emit('telemetry:lapData', data);
});

f1Client.on(PACKETS.participants, (data) => {
  latestTelemetry.participants = data;
  io.emit('telemetry:participants', data);
});

f1Client.on(PACKETS.session, (data) => {
  latestTelemetry.session = data;
  io.emit('telemetry:session', data);
});

f1Client.on(PACKETS.carDamage, (data) => {
  latestTelemetry.carDamage = data;
  io.emit('telemetry:carDamage', data);
});

// Start F1 telemetry client
console.log('Starting F1 Telemetry Client on UDP port 20777...');
f1Client.start();

const PORT = process.env.PORT || 3001;
httpServer.listen(PORT, '0.0.0.0', () => {
  console.log(`\n🏁 Server running on http://localhost:${PORT}`);
  console.log(`📱 iPad/Mobile access: http://YOUR_MAC_IP:${PORT}`);
  console.log('\n📡 UDP Telemetry listening on port 20777');
  console.log('⚠️  Make sure UDP telemetry is enabled in F1 24 game settings!\n');
});

// Graceful shutdown
process.on('SIGINT', () => {
  console.log('\nShutting down...');
  f1Client.stop();
  httpServer.close();
  process.exit(0);
});
