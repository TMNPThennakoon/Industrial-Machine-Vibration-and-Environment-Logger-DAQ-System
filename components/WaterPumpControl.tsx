'use client'

import { useState, useEffect } from 'react';

interface WaterPumpControlProps {
  onPumpControl: (state: boolean) => void;
  onPumpAuto: () => void;
  onPumpSpeed: (speed: 'HIGH' | 'MEDIUM' | 'LOW') => void;
  isConnected: boolean;
  currentFlame?: number; // Flame sensor: 0 = no flame, 1 = flame detected
}

export default function WaterPumpControl({
  onPumpControl,
  onPumpAuto,
  onPumpSpeed,
  isConnected,
  currentFlame,
}: WaterPumpControlProps) {
  const [isOn, setIsOn] = useState(false);
  const [isAutoMode, setIsAutoMode] = useState(true);
  const [pumpSpeed, setPumpSpeed] = useState<'HIGH' | 'MEDIUM' | 'LOW'>('HIGH');

  // Determine if pump should be ON based on auto mode and flame sensor
  const shouldBeOn = isAutoMode && currentFlame && currentFlame > 0;

  useEffect(() => {
    if (isAutoMode && currentFlame !== undefined) {
      setIsOn(currentFlame > 0);
    }
  }, [isAutoMode, currentFlame]);

  const handleToggle = () => {
    if (!isConnected) {
      alert('Please connect to a device first');
      return;
    }
    
    const newState = !isOn;
    setIsOn(newState);
    setIsAutoMode(false); // Switching to manual mode
    onPumpControl(newState);
  };

  const handleAuto = () => {
    if (!isConnected) {
      alert('Please connect to a device first');
      return;
    }
    
    setIsAutoMode(true);
    onPumpAuto();
  };

  const handleSpeedChange = (speed: 'HIGH' | 'MEDIUM' | 'LOW') => {
    if (!isConnected) {
      alert('Please connect to a device first');
      return;
    }
    
    setPumpSpeed(speed);
    onPumpSpeed(speed);
  };

  return (
    <div className="bg-gray-800/50 rounded-lg p-5 border border-gray-700">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-white flex items-center gap-2">
          <svg className="w-5 h-5 text-cyan-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" />
          </svg>
          Water Pump (5V Mini)
        </h3>
        <div className={`px-3 py-1 rounded-full text-sm font-semibold ${
          isOn ? 'bg-cyan-500 text-white' : 'bg-gray-600 text-gray-300'
        }`}>
          {isOn ? 'ON' : 'OFF'}
        </div>
      </div>

      {/* Animated Water Pump Icon */}
      <div className="flex justify-center mb-4">
        <div className="relative w-32 h-32 bg-gray-900 rounded-lg border-2 border-gray-700 flex items-center justify-center overflow-hidden">
          {/* Water Pump Body */}
          <svg width="80" height="80" viewBox="0 0 80 80" className="relative z-10">
            {/* Pump Base */}
            <rect x="20" y="50" width="40" height="20" rx="3" fill="#4a5568" />
            <rect x="25" y="45" width="30" height="8" rx="2" fill="#2d3748" />
            
            {/* Pump Motor */}
            <circle cx="40" cy="35" r="12" fill="#1a202c" stroke="#4a5568" strokeWidth="2" />
            <circle cx="40" cy="35" r="8" fill="#2d3748" />
            
            {/* Water Flow Animation */}
            {isOn && (
              <>
                {/* Water Drops */}
                <circle cx="55" cy="30" r="2" fill="#60a5fa" className="animate-pulse">
                  <animate attributeName="cy" values="30;50;30" dur="1s" repeatCount="indefinite" />
                </circle>
                <circle cx="60" cy="35" r="2" fill="#60a5fa" className="animate-pulse">
                  <animate attributeName="cy" values="35;55;35" dur="1.2s" repeatCount="indefinite" />
                </circle>
                <circle cx="65" cy="40" r="2" fill="#60a5fa" className="animate-pulse">
                  <animate attributeName="cy" values="40;60;40" dur="1.4s" repeatCount="indefinite" />
                </circle>
                
                {/* Water Stream */}
                <path
                  d="M 50 35 Q 55 40, 60 35 Q 65 40, 70 35"
                  stroke="#60a5fa"
                  strokeWidth="2"
                  fill="none"
                  opacity="0.6"
                  className="animate-pulse"
                >
                  <animate attributeName="opacity" values="0.3;0.8;0.3" dur="1s" repeatCount="indefinite" />
                </path>
              </>
            )}
            
            {/* Status Indicator */}
            <circle
              cx="40"
              cy="35"
              r="4"
              fill={isOn ? '#22c55e' : '#6b7280'}
              className={isOn ? 'animate-pulse' : ''}
            />
          </svg>

          {/* Background Glow when ON */}
          {isOn && (
            <div className="absolute inset-0 bg-cyan-500 opacity-20 animate-pulse rounded-lg"></div>
          )}
        </div>
      </div>

      {/* Status Info */}
      <div className="text-center mb-4">
        <p className="text-xs text-gray-400 mb-1">Mode: {isAutoMode ? 'Auto (Flame Sensor)' : 'Manual'}</p>
        {isAutoMode && currentFlame !== undefined && (
          <p className="text-xs text-gray-400">
            {currentFlame > 0 ? (
              <span className="text-red-400 font-bold animate-pulse">🔥 FIRE DETECTED - PUMP ACTIVE</span>
            ) : (
              <span className="text-gray-500">Standby (No Flame Detected)</span>
            )}
          </p>
        )}
      </div>

      {/* Speed Control Buttons */}
      <div className="mb-3">
        <p className="text-xs text-gray-400 mb-2 text-center">Pump Speed:</p>
        <div className="flex gap-2">
          <button
            onClick={() => handleSpeedChange('LOW')}
            disabled={!isConnected || !isOn}
            className={`flex-1 px-3 py-2 rounded-lg text-sm font-medium transition-all ${
              pumpSpeed === 'LOW' && isOn
                ? 'bg-blue-600 text-white'
                : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
            } disabled:opacity-50 disabled:cursor-not-allowed`}
          >
            Low
          </button>
          <button
            onClick={() => handleSpeedChange('MEDIUM')}
            disabled={!isConnected || !isOn}
            className={`flex-1 px-3 py-2 rounded-lg text-sm font-medium transition-all ${
              pumpSpeed === 'MEDIUM' && isOn
                ? 'bg-blue-600 text-white'
                : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
            } disabled:opacity-50 disabled:cursor-not-allowed`}
          >
            Medium
          </button>
          <button
            onClick={() => handleSpeedChange('HIGH')}
            disabled={!isConnected || !isOn}
            className={`flex-1 px-3 py-2 rounded-lg text-sm font-medium transition-all ${
              pumpSpeed === 'HIGH' && isOn
                ? 'bg-blue-600 text-white'
                : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
            } disabled:opacity-50 disabled:cursor-not-allowed`}
          >
            High
          </button>
        </div>
      </div>

      {/* Control Buttons */}
      <div className="flex gap-3">
        <button
          onClick={handleToggle}
          disabled={!isConnected}
          className={`flex-1 px-4 py-2 rounded-lg font-medium transition-all ${
            isOn
              ? 'bg-red-600 text-white hover:bg-red-700'
              : 'bg-green-600 text-white hover:bg-green-700'
          } disabled:opacity-50 disabled:cursor-not-allowed`}
        >
          {isOn ? 'Turn OFF' : 'Turn ON'}
        </button>
        <button
          onClick={handleAuto}
          disabled={!isConnected || isAutoMode}
          className={`flex-1 px-4 py-2 rounded-lg font-medium transition-all ${
            isAutoMode
              ? 'bg-blue-600 text-white'
              : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
          } disabled:opacity-50 disabled:cursor-not-allowed`}
        >
          Auto
        </button>
      </div>

      {!isConnected && (
        <p className="text-xs text-yellow-400 mt-2 text-center">⚠️ Connect to device to control</p>
      )}
    </div>
  );
}

