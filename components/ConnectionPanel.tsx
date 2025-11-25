/**
 * Industrial Machine Vibration & Environment Logger - Connection Panel Component
 * 
 * Developer: T.M.N.P.Thennakoont
 * License: MIT License
 * Repository: https://github.com/TMNPThennakoon/Industrial-Machine-Vibration-and-Environment-Logger-DAQ-System
 * Copyright (c) 2025 T.M.N.P.Thennakoont
 */

'use client'

import { useState, useEffect } from 'react';
import { ConnectionVisual } from './VectorIllustrations';

interface ConnectionPanelProps {
  onConnect: (port: string, connectionType: 'serial' | 'wireless') => void;
  onDisconnect: () => void;
  isConnected: boolean;
  connectionType: 'serial' | 'wireless' | null;
  currentPort: string | null;
}

interface PortInfo {
  port: string;
  name: string;
  displayName: string;
}

export default function ConnectionPanel({
  onConnect,
  onDisconnect,
  isConnected,
  connectionType,
  currentPort,
}: ConnectionPanelProps) {
  const [selectedPort, setSelectedPort] = useState<string>('');
  const [availablePorts, setAvailablePorts] = useState<PortInfo[]>([]);
  const [isScanning, setIsScanning] = useState(false);
  const [boardName, setBoardName] = useState<string>('');
  const [connectionMode, setConnectionMode] = useState<'serial' | 'wifi'>('serial');
  const [wifiIP, setWifiIP] = useState<string>('');
  const [wifiStatus, setWifiStatus] = useState<'disconnected' | 'connecting' | 'connected'>('disconnected');

  // Detect available COM ports with device names from Device Manager
  const detectSerialPorts = async () => {
    try {
      const response = await fetch('/api/serial-ports');
      if (response.ok) {
        const data = await response.json();
        if (data.devices && data.devices.length > 0) {
          // Use only actual ports from Device Manager
          setAvailablePorts(data.devices);
          console.log('Detected ports with names:', data.devices);
        } else if (data.ports && data.ports.length > 0) {
          // Fallback if devices not available
          setAvailablePorts(data.ports.map((p: string) => ({ port: p, name: p, displayName: p })));
        } else {
          setAvailablePorts([]);
        }
      }
    } catch (error) {
      console.log('Backend API not available', error);
      setAvailablePorts([]);
    }

    // Also try Web Serial API if available (for future enhancement)
    if ('serial' in navigator) {
      try {
        const ports = await (navigator as any).serial.getPorts();
        if (ports && ports.length > 0) {
          // Web Serial API detected ports - keep fallback list for now
          console.log('Web Serial API detected ports:', ports.length);
        }
      } catch (error) {
        // Web Serial API not available or user permission not granted
        console.log('Web Serial API not available');
      }
    }
  };

  // Initial port detection on mount
  useEffect(() => {
    if (!isConnected) {
      detectSerialPorts();
    }
  }, [isConnected]);

  // Update board name when port changes
  useEffect(() => {
    if (currentPort && availablePorts.length > 0) {
      const portInfo = availablePorts.find(p => p.port === currentPort);
      if (portInfo) {
        setBoardName(portInfo.name || portInfo.displayName);
      } else {
        setBoardName(currentPort);
      }
    } else if (currentPort) {
      setBoardName(currentPort);
    }
  }, [currentPort, availablePorts]);

  const handleScan = async () => {
    setIsScanning(true);
    await detectSerialPorts();
    
    // Small delay for better UX
    setTimeout(() => {
      setIsScanning(false);
    }, 500);
  };

  const handleConnect = async () => {
    if (connectionMode === 'serial') {
      if (selectedPort) {
        onConnect(selectedPort, 'serial');
      }
    } else if (connectionMode === 'wifi') {
      if (wifiIP) {
        setWifiStatus('connecting');
        try {
          // Use Next.js API endpoint to connect (handles CORS and server-side requests)
          const response = await fetch('/api/wifi/connect', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ ip: wifiIP }),
          });
          
          if (response.ok) {
            const result = await response.json();
            if (result.success) {
              setWifiStatus('connected');
              onConnect(wifiIP, 'wireless');
            } else {
              setWifiStatus('disconnected');
              alert(result.error || 'Failed to connect to ESP32. Please check the IP address.');
            }
          } else {
            const error = await response.json();
            setWifiStatus('disconnected');
            alert(error.error || 'Failed to connect to ESP32. Please check the IP address.');
          }
        } catch (error: any) {
          setWifiStatus('disconnected');
          alert('Failed to connect to ESP32. Please check the IP address and ensure the device is on the same network.');
          console.error('Connection error:', error);
        }
      } else {
        alert('Please enter the ESP32 IP address');
      }
    }
  };

  return (
    <div className="bg-gradient-to-br from-blue-900 via-blue-800 to-indigo-900 rounded-lg p-6 shadow-2xl border border-blue-700">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-2xl font-bold text-white flex items-center gap-2">
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.111 16.404a5.5 5.5 0 017.778 0M12 20h.01m-7.08-7.071c3.904-3.905 10.236-3.905 14.141 0M1.394 9.393c5.857-5.857 15.355-5.857 21.213 0" />
          </svg>
          Device Connection
        </h2>
        <div className={`flex items-center gap-2 ${isConnected ? 'text-green-400' : 'text-gray-400'}`}>
          <div className={`w-3 h-3 rounded-full ${isConnected ? 'bg-green-400 animate-pulse' : 'bg-gray-500'}`}></div>
          <span className="text-sm font-medium">
            {isConnected ? 'Connected' : 'Disconnected'}
          </span>
        </div>
      </div>

      {!isConnected ? (
        <div className="space-y-4">
          {/* Connection Mode Selection */}
          <div className="space-y-2">
            <label className="block text-gray-300 text-sm font-medium">
              Connection Mode
            </label>
            <div className="flex gap-2">
              <button
                onClick={() => setConnectionMode('serial')}
                className={`flex-1 px-4 py-3 rounded-lg font-medium transition-all ${
                  connectionMode === 'serial'
                    ? 'bg-blue-600 text-white shadow-lg'
                    : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                }`}
              >
                <div className="flex items-center justify-center gap-2">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 9l3 3-3 3m5 0h3M5 20h14a2 2 0 002-2V6a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                  COM Port
                </div>
              </button>
              <button
                onClick={() => setConnectionMode('wifi')}
                className={`flex-1 px-4 py-3 rounded-lg font-medium transition-all ${
                  connectionMode === 'wifi'
                    ? 'bg-blue-600 text-white shadow-lg'
                    : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                }`}
              >
                <div className="flex items-center justify-center gap-2">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.111 16.404a5.5 5.5 0 017.778 0M12 20h.01m-7.08-7.071c3.904-3.905 10.236-3.905 14.141 0M1.394 9.393c5.857-5.857 15.355-5.857 21.213 0" />
                  </svg>
                  WiFi Mode
                </div>
              </button>
            </div>
          </div>

          {/* Serial Port Selection */}
          {connectionMode === 'serial' && (
            <div className="space-y-2">
              <label className="block text-gray-300 text-sm font-medium">
                Select COM Port
              </label>
              <div className="flex gap-2">
                <select
                  value={selectedPort}
                  onChange={(e) => setSelectedPort(e.target.value)}
                  className="flex-1 px-4 py-3 bg-gray-800 text-white rounded-lg border border-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="">-- Select Port --</option>
                  {availablePorts.map((portInfo) => (
                    <option key={portInfo.port} value={portInfo.port}>
                      {portInfo.displayName || `${portInfo.name} (${portInfo.port})`}
                    </option>
                  ))}
                </select>
                <button
                  onClick={handleScan}
                  disabled={isScanning}
                  className="px-4 py-3 bg-gray-700 text-white rounded-lg hover:bg-gray-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  {isScanning ? (
                    <svg className="w-5 h-5 animate-spin" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                  ) : (
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                    </svg>
                  )}
                </button>
              </div>
            </div>
          )}

          {/* WiFi IP Address Input */}
          {connectionMode === 'wifi' && (
            <div className="space-y-2">
              <label className="block text-gray-300 text-sm font-medium">
                ESP32 IP Address
              </label>
              <input
                type="text"
                value={wifiIP}
                onChange={(e) => setWifiIP(e.target.value)}
                placeholder="192.168.1.100"
                className="w-full px-4 py-3 bg-gray-800 text-white rounded-lg border border-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
              <p className="text-xs text-gray-400">
                Enter the IP address shown on the ESP32 serial monitor when WiFi connects
              </p>
            </div>
          )}

          {/* Connect Button */}
          <button
            onClick={handleConnect}
            disabled={
              (connectionMode === 'serial' && !selectedPort) ||
              (connectionMode === 'wifi' && !wifiIP) ||
              wifiStatus === 'connecting'
            }
            className="w-full px-6 py-3 bg-green-600 text-white rounded-lg font-semibold hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg hover:shadow-xl flex items-center justify-center gap-2"
          >
            {wifiStatus === 'connecting' ? (
              <>
                <svg className="w-5 h-5 animate-spin" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Connecting...
              </>
            ) : (
              'Connect to Device'
            )}
          </button>
        </div>
      ) : (
        <div className="flex items-center justify-between p-4 bg-gradient-to-r from-green-500/10 via-green-600/10 to-emerald-500/10 rounded-lg border border-green-500/30">
          <div className="flex items-center gap-3 flex-1">
            <div className="w-3 h-3 rounded-full bg-green-400 animate-pulse flex-shrink-0"></div>
            <div className="flex-1 min-w-0">
              <p className="text-green-400 font-semibold text-sm truncate">
                {connectionType === 'wireless' ? 'ESP32 (WiFi)' : (boardName || 'Arduino Board')}
              </p>
              <p className="text-gray-400 text-xs font-mono truncate">
                {connectionType === 'wireless' ? `WiFi: ${currentPort}` : currentPort}
              </p>
            </div>
          </div>
          <button
            onClick={() => {
              setWifiStatus('disconnected');
              onDisconnect();
            }}
            className="px-4 py-2 bg-red-600/80 hover:bg-red-600 text-white rounded-lg transition-all shadow-lg hover:shadow-xl text-sm font-medium"
          >
            Disconnect
          </button>
        </div>
      )}
    </div>
  );
}
