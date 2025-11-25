import { NextRequest, NextResponse } from 'next/server';
import { getActiveWiFiConnection } from '../connect/route';

export async function POST(request: NextRequest) {
  try {
    const { ip, command } = await request.json();
    
    if (!ip || !command) {
      return NextResponse.json({ error: 'IP address and command are required' }, { status: 400 });
    }

    // Check if connection is active
    const connection = await getActiveWiFiConnection(ip);
    if (!connection) {
      return NextResponse.json({ error: 'WiFi connection not active' }, { status: 404 });
    }

    try {
      // Send command to ESP32
      const response = await fetch(`http://${ip}/api/command`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ command }),
        signal: AbortSignal.timeout(5000), // 5 second timeout
      });

      if (!response.ok) {
        const errorText = await response.text();
        return NextResponse.json({ error: errorText || 'Command failed' }, { status: response.status });
      }

      const result = await response.json();
      
      // Update last seen time
      connection.lastSeen = Date.now();
      
      return NextResponse.json({ success: true, result });
    } catch (error: any) {
      console.error(`[WiFi Command] Error:`, error);
      return NextResponse.json({ 
        error: error.message || 'Failed to send command to ESP32' 
      }, { status: 500 });
    }
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Command failed' }, { status: 500 });
  }
}

