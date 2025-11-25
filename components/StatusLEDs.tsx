'use client'

import { SensorData } from '@/app/page';

interface StatusLEDsProps {
  latest: SensorData | null;
  status: {
    vibration: string;
    temperature: string;
    sound: string;
  };
  isCalibrating: boolean;
  alertsMuted: boolean;
  isConnected: boolean;
}

export default function StatusLEDs({
  latest,
  status,
  isCalibrating,
  alertsMuted,
  isConnected,
}: StatusLEDsProps) {
  const getVibrationColor = () => {
    if (!latest) return 'bg-gray-600';
    switch (status.vibration) {
      case 'critical':
        return 'led-critical';
      case 'warning':
        return 'led-warning';
      case 'caution':
        return 'led-caution';
      default:
        return 'led-normal';
    }
  };

  const getTemperatureColor = () => {
    if (!latest) return 'bg-gray-600';
    if (status.temperature === 'warning') {
      return 'bg-red-500 led-pulse';
    }
    return 'bg-blue-500';
  };

  const getSoundColor = () => {
    if (!latest) return 'bg-gray-600';
    if (status.sound === 'warning') {
      return 'bg-purple-500 led-pulse';
    }
    return 'led-normal';
  };

  const getSystemStatusColor = () => {
    if (isCalibrating) return 'bg-yellow-500';
    // Connection status takes priority over alarm mute state
    if (isConnected) return 'bg-cyan-500'; // Connected - Blue/Cyan
    if (alertsMuted) return 'bg-gray-400';
    return 'bg-gray-600'; // Disconnected - Gray
  };

  return (
    <div className="grid grid-cols-4 gap-4">
      {/* Vibration LED */}
      <div className="flex flex-col items-center">
        <div className={`w-16 h-16 rounded-full ${getVibrationColor()}`}></div>
        <p className="text-white text-sm mt-2 font-medium">Vibration</p>
        <p className="text-gray-400 text-xs capitalize">{status.vibration}</p>
      </div>

      {/* Temperature LED */}
      <div className="flex flex-col items-center">
        <div className={`w-16 h-16 rounded-full ${getTemperatureColor()}`}></div>
        <p className="text-white text-sm mt-2 font-medium">Temperature</p>
        <p className="text-gray-400 text-xs capitalize">{status.temperature}</p>
      </div>

      {/* Sound LED */}
      <div className="flex flex-col items-center">
        <div className={`w-16 h-16 rounded-full ${getSoundColor()}`}></div>
        <p className="text-white text-sm mt-2 font-medium">Sound</p>
        <p className="text-gray-400 text-xs capitalize">{status.sound}</p>
      </div>

      {/* System Status LED */}
      <div className="flex flex-col items-center">
        <div className={`w-16 h-16 rounded-full ${getSystemStatusColor()}`}></div>
        <p className="text-white text-sm mt-2 font-medium">System</p>
        <p className="text-gray-400 text-xs">
          {isCalibrating ? 'Calibrating' : isConnected ? 'Connected' : alertsMuted ? 'Muted' : 'Disconnected'}
        </p>
      </div>
    </div>
  );
}



