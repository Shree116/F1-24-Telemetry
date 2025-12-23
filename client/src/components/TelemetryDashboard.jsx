import { useState, useEffect } from 'react';
import './TelemetryDashboard.css';

const TelemetryDashboard = ({ telemetry, connected }) => {
  const [playerIndex, setPlayerIndex] = useState(null);
  const [playerData, setPlayerData] = useState({
    speed: 0,
    gear: 0,
    suggestedGear: 0,
    lap: 0,
    position: 0,
    engineTemp: 0,
    tyreTemps: [0, 0, 0, 0],
    tyrePressure: [0, 0, 0, 0],
    tyreWear: [0, 0, 0, 0],
    drsStatus: 0,
    drsActivationDistance: 0,
    drsAllowed: 0,
    fuelMix: 0,
    throttle: 0,
    brake: 0,
    currentLapTime: 0,
    lastLapTime: 0,
    bestLapTime: 0,
    deltaToBest: 0,
    sector1Time: 0,
    sector2Time: 0,
    engineRPM: 0,
    maxRPM: 15000,
    fuelRemaining: 0,
    ersStoreEnergy: 0,
    ersDeployMode: 0
  });

  useEffect(() => {
    // Find player index from session data
    if (telemetry.session && playerIndex === null) {
      const session = telemetry.session;
      if (session.m_header) {
        setPlayerIndex(session.m_header.m_playerCarIndex);
      }
    }
  }, [telemetry.session, playerIndex]);

  useEffect(() => {
    if (playerIndex === null) return;

    const newData = { ...playerData };

    // Car telemetry data
    if (telemetry.carTelemetry && telemetry.carTelemetry.m_carTelemetryData) {
      const carData = telemetry.carTelemetry.m_carTelemetryData[playerIndex];
      if (carData) {
        newData.speed = carData.m_speed || 0;
        newData.gear = carData.m_gear || 0;
        newData.engineTemp = carData.m_engineTemperature || 0;
        newData.tyreTemps = carData.m_tyresSurfaceTemperature || [0, 0, 0, 0];
        newData.tyrePressure = carData.m_tyresPressure || [0, 0, 0, 0];
        newData.throttle = carData.m_throttle || 0;
        newData.brake = carData.m_brake || 0;
        newData.engineRPM = carData.m_engineRPM || 0;
      }
    }
    
    // Suggested gear - check multiple possible locations
    if (telemetry.carTelemetry) {
      // Try to get from main packet first (F1 2024)
      if (telemetry.carTelemetry.m_suggestedGear !== undefined) {
        newData.suggestedGear = telemetry.carTelemetry.m_suggestedGear;
      }
      // Try to get from car-specific data (F1 2023 and earlier)
      else if (telemetry.carTelemetry.m_carTelemetryData && 
               telemetry.carTelemetry.m_carTelemetryData[playerIndex] &&
               telemetry.carTelemetry.m_carTelemetryData[playerIndex].m_suggestedGear !== undefined) {
        newData.suggestedGear = telemetry.carTelemetry.m_carTelemetryData[playerIndex].m_suggestedGear;
      }
    }

    // Car status data
    if (telemetry.carStatus && telemetry.carStatus.m_carStatusData) {
      const statusData = telemetry.carStatus.m_carStatusData[playerIndex];
      if (statusData) {
        newData.drsAllowed = statusData.m_drsAllowed || 0;
        newData.drsActivationDistance = statusData.m_drsActivationDistance || 0;
        newData.fuelMix = statusData.m_fuelMix || 0;
        newData.maxRPM = statusData.m_maxRPM || 15000;
        newData.fuelRemaining = statusData.m_fuelInTank || 0;
        newData.ersStoreEnergy = statusData.m_ersStoreEnergy || 0;
        newData.ersDeployMode = statusData.m_ersDeployMode || 0;
        newData.tyreWear = statusData.m_tyresWear || [0, 0, 0, 0];
      }
    }

    // Lap data
    if (telemetry.lapData && telemetry.lapData.m_lapData) {
      const lapInfo = telemetry.lapData.m_lapData[playerIndex];
      if (lapInfo) {
        newData.lap = lapInfo.m_currentLapNum || 0;
        newData.position = lapInfo.m_carPosition || 0;
        newData.currentLapTime = lapInfo.m_currentLapTimeInMS || 0;
        newData.lastLapTime = lapInfo.m_lastLapTimeInMS || 0;
        newData.bestLapTime = lapInfo.m_bestLapTimeInMS || 0;
        newData.deltaToBest = lapInfo.m_deltaToCarInFrontInMS || 0;
        newData.sector1Time = lapInfo.m_sector1TimeInMS || 0;
        newData.sector2Time = lapInfo.m_sector2TimeInMS || 0;
      }
    }

    setPlayerData(newData);
  }, [telemetry, playerIndex]);

  const formatTime = (ms) => {
    if (!ms) return '0:00.000';
    const minutes = Math.floor(ms / 60000);
    const seconds = Math.floor((ms % 60000) / 1000);
    const millis = ms % 1000;
    return `${minutes}:${seconds.toString().padStart(2, '0')}.${millis.toString().padStart(3, '0')}`;
  };

  const formatDelta = (ms) => {
    if (!ms || ms === 0) return '+0.00';
    const sign = ms > 0 ? '+' : '-';
    const seconds = Math.abs(ms / 1000).toFixed(2);
    return `${sign}${seconds}`;
  };

  const getGearDisplay = (gear) => {
    if (gear === 0) return 'N';
    if (gear === -1) return 'R';
    return gear;
  };

  const getTempColor = (temp) => {
    if (temp < 70) return '#00ff00';
    if (temp < 90) return '#ffff00';
    if (temp < 100) return '#ff8800';
    return '#ff0000';
  };

  const getTyreWearColor = (wear) => {
    if (wear < 20) return '#00ff00';
    if (wear < 40) return '#88ff00';
    if (wear < 60) return '#ffff00';
    if (wear < 80) return '#ff8800';
    return '#ff0000';
  };

  const calculateOvertakePercentage = () => {
    if (playerData.ersStoreEnergy > 0) {
      return Math.min(100, Math.floor((playerData.ersStoreEnergy / 4000000) * 100));
    }
    const basePercentage = playerData.throttle * 100;
    const drsBonus = playerData.drsAllowed > 0 ? 20 : 0;
    return Math.min(100, Math.floor(basePercentage + drsBonus));
  };

  const getRevLightsColor = () => {
    const percentage = (playerData.engineRPM / playerData.maxRPM) * 100;
    if (percentage < 85) return 'transparent';
    if (percentage < 92) return '#00ff00';
    if (percentage < 97) return '#ffff00';
    return '#ff0000';
  };

  const getDRSStatus = () => {
    if (playerData.drsAllowed === 0) return { text: 'DRS DISABLED', color: '#666', active: false };
    if (playerData.drsAllowed === 1) return { text: 'DRS AVAILABLE', color: '#00ff00', active: false };
    if (playerData.drsAllowed === 2) return { text: 'DRS ACTIVE', color: '#00ff00', active: true };
    return { text: 'DRS UNKNOWN', color: '#666', active: false };
  };

  if (!connected) {
    return (
      <div className="telemetry-dashboard disconnected">
        <div className="connection-status">
          <div className="status-icon">⚠️</div>
          <h2>Waiting for connection...</h2>
          <p>Make sure the server is running on port 3001</p>
        </div>
      </div>
    );
  }

  if (playerIndex === null) {
    return (
      <div className="telemetry-dashboard waiting">
        <div className="connection-status">
          <div className="status-icon">🏎️</div>
          <h2>Waiting for F1 24 telemetry data...</h2>
          <p>Start a session in F1 24 with UDP telemetry enabled</p>
          <p className="tip">Settings → Telemetry Settings → UDP Telemetry: On</p>
          <p className="tip">UDP Broadcast: On | UDP Port: 20777</p>
        </div>
      </div>
    );
  }

  return (
    <div className={`telemetry-dashboard ${playerData.drsAllowed === 2 ? 'drs-flash' : ''}`}>
      {/* Rev Lights Bar */}
      <div className="rev-lights-bar">
        {Array.from({ length: 15 }, (_, i) => {
          const threshold = 85 + (i * 1);
          const rpmPercentage = (playerData.engineRPM / playerData.maxRPM) * 100;
          const isLit = rpmPercentage >= threshold;
          let color = '#333';
          if (isLit) {
            if (i < 5) color = '#00ff00';
            else if (i < 10) color = '#ffff00';
            else color = '#ff0000';
          }
          return (
            <div 
              key={i} 
              className="rev-light" 
              style={{ 
                backgroundColor: color,
                boxShadow: isLit ? `0 0 10px ${color}` : 'none'
              }} 
            />
          );
        })}
      </div>

      {/* Top Bar */}
      <div className="top-bar">
        <div className="speed-section">
          <div className="speed-value">{playerData.speed}</div>
          <div className="speed-label">KPH</div>
          <div className="rpm-display">{Math.round(playerData.engineRPM)} RPM</div>
        </div>

        <div className="center-info">
          {/* DRS Status */}
          <div className={`drs-status ${getDRSStatus().active ? 'active' : ''}`} 
               style={{ borderColor: getDRSStatus().color }}>
            <div className="drs-label" style={{ color: getDRSStatus().color }}>
              {getDRSStatus().text}
            </div>
          </div>

          {/* Lap Times */}
          <div className="lap-times">
            <div className="lap-time-row">
              <span className="lap-time-label">CURRENT:</span>
              <span className="lap-time-value">{formatTime(playerData.currentLapTime)}</span>
            </div>
            <div className="lap-time-row best">
              <span className="lap-time-label">BEST:</span>
              <span className="lap-time-value best-time">{formatTime(playerData.bestLapTime)}</span>
            </div>
            <div className="lap-time-row">
              <span className="lap-time-label">LAST:</span>
              <span className="lap-time-value">{formatTime(playerData.lastLapTime)}</span>
            </div>
          </div>

          {/* Input Bars */}
          <div className="input-bars">
            <div className="input-bar">
              <div className="input-label">THR</div>
              <div className="input-bar-bg">
                <div 
                  className="input-bar-fill throttle" 
                  style={{ width: `${playerData.throttle * 100}%` }}
                />
              </div>
              <div className="input-value">{Math.round(playerData.throttle * 100)}%</div>
            </div>
            <div className="input-bar">
              <div className="input-label">BRK</div>
              <div className="input-bar-bg">
                <div 
                  className="input-bar-fill brake" 
                  style={{ width: `${playerData.brake * 100}%` }}
                />
              </div>
              <div className="input-value">{Math.round(playerData.brake * 100)}%</div>
            </div>
          </div>
        </div>

        <div className="time-delta">
          <div className="delta-value" style={{ 
            color: playerData.deltaToBest < 0 ? '#00ff00' : '#ff0000' 
          }}>
            {formatDelta(playerData.deltaToBest)}
          </div>
          <div className="delta-label">GAP TO LEADER</div>
        </div>
      </div>

      {/* Main Content */}
      <div className="main-content">
        {/* Left Side */}
        <div className="left-panel">
          <div className="lap-indicator">L{playerData.lap}</div>
          <div className="temperature-display">
            <div className="temp-value" style={{ color: getTempColor(playerData.engineTemp) }}>
              {playerData.engineTemp}°C
            </div>
            <div className="temp-value" style={{ color: getTempColor(Math.max(...playerData.tyreTemps)) }}>
              {Math.max(...playerData.tyreTemps)}°C
            </div>
          </div>
        </div>

        {/* Center - Gear */}
        <div className="center-panel">
          <div className="gear-display-container">
            {/* Fuel - Left Side */}
            <div className="side-info left">
              <div className="side-label">FUEL</div>
              <div className="side-value">{playerData.fuelRemaining.toFixed(1)}<span className="unit">L</span></div>
            </div>
            
            {/* Gears - Center - Side by Side */}
            <div className="gears-wrapper">
              <div className="gear-box current-gear-box">
                <div className="current-gear">{getGearDisplay(playerData.gear)}</div>
              </div>
              {playerData.suggestedGear > 0 && playerData.suggestedGear !== playerData.gear && (
                <div className={`gear-box suggested-gear-box ${playerData.suggestedGear > playerData.gear ? 'shift-up' : 'shift-down'}`}>
                  <div className="suggested-gear">{getGearDisplay(playerData.suggestedGear)}</div>
                </div>
              )}
            </div>
            
            {/* ERS - Right Side */}
            <div className="side-info right">
              <div className="side-label">ERS</div>
              <div className="side-value">{Math.round((playerData.ersStoreEnergy / 4000000) * 100)}<span className="unit">%</span></div>
            </div>
          </div>
        </div>

        {/* Right Side */}
        <div className="right-panel">
          <div className="position-indicator">P{playerData.position}</div>
          <div className="temperature-display">
            <div className="temp-value" style={{ color: getTempColor(playerData.tyreTemps[2]) }}>
              {Math.round(playerData.tyreTemps[2])}°C
            </div>
            <div className="temp-value" style={{ color: getTempColor(playerData.tyreTemps[3]) }}>
              {Math.round(playerData.tyreTemps[3])}°C
            </div>
          </div>
        </div>
      </div>

      {/* Overtake Bar */}
      <div className="overtake-section">
        <div className="overtake-label">OVERTAKE</div>
        <div className="overtake-bar">
          <div 
            className="overtake-fill" 
            style={{ width: `${calculateOvertakePercentage()}%` }}
          />
          <div className="overtake-percentage">⚡ {calculateOvertakePercentage()}%</div>
        </div>
      </div>

      {/* Tyre Wear Bar */}
      <div className="tyre-wear-section">
        {[...Array(50)].map((_, i) => {
          let color = '#ff0000';
          if (i < 10) color = '#8B4513';
          else if (i >= 10 && i < 18) color = '#ffff00';
          else if (i >= 18 && i < 35) color = getTyreWearColor(60);
          else if (i >= 35) color = '#00ff00';
          
          return <div key={i} className="tyre-block" style={{ backgroundColor: color }} />;
        })}
      </div>

      {/* Connection Indicator */}
      <div className="connection-indicator">
        <div className="connection-dot connected" />
        <span>LIVE</span>
      </div>
    </div>
  );
};

export default TelemetryDashboard;
