# Firebase Setup Complete! ✅

Your Firebase credentials have been configured in `.env.local`.

## Your Firebase Project
- **Project ID**: `daq-system-for-industry`
- **Project Name**: DAQ System for Industry

## Next Steps

### 1. Enable Firestore Database

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Select your project: **daq-system-for-industry**
3. Click on **Firestore Database** in the left menu
4. Click **Create database**
5. Choose:
   - **Start in test mode** (for development)
   - Select a location (choose closest to you)
6. Click **Enable**

### 2. Update Security Rules

In Firebase Console > Firestore Database > Rules, paste:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /machines/{machineId}/samples/{sampleId} {
      allow create: if true; // Allow ESP32 to write data
      allow read: if true; // Allow dashboard to read (change to require auth in production)
    }
  }
}
```

Click **Publish**.

### 3. ESP32 Configuration

Update your ESP32 firmware (`firmware/esp32_vibration_logger.ino`) with:

```cpp
#define FIREBASE_HOST "daq-system-for-industry.firebaseio.com"
#define FIREBASE_AUTH "your_auth_token" // For production, use proper authentication
```

**Note**: For production, set up proper Firebase authentication instead of allowing open writes.

### 4. Data Structure

Your ESP32 should write data to:
```
/machines/machine-001/samples/{auto-generated-id}
```

Each document should have:
```json
{
  "timestamp": Timestamp,
  "ax_g": number,
  "ay_g": number,
  "az_g": number,
  "temperature": number,
  "sound": number,
  "alarm": number (0 or 1)
}
```

### 5. Test the Connection

1. Open http://localhost:3000 in your browser
2. The dashboard should load without Firebase errors
3. Once your ESP32 starts sending data, you'll see:
   - Real-time charts updating
   - Status LEDs changing colors
   - Current sensor values displayed

## Troubleshooting

### Dashboard shows "Firebase not initialized"
- Check browser console for errors
- Verify `.env.local` file exists in project root
- Restart the dev server: `npm run dev`

### No data appearing
- Verify ESP32 is connected to WiFi
- Check ESP32 Serial Monitor for Firebase upload errors
- Verify Firestore security rules allow writes
- Check Firebase Console > Firestore > Data to see if documents are being created

### Connection refused errors
- Make sure the dev server is running: `npm run dev`
- Check port 3000 is not blocked by firewall
- Try accessing http://localhost:3001 if port 3000 is in use

## Production Security

Before deploying to production:
1. Implement Firebase Authentication
2. Restrict Firestore rules to authenticated users only
3. Use Firebase Admin SDK for server-side operations
4. Set up proper API keys and security

---

Your dashboard is ready! 🚀




