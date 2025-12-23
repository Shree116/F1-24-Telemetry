import { useNavigate } from 'react-router-dom';
import './PerformancePage.css';

const PerformancePage = ({ telemetry, connected }) => {
  const navigate = useNavigate();

  return (
    <div className="performance-page">
      <div className="performance-header">
        <button className="back-button" onClick={() => navigate('/')}>
          ← Back to Home
        </button>
        <h1>Performance Review</h1>
      </div>

      <div className="performance-container">
        <div className="performance-placeholder">
          📊 Performance Analytics Coming Soon
          <p>Lap times, sectors, consistency analysis, and performance trends</p>
        </div>
      </div>
    </div>
  );
};

export default PerformancePage;
