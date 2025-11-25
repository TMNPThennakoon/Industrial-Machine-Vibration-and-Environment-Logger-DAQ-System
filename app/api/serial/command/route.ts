import { NextRequest, NextResponse } from 'next/server';
import { getActiveConnection, initSerialPort } from '../connect/route';

// Get activeConnections reference
let activeConnections: Map<string, any>;

export async function POST(request: NextRequest) {
  try {
    // Initialize serial port to ensure activeConnections is available
    const { activeConnections: connMap } = await initSerialPort();
    activeConnections = connMap;
    
    const { port, command } = await request.json();
    
    if (!port) {
      return NextResponse.json({ error: 'Port is required' }, { status: 400 });
    }
    
    if (!command) {
      return NextResponse.json({ error: 'Command is required' }, { status: 400 });
    }

    // Get the active connection
    const connection = await getActiveConnection(port);
    
    if (!connection) {
      console.error(`[Serial Command] No connection found for port: ${port}`);
      console.error(`[Serial Command] Available connections:`, Array.from(activeConnections?.keys() || []));
      return NextResponse.json({ error: 'Port is not connected. Please connect to the device first.' }, { status: 400 });
    }
    
    if (!connection.port || !connection.port.isOpen) {
      console.error(`[Serial Command] Port ${port} connection exists but port is not open`);
      return NextResponse.json({ error: 'Port connection is not open. Please reconnect to the device.' }, { status: 400 });
    }

    // Send command to ESP32 (add newline for command parsing)
    return new Promise((resolve) => {
      connection.port.write(command + '\n', (err) => {
        if (err) {
          console.error(`[Serial Command] Error sending command to ${port}:`, err);
          resolve(NextResponse.json({ error: `Failed to send command: ${err.message}` }, { status: 500 }));
          return;
        }
        
        // Flush the output buffer to ensure command is sent immediately
        connection.port.drain((drainErr) => {
          if (drainErr) {
            console.warn(`[Serial Command] Drain error (non-critical):`, drainErr);
          }
          console.log(`[Serial Command] Sent command to ${port}: ${command}`);
          resolve(NextResponse.json({ success: true, message: `Command sent: ${command}` }));
        });
      });
    });
  } catch (error: any) {
    console.error('Command error:', error);
    return NextResponse.json({ error: error.message || 'Failed to send command' }, { status: 500 });
  }
}

