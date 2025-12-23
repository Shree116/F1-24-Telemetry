# Quick Start Guide

## ✅ Installation Complete!

Your F1 24 Telemetry Viewer is now running:

- **Frontend**: http://localhost:3000
- **Backend Server**: http://localhost:3001
- **UDP Listener**: Port 20777 (waiting for F1 24 data)

## Next Steps:

### 1. Configure F1 24 Game

Open **F1 24** and navigate to:

```
Main Menu → Game Options → Settings → Telemetry Settings
```

Set the following options:
- ✅ **UDP Telemetry**: `On`
- ✅ **UDP Broadcast Mode**: `On`  
- ✅ **UDP IP Address**: `127.0.0.1` (localhost)
- ✅ **UDP Port**: `20777`
- ✅ **UDP Send Rate**: `20Hz` (or higher for smoother updates)
- ✅ **UDP Format**: `2023` or `2024`

### 2. Start a Session

1. **Save** the settings
2. Start any session in F1 24 (Practice, Qualifying, or Race)
3. The dashboard at http://localhost:3000 will automatically start displaying data!

## Dashboard Features

### Top Section
- **Speed (KPH)**: Current speed in kilometers per hour
- **DRS Bar**: Yellow bar indicating DRS zone/activation
- **Time Delta**: Time difference to car ahead (green = gaining, red = losing)

### Main Display
- **Left Panel**: Current lap number (L4) and tire/engine temperatures
- **Center**: Large gear indicator (N, R, 1-8)
- **Right Panel**: Current position (P2) and rear tire temperatures

### Bottom Section
- **Overtake Meter**: Shows overtake/ERS deployment with percentage
- **Tire Wear Bar**: Color-coded tire condition visualization
  - 🟢 Green = Fresh
  - 🟡 Yellow = Good
  - 🟠 Orange = Wearing
  - 🔴 Red = Worn

## Stopping the Application

Press `Ctrl+C` in the terminal where you ran `npm run dev`

## Restarting Later

```bash
cd "/Users/phanindra/MY Projects/F1 Telemetry"
npm run dev
```

Then open http://localhost:3000 in your browser!

## Troubleshooting

### No Data Showing?
1. Check that F1 24 UDP telemetry is enabled (see Step 1)
2. Ensure you're in an active session (not in menus)
3. Verify the UDP port is 20777 in both F1 24 and the app
4. Check your firewall isn't blocking UDP port 20777

### Dashboard Not Loading?
1. Make sure both servers started successfully
2. Check that nothing else is using ports 3000, 3001, or 20777
3. Try refreshing your browser
4. Check the terminal for error messages

### Connection Issues?
- The dashboard shows "Waiting for connection..." = Backend server isn't running
- The dashboard shows "Waiting for F1 24 telemetry data..." = Game isn't sending data
- Check browser console (F12) for WebSocket errors

## Need Help?

Check the main [README.md](README.md) for detailed documentation!

---

**Happy Racing! 🏁**
