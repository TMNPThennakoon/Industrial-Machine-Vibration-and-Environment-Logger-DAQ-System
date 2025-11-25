import { NextRequest, NextResponse } from 'next/server';

// Store active connections - using dynamic import to avoid build issues
let SerialPort: any;
let ReadlineParser: any;
// Initialize activeConnections immediately to ensure it's always available
let activeConnections: Map<string, any> = new Map();

// Initialize serialport dynamically
export async function initSerialPort() {
  if (!SerialPort) {
    try {
      const serialportModule = await import('serialport');
      const parserModule = await import('@serialport/parser-readline');
      SerialPort = serialportModule.SerialPort;
      ReadlineParser = parserModule.ReadlineParser;
      // Only initialize if not already initialized
      if (!activeConnections) {
        activeConnections = new Map();
      }
    } catch (error) {
      console.error('Failed to load serialport:', error);
      throw new Error('Serial port library not available');
    }
  }
  // Ensure activeConnections is initialized
  if (!activeConnections) {
    activeConnections = new Map();
  }
  return { SerialPort, ReadlineParser, activeConnections };
}

export async function POST(request: NextRequest) {
  try {
    await initSerialPort();
    
    const { port: portName } = await request.json();
    
    if (!portName) {
      return NextResponse.json({ error: 'Port is required' }, { status: 400 });
    }

    // Close existing connection if any
    if (activeConnections.has(portName)) {
      const existing = activeConnections.get(portName);
      if (existing?.port.isOpen) {
        existing.port.close();
      }
      activeConnections.delete(portName);
    }

    // Create new serial port connection
    const serialPort = new SerialPort({
      path: portName,
      baudRate: 115200,
      autoOpen: false,
    }) as any;

    return new Promise((resolve) => {
      serialPort.open((err) => {
        if (err) {
          resolve(NextResponse.json({ error: `Failed to open port: ${err.message}` }, { status: 500 }));
          return;
        }

        // Create parser for the port (ESP32 sends \n, not \r\n)
        const parser = serialPort.pipe(new ReadlineParser({ delimiter: '\n' }));
        
        // Store connection with parser
        activeConnections.set(portName, { port: serialPort, parser });
        
        console.log(`[Serial Connect] Successfully connected to ${portName}`);
        
        // Flush input buffer to clear any existing data
        serialPort.flush();
        serialPort.drain(() => {
          console.log(`[Serial Connect] Port ${portName} flushed and ready`);
        });
        
        resolve(NextResponse.json({ success: true, message: `Connected to ${portName}` }));
      });
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Connection failed' }, { status: 500 });
  }
}

// Export active connections for use in data route
export async function getActiveConnection(port: string) {
  await initSerialPort();
  return activeConnections.get(port);
}

export async function DELETE(request: NextRequest) {
  try {
    await initSerialPort();
    
    const { searchParams } = new URL(request.url);
    const port = searchParams.get('port');

    if (!port) {
      return NextResponse.json({ error: 'Port is required' }, { status: 400 });
    }

    if (activeConnections.has(port)) {
      const connection = activeConnections.get(port);
      if (connection?.port.isOpen) {
        connection.port.close();
      }
      activeConnections.delete(port);
      return NextResponse.json({ success: true, message: `Disconnected from ${port}` });
    }

    return NextResponse.json({ error: 'Port not found' }, { status: 404 });
  } catch (error: any) {
    console.error('Disconnect error:', error);
    return NextResponse.json({ error: error.message || 'Disconnection failed' }, { status: 500 });
  }
}

