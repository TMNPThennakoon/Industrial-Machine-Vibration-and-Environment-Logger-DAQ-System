'use client'

import { useState } from 'react';

interface SoundThresholdControlProps {
  currentThreshold: number;
  onThresholdChange: (threshold: number) => void;
  isConnected: boolean;
}

export default function SoundThresholdControl({
  currentThreshold,
  onThresholdChange,
  isConnected,
}: SoundThresholdControlProps) {
  const [threshold, setThreshold] = useState<number>(currentThreshold);

  const handleIncrement = () => {
    const newValue = Math.min(threshold + 10, 1023); // Max 1023 (ADC max)
    setThreshold(newValue);
    onThresholdChange(newValue);
  };

  const handleDecrement = () => {
    const newValue = Math.max(threshold - 10, 0); // Min 0
    setThreshold(newValue);
    onThresholdChange(newValue);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = parseInt(e.target.value) || 0;
    const clampedValue = Math.max(0, Math.min(1023, value));
    setThreshold(clampedValue);
    onThresholdChange(clampedValue);
  };

  return (
    <div className="bg-gray-800 rounded-lg p-6 shadow-xl border border-gray-700">
      <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
        <svg className="w-5 h-5 text-purple-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z" />
        </svg>
        Sound Threshold (Frequency)
      </h3>
      
      <div className="flex items-center justify-center gap-4">
        {/* Decrement Button */}
        <button
          onClick={handleDecrement}
          disabled={!isConnected || threshold <= 0}
          className="w-12 h-12 rounded-lg bg-gray-700 hover:bg-gray-600 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center justify-center border border-gray-600 hover:border-gray-500"
          title="Decrease threshold"
        >
          <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        </button>

        {/* Value Display */}
        <div className="flex flex-col items-center">
          <input
            type="number"
            value={threshold}
            onChange={handleInputChange}
            min={0}
            max={1023}
            disabled={!isConnected}
            className="w-24 h-16 text-center text-4xl font-bold text-white bg-gray-900 rounded-lg border-2 border-gray-600 focus:border-purple-500 focus:outline-none disabled:opacity-50 disabled:cursor-not-allowed transition-all"
          />
          <span className="text-sm text-gray-400 mt-1">Hz (Frequency)</span>
        </div>

        {/* Increment Button */}
        <button
          onClick={handleIncrement}
          disabled={!isConnected || threshold >= 1023}
          className="w-12 h-12 rounded-lg bg-gray-700 hover:bg-gray-600 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center justify-center border border-gray-600 hover:border-gray-500"
          title="Increase threshold"
        >
          <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 15l7-7 7 7" />
          </svg>
        </button>
      </div>

      <div className="mt-4 text-center">
        <p className="text-xs text-gray-400">
          {isConnected 
            ? 'Adjust the critical sound frequency alert threshold' 
            : 'Connect to device to adjust threshold'}
        </p>
        {!isConnected && (
          <p className="text-xs text-yellow-400 mt-1">⚠️ Device not connected</p>
        )}
      </div>
    </div>
  );
}

