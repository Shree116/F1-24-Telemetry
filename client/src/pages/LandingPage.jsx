import { useNavigate } from 'react-router-dom';
import './LandingPage.css';

const LandingPage = () => {
  const navigate = useNavigate();

  return (
    <div className="landing-page">
      <div className="landing-container">
        <div className="landing-header">
          <h1>🏎️ F1 24 Telemetry Viewer</h1>
          <p>Real-time racing data visualization</p>
        </div>

        <div className="landing-content">
          <div className="info-section">
            <h2>Welcome to Your Personal F1 Dashboard</h2>
            <p>Monitor every aspect of your race in real-time with live telemetry data from F1 24.</p>
          </div>

          <div className="navigation-grid">
            <div 
              className="nav-card dashboard-card"
              onClick={() => navigate('/dashboard')}
            >
              <div className="card-icon">📊</div>
              <h3>Main Dashboard</h3>
              <p>Speed, RPM, Gears, Fuel, ERS, and all core telemetry metrics in one comprehensive view.</p>
              <button className="card-button">Open Dashboard</button>
            </div>

            <div 
              className="nav-card minimap-card"
              onClick={() => navigate('/mini-map')}
            >
              <div className="card-icon">🗺️</div>
              <h3>Mini Map & Leaderboard</h3>
              <p>Track your position in real-time with the interactive map and live leaderboard standings.</p>
              <button className="card-button">View Map</button>
            </div>

            <div 
              className="nav-card performance-card"
              onClick={() => navigate('/performance')}
            >
              <div className="card-icon">📈</div>
              <h3>Performance Review</h3>
              <p>Analyze your lap times, sectors, consistency, and performance trends.</p>
              <button className="card-button">Review Performance</button>
            </div>
          </div>
        </div>

        <div className="landing-footer">
          <div className="connection-status">
            <div className="status-dot"></div>
            <span>Connected via WebSocket</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LandingPage;
