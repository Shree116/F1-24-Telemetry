import { useNavigate } from 'react-router-dom';
import './MiniMapPage.css';

const MiniMapPage = ({ telemetry, connected }) => {
  const navigate = useNavigate();

  return (
    <div className="minimap-page">
      <div className="minimap-header">
        <button className="back-button" onClick={() => navigate('/')}>
          ← Back to Home
        </button>
        <h1>Track Map & Leaderboard</h1>
      </div>

      <div className="minimap-container">
        <div className="track-map-section">
          <h2>Track Map</h2>
          <div className="track-map">
            <div className="map-placeholder">
              🏁 Track Map Coming Soon
              <p>Real-time player positions with zone coloring</p>
            </div>
          </div>
        </div>

        <div className="leaderboard-section">
          <h2>Leaderboard</h2>
          <div className="leaderboard-container">
            <div className="leaderboard-placeholder">
              🏆 Leaderboard Coming Soon
              <p>Scrollable list of 4 players per view</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MiniMapPage;
