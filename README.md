# F1 24 Telemetry Viewer 🏎️

A real-time telemetry viewer for F1 24 game that displays live racing data including speed, gear, lap times, positions, temperatures, and more.

![F1 Telemetry Viewer](screenshot.png)

## Features

- 🚀 **Real-time telemetry data** from F1 24 via UDP
- 📊 **Live dashboard** showing:
  - Current speed (KPH)
  - Gear position
  - Lap number and position
  - Engine and tire temperatures
  - DRS status and overtake meter
  - Tire wear visualization
  - Time delta
- 🎨 **F1-style UI** inspired by official F1 broadcasts
- ⚡ **WebSocket-based** for instant updates
- 🔄 **Auto-reconnect** capability

## Prerequisites

- **Node.js** (v18 or higher)
- **F1 24** game (PC version)
- UDP telemetry enabled in F1 24 settings

## Installation

1. **Clone or download this project** to your local machine

2. **Install dependencies** for both backend and frontend:

```bash
# Install root dependencies (backend)
npm install

# Install frontend dependencies
cd client
npm install
cd ..
```

## F1 24 Game Configuration

Before running the app, you need to enable UDP telemetry in F1 24:

1. Launch **F1 24**
2. Go to **Settings** → **Telemetry Settings**
3. Set the following:
   - **UDP Telemetry**: `On`
   - **UDP Broadcast Mode**: `On`
   - **UDP Port**: `20777` (default)
   - **UDP Send Rate**: `20Hz` or higher (recommended)
   - **UDP Format**: `2023` or `2024`

## Running the Application

### Option 1: Run Both Server and Client Together (Recommended)

```bash
npm run dev
```

This will start:
- Backend server on `http://localhost:3001`
- Frontend dev server on `http://localhost:3000`

### Option 2: Run Separately

**Terminal 1 - Backend Server:**
```bash
npm run server
```

**Terminal 2 - Frontend:**
```bash
npm run client
```

## Usage

1. **Start the application** using one of the methods above
2. **Open your browser** to `http://localhost:3000`
3. **Launch F1 24** and start a session (Practice, Qualifying, or Race)
4. The telemetry viewer will automatically connect and display live data!

## Dashboard Elements

- **Top Bar**: 
  - Speed (KPH)
  - DRS activation bar (yellow)
  - Time delta to car ahead
  
- **Main Display**:
  - Left: Current lap (L4), Engine & tire temperatures
  - Center: Current gear (large display)
  - Right: Current position (P2), Tire temperatures
  
- **Overtake Section**:
  - Shows overtake/ERS deployment status
  - Percentage indicator with lightning bolt icon
  
- **Bottom Bar**:
  - Tire wear visualization with color coding:
    - 🟢 Green: Fresh tires
    - 🟡 Yellow: Good condition
    - 🟠 Orange: Wearing
    - 🔴 Red: Worn out

## Troubleshooting

### No data appearing?

1. **Check F1 24 settings**: Make sure UDP telemetry is enabled (see configuration above)
2. **Verify port**: Default is `20777` - if you changed it in F1 24, update `server/index.js`
3. **Firewall**: Ensure your firewall allows UDP traffic on port 20777
4. **Game session**: You must be in an active session (not in menus)

### Connection issues?

- Make sure both the backend server (port 3001) and frontend (port 3000) are running
- Check browser console for WebSocket errors
- Try refreshing the browser page

### Still not working?

- Restart the application
- Restart F1 24 game
- Check that no other application is using ports 20777, 3000, or 3001

## Technical Stack

### Backend
- **Node.js** + **Express** - Web server
- **Socket.IO** - WebSocket server for real-time communication
- **@racehub-io/f1-telemetry-client** - F1 UDP telemetry parser

### Frontend
- **React** - UI framework
- **Vite** - Build tool and dev server
- **Socket.IO Client** - WebSocket client

## Project Structure

```
F1 Telemetry/
├── server/
│   └── index.js                 # Backend server with F1 telemetry client
├── client/
│   ├── src/
│   │   ├── components/
│   │   │   ├── TelemetryDashboard.jsx   # Main dashboard component
│   │   │   └── TelemetryDashboard.css   # Dashboard styling
│   │   ├── App.jsx              # Root React component
│   │   ├── App.css
│   │   ├── main.jsx             # React entry point
│   │   └── index.css            # Global styles
│   ├── index.html               # HTML template
│   ├── vite.config.js           # Vite configuration
│   └── package.json             # Frontend dependencies
├── package.json                 # Backend dependencies
└── README.md                    # This file
```

## Customization

### Change UDP Port

Edit `server/index.js`:
```javascript
const f1Client = new F1TelemetryClient({
  port: 20777  // Change this to match your F1 24 setting
});
```

### Modify Dashboard Layout

Edit `client/src/components/TelemetryDashboard.jsx` and the corresponding CSS file.

### Add More Telemetry Data

The F1 telemetry client provides many more data points. Check the telemetry object in `App.jsx` to see all available data types:
- `carTelemetry` - Speed, throttle, brake, gear, temperatures
- `carStatus` - DRS, fuel, tire wear, damage
- `lapData` - Lap times, positions, sectors
- `participants` - Driver names and teams
- `session` - Track, weather, session type
- `carDamage` - Detailed damage information

## Building for Production

```bash
cd client
npm run build
```

The built files will be in `client/dist/` and can be served by the Express server.

## License

MIT License - Feel free to use and modify!

## Credits

- F1 Telemetry Client: [@racehub-io/f1-telemetry-client](https://github.com/racehub-io/f1-telemetry-client)
- F1 24 game by EA Sports / Codemasters

## Support

For issues or questions:
- Check the F1 24 UDP specification
- Review the f1-telemetry-client documentation
- Ensure your game and application versions are compatible

---

**Enjoy your racing! 🏁**
