import { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { io } from 'socket.io-client';
import LandingPage from './pages/LandingPage';
import DashboardPage from './pages/DashboardPage';
import MiniMapPage from './pages/MiniMapPage';
import PerformancePage from './pages/PerformancePage';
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
    <Router>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/dashboard" element={<DashboardPage telemetry={telemetry} connected={connected} />} />
        <Route path="/mini-map" element={<MiniMapPage telemetry={telemetry} connected={connected} />} />
        <Route path="/performance" element={<PerformancePage telemetry={telemetry} connected={connected} />} />
      </Routes>
    </Router>
  );
}

export default App;
