import { useNavigate } from 'react-router-dom';
import TelemetryDashboard from '../components/TelemetryDashboard';

const DashboardPage = ({ telemetry, connected }) => {
  const navigate = useNavigate();

  return (
    <div className="dashboard-page">
      <button className="back-button" onClick={() => navigate('/')}>
        ← Back to Home
      </button>
      <TelemetryDashboard telemetry={telemetry} connected={connected} />
    </div>
  );
};

export default DashboardPage;
