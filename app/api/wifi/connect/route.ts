import { NextRequest, NextResponse } from 'next/server';

// Store active WiFi connections
const activeWiFiConnections = new Map<string, { ip: string; lastSeen: number }>();

export async function POST(request: NextRequest) {
  try {
    const { ip } = await request.json();
    
    if (!ip) {
      return NextResponse.json({ error: 'IP address is required' }, { status: 400 });
    }

    // Test connection to ESP32
    try {
      console.log(`[WiFi Connect] Attempting to connect to ESP32 at ${ip}...`);
      
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 5000); // 5 second timeout
      
      const response = await fetch(`http://${ip}/api/status`, {
        method: 'GET',
        signal: controller.signal,
        headers: {
          'Accept': 'application/json',
        },
      });
      
      clearTimeout(timeoutId);

      if (!response.ok) {
        const errorText = await response.text();
        console.error(`[WiFi Connect] ESP32 returned error: ${response.status} - ${errorText}`);
        return NextResponse.json({ 
          error: `ESP32 returned error: ${response.status}. Please check if WiFi server is running on ESP32.` 
        }, { status: 500 });
      }

      const statusData = await response.json();
      console.log(`[WiFi Connect] ESP32 status:`, statusData);

      // Store connection
      activeWiFiConnections.set(ip, { ip, lastSeen: Date.now() });
      
      console.log(`[WiFi Connect] Successfully connected to ${ip}`);
      
      return NextResponse.json({ 
        success: true, 
        message: `Connected to ${ip}`,
        status: statusData 
      });
    } catch (error: any) {
      console.error(`[WiFi Connect] Connection error:`, error);
      
      let errorMessage = 'Failed to connect to ESP32. ';
      if (error.name === 'AbortError' || error.message?.includes('timeout')) {
        errorMessage += 'Connection timeout. Please check:';
        errorMessage += '\n1. ESP32 is powered on and WiFi is connected';
        errorMessage += '\n2. WiFi server is running (send WIFI:ENABLE via serial)';
        errorMessage += '\n3. IP address is correct';
        errorMessage += '\n4. Both devices are on the same network';
      } else if (error.message?.includes('ECONNREFUSED') || error.message?.includes('ENOTFOUND')) {
        errorMessage += 'Cannot reach ESP32. Please check the IP address and network connection.';
      } else {
        errorMessage += error.message || 'Unknown error occurred.';
      }
      
      return NextResponse.json({ 
        error: errorMessage
      }, { status: 500 });
    }
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Connection failed' }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const ip = searchParams.get('ip');
    
    if (ip) {
      activeWiFiConnections.delete(ip);
      console.log(`[WiFi Connect] Disconnected from ${ip}`);
    }
    
    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Disconnect failed' }, { status: 500 });
  }
}

export async function getActiveWiFiConnection(ip: string) {
  const connection = activeWiFiConnections.get(ip);
  if (connection && Date.now() - connection.lastSeen < 30000) { // 30 second timeout
    return connection;
  }
  return null;
}

