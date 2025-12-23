# iPad/Mobile Access Guide 📱

## ✅ Yes! You can use the F1 Telemetry Viewer on your iPad!

Your iPad can connect to the telemetry viewer while the game runs on your Mac.

---

## Setup Instructions

### Step 1: Find Your Mac's IP Address

Open **Terminal** on your Mac and run:

```bash
ifconfig | grep "inet " | grep -v 127.0.0.1
```

Or use the easier method:
- Open **System Settings** → **Network**
- Select your active connection (Wi-Fi or Ethernet)
- Your IP address will be shown (e.g., `192.168.1.100`)

**Your Mac IP will look like:** `192.168.x.x` or `10.0.x.x`

---

### Step 2: Make Sure Both Devices Are On Same Network

- ✅ Your Mac and iPad must be connected to the **same Wi-Fi network**
- ✅ Check your router's settings if you have "AP Isolation" or "Client Isolation" enabled - it needs to be **disabled**

---

### Step 3: Access from iPad

1. **Open Safari** (or any browser) on your iPad

2. **Navigate to:**
   ```
   http://YOUR_MAC_IP:3000
   ```
   
   Replace `YOUR_MAC_IP` with the IP you found in Step 1.
   
   **Example:** If your Mac IP is `192.168.1.100`, go to:
   ```
   http://192.168.1.100:3000
   ```

3. The F1 telemetry dashboard should load on your iPad! 🎉

---

## Usage

### On Your Mac:
1. Keep the terminal running with the servers
2. Launch F1 24 with UDP telemetry enabled
3. Start racing!

### On Your iPad:
1. Open the browser and navigate to `http://YOUR_MAC_IP:3000`
2. Watch the live telemetry data while playing on your Mac
3. Great for having a second screen experience! 📊

---

## Troubleshooting

### Can't Connect from iPad?

#### 1. Check Firewall Settings (Mac)
```bash
# Allow incoming connections on ports 3000 and 3001
System Settings → Network → Firewall
```
- Disable firewall temporarily to test, or
- Add exceptions for Node.js/Terminal to allow incoming connections

#### 2. Verify Same Network
- Mac and iPad must be on the same Wi-Fi network
- Check Wi-Fi settings on both devices

#### 3. Test Connection
On your Mac terminal:
```bash
# Get your IP
ipconfig getifaddr en0    # For Wi-Fi
ipconfig getifaddr en1    # For Ethernet
```

From iPad Safari, try accessing:
```
http://YOUR_MAC_IP:3000
```

#### 4. Try Different IP Format
Sometimes you need to try different network interfaces:
```bash
# Run this on Mac to see all IPs:
ifconfig | grep "inet "
```

Try each IP address that starts with `192.168.x.x` or `10.0.x.x`

---

## Advanced: Add to iPad Home Screen

Once the app loads on iPad:

1. Tap the **Share** button in Safari
2. Select **"Add to Home Screen"**
3. Give it a name like "F1 Telemetry"
4. Now you have a dedicated app icon! 🏎️

---

## Performance Tips

### For Best Experience:
- ✅ Use **landscape mode** on iPad for better view
- ✅ Keep iPad plugged in (browser keeps running)
- ✅ Use **Safari** or **Chrome** (best WebSocket support)
- ✅ Disable auto-lock on iPad during races

### iPad Display Settings:
- Full screen mode recommended
- Brightness can be adjusted for your setup
- Consider using iPad as a dedicated telemetry display!

---

## Network Requirements

**Minimum:**
- Same Wi-Fi network for Mac and iPad
- Router with standard settings (no AP isolation)

**Recommended:**
- 5GHz Wi-Fi for lower latency
- Strong signal strength on both devices
- Minimal network traffic during racing

---

## Example Setup

**Perfect Racing Setup:**
1. **Mac**: Running F1 24 game + telemetry servers
2. **iPad**: Displaying live telemetry dashboard
3. **Both**: Connected to same Wi-Fi network

**Benefits:**
- 📊 Dedicated telemetry screen
- 🏎️ Don't need to check overlays while racing
- 📱 Portable - place iPad anywhere
- 👥 Great for streaming or showing friends

---

## Quick Reference

**Access URL Format:**
```
http://[YOUR_MAC_IP]:3000
```

**Common IP Examples:**
- `http://192.168.1.100:3000`
- `http://192.168.0.50:3000`
- `http://10.0.0.25:3000`

**Port Numbers:**
- `3000` = Frontend (iPad browser)
- `3001` = Backend server
- `20777` = UDP from F1 24

---

**Need Help?** Check the main [README.md](README.md) or [QUICKSTART.md](QUICKSTART.md)

**Enjoy your dual-screen F1 experience! 🏁📱**
