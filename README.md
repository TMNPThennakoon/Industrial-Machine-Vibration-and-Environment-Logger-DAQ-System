# Industrial Machine Vibration & Environment Logger

A comprehensive real-time monitoring and logging system for industrial machines that tracks vibration, temperature, and sound levels using IoT sensors, Firebase cloud storage, and a modern Next.js dashboard.

**Developer:** T.M.N.P.Thennakoont  
**License:** MIT License  
**Repository:** [GitHub](https://github.com/TMNPThennakoon/Industrial-Machine-Vibration-and-Environment-Logger-DAQ-System)

## 🎯 Features

- **Real-time Sensor Monitoring**
  - MPU6050 accelerometer/gyroscope for vibration sensing
  - DHT22 temperature and humidity sensor
  - KY-037 microphone for sound level monitoring

- **Visual Feedback**
  - 4x NeoPixel LED indicators for system status
  - Real-time color-coded alerts (Green/Yellow/Red)
  - Active buzzer for critical alarms

- **Cloud Integration**
  - Firebase Firestore for real-time data storage
  - Real-time dashboard updates
  - Secure authentication

- **Data Export**
  - CSV export for detailed sensor data
  - PDF reports with statistical summaries
  - Date range selection for exports

- **Dashboard Features**
  - Real-time charts using Chart.js
  - Live status indicators
  - Calibration mode
  - Alert muting

## 📋 Hardware Requirements

### Components
- **ESP32 DevKit V1** (Wi-Fi enabled microcontroller)
- **MPU6050** (6-axis accelerometer/gyroscope)
- **DHT22** (Temperature & humidity sensor)
- **KY-037** (Sound sensor module)
- **4x WS2812B NeoPixel LEDs** (or RGB LEDs)
- **Active Buzzer** (for alerts)
- **Power Supply** (5V for sensors/LEDs, 3.3V for ESP32)
- **Resistors** (220Ω for buzzer, pull-up for DHT22)

### Wiring Diagram

```
ESP32 Pin Connections:
- MPU6050:
  * SCL -> GPIO 22
  * SDA -> GPIO 21
  * VCC -> 3.3V
  * GND -> GND

- DHT22:
  * Data -> GPIO 4
  * VCC -> 5V
  * GND -> GND

- KY-037 Mic:
  * AO -> GPIO 36 (ADC1_CH0)
  * VCC -> 5V
  * GND -> GND

- NeoPixel LEDs:
  * Data -> GPIO 2
  * VCC -> 5V
  * GND -> GND

- Active Buzzer:
  * Signal -> GPIO 15 (via 220Ω resistor)
  * VCC -> 5V
  * GND -> GND
```

## 🚀 Software Setup

### Prerequisites
- Node.js 18+ and npm/yarn
- Arduino IDE with ESP32 board support
- Firebase account
- Wi-Fi network access

### 1. Firebase Setup

1. Create a new Firebase project at [Firebase Console](https://console.firebase.google.com/)
2. Enable Firestore Database
3. Get your Firebase configuration:
   - Go to Project Settings > General > Your apps
   - Copy the Firebase config values

4. Deploy Firestore security rules:
   ```bash
   firebase deploy --only firestore:rules
   ```

### 2. Next.js Dashboard Setup

1. Install dependencies:
   ```bash
   npm install
   ```

2. Create `.env.local` file:
   ```bash
   cp .env.example .env.local
   ```
   Fill in your Firebase configuration values.

3. Run the development server:
   ```bash
   npm run dev
   ```

4. Open [http://localhost:3000](http://localhost:3000) in your browser.

### 3. ESP32 Firmware Setup

1. Install Arduino IDE and ESP32 board support:
   - Follow [ESP32 Arduino Setup Guide](https://docs.espressif.com/projects/arduino-esp32/en/latest/installing.html)

2. Install required libraries:
   - `FirebaseESP32` by Mobizt
   - `MPU6050` by Electronic Cats
   - `DHT sensor library` by Adafruit
   - `Adafruit NeoPixel` by Adafruit

3. Open `firmware/esp32_vibration_logger.ino` in Arduino IDE

4. Update configuration:
   ```cpp
   const char* WIFI_SSID = "YOUR_WIFI_SSID";
   const char* WIFI_PASSWORD = "YOUR_WIFI_PASSWORD";
   #define FIREBASE_HOST "YOUR_PROJECT_ID.firebaseio.com"
   #define FIREBASE_AUTH "YOUR_FIREBASE_AUTH_TOKEN"
   ```

5. Upload to ESP32:
   - Select board: `Tools > Board > ESP32 Dev Module`
   - Select port
   - Click Upload

## 📊 Dashboard Usage

### Real-time Monitoring
- The dashboard automatically displays the latest sensor readings
- Status LEDs show current system state:
  - **Vibration**: Green (Normal) → Yellow (Caution) → Red (Warning) → Blinking Red (Critical)
  - **Temperature**: Blue (Normal) → White Pulse (Over Threshold)
  - **Sound**: Green (Normal) → Purple Pulse (Over Threshold)
  - **System**: Cyan (Connected) / Yellow (Calibrating) / Dim (Disconnected)

### Data Export

1. **CSV Export**:
   - Select date range
   - Click "Export CSV"
   - Download includes: Timestamp, Vibration, Temperature, Sound, AX/AY/AZ, Alarm status

2. **PDF Report**:
   - Select date range
   - Click "Export PDF Report"
   - Includes: Min/Avg/Max statistics, Alarm event count, Summary data

### Calibration Mode
- Click "Calibrate Sensors" to enter calibration
- System captures baseline readings
- LED indicators show yellow during calibration

## 🔧 Configuration

### Thresholds (in firmware)

```cpp
const float VIBRATION_NORMAL = 1.0;   // g
const float VIBRATION_CAUTION = 1.5;  // g
const float VIBRATION_WARNING = 2.0;  // g
const float TEMP_THRESHOLD = 60.0;    // °C
const int SOUND_THRESHOLD = 800;      // ADC units
```

Adjust these values in `firmware/esp32_vibration_logger.ino` based on your application needs.

### Data Upload Interval
- Sensor readings: Every 100ms
- Firebase upload: Every 5 seconds
- Adjust in firmware `SENSOR_INTERVAL` and `FIREBASE_INTERVAL`

## 🏗️ Project Structure

```
industrial-vibration-logger/
├── app/                      # Next.js app directory
│   ├── api/                  # API routes
│   │   └── export/          # CSV/PDF export endpoints
│   ├── globals.css          # Global styles
│   ├── layout.tsx           # Root layout
│   └── page.tsx             # Main dashboard page
├── components/              # React components
│   ├── Dashboard.tsx        # Main dashboard component
│   ├── SensorCharts.tsx     # Chart.js visualizations
│   ├── StatusLEDs.tsx      # LED status indicators
│   └── ExportPanel.tsx      # Data export UI
├── firmware/                # ESP32 Arduino code
│   └── esp32_vibration_logger.ino
├── lib/                     # Utilities
│   └── firebase.ts         # Firebase configuration
├── package.json
├── tsconfig.json
└── README.md
```

## 🔒 Security

- Update Firestore security rules for production
- Use Firebase Authentication for dashboard access
- Secure WiFi credentials
- Consider using Firebase Admin SDK for server-side operations

## 🚀 Deployment for Mobile Access

### ⚠️ Important: GitHub Pages Limitation
**GitHub Pages CANNOT host this application** because it uses Next.js API routes (server-side code). Use Vercel or Netlify instead.

### Quick Deploy to Vercel (Recommended - FREE)

1. **Push to GitHub:**
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO_NAME.git
   git push -u origin main
   ```

2. **Deploy to Vercel:**
   - Go to [vercel.com](https://vercel.com) and sign up with GitHub
   - Click "New Project" → Import your repository
   - Vercel auto-detects Next.js settings
   - Click "Deploy"
   - **Get your public URL:** `https://your-app.vercel.app`

3. **Access from Mobile:**
   - Open the Vercel URL on your mobile browser
   - Connect to ESP32 via WiFi mode
   - **Note:** ESP32 and mobile must be on the same WiFi network

### Alternative: Netlify
See `DEPLOYMENT.md` for detailed Netlify deployment instructions.

### For Local Network Access
- Find your computer's IP: `ipconfig` (Windows) or `ifconfig` (Mac/Linux)
- Access from mobile: `http://YOUR_IP:3000`
- Ensure ESP32 and mobile are on the same WiFi network

📖 **See `DEPLOYMENT.md` for complete deployment guide and troubleshooting**

## 🐛 Troubleshooting

### ESP32 Not Connecting to WiFi
- Check SSID and password
- Verify 2.4GHz network (ESP32 doesn't support 5GHz)
- Check signal strength

### Firebase Upload Failures
- Verify Firebase host and auth token
- Check Firestore security rules
- Ensure Firestore is enabled in Firebase console

### Dashboard Not Showing Data
- Verify Firebase configuration in `.env.local`
- Check browser console for errors
- Ensure Firestore collection path matches: `/machines/machine-001/samples`

### WiFi Connected But No Data Received
1. **Test ESP32 directly:**
   - Open browser: `http://ESP32_IP/api/data`
   - Should see JSON with sensor values
   - If no data, check ESP32 Serial Monitor

2. **Check ESP32 Serial Monitor:**
   - Look for: `[WiFi] Data request received. ax_g=...`
   - If missing, ESP32 server may not be running
   - Send `WIFI:ENABLE` command via Serial Monitor

3. **Check Server Console:**
   - Look for: `[WiFi Data] Successfully received data from...`
   - Check for error messages

4. **Verify Network:**
   - ESP32 and server must be on same WiFi network
   - Test: `ping ESP32_IP` from server computer
   - Check firewall settings

📖 **See `WIFI_SETUP.md` for detailed WiFi troubleshooting**

## 📈 Future Enhancements

- [ ] Mobile app integration (React Native/Flutter)
- [ ] Machine learning for predictive maintenance
- [ ] Multi-machine management
- [ ] Advanced analytics and reporting
- [ ] Email/SMS notifications via Cloud Functions
- [ ] Historical trend analysis
- [ ] Custom alert rules configuration

## 📄 License

This project is open source and available under the MIT License.

Copyright (c) 2025 T.M.N.P.Thennakoont

See [LICENSE](LICENSE) file for full license text.

## 👤 Developer

**T.M.N.P.Thennakoont**

- GitHub: [@TMNPThennakoon](https://github.com/TMNPThennakoon)
- Repository: [Industrial-Machine-Vibration-and-Environment-Logger-DAQ-System](https://github.com/TMNPThennakoon/Industrial-Machine-Vibration-and-Environment-Logger-DAQ-System)

## 🙏 Acknowledgments

Built with:
- Next.js & React
- Firebase (Firestore, Authentication)
- Chart.js
- Arduino/ESP32
- MPU6050, DHT22, KY-037 sensors

---

**Note**: This is a comprehensive industrial monitoring system. Ensure proper safety measures and compliance with industrial standards before deployment in production environments.




