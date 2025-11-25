'use client'

import { useState, useEffect } from 'react';
import { format, subDays } from 'date-fns';
import { db } from '@/lib/firebase';
import { collection, query, where, getDocs, Timestamp, orderBy } from 'firebase/firestore';

interface ClientExportPanelProps {
  machineId: string;
}

export default function ClientExportPanel({ machineId }: ClientExportPanelProps) {
  const [startDate, setStartDate] = useState(
    format(subDays(new Date(), 7), 'yyyy-MM-dd')
  );
  const [endDate, setEndDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [isExporting, setIsExporting] = useState(false);

  const handleCSVExport = async () => {
    if (!db) {
      alert('Firebase not configured. Please set up Firebase credentials in .env.local');
      return;
    }

    setIsExporting(true);
    try {
      const start = new Date(startDate);
      start.setHours(0, 0, 0, 0);
      const end = new Date(endDate);
      end.setHours(23, 59, 59, 999);

      const q = query(
        collection(db, 'machines', machineId, 'samples'),
        where('timestamp', '>=', Timestamp.fromDate(start)),
        where('timestamp', '<=', Timestamp.fromDate(end)),
        orderBy('timestamp', 'asc')
      );

      const snapshot = await getDocs(q);
      const csvRows: string[] = [];
      
      // CSV Header
      csvRows.push('Timestamp,Vibration (g),Temperature (°C),Sound Level,AX (g),AY (g),AZ (g),Alarm');

      snapshot.forEach((doc) => {
        const data = doc.data();
        const timestamp = data.timestamp?.toDate() || new Date();
        const vibration = Math.sqrt(
          (data.ax_g || 0) ** 2 + (data.ay_g || 0) ** 2 + (data.az_g || 0) ** 2
        );
        
        csvRows.push(
          `${timestamp.toISOString()},${vibration.toFixed(4)},${data.temperature || 0},${data.sound || 0},${data.ax_g || 0},${data.ay_g || 0},${data.az_g || 0},${data.alarm || 0}`
        );
      });

      const csvContent = csvRows.join('\n');
      const blob = new Blob([csvContent], { type: 'text/csv' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `sensor_data_${machineId}_${startDate}_${endDate}.csv`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (error) {
      console.error('CSV export error:', error);
      alert('Export failed. Please check console for details.');
    } finally {
      setIsExporting(false);
    }
  };

  const handlePDFExport = async () => {
    if (!db) {
      alert('Firebase not configured. Please set up Firebase credentials in .env.local');
      return;
    }

    setIsExporting(true);
    try {
      // For client-side PDF, we'll generate a simple HTML-based PDF
      // For better PDF generation, implement server-side with PDFKit
      const start = new Date(startDate);
      start.setHours(0, 0, 0, 0);
      const end = new Date(endDate);
      end.setHours(23, 59, 59, 999);

      const q = query(
        collection(db, 'machines', machineId, 'samples'),
        where('timestamp', '>=', Timestamp.fromDate(start)),
        where('timestamp', '<=', Timestamp.fromDate(end)),
        orderBy('timestamp', 'asc')
      );

      const snapshot = await getDocs(q);
      const samples: any[] = [];

      snapshot.forEach((doc) => {
        const data = doc.data();
        const vibration = Math.sqrt(
          (data.ax_g || 0) ** 2 + (data.ay_g || 0) ** 2 + (data.az_g || 0) ** 2
        );
        samples.push({
          ...data,
          vibration,
        });
      });

      // Calculate statistics
      if (samples.length === 0) {
        alert('No data found for the selected date range.');
        setIsExporting(false);
        return;
      }

      const vibrations = samples.map((s) => s.vibration);
      const temperatures = samples.map((s) => s.temperature || 0);
      const sounds = samples.map((s) => s.sound || 0);
      const alarms = samples.filter((s) => s.alarm > 0).length;

      const stats = {
        vibration: {
          min: Math.min(...vibrations),
          max: Math.max(...vibrations),
          avg: vibrations.reduce((a, b) => a + b, 0) / vibrations.length,
        },
        temperature: {
          min: Math.min(...temperatures),
          max: Math.max(...temperatures),
          avg: temperatures.reduce((a, b) => a + b, 0) / temperatures.length,
        },
        sound: {
          min: Math.min(...sounds),
          max: Math.max(...sounds),
          avg: sounds.reduce((a, b) => a + b, 0) / sounds.length,
        },
        alarmCount: alarms,
        totalSamples: samples.length,
      };

      // Create HTML content for PDF
      const htmlContent = `
        <!DOCTYPE html>
        <html>
        <head>
          <title>Sensor Report</title>
          <style>
            body { font-family: Arial, sans-serif; margin: 40px; }
            h1 { color: #333; text-align: center; }
            h2 { color: #666; border-bottom: 2px solid #666; padding-bottom: 5px; }
            .stats { margin: 20px 0; }
            .stat-item { margin: 10px 0; }
            .stat-label { font-weight: bold; }
          </style>
        </head>
        <body>
          <h1>Industrial Machine Sensor Report</h1>
          <p style="text-align: center;">Machine ID: ${machineId}</p>
          <p style="text-align: center;">Date Range: ${startDate} to ${endDate}</p>
          <h2>Summary Statistics</h2>
          <div class="stats">
            <p><span class="stat-label">Total Samples:</span> ${stats.totalSamples}</p>
            <h3>Vibration (g)</h3>
            <p>Minimum: ${stats.vibration.min.toFixed(4)}</p>
            <p>Maximum: ${stats.vibration.max.toFixed(4)}</p>
            <p>Average: ${stats.vibration.avg.toFixed(4)}</p>
            <h3>Temperature (°C)</h3>
            <p>Minimum: ${stats.temperature.min.toFixed(2)}</p>
            <p>Maximum: ${stats.temperature.max.toFixed(2)}</p>
            <p>Average: ${stats.temperature.avg.toFixed(2)}</p>
            <h3>Sound Level</h3>
            <p>Minimum: ${stats.sound.min.toFixed(0)}</p>
            <p>Maximum: ${stats.sound.max.toFixed(0)}</p>
            <p>Average: ${stats.sound.avg.toFixed(2)}</p>
            <p><span class="stat-label">Alarm Events:</span> ${stats.alarmCount}</p>
          </div>
          <p style="text-align: center; margin-top: 40px; color: #999;">
            Report Generated: ${new Date().toLocaleString()}
          </p>
        </body>
        </html>
      `;

      // Use browser's print to PDF functionality
      const printWindow = window.open('', '_blank');
      if (printWindow) {
        printWindow.document.write(htmlContent);
        printWindow.document.close();
        printWindow.print();
      } else {
        alert('Please allow pop-ups to generate PDF report.');
      }
    } catch (error) {
      console.error('PDF export error:', error);
      alert('Export failed. Please check console for details.');
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="bg-gray-800 rounded-lg p-6 shadow-xl">
      <h2 className="text-2xl font-semibold text-white mb-4">Data Export</h2>
      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-gray-300 text-sm mb-2">Start Date</label>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="w-full px-4 py-2 bg-gray-700 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div>
            <label className="block text-gray-300 text-sm mb-2">End Date</label>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="w-full px-4 py-2 bg-gray-700 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>
        <div className="flex gap-4">
          <button
            onClick={handleCSVExport}
            disabled={isExporting}
            className="px-6 py-3 bg-green-600 text-white rounded-lg font-medium hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {isExporting ? 'Exporting...' : 'Export CSV'}
          </button>
          <button
            onClick={handlePDFExport}
            disabled={isExporting}
            className="px-6 py-3 bg-red-600 text-white rounded-lg font-medium hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {isExporting ? 'Exporting...' : 'Export PDF Report'}
          </button>
        </div>
      </div>
    </div>
  );
}
