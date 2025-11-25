'use client'

import { useEffect, useRef } from 'react';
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

interface SensorChartsProps {
  data: SensorData[];
}

export default function SensorCharts({ data }: SensorChartsProps) {
  const chartRef = useRef<ChartJS<'line'>>(null);

  // Prepare data for charts
  const vibrationData = data.map((d) =>
    Math.sqrt(d.ax_g ** 2 + d.ay_g ** 2 + d.az_g ** 2)
  );
  const temperatureData = data.map((d) => d.temperature);
  const soundData = data.map((d) => d.sound);
  const labels = data.map((d, i) => i.toString());

  const chartData = {
    labels,
    datasets: [
      {
        label: 'Vibration (g)',
        data: vibrationData,
        borderColor: 'rgb(34, 197, 94)',
        backgroundColor: 'rgba(34, 197, 94, 0.1)',
        fill: true,
        tension: 0.4,
        yAxisID: 'y',
      },
      {
        label: 'Temperature (°C)',
        data: temperatureData,
        borderColor: 'rgb(59, 130, 246)',
        backgroundColor: 'rgba(59, 130, 246, 0.1)',
        fill: true,
        tension: 0.4,
        yAxisID: 'y1',
      },
      {
        label: 'Sound Level',
        data: soundData,
        borderColor: 'rgb(168, 85, 247)',
        backgroundColor: 'rgba(168, 85, 247, 0.1)',
        fill: true,
        tension: 0.4,
        yAxisID: 'y2',
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    interaction: {
      mode: 'index' as const,
      intersect: false,
    },
    plugins: {
      legend: {
        position: 'top' as const,
        labels: {
          color: '#e5e7eb',
        },
      },
      title: {
        display: false,
      },
    },
    scales: {
      x: {
        grid: {
          color: 'rgba(107, 114, 128, 0.3)',
        },
        ticks: {
          color: '#9ca3af',
        },
      },
      y: {
        type: 'linear' as const,
        display: true,
        position: 'left' as const,
        title: {
          display: true,
          text: 'Vibration (g)',
          color: '#22c55e',
        },
        grid: {
          color: 'rgba(107, 114, 128, 0.3)',
        },
        ticks: {
          color: '#9ca3af',
        },
      },
      y1: {
        type: 'linear' as const,
        display: true,
        position: 'right' as const,
        title: {
          display: true,
          text: 'Temperature (°C)',
          color: '#3b82f6',
        },
        grid: {
          drawOnChartArea: false,
        },
        ticks: {
          color: '#9ca3af',
        },
      },
      y2: {
        type: 'linear' as const,
        display: true,
        position: 'right' as const,
        title: {
          display: true,
          text: 'Sound Level',
          color: '#a855f7',
        },
        grid: {
          drawOnChartArea: false,
        },
        ticks: {
          color: '#9ca3af',
        },
        afterFit: (scale: any) => {
          scale.width = 60;
        },
      },
    },
  };

  return (
    <div className="h-96">
      <Line ref={chartRef} data={chartData} options={options} />
    </div>
  );
}




