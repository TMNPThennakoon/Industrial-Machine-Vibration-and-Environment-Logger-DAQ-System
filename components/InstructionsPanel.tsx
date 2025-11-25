'use client'

import { useState } from 'react';

interface InstructionsPanelProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function InstructionsPanel({ isOpen, onClose }: InstructionsPanelProps) {
  if (!isOpen) return null;

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black bg-opacity-50 z-40 transition-opacity"
        onClick={onClose}
      ></div>

      {/* Side Panel */}
      <div
        className={`fixed right-0 top-0 h-full w-full max-w-md bg-gradient-to-br from-gray-800 to-gray-900 shadow-2xl z-50 transform transition-transform duration-300 ease-in-out overflow-y-auto ${
          isOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
        style={{ transform: isOpen ? 'translateX(0)' : 'translateX(100%)' }}
      >
        <div className="p-6">
          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-white flex items-center gap-2">
              <svg className="w-6 h-6 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              Instructions
            </h2>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-white transition-colors p-2 hover:bg-gray-700 rounded-lg"
              aria-label="Close instructions"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          {/* Instructions List */}
          <div className="space-y-4">
            <div className="bg-gray-700/50 rounded-lg p-4 border border-gray-600">
              <div className="flex items-start gap-3">
                <div className="flex-shrink-0 w-6 h-6 rounded-full bg-blue-500 flex items-center justify-center text-white font-bold text-sm">
                  1
                </div>
                <div className="flex-1">
                  <p className="text-white text-sm leading-relaxed">
                    <strong className="text-blue-400">Select the COM port</strong> and ensure proper connectivity. 
                    Click "Connect to Device" to establish serial communication with the ESP32 board.
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-gray-700/50 rounded-lg p-4 border border-gray-600">
              <div className="flex items-start gap-3">
                <div className="flex-shrink-0 w-6 h-6 rounded-full bg-green-500 flex items-center justify-center text-white font-bold text-sm">
                  2
                </div>
                <div className="flex-1">
                  <p className="text-white text-sm leading-relaxed">
                    <strong className="text-green-400">Monitor sensor values in real-time:</strong>
                    <ul className="mt-2 space-y-1 ml-4 list-disc text-gray-300">
                      <li>Vibration (g-force)</li>
                      <li>Temperature (°C)</li>
                      <li>Sound Level (Hz frequency)</li>
                    </ul>
                    View data on RPM gauges and line graphs.
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-gray-700/50 rounded-lg p-4 border border-gray-600">
              <div className="flex items-start gap-3">
                <div className="flex-shrink-0 w-6 h-6 rounded-full bg-yellow-500 flex items-center justify-center text-white font-bold text-sm">
                  3
                </div>
                <div className="flex-1">
                  <p className="text-white text-sm leading-relaxed">
                    <strong className="text-yellow-400">Use the Temperature Threshold control</strong> to set critical temperature alerts. 
                    When temperature exceeds the threshold, the cooling fan automatically turns on and alerts are triggered.
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-gray-700/50 rounded-lg p-4 border border-gray-600">
              <div className="flex items-start gap-3">
                <div className="flex-shrink-0 w-6 h-6 rounded-full bg-purple-500 flex items-center justify-center text-white font-bold text-sm">
                  4
                </div>
                <div className="flex-1">
                  <p className="text-white text-sm leading-relaxed">
                    <strong className="text-purple-400">Use the Sound Threshold control</strong> to set critical sound frequency alerts. 
                    Adjust the threshold in Hz (frequency units) to trigger warnings when sound levels exceed the set value.
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-gray-700/50 rounded-lg p-4 border border-gray-600">
              <div className="flex items-start gap-3">
                <div className="flex-shrink-0 w-6 h-6 rounded-full bg-red-500 flex items-center justify-center text-white font-bold text-sm">
                  5
                </div>
                <div className="flex-1">
                  <p className="text-white text-sm leading-relaxed">
                    <strong className="text-red-400">Control actuators:</strong>
                    <ul className="mt-2 space-y-1 ml-4 list-disc text-gray-300">
                      <li>Cooling Fan: Manual speed control or Auto mode</li>
                      <li>LED Indicators: Control individual LEDs (Blue, Yellow, Red, Green)</li>
                      <li>Alarm Control: Stop alarm or enable auto mode</li>
                    </ul>
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-gray-700/50 rounded-lg p-4 border border-gray-600">
              <div className="flex items-start gap-3">
                <div className="flex-shrink-0 w-6 h-6 rounded-full bg-cyan-500 flex items-center justify-center text-white font-bold text-sm">
                  6
                </div>
                <div className="flex-1">
                  <p className="text-white text-sm leading-relaxed">
                    <strong className="text-cyan-400">Export data:</strong> Click "Data Export" button to export sensor data as CSV or PDF with charts and statistics.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="mt-6 pt-6 border-t border-gray-700">
            <p className="text-xs text-gray-400 text-center">
              Industrial Machine Vibration & Environment Logger
            </p>
          </div>
        </div>
      </div>
    </>
  );
}

