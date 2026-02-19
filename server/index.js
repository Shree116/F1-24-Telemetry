import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import cors from 'cors';
import { F1TelemetryClient, constants } from '@racehub-io/f1-telemetry-client';
import { MockTelemetryGenerator } from './mockTelemetryGenerator.js';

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

// 🎮 Toggle between MOCK DATA and REAL F1 TELEMETRY
// Set to true to use mock data for testing without F1 game
// Set to false to connect to real F1 24 game via UDP
const USE_MOCK_DATA = false; // Change this to test with/without F1 game

// Create F1 telemetry client (UDP port 20777 is default for F1 games)
const f1Client = new F1TelemetryClient({
  port: 20777,
  bigintEnabled: false
});

// Mock data generator
let mockGenerator = null;
let mockInterval = null;

// Store connected sockets for direct emission (no broadcast)
const connectedSockets = new Set();
let latestTelemetry = {
  carTelemetry: null,
  carStatus: null,
  lapData: null,
  participants: null,
  session: null,
  carDamage: null
};

// Helper to send data directly to all connected clients
const sendToClients = (event, data) => {
  connectedSockets.forEach(socket => {
    socket.emit(event, data);
  });
};

// One-time debug logs to inspect incoming payload shapes
let loggedCarTelemetrySample = false;
let loggedCarStatusSample = false;
let loggedLapDataSample = false;

// Handle WebSocket connections
io.on('connection', (socket) => {
  connectedSockets.add(socket);
  console.log(`Client connected. Total clients: ${connectedSockets.size}`);

  // Send the latest data immediately upon connection
  socket.emit('telemetry:update', latestTelemetry);

  socket.on('disconnect', () => {
    connectedSockets.delete(socket);
    console.log(`Client disconnected. Total clients: ${connectedSockets.size}`);
  });
});

// Listen to F1 telemetry events (or use mock data)
if (USE_MOCK_DATA) {
  // MOCK MODE - Generate test data
  console.log('\n🧪 MOCK MODE ENABLED - Using generated test telemetry data\n');
  
  mockGenerator = new MockTelemetryGenerator();
  
  mockInterval = setInterval(() => {
    const mockData = mockGenerator.update();
    
    latestTelemetry.carTelemetry = mockData.carTelemetry;
    latestTelemetry.carStatus = mockData.carStatus;
    latestTelemetry.lapData = mockData.lapData;
    latestTelemetry.participants = mockData.participants;
    latestTelemetry.session = mockData.session;
    latestTelemetry.carDamage = mockData.carDamage;
    
    // Send directly to each connected client (no broadcast overhead)
    sendToClients('telemetry:update', latestTelemetry);
  }, 33); // ~30 FPS (reduced from 60 for better performance)
  
} else {
  // REAL MODE - Listen to actual F1 game telemetry
  // Throttle emissions to reduce network/CPU load
  let lastEmitTime = 0;
  const EMIT_INTERVAL = 33; // ~30 FPS
  
  const tryEmit = () => {
    const now = Date.now();
    if (now - lastEmitTime >= EMIT_INTERVAL) {
      // Send directly to each connected client (no broadcast overhead)
      sendToClients('telemetry:update', latestTelemetry);
      lastEmitTime = now;
    }
  };
  
  f1Client.on(PACKETS.carTelemetry, (data) => {
    if (!loggedCarTelemetrySample) {
      console.log('\n📥 carTelemetry sample:', {
        header: data?.m_header,
        firstCar: data?.m_carTelemetryData?.[0]
      });
      loggedCarTelemetrySample = true;
    }
    latestTelemetry.carTelemetry = data;
    tryEmit();
  });

  f1Client.on(PACKETS.carStatus, (data) => {
    if (!loggedCarStatusSample) {
      console.log('\n📥 carStatus sample:', {
        header: data?.m_header,
        firstCar: data?.m_carStatusData?.[0]
      });
      loggedCarStatusSample = true;
    }
    latestTelemetry.carStatus = data;
    tryEmit();
  });

  

  f1Client.on(PACKETS.participants, (data) => {
    latestTelemetry.participants = data;
    tryEmit();
  });

  f1Client.on(PACKETS.session, (data) => {
    latestTelemetry.session = data;
    tryEmit();
  });

  f1Client.on(PACKETS.carDamage, (data) => {
    latestTelemetry.carDamage = data;
    tryEmit();
  });

  // Start F1 telemetry client
  console.log('Starting F1 Telemetry Client on UDP port 20777...');
  f1Client.start();
}

const PORT = process.env.PORT || 3001;
httpServer.listen(PORT, '0.0.0.0', () => {
  console.log(`\n🏁 Server running on http://localhost:${PORT}`);
  console.log(`📱 iPad/Mobile access: http://YOUR_MAC_IP:${PORT}`);
  console.log(`📊 Data source: ${USE_MOCK_DATA ? '🧪 MOCK DATA (Testing)' : '🏎️  Real F1 24'}`);
  if (!USE_MOCK_DATA) {
    console.log('📡 UDP Telemetry listening on port 20777');
    console.log('⚠️  Make sure UDP telemetry is enabled in F1 24 game settings!');
  }
  console.log('');
});

// Graceful shutdown
process.on('SIGINT', () => {
  console.log('\nShutting down...');
  f1Client.stop();
  httpServer.close();
  process.exit(0);
});
