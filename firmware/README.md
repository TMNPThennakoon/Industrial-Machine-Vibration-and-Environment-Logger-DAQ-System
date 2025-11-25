# ESP32 Vibration Logger Firmware

## Required Arduino Libraries

Install the following libraries in Arduino IDE:

### 1. Firebase ESP32 Client Library (IMPORTANT!)
- **Library Name**: Firebase ESP32 Client
- **Author**: Mobizt
- **Installation Steps**:
  1. Open Arduino IDE
  2. Go to **Sketch → Include Library → Manage Libraries** (or press Ctrl+Shift+I)
  3. Search for: **"Firebase ESP32 Client"** (exact name in Library Manager)
  4. Look for author: **Mobizt**
  5. Click **Install** button
  6. Wait for installation to complete
- **Alternative**: If not found, try searching for "Firebase" and look for libraries by Mobizt
- **GitHub**: https://github.com/mobizt/Firebase-ESP32

### 2. Adafruit NeoPixel Library
- **Library Name**: Adafruit NeoPixel
- **Author**: Adafruit
- **Installation**:
  1. Arduino IDE: **Sketch → Include Library → Manage Libraries**
  2. Search: **"Adafruit NeoPixel"**
  3. Install the library by **Adafruit**

### 3. DHT Sensor Library
- **Library Name**: DHT sensor library
- **Author**: Adafruit
- **Installation**:
  1. Arduino IDE: **Sketch → Include Library → Manage Libraries**
  2. Search: **"DHT sensor library"**
  3. Install library by **Adafruit**
  4. **Also install**: **"Adafruit Unified Sensor"** (required dependency)

### 4. ArduinoJson (for JSON handling)
- **Library Name**: ArduinoJson
- **Author**: Benoit Blanchon
- **Installation**:
  1. Arduino IDE: **Sketch → Include Library → Manage Libraries**
  2. Search: **"ArduinoJson"**
  3. Install library by **Benoit Blanchon**
  4. **Note**: Version 6.x is recommended for this code

## Board Configuration

- **Board**: ESP32 WROOM DA
- **Upload Speed**: 921600
- **CPU Frequency**: 240MHz
- **Flash Frequency**: 80MHz
- **Flash Mode**: QIO
- **Flash Size**: 4MB
- **Partition Scheme**: Default

## Pin Configuration (30-pin ESP32 WROOM)

- **SW-420 Vibration**: GPIO 34 (Analog)
- **DHT22 Temperature**: GPIO 4
- **KY-037 Microphone**: GPIO 32 (Analog)
- **NeoPixel LEDs**: GPIO 2
- **Active Buzzer**: GPIO 15

## Installation Steps

### Step 1: Install ESP32 Board Support
1. Open Arduino IDE
2. Go to **File → Preferences → Additional Boards Manager URLs**
3. Add: `https://raw.githubusercontent.com/espressif/arduino-esp32/gh-pages/package_esp32_index.json`
4. Click **OK**
5. Go to **Tools → Board → Boards Manager**
6. Search **"ESP32"** and install **"esp32 by Espressif Systems"**
7. Wait for installation to complete

### Step 2: Install Required Libraries
**Important**: Install libraries in this order:

1. **Adafruit Unified Sensor** (dependency for DHT)
   - Search: "Adafruit Unified Sensor"
   - Install by Adafruit

2. **DHT sensor library**
   - Search: "DHT sensor library"
   - Install by Adafruit

3. **Adafruit NeoPixel**
   - Search: "Adafruit NeoPixel"
   - Install by Adafruit

4. **ArduinoJson**
   - Search: "ArduinoJson"
   - Install by Benoit Blanchon

5. **Firebase ESP32 Client** (Most Important!)
   - Search: **"Firebase ESP32 Client"**
   - Look for author: **Mobizt**
   - Install the library
   - **If not found**, try searching just "Firebase" and look for Mobizt's library

### Step 3: Configure and Upload
1. Select board: **Tools → Board → ESP32 Arduino → ESP32 WROOM DA**
2. Select port: **Tools → Port → (your COM port)**
3. Open `esp32_vibration_logger.ino`
4. Verify libraries are installed (should compile without errors)
5. Click **Upload** button

## Troubleshooting Compilation Errors

### Error: "FirebaseESP32.h: No such file or directory"
**Solution**: 
- Make sure you installed **"Firebase ESP32 Client"** library by Mobizt
- The library name in Library Manager is: **"Firebase ESP32 Client"** (not just "FirebaseESP32")
- Try searching for "Firebase" and look for libraries by Mobizt
- Restart Arduino IDE after installing

### Error: "DHT.h: No such file or directory"
**Solution**:
- Install both: "DHT sensor library" AND "Adafruit Unified Sensor"
- Install Adafruit Unified Sensor FIRST, then DHT sensor library

### Error: "Adafruit_NeoPixel.h: No such file or directory"
**Solution**:
- Install "Adafruit NeoPixel" library by Adafruit

