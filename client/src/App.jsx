import { useState, useEffect } from 'react';
import { io } from 'socket.io-client';
import TelemetryDashboard from './components/TelemetryDashboard';
import './App.css';

function App() {
  const [telemetry, setTelemetry] = useState({
    carTelemetry: null,
    carStatus: null,
    lapData: null,
    participants: null,
    session: null,
    carDamage: null
  });
  const [connected, setConnected] = useState(false);

  useEffect(() => {
    // Use current hostname for network access (works on iPad/mobile)
    const serverUrl = window.location.hostname === 'localhost' 
      ? 'http://localhost:3001'
      : `http://${window.location.hostname}:3001`;
    
    const socket = io(serverUrl, {
      reconnectionDelayMax: 10000,
      reconnectionAttempts: 5
    });

    socket.on('connect', () => {
      console.log('Connected to telemetry server');
      setConnected(true);
    });

    socket.on('disconnect', () => {
      console.log('Disconnected from telemetry server');
      setConnected(false);
    });

    socket.on('telemetry:carTelemetry', (data) => {
      setTelemetry(prev => ({ ...prev, carTelemetry: data }));
    });

    socket.on('telemetry:carStatus', (data) => {
      setTelemetry(prev => ({ ...prev, carStatus: data }));
    });

    socket.on('telemetry:lapData', (data) => {
      setTelemetry(prev => ({ ...prev, lapData: data }));
    });

    socket.on('telemetry:participants', (data) => {
      setTelemetry(prev => ({ ...prev, participants: data }));
    });

    socket.on('telemetry:session', (data) => {
      setTelemetry(prev => ({ ...prev, session: data }));
    });

    socket.on('telemetry:carDamage', (data) => {
      setTelemetry(prev => ({ ...prev, carDamage: data }));
    });

    return () => {
      socket.disconnect();
    };
  }, []);

  return (
    <div className="app">
      <TelemetryDashboard telemetry={telemetry} connected={connected} />
    </div>
  );
}

export default App;
