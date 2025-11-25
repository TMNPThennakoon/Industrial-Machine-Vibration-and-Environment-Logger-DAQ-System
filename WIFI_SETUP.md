# WiFi Mode Setup Guide

## How to Find ESP32 IP Address

### Method 1: Serial Monitor (Recommended)

1. **Upload the firmware** to your ESP32
2. **Open Serial Monitor** in Arduino IDE:
   - Go to `Tools → Serial Monitor`
   - Set baud rate to **115200**
3. **Enable WiFi mode**:
   - Option A: Set `wifiModeEnabled = true` in code before uploading
   - Option B: Send `WIFI:ENABLE` command via Serial Monitor
4. **Watch for connection message**:
   ```
   ✓ WiFi connected!
     IP Address: 192.168.1.100
     Signal Strength: -45 dBm
   ```
5. **Copy the IP address** shown (e.g., `192.168.1.100`)

### Method 2: Router Admin Panel

1. **Access your router**:
   - Open browser and go to router IP (usually `192.168.1.1` or `192.168.0.1`)
   - Login with admin credentials
2. **Find connected devices**:
   - Look for "Connected Devices", "DHCP Clients", or "Network Map"
   - Find device named "ESP32" or check MAC address
3. **Note the IP address** assigned to ESP32

### Method 3: Network Scanner

1. **Use a network scanner app**:
   - Windows: Advanced IP Scanner, Angry IP Scanner
   - Android: Fing, Network Scanner
   - iOS: Network Analyzer
2. **Scan your network** for connected devices
3. **Identify ESP32** by MAC address or device name

## Connecting via Dashboard

1. **Open the dashboard** in your browser
2. **Select "WiFi Mode"** in Connection Panel
3. **Enter the IP address** (e.g., `192.168.1.100`)
4. **Click "Connect to Device"**
5. **Wait for connection** - GPIO 19 LED will turn green when connected

## Troubleshooting

### ESP32 Not Connecting to WiFi
- Check WiFi SSID and password in code
- Ensure 2.4GHz network (ESP32 doesn't support 5GHz)
- Check signal strength (should be > -70 dBm)
- Verify router allows new device connections

### Can't Find IP Address
- Check Serial Monitor for error messages
- Verify WiFi credentials are correct
- Try restarting ESP32
- Check if router is assigning IP addresses

### Dashboard Can't Connect

**Step 1: Verify ESP32 WiFi Server is Running**
1. Open Serial Monitor (115200 baud)
2. Check if you see: `✓ WiFi server started on port 80`
3. If not, send `WIFI:ENABLE` command via Serial Monitor
4. Wait for: `✓ WiFi connected!` and note the IP address

**Step 2: Test Connection Directly**
1. Open a web browser
2. Go to: `http://172.20.10.3/api/status` (replace with your ESP32 IP)
3. You should see JSON response: `{"wifi_connected":true,"ip":"172.20.10.3","rssi":-45}`
4. If this fails, the ESP32 server is not running or IP is wrong

**Step 3: Check Network Connection**
- Ensure ESP32 and computer are on **same network**
- Verify IP address matches Serial Monitor output
- Check firewall settings (port 80 should be accessible)
- Try pinging ESP32: `ping 172.20.10.3` (in Command Prompt/Terminal)

**Step 4: Common Issues**
- **"Connection timeout"**: ESP32 WiFi server not running → Send `WIFI:ENABLE` via serial
- **"Cannot reach ESP32"**: Wrong IP address or different network
- **"ECONNREFUSED"**: ESP32 server not started or crashed
- **CORS errors**: Should be fixed, but check browser console for details

**Step 5: Verify GPIO 19 LED Status**
- **Blinking Blue**: WiFi connecting (wait for it to finish)
- **Solid Green**: WiFi connected and server running ✅
- **Solid Red**: WiFi connection failed
- **Off**: WiFi mode disabled

**Step 6: Troubleshooting "No Sensor Data" Issue**

If WiFi is connected but no sensor data appears after 5 minutes:

1. **Test ESP32 `/api/data` endpoint directly:**
   - Open browser and go to: `http://172.20.10.3/api/data` (replace with your ESP32 IP)
   - You should see JSON with sensor values: `{"ax_g":0.000,"ay_g":0.000,"az_g":0.000,"temperature":25.50,...}`
   - If you see data here but not in dashboard, it's a dashboard connection issue
   - If you DON'T see data here, ESP32 sensors aren't reading properly

2. **Check ESP32 Serial Monitor:**
   - Open Serial Monitor (115200 baud)
   - Look for: `[WiFi] Data request received. ax_g=...` messages
   - If you see these messages, ESP32 is receiving requests but dashboard isn't getting responses
   - If you DON'T see these messages, dashboard isn't reaching ESP32

3. **Check Server Console Logs:**
   - Look at your Next.js server console (where you ran `npm run dev`)
   - Look for: `[WiFi Data] Successfully received data from...` or error messages
   - Errors like "ECONNREFUSED" = ESP32 server not running
   - Errors like "ETIMEDOUT" = Network connectivity issue

4. **Verify Sensor Reading:**
   - In Serial Monitor, you should see sensor readings every 100ms
   - Look for lines like: `[12345] vib_raw=512, vib=0.25g, ax=0.150, ay=0.200, az=0.100, temp=25.5°C, sound=450, alarm=0`
   - If sensors show 0.0 or NaN, check sensor connections

5. **Network Issues:**
   - Ensure ESP32 and computer are on **same WiFi network**
   - Try pinging ESP32: `ping 172.20.10.3` (should get responses)
   - Check firewall isn't blocking port 80
   - Try disconnecting and reconnecting WiFi on dashboard

6. **ESP32 Server Status:**
   - Send `WIFI:ENABLE` via Serial Monitor if server stopped
   - Check Serial Monitor for: `✓ WiFi server started on port 80`
   - Restart ESP32 if server seems stuck

## GPIO 19 LED Status

- **Blinking Blue**: WiFi connecting
- **Solid Green**: WiFi connected and server running
- **Solid Red**: WiFi connection failed
- **Off**: WiFi mode disabled

