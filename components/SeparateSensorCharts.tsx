'use client'

import { useRef, useEffect } from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from 'chart.js';
import { Line } from 'react-chartjs-2';
import { SensorData } from '@/app/page';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

interface SeparateSensorChartsProps {
  data: SensorData[];
}

export default function SeparateSensorCharts({ data }: SeparateSensorChartsProps) {
  const vibrationChartRef = useRef<ChartJS<'line'>>(null);
  const temperatureChartRef = useRef<ChartJS<'line'>>(null);
  const soundChartRef = useRef<ChartJS<'line'>>(null);

  // Prepare data for each sensor
  const vibrationData = data.map((d) =>
    Math.sqrt(d.ax_g ** 2 + d.ay_g ** 2 + d.az_g ** 2)
  );
  const temperatureData = data.map((d) => d.temperature);
  const soundData = data.map((d) => d.sound);
  const labels = data.map((d, i) => {
    const time = d.timestamp ? new Date(d.timestamp).toLocaleTimeString() : i.toString();
    return time;
  });

  const commonOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: true,
        labels: {
          color: '#e5e7eb',
          font: {
            size: 12,
          },
        },
      },
      tooltip: {
        backgroundColor: 'rgba(0, 0, 0, 0.8)',
        titleColor: '#fff',
        bodyColor: '#fff',
        borderColor: 'rgba(255, 255, 255, 0.1)',
        borderWidth: 1,
      },
    },
    scales: {
      x: {
        grid: {
          color: 'rgba(107, 114, 128, 0.3)',
        },
        ticks: {
          color: '#9ca3af',
          maxTicksLimit: 10,
        },
      },
      y: {
        grid: {
          color: 'rgba(107, 114, 128, 0.3)',
        },
        ticks: {
          color: '#9ca3af',
        },
      },
    },
  };

  // Vibration Chart
  const vibrationChartData = {
    labels,
    datasets: [
      {
        label: 'Vibration Magnitude (g)',
        data: vibrationData,
        borderColor: 'rgb(34, 197, 94)',
        backgroundColor: 'rgba(34, 197, 94, 0.1)',
        fill: true,
        tension: 0.4,
        borderWidth: 2,
      },
    ],
  };

  // Temperature Chart
  const temperatureChartData = {
    labels,
    datasets: [
      {
        label: 'Temperature (°C)',
        data: temperatureData,
        borderColor: 'rgb(59, 130, 246)',
        backgroundColor: 'rgba(59, 130, 246, 0.1)',
        fill: true,
        tension: 0.4,
        borderWidth: 2,
      },
    ],
  };

  // Sound Chart
  const soundChartData = {
    labels,
    datasets: [
      {
        label: 'Sound Level (ADC units)',
        data: soundData,
        borderColor: 'rgb(168, 85, 247)',
        backgroundColor: 'rgba(168, 85, 247, 0.1)',
        fill: true,
        tension: 0.4,
        borderWidth: 2,
      },
    ],
  };

  return (
    <div className="space-y-6">
      {/* Vibration Sensor Graph */}
      <div className="bg-gray-800/50 rounded-lg p-6 border border-gray-700">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-xl font-semibold text-white flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-green-500"></div>
            Sensor 1: Vibration (SW-420 Vibration Sensor Module)
          </h3>
          <div className="text-sm text-gray-400">
            Units: g (gravity acceleration)
          </div>
        </div>
        <div className="h-64">
          <Line ref={vibrationChartRef} data={vibrationChartData} options={commonOptions} />
        </div>
      </div>

      {/* Temperature Sensor Graph */}
      <div className="bg-gray-800/50 rounded-lg p-6 border border-gray-700">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-xl font-semibold text-white flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-blue-500"></div>
            Sensor 2: Temperature (DHT22)
          </h3>
          <div className="text-sm text-gray-400">
            Units: °C (Celsius)
          </div>
        </div>
        <div className="h-64">
          <Line ref={temperatureChartRef} data={temperatureChartData} options={commonOptions} />
        </div>
      </div>

      {/* Sound Sensor Graph */}
      <div className="bg-gray-800/50 rounded-lg p-6 border border-gray-700">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-xl font-semibold text-white flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-purple-500"></div>
            Sensor 3: Sound Level (KY-037 Microphone)
          </h3>
          <div className="text-sm text-gray-400">
            Units: ADC (0-1023)
          </div>
        </div>
        <div className="h-64">
          <Line ref={soundChartRef} data={soundChartData} options={commonOptions} />
        </div>
      </div>
    </div>
  );
}

