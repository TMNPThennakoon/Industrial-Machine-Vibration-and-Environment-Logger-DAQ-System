/**
 * Industrial Machine Vibration & Environment Logger - Dashboard Component
 * 
 * Developer: T.M.N.P.Thennakoont
 * License: MIT License
 * Repository: https://github.com/TMNPThennakoon/Industrial-Machine-Vibration-and-Environment-Logger-DAQ-System
 * Copyright (c) 2025 T.M.N.P.Thennakoont
 */

'use client'

import { useState, useEffect, useRef } from 'react';
import StatusLEDs from './StatusLEDs';
import SeparateSensorCharts from './SeparateSensorCharts';
import ClientExportPanel from './ClientExportPanel';
import ConnectionPanel from './ConnectionPanel';
import ActuatorControls from './ActuatorControls';
import RPMGaugesPanel from './RPMGaugesPanel';
import TemperatureThresholdControl from './TemperatureThresholdControl';
import SoundThresholdControl from './SoundThresholdControl';
import WaterPumpControl from './WaterPumpControl';
import { DataFlowIcon, RealTimeIcon, SensorIcon } from './VectorIllustrations';
import { SensorData } from '@/app/page';

interface DashboardProps {
  data: SensorData[];
  latest: SensorData | null;
  machineId: string;
  onSerialDataChange?: (serialData: SensorData[]) => void;
}

export default function Dashboard({ data, latest, machineId, onSerialDataChange }: DashboardProps) {
  const [isCalibrating, setIsCalibrating] = useState(false);
  const [alertsMuted, setAlertsMuted] = useState(false);
  const [isConnected, setIsConnected] = useState(false);
  const [connectionType, setConnectionType] = useState<'serial' | 'wireless' | null>(null);
  const [currentPort, setCurrentPort] = useState<string | null>(null);
  const [serialData, setSerialData] = useState<SensorData[]>([]);
  const [serialLatest, setSerialLatest] = useState<SensorData | null>(null);
  const eventSourceRef = useRef<EventSource | null>(null);
  const [wifiConnectionStatus, setWifiConnectionStatus] = useState<'disconnected' | 'connecting' | 'connected' | 'error'>('disconnected');
  const [wifiAlert, setWifiAlert] = useState<{ type: 'info' | 'success' | 'error'; message: string } | null>(null);

  // Use serial data if connected, otherwise use Firebase data
  const displayData = isConnected && serialData.length > 0 ? serialData : data;
  const displayLatest = isConnected && serialLatest ? serialLatest : latest;

  // Calculate vibration magnitude
  const getVibrationMagnitude = (sample: SensorData): number => {
    return Math.sqrt(
      sample.ax_g ** 2 + sample.ay_g ** 2 + sample.az_g ** 2
    );
  };

  // Determine status based on thresholds
  const getStatus = () => {
    if (!displayLatest) return { vibration: 'normal', temperature: 'normal', sound: 'normal' };

    const vibMag = getVibrationMagnitude(displayLatest);
    const temp = displayLatest.temperature;
    const sound = displayLatest.sound;

    let vibStatus = 'normal';
    if (vibMag > 2.0) vibStatus = 'critical';
    else if (vibMag > 1.5) vibStatus = 'warning';
    else if (vibMag > 1.0) vibStatus = 'caution';

    let tempStatus = 'normal';
    if (temp >= 32) tempStatus = 'warning';

    let soundStatus = 'normal';
    if (sound > 800) soundStatus = 'warning';

    return {
      vibration: vibStatus,
      temperature: tempStatus,
      sound: soundStatus,
    };
  };

  const status = getStatus();

  // Get active warnings/alerts for dashboard display
  const getActiveAlerts = () => {
    if (!displayLatest) return [];
    
    const alerts: Array<{ type: 'warning' | 'error'; title: string; message: string }> = [];
    const vibMag = getVibrationMagnitude(displayLatest);
    
    // Temperature warning
    if (displayLatest.temperature >= 32) {
      alerts.push({
        type: 'warning',
        title: '⚠️ Temperature Warning',
        message: `Temperature is ${displayLatest.temperature.toFixed(1)}°C - exceeds 32°C threshold! LED is blinking.`,
      });
    }
    
    // Vibration critical warning
    if (vibMag > 2.0) {
      alerts.push({
        type: 'error',
        title: '🚨 Critical Vibration',
        message: `Vibration level is ${vibMag.toFixed(2)}g - exceeds critical threshold of 2.0g!`,
      });
    }
    
    // Sound warning
    if (displayLatest.sound > 800) {
      alerts.push({
        type: 'warning',
        title: '⚠️ High Sound Level',
        message: `Sound level is ${displayLatest.sound} - exceeds threshold of 800!`,
      });
    }
    
    // Flame sensor alert (HIGHEST PRIORITY - Emergency)
    if (displayLatest.flame && displayLatest.flame > 0) {
      alerts.push({
        type: 'error',
        title: '🔥 FIRE DETECTED - EMERGENCY',
        message: `Flame sensor detected fire! Emergency siren activated. Water pump turned ON automatically.`,
      });
    }
    
    return alerts;
  };

  const activeAlerts = getActiveAlerts();

  const handleConnect = async (port: string, type: 'serial' | 'wireless') => {
    try {
      if (type === 'wireless') {
        // WiFi mode connection
        setWifiConnectionStatus('connecting');
        setWifiAlert({ type: 'info', message: 'Connecting to ESP32 via WiFi...' });
        
        const response = await fetch('/api/wifi/connect', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ ip: port }),
        });

        if (!response.ok) {
          const error = await response.json();
          setWifiConnectionStatus('error');
          setWifiAlert({ type: 'error', message: error.error || 'Failed to connect to ESP32 via WiFi' });
          console.error('WiFi connection error:', error.error);
          return;
        }

        setWifiConnectionStatus('connected');
        setWifiAlert({ type: 'success', message: `Successfully connected to ESP32 at ${port}` });
        
        setIsConnected(true);
        setConnectionType(type);
        setCurrentPort(port);
        setSerialData([]);
        setSerialLatest(null);

        // Start reading WiFi data via Server-Sent Events
        const eventSource = new EventSource(`/api/wifi/data?ip=${encodeURIComponent(port)}`);
        eventSourceRef.current = eventSource;

        console.log(`[Dashboard] WiFi EventSource created for IP ${port}`);

        eventSource.onopen = () => {
          console.log('[Dashboard] WiFi EventSource connection opened');
          setWifiAlert({ type: 'info', message: 'Data stream connected. Waiting for sensor data...' });
        };

        eventSource.onmessage = (event) => {
          try {
            if (event.data.trim() === 'heartbeat' || event.data.startsWith(':')) {
              return;
            }
            
            console.log('[Dashboard] Received WiFi SSE message:', event.data.substring(0, 150));
            const parsed = JSON.parse(event.data);
            
            if (parsed.type === 'connected' || parsed.type === 'error') {
              console.log('[Dashboard] System message:', parsed.type, parsed.message);
              if (parsed.type === 'error') {
                console.error('[Dashboard] WiFi error:', parsed.message);
                setWifiAlert({ type: 'error', message: parsed.message });
              }
              return;
            }
            
            const sensorData: SensorData = parsed;
            
            // Validate sensor data
            if (sensorData.ax_g === undefined && sensorData.ax_g !== 0) {
              console.warn('[Dashboard] Invalid sensor data - missing ax_g:', sensorData);
              return;
            }
            
            // Validate all required fields exist
            if (sensorData.temperature === undefined || sensorData.sound === undefined) {
              console.warn('[Dashboard] Invalid sensor data - missing fields:', sensorData);
              return;
            }
            
            // Only log first few data points to avoid console spam
            if (serialData.length === 0) {
              console.log('[Dashboard] ✅ First WiFi sensor data received:', {
                vibration: Math.sqrt(sensorData.ax_g ** 2 + sensorData.ay_g ** 2 + sensorData.az_g ** 2),
                temperature: sensorData.temperature,
                sound: sensorData.sound,
                timestamp: sensorData.timestamp
              });
              // Clear "waiting" message when first data arrives
              if (wifiAlert?.type === 'info' && wifiAlert.message.includes('Waiting')) {
                setWifiAlert({ type: 'success', message: `Receiving data from ESP32 at ${port}` });
              }
            }
            
            setSerialData((prev) => {
              const newData = [...prev, sensorData];
              const updatedData = newData.slice(-500);
              if (onSerialDataChange) {
                onSerialDataChange(updatedData);
              }
              return updatedData;
            });
            setSerialLatest(sensorData);
          } catch (error) {
            console.error('[Dashboard] Error parsing WiFi data:', error, event.data);
          }
        };

        eventSource.onerror = (error) => {
          console.error('[Dashboard] WiFi EventSource error:', error);
          console.error('[Dashboard] EventSource readyState:', eventSource.readyState);
          
          if (eventSource.readyState === EventSource.CLOSED) {
            console.error('[Dashboard] WiFi EventSource closed unexpectedly');
            setWifiConnectionStatus('error');
            setWifiAlert({ 
              type: 'error', 
              message: 'WiFi data stream closed. Check ESP32 Serial Monitor and server console for errors. Try testing http://' + port + '/api/data in browser.' 
            });
            setIsConnected(false);
            setConnectionType(null);
            setCurrentPort(null);
          } else if (eventSource.readyState === EventSource.CONNECTING) {
            console.warn('[Dashboard] WiFi EventSource reconnecting...');
            setWifiAlert({ 
              type: 'info', 
              message: 'Reconnecting to ESP32 data stream...' 
            });
          }
        };

        console.log(`Connected to ${port} via WiFi`);
        return;
      }

      // Serial port connection (existing code)
      const response = await fetch('/api/serial/connect', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ port }),
      });

      if (!response.ok) {
        let errorMessage = 'Connection failed';
        try {
          const error = await response.json();
          errorMessage = error.error || error.message || errorMessage;
        } catch (e) {
          try {
            const text = await response.text();
            errorMessage = text || errorMessage;
          } catch (e2) {
            errorMessage = `HTTP ${response.status}: ${response.statusText}`;
          }
        }
        console.error('Connection error:', errorMessage);
        return;
      }

      setIsConnected(true);
      setConnectionType(type);
      setCurrentPort(port);
      setSerialData([]);
      setSerialLatest(null);

      // Turn on System LED (LED 1 - Blue) when connected
      try {
        const ledCommand = 'LED:1:ON';
        const ledResponse = await fetch('/api/serial/command', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ port, command: ledCommand }),
        });
        if (ledResponse.ok) {
          console.log('System LED turned ON (connected)');
        }
      } catch (error) {
        console.warn('Failed to turn on System LED:', error);
      }

      // Start reading serial data via Server-Sent Events
      const eventSource = new EventSource(`/api/serial/data?port=${encodeURIComponent(port)}`);
      eventSourceRef.current = eventSource;

      console.log(`[Dashboard] EventSource created for port ${port}`);

      eventSource.onopen = () => {
        console.log('[Dashboard] EventSource connection opened');
      };

      eventSource.onmessage = (event) => {
        try {
          // Skip heartbeat messages
          if (event.data.trim() === 'heartbeat' || event.data.startsWith(':')) {
            return;
          }
          
          console.log('[Dashboard] Received SSE message:', event.data.substring(0, 150));
          const parsed = JSON.parse(event.data);
          
          // Skip connection/error messages
          if (parsed.type === 'connected' || parsed.type === 'error') {
            console.log('[Dashboard] System message:', parsed.type, parsed.message);
            if (parsed.type === 'error') {
              console.error('[Dashboard] Serial error:', parsed.message);
            }
            return;
          }
          
          const sensorData: SensorData = parsed;
          
          // Validate sensor data has required fields
          if (!sensorData.ax_g && sensorData.ax_g !== 0) {
            console.warn('[Dashboard] Invalid sensor data:', sensorData);
            return;
          }
          
          console.log('[Dashboard] Valid sensor data received:', {
            vibration: Math.sqrt(sensorData.ax_g ** 2 + sensorData.ay_g ** 2 + sensorData.az_g ** 2),
            temperature: sensorData.temperature,
            sound: sensorData.sound
          });
          
          setSerialData((prev) => {
            const newData = [...prev, sensorData];
            // Keep only last 500 samples
            const updatedData = newData.slice(-500);
            // Notify parent component of serial data changes
            if (onSerialDataChange) {
              onSerialDataChange(updatedData);
            }
            return updatedData;
          });
          setSerialLatest(sensorData);
        } catch (error) {
          console.error('[Dashboard] Error parsing serial data:', error, event.data);
        }
      };

      eventSource.onerror = (error) => {
        console.error('[Dashboard] EventSource error:', error);
        
        // Check if connection closed
        if (eventSource.readyState === EventSource.CLOSED) {
          console.error('[Dashboard] EventSource closed unexpectedly');
          
          // Turn off System LED if connection lost unexpectedly
          if (currentPort) {
            try {
              fetch('/api/serial/command', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ port: currentPort, command: 'LED:1:OFF' }),
              }).catch(() => {}); // Ignore errors if port already closed
            } catch (error) {
              // Ignore errors
            }
          }
          
          setIsConnected(false);
          setConnectionType(null);
          setCurrentPort(null);
        }
      };

      console.log(`Connected to ${port} via ${type}`);
    } catch (error: any) {
      console.error('Connection error:', error);
    }
  };

  const handleDisconnect = async () => {
    if (connectionType === 'wireless' && currentPort) {
      // WiFi mode disconnect
      try {
        await fetch(`/api/wifi/connect?ip=${encodeURIComponent(currentPort)}`, {
          method: 'DELETE',
        });
      } catch (error) {
        console.error('WiFi disconnect error:', error);
      }
      setWifiConnectionStatus('disconnected');
      setWifiAlert(null);
    } else if (currentPort) {
      // Serial mode disconnect
      // Turn off System LED (LED 1 - Blue) before disconnecting
      try {
        const ledCommand = 'LED:1:OFF';
        const ledResponse = await fetch('/api/serial/command', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ port: currentPort, command: ledCommand }),
        });
        if (ledResponse.ok) {
          console.log('System LED turned OFF (disconnected)');
        }
        await new Promise(resolve => setTimeout(resolve, 100));
      } catch (error) {
        console.warn('Failed to turn off System LED:', error);
      }

      // Disconnect from serial port
      try {
        await fetch(`/api/serial/connect?port=${encodeURIComponent(currentPort)}`, {
          method: 'DELETE',
        });
      } catch (error) {
        console.error('Disconnect error:', error);
      }
    }

    // Close EventSource
    if (eventSourceRef.current) {
      eventSourceRef.current.close();
      eventSourceRef.current = null;
    }

    setIsConnected(false);
    setConnectionType(null);
    setCurrentPort(null);
    setSerialData([]);
    setSerialLatest(null);
    console.log('Disconnected');
  };

  // Initialize: Ensure System LED is OFF when page loads (if disconnected)
  useEffect(() => {
    // When component mounts and not connected, ensure LED is off
    // This handles cases where LED might still be ON from previous session
    if (!isConnected && currentPort) {
      // If we have a port but not connected, try to turn off LED
      // This might fail if port is not accessible, but that's okay
      fetch('/api/serial/command', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ port: currentPort, command: 'LED:1:OFF' }),
      }).catch(() => {}); // Ignore errors if port not available
    }
  }, []); // Run only once on mount

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      // Turn off System LED on unmount if connected
      if (currentPort && isConnected) {
        try {
          fetch('/api/serial/command', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ port: currentPort, command: 'LED:1:OFF' }),
          }).catch(() => {}); // Ignore errors
        } catch (error) {
          // Ignore errors
        }
      }
      
      if (eventSourceRef.current) {
        eventSourceRef.current.close();
      }
    };
  }, [currentPort, isConnected]);

  const handleFanControl = async (speed: number) => {
    // Send fan control command to ESP32
    if (!currentPort || !isConnected) {
      console.warn('Cannot send fan command: Not connected');
      return;
    }

    try {
      const command = `FAN:MANUAL:${speed}`;
      const apiEndpoint = connectionType === 'wireless' ? '/api/wifi/command' : '/api/serial/command';
      const body = connectionType === 'wireless' 
        ? { ip: currentPort, command }
        : { port: currentPort, command };
      
      const response = await fetch(apiEndpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });

      if (!response.ok) {
        const error = await response.json();
        console.error('Failed to send fan command:', error.error || error.message);
        alert(`Failed to send fan command: ${error.error || error.message}`);
      } else {
        console.log(`Fan command sent: ${command} (${speed}%)`);
      }
    } catch (error: any) {
      console.error('Error sending fan command:', error);
      alert(`Error sending fan command: ${error.message}`);
    }
  };

  const handleFanAuto = async () => {
    // Send auto mode command to ESP32
    if (!currentPort || !isConnected) {
      console.warn('Cannot send fan command: Not connected');
      return;
    }

    try {
      const command = 'FAN:AUTO';
      const apiEndpoint = connectionType === 'wireless' ? '/api/wifi/command' : '/api/serial/command';
      const body = connectionType === 'wireless' 
        ? { ip: currentPort, command }
        : { port: currentPort, command };
      
      const response = await fetch(apiEndpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });

      if (!response.ok) {
        const error = await response.json();
        console.error('Failed to send fan command:', error.error || error.message);
      } else {
        console.log(`Fan command sent: ${command} (Auto mode)`);
      }
    } catch (error: any) {
      console.error('Error sending fan command:', error);
    }
  };

  const handleLEDControl = async (led: number, state: boolean) => {
    // Send LED control command to ESP32
    // LED index: 0 = LED 1, 1 = LED 2, 2 = LED 3, 3 = LED 4
    if (!currentPort || !isConnected) {
      console.warn('Cannot send LED command: Not connected');
      return;
    }

    try {
      const ledNumber = led + 1;
      const command = `LED:${ledNumber}:${state ? 'ON' : 'OFF'}`;
      const apiEndpoint = connectionType === 'wireless' ? '/api/wifi/command' : '/api/serial/command';
      const body = connectionType === 'wireless' 
        ? { ip: currentPort, command }
        : { port: currentPort, command };
      
      const response = await fetch(apiEndpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });

      if (!response.ok) {
        const error = await response.json();
        console.error('Failed to send LED command:', error.error || error.message);
      } else {
        console.log(`LED command sent: ${command}`);
      }
    } catch (error: any) {
      console.error('Error sending LED command:', error);
    }
  };

  // Helper function to send commands (works for both serial and WiFi)
  const sendCommand = async (command: string) => {
    if (!currentPort || !isConnected) {
      throw new Error('Not connected to device');
    }

    const apiEndpoint = connectionType === 'wireless' ? '/api/wifi/command' : '/api/serial/command';
    const body = connectionType === 'wireless' 
      ? { ip: currentPort, command }
      : { port: currentPort, command };
    
    const response = await fetch(apiEndpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || error.message || 'Command failed');
    }

    return await response.json();
  };

  const handleStopAlarm = async () => {
    // Send stop alarm command to ESP32
    if (!currentPort || !isConnected) {
      console.warn('Cannot send alarm command: Not connected');
      alert('Please connect to a device first');
      return;
    }

    try {
      const command = 'ALARM:STOP';
      await sendCommand(command);
      console.log('Alarm command sent: ALARM:STOP (Buzzer muted)');
      setAlertsMuted(true);
    } catch (error: any) {
      console.error('Error sending alarm command:', error);
      alert(`Error sending alarm command: ${error.message}`);
    }
  };

    const handleAlarmAuto = async () => {
      // Send auto alarm command to ESP32
      if (!currentPort || !isConnected) {
        console.warn('Cannot send alarm command: Not connected');
        return;
      }

      try {
        const command = 'ALARM:AUTO';
        await sendCommand(command);
        console.log('Alarm command sent: ALARM:AUTO (Alarm auto mode enabled)');
        setAlertsMuted(false);
      } catch (error: any) {
        console.error('Error sending alarm command:', error);
      }
    };

    const handleTemperatureThresholdChange = async (threshold: number) => {
      // Send temperature threshold command to ESP32
      if (!currentPort || !isConnected) {
        console.warn('Cannot send threshold command: Not connected');
        return;
      }

      try {
        const command = `TEMP_THRESHOLD:${threshold.toFixed(1)}`;
        await sendCommand(command);
        console.log(`Temperature threshold set to ${threshold}°C`);
      } catch (error: any) {
        console.error('Error sending threshold command:', error);
      }
    };

    const handleSoundThresholdChange = async (threshold: number) => {
      // Send sound threshold command to ESP32
      if (!currentPort || !isConnected) {
        console.warn('Cannot send threshold command: Not connected');
        return;
      }

      try {
        const command = `SOUND_THRESHOLD:${threshold}`;
        await sendCommand(command);
        console.log(`Sound threshold set to ${threshold} Hz`);
      } catch (error: any) {
        console.error('Error sending threshold command:', error);
      }
    };

    const handleWaterPumpControl = async (state: boolean) => {
      // Send water pump control command to ESP32
      if (!currentPort || !isConnected) {
        console.warn('Cannot send pump command: Not connected');
        alert('Please connect to a device first');
        return;
      }

      try {
        const command = state ? 'PUMP:ON' : 'PUMP:OFF';
        await sendCommand(command);
        console.log(`Water pump command sent: ${command}`);
      } catch (error: any) {
        console.error('Error sending pump command:', error);
        alert(`Error sending pump command: ${error.message}`);
      }
    };

    const handleWaterPumpAuto = async () => {
      // Send water pump auto mode command to ESP32
      if (!currentPort || !isConnected) {
        console.warn('Cannot send pump command: Not connected');
        alert('Please connect to a device first');
        return;
      }

      try {
        const command = 'PUMP:AUTO';
        await sendCommand(command);
        console.log('Water pump auto mode enabled');
      } catch (error: any) {
        console.error('Error sending pump command:', error);
        alert(`Error sending pump command: ${error.message}`);
      }
    };

    const handleWaterPumpSpeed = async (speed: 'HIGH' | 'MEDIUM' | 'LOW') => {
      // Send water pump speed command to ESP32
      if (!currentPort || !isConnected) {
        console.warn('Cannot send pump speed command: Not connected');
        alert('Please connect to a device first');
        return;
      }

      try {
        const command = `PUMP:SPEED:${speed}`;
        await sendCommand(command);
        console.log(`Water pump speed set to ${speed}`);
      } catch (error: any) {
        console.error('Error sending pump speed command:', error);
        alert(`Error sending pump speed command: ${error.message}`);
      }
    };

  return (
    <div className="space-y-6">
      {/* Connection Panel - Requirements 1a */}
      <ConnectionPanel
        onConnect={handleConnect}
        onDisconnect={handleDisconnect}
        isConnected={isConnected}
        connectionType={connectionType}
        currentPort={currentPort}
      />

      {/* WiFi Connection Status Alert */}
      {wifiAlert && (
        <div className={`rounded-lg p-4 shadow-lg border-2 ${
          wifiAlert.type === 'error'
            ? 'bg-gradient-to-r from-red-600/90 to-red-700/90 border-red-400/50'
            : wifiAlert.type === 'success'
            ? 'bg-gradient-to-r from-green-600/90 to-emerald-600/90 border-green-400/50'
            : 'bg-gradient-to-r from-blue-600/90 to-indigo-600/90 border-blue-400/50'
        }`}>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                wifiAlert.type === 'error' ? 'bg-red-400' : 
                wifiAlert.type === 'success' ? 'bg-green-400' : 'bg-blue-400'
              } ${wifiConnectionStatus === 'connecting' ? 'animate-pulse' : ''}`}>
                {wifiAlert.type === 'error' ? (
                  <svg className="w-6 h-6 text-red-900" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                ) : wifiAlert.type === 'success' ? (
                  <svg className="w-6 h-6 text-green-900" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                ) : (
                  <svg className="w-6 h-6 text-blue-900" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.111 16.404a5.5 5.5 0 017.778 0M12 20h.01m-7.08-7.071c3.904-3.905 10.236-3.905 14.141 0M1.394 9.393c5.857-5.857 15.355-5.857 21.213 0" />
                  </svg>
                )}
              </div>
              <div className="flex-1">
                <h3 className="text-white font-bold text-lg">
                  {wifiAlert.type === 'error' ? 'WiFi Connection Error' : 
                   wifiAlert.type === 'success' ? 'WiFi Connected' : 'WiFi Connection'}
                </h3>
                <p className="text-white/90 text-sm mt-1">{wifiAlert.message}</p>
                {wifiAlert.type === 'success' && isConnected && connectionType === 'wireless' && serialData.length === 0 && (
                  <p className="text-white/70 text-xs mt-1 italic">Waiting for sensor data...</p>
                )}
              </div>
            </div>
            <button
              onClick={() => setWifiAlert(null)}
              className="text-white/80 hover:text-white transition-colors"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>
      )}

      {/* Connection Mode Indicator */}
      {isConnected && (
        <div className="bg-gradient-to-r from-blue-600/20 to-indigo-600/20 rounded-lg p-3 border border-blue-500/30">
          <div className="flex items-center gap-2 text-sm">
            <div className={`w-2 h-2 rounded-full ${connectionType === 'wireless' ? 'bg-green-400' : 'bg-blue-400'} animate-pulse`}></div>
            <span className="text-gray-300">
              <strong>Mode:</strong> {connectionType === 'wireless' ? 'WiFi' : 'COM Port'} | 
              <strong className="ml-2">Data Points:</strong> {serialData.length} | 
              <strong className="ml-2">Status:</strong> {serialData.length > 0 ? 'Receiving Data' : 'Waiting for Data'}
            </span>
          </div>
        </div>
      )}

      {/* Alarm Control Buttons */}
      <div className="bg-gradient-to-br from-gray-800 to-gray-900 rounded-lg p-4 shadow-xl border border-gray-700">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-red-500 to-red-600 flex items-center justify-center">
              <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z" />
              </svg>
            </div>
            <div>
              <h3 className="text-white font-semibold text-lg">Alarm Control</h3>
              <p className="text-gray-400 text-sm">
                {alertsMuted ? 'Alarm is muted (stopped)' : 'Alarm is in auto mode'}
              </p>
            </div>
          </div>
          <div className="flex gap-3">
            <button
              onClick={handleAlarmAuto}
              className={`px-6 py-3 rounded-lg font-semibold transition-all ${
                !alertsMuted
                  ? 'bg-green-600 text-white hover:bg-green-700 shadow-lg shadow-green-500/50'
                  : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
              }`}
            >
              <div className="flex items-center gap-2">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                Auto Alarm
              </div>
            </button>
            <button
              onClick={handleStopAlarm}
              className={`px-6 py-3 rounded-lg font-semibold transition-all ${
                alertsMuted
                  ? 'bg-red-600 text-white hover:bg-red-700 shadow-lg shadow-red-500/50'
                  : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
              }`}
            >
              <div className="flex items-center gap-2">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 10a1 1 0 011-1h4a1 1 0 011 1v4a1 1 0 01-1 1h-4a1 1 0 01-1-1v-4z" />
                </svg>
                Stop Alarm
              </div>
            </button>
          </div>
        </div>
      </div>

      {/* Active Alerts Banner */}
      {activeAlerts.length > 0 && !alertsMuted && (
        <div className="space-y-2">
          {activeAlerts.map((alert, index) => (
            <div
              key={index}
              className={`rounded-lg p-4 shadow-lg border-2 ${
                alert.type === 'error'
                  ? 'bg-gradient-to-r from-red-600/90 to-red-700/90 border-red-400/50'
                  : 'bg-gradient-to-r from-yellow-600/90 to-orange-600/90 border-yellow-400/50'
              }`}
            >
              <div className="flex items-center gap-3">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                  alert.type === 'error' ? 'bg-red-400' : 'bg-yellow-400'
                } animate-pulse flex-shrink-0`}>
                  {alert.type === 'error' ? (
                    <svg className="w-6 h-6 text-red-900" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  ) : (
                    <svg className="w-6 h-6 text-yellow-900" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                    </svg>
                  )}
                </div>
                <div className="flex-1">
                  <h3 className="text-white font-bold text-lg">{alert.title}</h3>
                  <p className="text-white/90 text-sm mt-1">{alert.message}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* RPM Gauges Panel */}
      <RPMGaugesPanel latest={displayLatest} />

      {/* Status LEDs Section */}
      <div className="bg-gradient-to-br from-gray-800 to-gray-900 rounded-lg p-6 shadow-xl border border-gray-700 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 bg-blue-600 opacity-10 rounded-full blur-2xl"></div>
        <h2 className="text-2xl font-semibold text-white mb-4 flex items-center gap-3 relative z-10">
          <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-green-500 to-blue-600 flex items-center justify-center">
            <SensorIcon className="w-6 h-6 text-white" />
          </div>
          <span>System Status</span>
        </h2>
        <div className="relative z-10">
          <StatusLEDs
            latest={displayLatest}
            status={status}
            isCalibrating={isCalibrating}
            alertsMuted={alertsMuted}
            isConnected={isConnected}
          />
        </div>
      </div>

      {/* Control Panel */}
      <div className="bg-gray-800 rounded-lg p-6 shadow-xl">
        <div className="flex gap-4 flex-wrap">
          <button
            onClick={() => setIsCalibrating(!isCalibrating)}
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
              isCalibrating
                ? 'bg-yellow-600 text-white'
                : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
            }`}
          >
            {isCalibrating ? 'Calibrating...' : 'Calibrate Sensors'}
          </button>
          <button
            onClick={() => setAlertsMuted(!alertsMuted)}
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
              alertsMuted
                ? 'bg-gray-600 text-white'
                : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
            }`}
          >
            {alertsMuted ? 'Alerts Muted' : 'Mute Alerts'}
          </button>
        </div>
      </div>

      {/* Threshold Controls */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Temperature Threshold Control */}
        <TemperatureThresholdControl
          currentThreshold={32}
          onThresholdChange={handleTemperatureThresholdChange}
          isConnected={isConnected}
        />

        {/* Sound Threshold Control */}
        <SoundThresholdControl
          currentThreshold={800}
          onThresholdChange={handleSoundThresholdChange}
          isConnected={isConnected}
        />
      </div>

      {/* Current Values Display */}
      {displayLatest && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="bg-gray-800 rounded-lg p-6 shadow-xl">
            <h3 className="text-gray-400 text-sm mb-2">Vibration</h3>
            <p className="text-3xl font-bold text-white">
              {getVibrationMagnitude(displayLatest).toFixed(2)} <span className="text-lg">g</span>
            </p>
          </div>
          <div className="bg-gray-800 rounded-lg p-6 shadow-xl">
            <h3 className="text-gray-400 text-sm mb-2">Temperature</h3>
            <p className="text-3xl font-bold text-white">
              {displayLatest.temperature.toFixed(1)} <span className="text-lg">°C</span>
            </p>
          </div>
          <div className="bg-gray-800 rounded-lg p-6 shadow-xl">
            <h3 className="text-gray-400 text-sm mb-2">Sound Level</h3>
            <p className="text-3xl font-bold text-white">
              {displayLatest.sound} <span className="text-lg">units</span>
            </p>
          </div>
          <div className={`rounded-lg p-6 shadow-xl ${
            displayLatest.flame && displayLatest.flame > 0 
              ? 'bg-gradient-to-br from-red-600 to-red-800 animate-pulse' 
              : 'bg-gray-800'
          }`}>
            <h3 className="text-gray-400 text-sm mb-2">Flame Sensor</h3>
            <p className={`text-3xl font-bold ${
              displayLatest.flame && displayLatest.flame > 0 ? 'text-white' : 'text-white'
            }`}>
              {displayLatest.flame && displayLatest.flame > 0 ? (
                <span className="flex items-center gap-2">
                  <span className="text-4xl">🔥</span>
                  <span className="text-lg">DETECTED</span>
                </span>
              ) : (
                <span className="text-lg">No Flame</span>
              )}
            </p>
          </div>
        </div>
      )}

      {/* Separate Sensor Charts - Requirements 1c */}
      <div className="bg-gradient-to-br from-gray-800 to-gray-900 rounded-lg p-6 shadow-xl border border-gray-700 relative overflow-hidden">
        <div className="absolute top-0 left-0 w-40 h-40 bg-purple-600 opacity-10 rounded-full blur-3xl"></div>
        <div className="flex items-center justify-between mb-6 relative z-10">
          <h2 className="text-2xl font-semibold text-white flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-purple-500 to-blue-600 flex items-center justify-center">
              <RealTimeIcon className="w-6 h-6 text-white" />
            </div>
            <span>Real-time Sensor Data Visualization</span>
          </h2>
          <div className="text-sm text-gray-400 bg-gray-800/50 px-3 py-1 rounded-full border border-gray-700">
            Three separate graphs
          </div>
        </div>
        <div className="relative z-10">
          <SeparateSensorCharts data={displayData} />
        </div>
      </div>

      {/* Actuator Controls - Requirements 2 */}
      <ActuatorControls
        onFanControl={handleFanControl}
        onFanAuto={handleFanAuto}
        onLEDControl={handleLEDControl}
        isConnected={isConnected}
        connectionType={connectionType}
        currentPort={currentPort}
        latest={displayLatest}
      />

      {/* Water Pump Control */}
      <WaterPumpControl
        onPumpControl={handleWaterPumpControl}
        onPumpAuto={handleWaterPumpAuto}
        onPumpSpeed={handleWaterPumpSpeed}
        isConnected={isConnected}
        currentFlame={displayLatest?.flame}
      />

    </div>
  );
}
