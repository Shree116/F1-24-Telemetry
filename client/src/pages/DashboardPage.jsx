import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import TelemetryDashboard from '../components/TelemetryDashboard';

const DashboardPage = ({ telemetry, connected }) => {
  const navigate = useNavigate();
  const [isFullscreen, setIsFullscreen] = useState(false);

  const toggleFullscreen = () => {
    const el = document.documentElement;
    if (!document.fullscreenElement) {
      el.requestFullscreen?.().then(() => setIsFullscreen(true)).catch(() => setIsFullscreen(false));
    } else {
      document.exitFullscreen?.().then(() => setIsFullscreen(false)).catch(() => setIsFullscreen(false));
    }
  };

  useEffect(() => {
    const handler = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', handler);
    return () => document.removeEventListener('fullscreenchange', handler);
  }, []);

  return (
    <div className="dashboard-page">
      <button className="back-button" onClick={() => navigate('/')}>
        ← Back to Home
      </button>
      {!isFullscreen && (
        <button className="fullscreen-button" onClick={toggleFullscreen}>
          Fullscreen
        </button>
      )}
      <TelemetryDashboard telemetry={telemetry} connected={connected} />
    </div>
  );
};

export default DashboardPage;
