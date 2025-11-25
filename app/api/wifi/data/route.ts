/**
 * Industrial Machine Vibration & Environment Logger - WiFi Data API Route
 * 
 * Developer: T.M.N.P.Thennakoont
 * License: MIT License
 * Repository: https://github.com/TMNPThennakoon/Industrial-Machine-Vibration-and-Environment-Logger-DAQ-System
 * Copyright (c) 2025 T.M.N.P.Thennakoont
 */

import { NextRequest } from 'next/server';
import { getActiveWiFiConnection } from '../connect/route';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const ip = searchParams.get('ip');

    if (!ip) {
      return new Response('IP address is required', { status: 400 });
    }

    // Check if connection is active
    const connection = await getActiveWiFiConnection(ip);
    if (!connection) {
      return new Response('WiFi connection not active', { status: 404 });
    }

    // Create a readable stream for Server-Sent Events
    const stream = new ReadableStream({
      async start(controller) {
        console.log(`[WiFi Data] Starting data stream for IP ${ip}`);
        
        // Send initial connection message
        controller.enqueue(new TextEncoder().encode(`data: ${JSON.stringify({ type: 'connected', message: 'Stream started' })}\n\n`));
        
        let intervalId: NodeJS.Timeout | null = null;
        let isActive = true;

        // Poll ESP32 for data every 100ms
        let consecutiveErrors = 0;
        let lastSuccessTime = Date.now();
        
        const pollData = async () => {
          if (!isActive) return;
          
          try {
            const startTime = Date.now();
            const response = await fetch(`http://${ip}/api/data`, {
              method: 'GET',
              signal: AbortSignal.timeout(5000), // Increased timeout to 5 seconds
              headers: {
                'Accept': 'application/json',
              },
            });

            if (response.ok) {
              const data = await response.json();
              
              // Validate data has required fields
              if (data.ax_g === undefined && data.ax_g !== 0) {
                console.warn(`[WiFi Data] Invalid data from ${ip}: missing ax_g`, data);
                consecutiveErrors++;
                return;
              }
              
              // Calculate vibration magnitude (use provided vibration or calculate from ax, ay, az)
              const vibration = data.vibration !== undefined 
                ? data.vibration 
                : Math.sqrt((data.ax_g || 0) ** 2 + (data.ay_g || 0) ** 2 + (data.az_g || 0) ** 2);

              // Format as SSE with all required fields
              const sensorData = {
                timestamp: data.timestamp || Date.now(),
                vibration: isNaN(vibration) ? 0 : vibration,
                temperature: (data.temperature !== undefined && !isNaN(data.temperature)) ? data.temperature : 0,
                sound: (data.sound !== undefined && !isNaN(data.sound)) ? data.sound : 0,
                ax_g: (data.ax_g !== undefined && !isNaN(data.ax_g)) ? data.ax_g : 0,
                ay_g: (data.ay_g !== undefined && !isNaN(data.ay_g)) ? data.ay_g : 0,
                az_g: (data.az_g !== undefined && !isNaN(data.az_g)) ? data.az_g : 0,
                alarm: data.alarm !== undefined ? (data.alarm ? 1 : 0) : 0,
                flame: data.flame !== undefined ? (data.flame ? 1 : 0) : 0,
              };

              const sseData = `data: ${JSON.stringify(sensorData)}\n\n`;
              controller.enqueue(new TextEncoder().encode(sseData));
              
              // Reset error counter on success
              consecutiveErrors = 0;
              lastSuccessTime = Date.now();
              
              // Update last seen time
              const connection = await getActiveWiFiConnection(ip);
              if (connection) {
                connection.lastSeen = Date.now();
              }
              
              // Log success periodically (every 5 seconds)
              if (Date.now() - lastSuccessTime < 100) { // Only log first success after errors
                console.log(`[WiFi Data] Successfully received data from ${ip} (${Date.now() - startTime}ms)`);
              }
            } else {
              consecutiveErrors++;
              const errorText = await response.text().catch(() => 'Unknown error');
              console.error(`[WiFi Data] Failed to fetch data from ${ip}: HTTP ${response.status} - ${errorText.substring(0, 100)}`);
              
              // Send error message to client after multiple failures
              if (consecutiveErrors >= 10) {
                const errorMsg = `data: ${JSON.stringify({ type: 'error', message: `Failed to get data from ESP32 (${response.status}). Check ESP32 serial monitor.` })}\n\n`;
                controller.enqueue(new TextEncoder().encode(errorMsg));
              }
            }
          } catch (error: any) {
            consecutiveErrors++;
            const errorMsg = error.message || 'Unknown error';
            console.error(`[WiFi Data] Error fetching data from ${ip} (attempt ${consecutiveErrors}):`, errorMsg);
            
            // Send error message to client after multiple failures
            if (consecutiveErrors >= 10) {
              const errorData = `data: ${JSON.stringify({ type: 'error', message: `Connection error: ${errorMsg}. Check network connection and ESP32 status.` })}\n\n`;
              controller.enqueue(new TextEncoder().encode(errorData));
            }
            
            // If too many consecutive errors, log a warning
            if (consecutiveErrors === 20) {
              console.error(`[WiFi Data] WARNING: ${consecutiveErrors} consecutive errors from ${ip}. Check:`);
              console.error(`  - ESP32 is powered on and WiFi is connected`);
              console.error(`  - ESP32 IP address is correct: ${ip}`);
              console.error(`  - ESP32 server is running (check Serial Monitor)`);
              console.error(`  - Network connectivity between server and ESP32`);
            }
          }
        };

        // Start polling immediately, then every 100ms
        pollData(); // First poll immediately
        intervalId = setInterval(pollData, 100);
        
        // Send heartbeat every 30 seconds to keep connection alive
        const heartbeatInterval = setInterval(() => {
          if (isActive) {
            try {
              controller.enqueue(new TextEncoder().encode(`: heartbeat\n\n`));
            } catch (e) {
              // Connection closed
              clearInterval(heartbeatInterval);
            }
          }
        }, 30000);
        
        // Cleanup heartbeat on close
        request.signal.addEventListener('abort', () => {
          clearInterval(heartbeatInterval);
        });

        // Cleanup on close
        request.signal.addEventListener('abort', () => {
          isActive = false;
          if (intervalId) {
            clearInterval(intervalId);
          }
          controller.close();
        });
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
    console.error('[WiFi Data] Error:', error);
    return new Response(error.message || 'Data stream failed', { status: 500 });
  }
}

