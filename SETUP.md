# Setup Guide

## Quick Start

### 1. Install Dependencies

```bash
npm install
```

### 2. Firebase Configuration

1. Create a Firebase project at [Firebase Console](https://console.firebase.google.com/)
2. Enable Firestore Database:
   - Go to Firestore Database
   - Click "Create database"
   - Start in test mode (update rules later)
3. Get your Firebase config:
   - Go to Project Settings > General > Your apps
   - Click the web app icon (</>)
   - Copy the configuration values

4. Create `.env.local` file:
   ```bash
   cp .env.example .env.local
   ```
   
5. Fill in `.env.local` with your Firebase config:
   ```
   NEXT_PUBLIC_FIREBASE_API_KEY=your_api_key
   NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
   NEXT_PUBLIC_FIREBASE_PROJECT_ID=your-project-id
   NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your-project.appspot.com
   NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=123456789
   NEXT_PUBLIC_FIREBASE_APP_ID=1:123456789:web:abcdef
   ```

### 3. Update Firestore Security Rules

1. Go to Firestore Database > Rules
2. Update rules to match `firebase.rules`:
   ```javascript
   rules_version = '2';
   service cloud.firestore {
     match /databases/{database}/documents {
       match /machines/{machineId}/samples/{sampleId} {
         allow create: if true; // For ESP32 devices
         allow read: if request.auth != null;
       }
     }
   }
   ```

### 4. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

## ESP32 Setup

### 1. Install Arduino IDE
- Download from [arduino.cc](https://www.arduino.cc/en/software)
- Install ESP32 board support:
  - File > Preferences
  - Add to Additional Board Manager URLs:
    ```
    https://raw.githubusercontent.com/espressif/arduino-esp32/gh-pages/package_esp32_index.json
    ```
  - Tools > Board > Boards Manager
  - Search "esp32" and install "esp32 by Espressif Systems"

### 2. Install Required Libraries

In Arduino IDE, go to Sketch > Include Library > Manage Libraries, then install:

- **FirebaseESP32** by Mobizt
- **MPU6050** by Electronic Cats (or MPU6050_light by rfetick)
- **DHT sensor library** by Adafruit
- **Adafruit NeoPixel** by Adafruit

### 3. Configure WiFi and Firebase

Open `firmware/esp32_vibration_logger.ino` and update:

```cpp
const char* WIFI_SSID = "YOUR_WIFI_SSID";
const char* WIFI_PASSWORD = "YOUR_WIFI_PASSWORD";
#define FIREBASE_HOST "YOUR_PROJECT_ID.firebaseio.com"
#define FIREBASE_AUTH "YOUR_FIREBASE_AUTH_TOKEN"
```

To get Firebase Auth Token:
1. Go to Firebase Console > Project Settings > Service Accounts
2. Click "Generate new private key"
3. Use the service account credentials, or use a simpler approach:
   - Go to Project Settings > General
   - Copy the "Project ID" for FIREBASE_HOST
   - For FIREBASE_AUTH, you can temporarily use database rules or set up a proper token

**Note**: For production, use Firebase Admin SDK or proper authentication.

### 4. Upload to ESP32

1. Connect ESP32 via USB
2. Select board: Tools > Board > ESP32 Dev Module
3. Select port: Tools > Port > (your COM port)
4. Click Upload button

## Hardware Wiring

Refer to README.md for detailed wiring diagram. Key connections:

- **MPU6050**: I2C (SDA=GPIO21, SCL=GPIO22)
- **DHT22**: Data=GPIO4
- **KY-037**: AO=GPIO36
- **NeoPixels**: Data=GPIO2
- **Buzzer**: Signal=GPIO15

## Troubleshooting

### Dashboard Not Showing Data

1. Check browser console for errors
2. Verify Firebase config in `.env.local`
3. Check Firestore collection path: `/machines/machine-001/samples`
4. Ensure ESP32 is connected to WiFi and uploading data

### ESP32 Connection Issues

1. **WiFi not connecting**:
   - Verify SSID and password
   - Ensure 2.4GHz network (not 5GHz)
   - Check signal strength

2. **Firebase upload fails**:
   - Verify FIREBASE_HOST (project ID)
   - Check FIREBASE_AUTH token
   - Review Firestore security rules
   - Check Serial Monitor for error messages

3. **Sensors not reading**:
   - Verify wiring connections
   - Check I2C address (MPU6050 typically 0x68)
   - Ensure proper power supply (3.3V for MPU6050, 5V for DHT22)

### Export Features

The current implementation uses client-side export (browser-based). For production server-side export:

1. Install Firebase Admin SDK:
   ```bash
   npm install firebase-admin
   ```

2. Set up service account:
   - Firebase Console > Project Settings > Service Accounts
   - Generate new private key
   - Save as `firebase-admin-key.json`

3. Update API routes to use Firebase Admin SDK
4. Update `.env.local` with service account path

See `app/api/export/` routes for implementation notes.

## Production Deployment

### Frontend (Vercel)

1. Push code to GitHub
2. Import project in Vercel
3. Add environment variables from `.env.local`
4. Deploy

### Firestore Security Rules

Update `firebase.rules` for production:
- Require authentication for reads
- Restrict writes to authorized devices
- Deploy: `firebase deploy --only firestore:rules`

## Next Steps

- Set up Firebase Authentication for dashboard access
- Configure Firebase Cloud Functions for alerts
- Implement multi-machine support
- Add predictive maintenance features

For more details, see README.md




