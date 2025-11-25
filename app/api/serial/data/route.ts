import { NextRequest } from 'next/server';
import { getActiveConnection } from '../connect/route';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const port = searchParams.get('port');

    if (!port) {
      return new Response('Port is required', { status: 400 });
    }

    // Get connection from connect route
    const connection = await getActiveConnection(port);
  
  if (!connection || !connection.port.isOpen) {
    return new Response('Port not connected', { status: 404 });
  }

  // Create a readable stream for Server-Sent Events
  const stream = new ReadableStream({
    start(controller) {
      const parser = connection.parser;
      
      console.log(`[Serial Data] Starting data stream for port ${port}`);
      console.log(`[Serial Data] Port is open: ${connection.port.isOpen}`);
      
      // Send initial connection message
      controller.enqueue(new TextEncoder().encode(`data: ${JSON.stringify({ type: 'connected', message: 'Stream started' })}\n\n`));
      
      // Remove any existing listeners to avoid duplicates
      parser.removeAllListeners('data');
      
      const dataHandler = (line: string) => {
        try {
          const trimmedLine = line.trim();
          
          // Debug: log raw data
          console.log(`[Serial Data] Received line: ${trimmedLine.substring(0, 100)}`);
          
          // Skip empty lines or header lines
          if (!trimmedLine || trimmedLine.length === 0 || 
              trimmedLine.startsWith('ts_ms') || 
              trimmedLine.startsWith('=') || 
              trimmedLine.startsWith('---') || 
              trimmedLine.startsWith('================================') ||
              trimmedLine.includes('Initializing') ||
              trimmedLine.includes('Setup complete') ||
              trimmedLine.includes('Reading sensors') ||
              trimmedLine.includes('Calibrating')) {
            return;
          }

          // Parse CSV format: ts_ms,ax_g,ay_g,az_g,temp_c,sound_raw,alarm,flame
          // Also handle lines with extra whitespace or newlines
          const parts = trimmedLine.split(',').map(p => p.trim()).filter(p => p.length > 0);
          
          if (parts.length < 7) {
            console.warn(`[Serial Data] Invalid data format: expected at least 7 parts, got ${parts.length}`, trimmedLine);
            return;
          }
          
          const data = {
            timestamp: Date.now(),
            ts_ms: parseInt(parts[0]),
            ax_g: parseFloat(parts[1]),
            ay_g: parseFloat(parts[2]),
            az_g: parseFloat(parts[3]),
            temp_c: parseFloat(parts[4]),
            sound_raw: parseInt(parts[5]),
            alarm: parseInt(parts[6]),
            flame: parts.length >= 8 ? parseInt(parts[7]) : 0, // Flame sensor (0 or 1)
          };

          // Validate data - check if any values are NaN
          if (isNaN(data.ts_ms) || isNaN(data.ax_g) || isNaN(data.ay_g) || isNaN(data.az_g) || isNaN(data.temp_c) || isNaN(data.sound_raw) || isNaN(data.alarm)) {
            console.warn(`[Serial Data] Invalid numeric values:`, data);
            return;
          }

          // Calculate vibration magnitude
          const vibration = Math.sqrt(data.ax_g ** 2 + data.ay_g ** 2 + data.az_g ** 2);

          // Format as SSE
          const sseData = `data: ${JSON.stringify({
            timestamp: data.timestamp,
            vibration,
            temperature: data.temp_c,
            sound: data.sound_raw,
            ax_g: data.ax_g,
            ay_g: data.ay_g,
            az_g: data.az_g,
            alarm: data.alarm,
            flame: data.flame,
          })}\n\n`;

          console.log(`[Serial Data] ✓ Sending SSE data:`, { 
            vibration: vibration.toFixed(2), 
            temperature: data.temp_c.toFixed(1), 
            sound: data.sound_raw 
          });
          controller.enqueue(new TextEncoder().encode(sseData));
        } catch (error) {
          console.error('[Serial Data] Error parsing serial data:', error, line);
        }
      };

      // Attach data handler
      parser.on('data', dataHandler);
      console.log(`[Serial Data] Parser listener attached for port ${port}`);

      parser.on('error', (error) => {
        console.error('[Serial Data] Parser error:', error);
        controller.error(error);
      });

      // Listen for raw data events on the port as well (for debugging)
      connection.port.on('data', (data: Buffer) => {
        const dataStr = data.toString();
        console.log(`[Serial Data] Raw port data (${data.length} bytes): ${dataStr.substring(0, 150).replace(/\n/g, '\\n').replace(/\r/g, '\\r')}`);
      });

      // Send periodic heartbeat to keep connection alive
      const heartbeatInterval = setInterval(() => {
        try {
          controller.enqueue(new TextEncoder().encode(`: heartbeat\n\n`));
        } catch (e) {
          clearInterval(heartbeatInterval);
        }
      }, 30000);

      // Cleanup on cancel
      return () => {
        clearInterval(heartbeatInterval);
      };

      // Cleanup on close
      const closeHandler = () => {
        console.log(`[Serial Data] Port ${port} closed`);
        parser.removeListener('data', dataHandler);
        controller.close();
      };
      
      connection.port.on('close', closeHandler);
      
      connection.port.on('error', (error) => {
        console.error(`[Serial Data] Port error:`, error);
        // Send error as SSE event
        try {
          controller.enqueue(new TextEncoder().encode(`data: ${JSON.stringify({ type: 'error', message: `Port error: ${error}` })}\n\n`));
        } catch (e) {
          // Controller might be closed
        }
      });
    },
    cancel() {
      // Cleanup on cancel
      console.log('SSE stream cancelled');
    },
  });

  return new Response(stream, {
    headers: {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      'Connection': 'keep-alive',
    },
  });
  } catch (error: any) {
    console.error('Serial data route error:', error);
    return new Response(JSON.stringify({ error: error.message || 'Failed to read serial data' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
}

