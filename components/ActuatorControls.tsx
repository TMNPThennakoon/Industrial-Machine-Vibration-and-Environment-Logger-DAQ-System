/**
 * Industrial Machine Vibration & Environment Logger - Actuator Controls Component
 * 
 * Developer: T.M.N.P.Thennakoont
 * License: MIT License
 * Repository: https://github.com/TMNPThennakoon/Industrial-Machine-Vibration-and-Environment-Logger-DAQ-System
 * Copyright (c) 2025 T.M.N.P.Thennakoont
 */

'use client'

import { useState, useEffect } from 'react';
import { ActuatorIcon } from './VectorIllustrations';
import { SensorData } from '@/app/page';

interface ActuatorControlsProps {
  onFanControl: (speed: number) => void;
  onFanAuto?: () => void;
  onLEDControl: (led: number, state: boolean) => void;
  onLEDModeChange?: (mode: 'auto' | 'manual') => void;
  isConnected?: boolean;
  connectionType?: 'serial' | 'wireless' | null;
  currentPort?: string | null;
  latest?: SensorData | null; // Add sensor data for auto mode
}

export default function ActuatorControls({ 
  onFanControl, 
  onFanAuto, 
  onLEDControl,
  onLEDModeChange,
  isConnected = false,
  connectionType = null,
  currentPort = null,
  latest = null,
}: ActuatorControlsProps) {
  const [fanSpeed, setFanSpeed] = useState<number>(0);
  const [ledStates, setLedStates] = useState<boolean[]>([false, false, false, false]);
  const [ledMode, setLedMode] = useState<'auto' | 'manual'>('auto');

  // Calculate LED states based on sensor data in Auto mode
  useEffect(() => {
    if (ledMode === 'auto' && latest) {
      const newStates = [false, false, false, false];
      
      // LED 1 (White): System/WiFi - ON when connected
      newStates[0] = isConnected;
      
      // LED 2 (Orange): Sound - ON when sound exceeds threshold (800)
      newStates[1] = latest.sound > 800;
      
      // LED 3 (Red): Temperature - ON when temperature exceeds threshold (32°C)
      newStates[2] = latest.temperature >= 32;
      
      // LED 4 (Blue): Vibration - ON when vibration exceeds caution level (1.0g)
      const vibration = Math.sqrt(latest.ax_g ** 2 + latest.ay_g ** 2 + latest.az_g ** 2);
      newStates[3] = vibration > 1.0;
      
      setLedStates(newStates);
    }
  }, [ledMode, latest, isConnected]);

  const handleFanSpeedChange = (speed: number) => {
    setFanSpeed(speed);
    onFanControl(speed);
  };

  const handleLEDToggle = (index: number) => {
    if (ledMode === 'auto') {
      alert('Please switch to Manual mode to control LEDs individually');
      return;
    }
    const newStates = [...ledStates];
    newStates[index] = !newStates[index];
    setLedStates(newStates);
    onLEDControl(index, newStates[index]);
  };

  const handleLEDModeChange = async (mode: 'auto' | 'manual') => {
    if (!isConnected || !currentPort) {
      alert('Please connect to a device first');
      return;
    }
    
    setLedMode(mode);
    
    // Send mode command to ESP32
    try {
      const command = `LED_MODE:${mode.toUpperCase()}`;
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
        console.error('Failed to set LED mode:', error.error || error.message);
        alert(`Failed to set LED mode: ${error.error || error.message}`);
        // Revert mode on error
        setLedMode(ledMode === 'auto' ? 'manual' : 'auto');
      } else {
        console.log(`LED mode set to: ${mode}`);
        if (onLEDModeChange) {
          onLEDModeChange(mode);
        }
      }
    } catch (error: any) {
      console.error('Error setting LED mode:', error);
      alert(`Error setting LED mode: ${error.message}`);
      // Revert mode on error
      setLedMode(ledMode === 'auto' ? 'manual' : 'auto');
    }
  };

  return (
    <div className="bg-gradient-to-br from-purple-900 via-purple-800 to-pink-900 rounded-lg p-6 shadow-2xl border border-purple-700 relative overflow-hidden">
      <div className="absolute top-0 right-0 w-64 h-64 bg-purple-600 opacity-10 rounded-full blur-3xl"></div>
      <div className="absolute bottom-0 left-0 w-48 h-48 bg-pink-600 opacity-10 rounded-full blur-3xl"></div>
      <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-3 relative z-10">
        <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-purple-500 to-pink-600 flex items-center justify-center shadow-lg">
          <ActuatorIcon className="w-6 h-6 text-white" />
        </div>
        <span>Actuator Controls</span>
      </h2>

      <div className="space-y-6 relative z-10">
        {/* Fan Control */}
        <div className="bg-gray-800/50 rounded-lg p-5 border border-gray-700">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-white flex items-center gap-2">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
              Cooling Fan
            </h3>
            <span className="text-2xl font-bold text-blue-400">{fanSpeed}%</span>
          </div>
          
                  {/* Animated Fan Visualization - 3 Blades at 120 degrees */}
                  <div className="flex items-center justify-center my-6">
                    <div className="relative w-48 h-48">
                      {/* Fan Housing */}
                      <div className="absolute inset-0 rounded-full bg-gray-700 border-4 border-gray-600 shadow-xl"></div>

                      {/* Fan Blades - 3 blades at 120 degrees apart - Rotating Animation */}
                      <div
                        className="absolute inset-4 rounded-full"
                        style={{
                          animation: `spin ${fanSpeed > 0 ? Math.max(0.1, 1 - (fanSpeed / 100)) : 0}s linear infinite`,
                          animationPlayState: fanSpeed > 0 ? 'running' : 'paused',
                          transformOrigin: 'center center',
                        }}
                      >
                        {/* Blade 1 - Position at 0° (top), rotated from center */}
                        <div 
                          className="absolute left-1/2 top-1/2 w-2.5 h-14 bg-blue-400 rounded-t-full"
                          style={{
                            transform: 'translate(-50%, -100%)',
                            transformOrigin: 'center bottom',
                          }}
                        ></div>
                        {/* Blade 2 - Position at 120° */}
                        <div 
                          className="absolute left-1/2 top-1/2 w-2.5 h-14 bg-blue-400 rounded-t-full"
                          style={{
                            transform: 'translate(-50%, -100%) rotate(120deg)',
                            transformOrigin: 'center bottom',
                          }}
                        ></div>
                        {/* Blade 3 - Position at 240° */}
                        <div 
                          className="absolute left-1/2 top-1/2 w-2.5 h-14 bg-blue-400 rounded-t-full"
                          style={{
                            transform: 'translate(-50%, -100%) rotate(240deg)',
                            transformOrigin: 'center bottom',
                          }}
                        ></div>
                      </div>

                      {/* Center Hub */}
                      <div className="absolute inset-0 flex items-center justify-center">
                        <div className="w-8 h-8 rounded-full bg-blue-600 border-2 border-blue-400 shadow-lg z-10"></div>
                      </div>

                      {/* Speed Indicator */}
                      <div className="absolute bottom-0 left-1/2 -translate-x-1/2 translate-y-full mt-2 text-center">
                        <div className="text-xs text-gray-400">Rotation Speed</div>
                        <div className="text-sm font-bold text-blue-400">{fanSpeed > 0 ? 'ON' : 'OFF'}</div>
                      </div>
                    </div>
                  </div>
          <input
            type="range"
            min="0"
            max="100"
            step="10"
            value={fanSpeed}
            onChange={(e) => handleFanSpeedChange(Number(e.target.value))}
            className="w-full h-3 bg-gray-700 rounded-lg appearance-none cursor-pointer slider"
            style={{
              background: `linear-gradient(to right, #3b82f6 0%, #3b82f6 ${fanSpeed}%, #4b5563 ${fanSpeed}%, #4b5563 100%)`,
            }}
          />
          <div className="flex justify-between text-xs text-gray-400 mt-2">
            <span>OFF</span>
            <span>25%</span>
            <span>50%</span>
            <span>75%</span>
            <span>100%</span>
          </div>
          <div className="mt-4 flex gap-2">
            <button
              onClick={() => onFanAuto?.()}
              className="flex-1 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
            >
              Auto
            </button>
            <button
              onClick={() => handleFanSpeedChange(0)}
              className="flex-1 px-4 py-2 bg-gray-700 text-white rounded-lg hover:bg-gray-600 transition-colors"
            >
              Stop
            </button>
            <button
              onClick={() => handleFanSpeedChange(50)}
              className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              50%
            </button>
            <button
              onClick={() => handleFanSpeedChange(100)}
              className="flex-1 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
            >
              Max
            </button>
          </div>
        </div>

        {/* LED Controls */}
        <div className="bg-gray-800/50 rounded-lg p-5 border border-gray-700">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-white flex items-center gap-2">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
              </svg>
              LED Indicators (4x Normal LEDs)
            </h3>
            {/* Mode Selection */}
            <div className="flex gap-2">
              <button
                onClick={() => handleLEDModeChange('auto')}
                disabled={!isConnected}
                className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
                  ledMode === 'auto'
                    ? 'bg-green-600 text-white shadow-lg'
                    : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                } ${!isConnected ? 'opacity-50 cursor-not-allowed' : ''}`}
              >
                Auto
              </button>
              <button
                onClick={() => handleLEDModeChange('manual')}
                disabled={!isConnected}
                className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
                  ledMode === 'manual'
                    ? 'bg-blue-600 text-white shadow-lg'
                    : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                } ${!isConnected ? 'opacity-50 cursor-not-allowed' : ''}`}
              >
                Manual
              </button>
            </div>
          </div>
          
          {ledMode === 'auto' && (
            <div className="mb-4 p-3 bg-blue-900/30 border border-blue-700/50 rounded-lg">
              <p className="text-sm text-blue-300">
                <strong>Auto Mode:</strong> LEDs automatically indicate sensor status
              </p>
              <p className="text-xs text-blue-400 mt-1">
                LED 1 (White): WiFi/System | LED 2 (Orange): Sound | LED 3 (Red): Temperature | LED 4 (Blue): Vibration
              </p>
            </div>
          )}
          
          {ledMode === 'manual' && (
            <div className="mb-4 p-3 bg-yellow-900/30 border border-yellow-700/50 rounded-lg">
              <p className="text-sm text-yellow-300">
                <strong>Manual Mode:</strong> Control each LED individually
              </p>
            </div>
          )}
          
          <div className="grid grid-cols-4 gap-4">
            {ledStates.map((state, index) => {
              // LED colors based on new pin assignments:
              // LED 1 (index 0) -> White (System/WiFi)
              // LED 2 (index 1) -> Orange (Sound)
              // LED 3 (index 2) -> Red (Temperature)
              // LED 4 (index 3) -> Blue (Vibration)
              const ledColors = [
                { on: 'bg-white shadow-white/50', off: 'bg-gray-700', label: 'LED 1 (White)', desc: 'WiFi/System' },
                { on: 'bg-orange-500 shadow-orange-500/50', off: 'bg-gray-700', label: 'LED 2 (Orange)', desc: 'Sound' },
                { on: 'bg-red-500 shadow-red-500/50', off: 'bg-gray-700', label: 'LED 3 (Red)', desc: 'Temperature' },
                { on: 'bg-blue-500 shadow-blue-500/50', off: 'bg-gray-700', label: 'LED 4 (Blue)', desc: 'Vibration' },
              ];
              const ledColor = ledColors[index];
              
              return (
                <div
                  key={index}
                  className="flex flex-col items-center gap-3 bg-gray-900/50 rounded-lg p-4 border border-gray-700"
                >
                  <div
                    className={`w-16 h-16 rounded-full border-2 transition-all ${
                      state
                        ? `${ledColor.on} shadow-lg ${ledMode === 'auto' ? 'animate-pulse' : ''}`
                        : `${ledColor.off} border-gray-600`
                    }`}
                  ></div>
                  <span className="text-sm font-medium text-gray-300">{ledColor.label}</span>
                  <span className="text-xs text-gray-400">{ledColor.desc}</span>
                  {ledMode === 'auto' ? (
                    <div className={`px-4 py-2 rounded-lg font-medium ${
                      state ? 'bg-green-600 text-white' : 'bg-gray-700 text-gray-300'
                    }`}>
                      {state ? 'ON' : 'OFF'}
                    </div>
                  ) : (
                    <button
                      onClick={() => handleLEDToggle(index)}
                      disabled={!isConnected}
                      className={`px-4 py-2 rounded-lg font-medium transition-all ${
                        state
                          ? 'bg-green-600 text-white hover:bg-green-700'
                          : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                      } ${!isConnected ? 'opacity-50 cursor-not-allowed' : ''}`}
                    >
                      {state ? 'ON' : 'OFF'}
                    </button>
                  )}
                </div>
              );
            })}
          </div>
          {ledMode === 'manual' && (
            <div className="mt-4 flex gap-2">
              <button
                onClick={() => {
                  if (!isConnected) {
                    alert('Please connect to a device first');
                    return;
                  }
                  setLedStates([false, false, false, false]);
                  ledStates.forEach((_, i) => onLEDControl(i, false));
                }}
                disabled={!isConnected}
                className="flex-1 px-4 py-2 bg-gray-700 text-white rounded-lg hover:bg-gray-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                All OFF
              </button>
              <button
                onClick={() => {
                  if (!isConnected) {
                    alert('Please connect to a device first');
                    return;
                  }
                  setLedStates([true, true, true, true]);
                  ledStates.forEach((_, i) => onLEDControl(i, true));
                }}
                disabled={!isConnected}
                className="flex-1 px-4 py-2 bg-yellow-600 text-white rounded-lg hover:bg-yellow-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                All ON
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
