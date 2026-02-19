import { useState, useEffect } from 'react';
import './Leaderboard.css';

const Leaderboard = ({ lapData, participants, motion }) => {
  const [drivers, setDrivers] = useState([]);

  useEffect(() => {
    if (!lapData?.m_lapData) return;

    const driverData = lapData.m_lapData.map((lap, index) => {
      const participant = participants?.m_participants?.[index];
      const position = lap.m_carPosition || index + 1;
      const isPlayer = index === 0;
      
      // Format lap time
      const currentTime = lap.m_currentLapTimeInMS || 0;
      const minutes = Math.floor(currentTime / 60000);
      const seconds = Math.floor((currentTime % 60000) / 1000);
      const millis = Math.floor((currentTime % 1000) / 10);
      const timeString = `${minutes}:${seconds.toString().padStart(2, '0')}.${millis.toString().padStart(2, '0')}`;

      // Get last lap time
      const lastTime = lap.m_lastLapTimeInMS || 0;
      const lastMinutes = Math.floor(lastTime / 60000);
      const lastSeconds = Math.floor((lastTime % 60000) / 1000);
      const lastMillis = Math.floor((lastTime % 1000) / 10);
      const lastTimeString = lastTime > 0 ? 
        `${lastMinutes}:${lastSeconds.toString().padStart(2, '0')}.${lastMillis.toString().padStart(2, '0')}` : 
        '--:--.--';

      return {
        position,
        index,
        isPlayer,
        name: isPlayer ? 'YOU' : `P${index + 1}`,
        number: participant?.m_raceNumber || index + 1,
        currentLap: lap.m_currentLapNum || 1,
        currentTime: timeString,
        lastTime: lastTimeString,
        lastTimeMs: lastTime,
        gap: position > 1 ? `+${((position - 1) * 0.5).toFixed(1)}s` : 'Leader'
      };
    }).sort((a, b) => a.position - b.position);

    setDrivers(driverData);
  }, [lapData, participants, motion]);

  return (
    <div className="leaderboard-container">
      <div className="leaderboard-header">
        <span className="leaderboard-title">LEADERBOARD</span>
        <span className="leaderboard-live">● LIVE</span>
      </div>
      
      <div className="leaderboard-grid">
        {drivers.slice(0, 20).map((driver) => (
          <div 
            key={driver.index} 
            className={`leaderboard-row ${driver.isPlayer ? 'player-row' : ''}`}
          >
            <div className="position-indicator">
              <span className="position-number">{driver.position}</span>
            </div>
            
            <div className="driver-info">
              <div className="driver-name">{driver.name}</div>
              <div className="driver-number">#{driver.number}</div>
            </div>

            <div className="timing-info">
              <div className="lap-info">
                <span className="lap-label">LAP {driver.currentLap}</span>
              </div>
              <div className="time-info">
                <span className="current-time">{driver.currentTime}</span>
              </div>
              <div className="gap-info">
                <span className="gap-time">{driver.gap}</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Leaderboard;
