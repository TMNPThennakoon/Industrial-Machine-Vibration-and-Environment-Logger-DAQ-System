import { NextRequest, NextResponse } from 'next/server';
import { getActiveWiFiConnection } from '../connect/route';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const ip = searchParams.get('ip');

    if (!ip) {
      return NextResponse.json({ error: 'IP address is required' }, { status: 400 });
    }

    try {
      // Check ESP32 status
      const response = await fetch(`http://${ip}/api/status`, {
        method: 'GET',
        signal: AbortSignal.timeout(3000), // 3 second timeout
      });

      if (!response.ok) {
        return NextResponse.json({ error: 'Failed to get status' }, { status: response.status });
      }

      const status = await response.json();
      
      // Update last seen time if connection exists
      const connection = await getActiveWiFiConnection(ip);
      if (connection) {
        connection.lastSeen = Date.now();
      }
      
      return NextResponse.json({ success: true, ...status });
    } catch (error: any) {
      console.error(`[WiFi Status] Error:`, error);
      return NextResponse.json({ 
        error: error.message || 'Failed to get status from ESP32' 
      }, { status: 500 });
    }
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Status check failed' }, { status: 500 });
  }
}

