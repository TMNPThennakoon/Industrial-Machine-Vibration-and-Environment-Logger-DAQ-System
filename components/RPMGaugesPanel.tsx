'use client'

import { SensorData } from '@/app/page';
import RPMGauge from './RPMGauge';
import { GaugeDecoration, MonitoringIcon } from './VectorIllustrations';

interface RPMGaugesPanelProps {
  latest: SensorData | null;
}

export default function RPMGaugesPanel({ latest }: RPMGaugesPanelProps) {
  const getVibrationMagnitude = (sample: SensorData | null): number => {
    if (!sample) return 0;
    return Math.sqrt(sample.ax_g ** 2 + sample.ay_g ** 2 + sample.az_g ** 2);
  };

  const vibrationValue = latest ? getVibrationMagnitude(latest) : 0;
  const temperatureValue = latest?.temperature || 0;
  const soundValue = latest?.sound || 0;

  return (
    <div className="bg-gradient-to-br from-gray-800 to-gray-900 rounded-lg p-6 shadow-xl border border-gray-700 relative overflow-hidden">
      <GaugeDecoration />
      <h2 className="text-2xl font-semibold text-white mb-6 flex items-center gap-3 relative z-10">
        <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
          <MonitoringIcon className="w-6 h-6 text-white" />
        </div>
        <span>Sensor RPM Gauges</span>
      </h2>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 relative z-10">
        <RPMGauge
          label="Vibration 🌡️"
          value={vibrationValue}
          min={0}
          max={3.0}
          unit="g"
          color="#22c55e"
          warningThreshold={1.0}
          dangerThreshold={2.0}
        />
        <RPMGauge
          label="Temperature 🌡️"
          value={temperatureValue}
          min={0}
          max={100}
          unit="°C"
          color="#3b82f6"
          warningThreshold={32}
          dangerThreshold={75}
        />
        <RPMGauge
          label="Sound Level 💧"
          value={soundValue}
          min={0}
          max={1023}
          unit="units"
          color="#a855f7"
          warningThreshold={600}
          dangerThreshold={800}
        />
      </div>
    </div>
  );
}
