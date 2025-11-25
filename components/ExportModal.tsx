'use client'

import { useState } from 'react';
import { format, subDays } from 'date-fns';
import { db } from '@/lib/firebase';
import { collection, query, where, getDocs, Timestamp, orderBy } from 'firebase/firestore';
import { SensorData } from '@/app/page';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

interface ExportModalProps {
  isOpen: boolean;
  onClose: () => void;
  machineId: string;
  serialData?: SensorData[]; // Optional serial data
}

export default function ExportModal({ isOpen, onClose, machineId, serialData }: ExportModalProps) {
  const [startDate, setStartDate] = useState(format(subDays(new Date(), 7), 'yyyy-MM-dd'));
  const [endDate, setEndDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [exportType, setExportType] = useState<'csv' | 'pdf'>('csv');
  const [isExporting, setIsExporting] = useState(false);
  const [previewData, setPreviewData] = useState<any[]>([]);
  const [showPreview, setShowPreview] = useState(false);
  const [useSerialData, setUseSerialData] = useState(false);

  // Get data based on source (serial or Firebase)
  const getData = async () => {
    // If using serial data and it's available, filter by date
    if (useSerialData && serialData && serialData.length > 0) {
      const start = new Date(startDate);
      start.setHours(0, 0, 0, 0);
      const end = new Date(endDate);
      end.setHours(23, 59, 59, 999);

      return serialData.filter((sample) => {
        const timestamp = sample.timestamp ? new Date(sample.timestamp) : new Date();
        return timestamp >= start && timestamp <= end;
      }).map((sample) => ({
        timestamp: sample.timestamp ? new Date(sample.timestamp).toISOString() : new Date().toISOString(),
        vibration: Math.sqrt((sample.ax_g || 0) ** 2 + (sample.ay_g || 0) ** 2 + (sample.az_g || 0) ** 2),
        temperature: sample.temperature || 0,
        sound: sample.sound || 0,
        ax_g: sample.ax_g || 0,
        ay_g: sample.ay_g || 0,
        az_g: sample.az_g || 0,
        humidity: sample.humidity || 0,
      }));
    }

    // Otherwise, fetch from Firebase
    if (!db) {
      throw new Error('Firebase not configured');
    }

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
      const timestamp = data.timestamp?.toDate() || new Date();
      samples.push({
        timestamp: timestamp.toISOString(),
        vibration: Math.sqrt((data.ax_g || 0) ** 2 + (data.ay_g || 0) ** 2 + (data.az_g || 0) ** 2),
        temperature: data.temperature || 0,
        sound: data.sound || 0,
        ax_g: data.ax_g || 0,
        ay_g: data.ay_g || 0,
        az_g: data.az_g || 0,
        humidity: data.humidity || 0,
      });
    });

    return samples;
  };

  const handlePreview = async () => {
    setIsExporting(true);
    try {
      const samples = await getData();
      setPreviewData(samples.slice(0, 10)); // Show first 10 rows as preview
      setShowPreview(true);
    } catch (error) {
      console.error('Preview error:', error);
      alert('Failed to load preview data');
    } finally {
      setIsExporting(false);
    }
  };

  const handleCSVExport = async () => {
    setIsExporting(true);
    try {
      const samples = await getData();

      if (samples.length === 0) {
        alert('No data found for the selected date range.');
        setIsExporting(false);
        return;
      }

      // Enhanced CSV with complete table
      const csvRows: string[] = [];
      
      // CSV Header with all columns
      csvRows.push('Timestamp,Date,Time,Vibration (g),Temperature (°C),Humidity (%),Sound Level,AX (g),AY (g),AZ (g)');

      samples.forEach((s) => {
        const date = new Date(s.timestamp);
        const dateStr = date.toLocaleDateString('en-US');
        const timeStr = date.toLocaleTimeString('en-US');
        
        csvRows.push(
          `${s.timestamp},${dateStr},${timeStr},${s.vibration.toFixed(4)},${s.temperature.toFixed(2)},${(s.humidity || 0).toFixed(2)},${s.sound},${s.ax_g.toFixed(4)},${s.ay_g.toFixed(4)},${s.az_g.toFixed(4)}`
        );
      });

      const csvContent = csvRows.join('\n');
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `sensor_data_${machineId}_${startDate}_${endDate}.csv`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);

      onClose();
      alert('CSV export completed successfully!');
    } catch (error) {
      console.error('CSV export error:', error);
      alert('Export failed. Please check console for details.');
    } finally {
      setIsExporting(false);
    }
  };

  const handlePDFExport = async () => {
    setIsExporting(true);
    try {
      const samples = await getData();

      if (samples.length === 0) {
        alert('No data found for the selected date range.');
        setIsExporting(false);
        return;
      }

      // Calculate statistics
      const vibrations = samples.map((s) => s.vibration);
      const temperatures = samples.map((s) => s.temperature);
      const sounds = samples.map((s) => s.sound);
      const humidities = samples.map((s) => s.humidity || 0);

      const stats = {
        totalSamples: samples.length,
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
        humidity: {
          min: Math.min(...humidities),
          max: Math.max(...humidities),
          avg: humidities.reduce((a, b) => a + b, 0) / humidities.length,
        },
      };

      // Create a temporary container for charts
      const chartContainer = document.createElement('div');
      chartContainer.style.position = 'absolute';
      chartContainer.style.left = '-9999px';
      chartContainer.style.width = '800px';
      chartContainer.style.height = '600px';
      chartContainer.style.background = '#ffffff';
      document.body.appendChild(chartContainer);

      // Create HTML content with charts
      const htmlContent = `
        <!DOCTYPE html>
        <html>
        <head>
          <title>Industrial Sensor Report</title>
          <script src="https://cdn.jsdelivr.net/npm/chart.js@4.4.0/dist/chart.umd.min.js"></script>
          <style>
            * { margin: 0; padding: 0; box-sizing: border-box; }
            body { 
              font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; 
              background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
              padding: 40px;
              color: #333;
            }
            .report-container {
              background: white;
              border-radius: 20px;
              padding: 40px;
              box-shadow: 0 20px 60px rgba(0,0,0,0.3);
              max-width: 1200px;
              margin: 0 auto;
            }
            .header {
              text-align: center;
              margin-bottom: 40px;
              padding-bottom: 30px;
              border-bottom: 3px solid #667eea;
            }
            .header h1 {
              font-size: 36px;
              color: #667eea;
              margin-bottom: 10px;
              font-weight: 700;
            }
            .header p {
              color: #666;
              font-size: 16px;
            }
            .stats-grid {
              display: grid;
              grid-template-columns: repeat(4, 1fr);
              gap: 20px;
              margin: 30px 0;
            }
            .stat-card {
              background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
              color: white;
              padding: 20px;
              border-radius: 15px;
              text-align: center;
              box-shadow: 0 10px 30px rgba(102, 126, 234, 0.3);
            }
            .stat-card h3 {
              font-size: 14px;
              opacity: 0.9;
              margin-bottom: 10px;
              text-transform: uppercase;
              letter-spacing: 1px;
            }
            .stat-card .value {
              font-size: 28px;
              font-weight: bold;
            }
            .stat-card .label {
              font-size: 12px;
              opacity: 0.8;
              margin-top: 5px;
            }
            .chart-section {
              margin: 40px 0;
              background: #f8f9fa;
              padding: 30px;
              border-radius: 15px;
              box-shadow: 0 5px 15px rgba(0,0,0,0.1);
            }
            .chart-section h2 {
              color: #667eea;
              margin-bottom: 20px;
              font-size: 24px;
              border-left: 4px solid #667eea;
              padding-left: 15px;
            }
            .chart-container {
              position: relative;
              height: 300px;
              margin: 20px 0;
            }
            .data-table {
              margin: 40px 0;
              overflow-x: auto;
            }
            .data-table h2 {
              color: #667eea;
              margin-bottom: 20px;
              font-size: 24px;
              border-left: 4px solid #667eea;
              padding-left: 15px;
            }
            table {
              width: 100%;
              border-collapse: collapse;
              background: white;
              border-radius: 10px;
              overflow: hidden;
              box-shadow: 0 5px 15px rgba(0,0,0,0.1);
            }
            th {
              background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
              color: white;
              padding: 15px;
              text-align: left;
              font-weight: 600;
              text-transform: uppercase;
              font-size: 12px;
              letter-spacing: 0.5px;
            }
            td {
              padding: 12px 15px;
              border-bottom: 1px solid #eee;
            }
            tr:nth-child(even) {
              background: #f8f9fa;
            }
            tr:hover {
              background: #e9ecef;
            }
            .footer {
              text-align: center;
              margin-top: 40px;
              padding-top: 30px;
              border-top: 2px solid #eee;
              color: #999;
              font-size: 14px;
            }
          </style>
        </head>
        <body>
          <div class="report-container">
            <div class="header">
              <h1>📊 Industrial Sensor Data Report</h1>
              <p>Machine ID: ${machineId} | Date Range: ${startDate} to ${endDate}</p>
              <p style="margin-top: 10px; color: #999;">Generated: ${new Date().toLocaleString()}</p>
            </div>

            <div class="stats-grid">
              <div class="stat-card">
                <h3>Total Samples</h3>
                <div class="value">${stats.totalSamples}</div>
              </div>
              <div class="stat-card">
                <h3>Vibration Avg</h3>
                <div class="value">${stats.vibration.avg.toFixed(3)}</div>
                <div class="label">g</div>
              </div>
              <div class="stat-card">
                <h3>Temperature Avg</h3>
                <div class="value">${stats.temperature.avg.toFixed(1)}</div>
                <div class="label">°C</div>
              </div>
              <div class="stat-card">
                <h3>Sound Avg</h3>
                <div class="value">${stats.sound.avg.toFixed(0)}</div>
                <div class="label">units</div>
              </div>
            </div>

            <div class="chart-section">
              <h2>📈 Vibration Over Time</h2>
              <div class="chart-container">
                <canvas id="vibrationChart"></canvas>
              </div>
            </div>

            <div class="chart-section">
              <h2>🌡️ Temperature Over Time</h2>
              <div class="chart-container">
                <canvas id="temperatureChart"></canvas>
              </div>
            </div>

            <div class="chart-section">
              <h2>🔊 Sound Level Over Time</h2>
              <div class="chart-container">
                <canvas id="soundChart"></canvas>
              </div>
            </div>

            <div class="data-table">
              <h2>📋 Sample Data (First 50 rows)</h2>
              <table>
                <thead>
                  <tr>
                    <th>Timestamp</th>
                    <th>Vibration (g)</th>
                    <th>Temperature (°C)</th>
                    <th>Humidity (%)</th>
                    <th>Sound</th>
                  </tr>
                </thead>
                <tbody>
                  ${samples.slice(0, 50).map((s) => {
                    const date = new Date(s.timestamp);
                    return `
                      <tr>
                        <td>${date.toLocaleString()}</td>
                        <td>${s.vibration.toFixed(4)}</td>
                        <td>${s.temperature.toFixed(2)}</td>
                        <td>${(s.humidity || 0).toFixed(2)}</td>
                        <td>${s.sound}</td>
                      </tr>
                    `;
                  }).join('')}
                </tbody>
              </table>
            </div>

            <div class="footer">
              <p>Report generated by Industrial Machine Vibration & Environment Logger</p>
              <p>Total samples analyzed: ${stats.totalSamples}</p>
            </div>
          </div>

          <script>
            const samples = ${JSON.stringify(samples)};
            const timestamps = samples.map(s => new Date(s.timestamp).toLocaleString());
            
            // Vibration Chart
            new Chart(document.getElementById('vibrationChart'), {
              type: 'line',
              data: {
                labels: timestamps,
                datasets: [{
                  label: 'Vibration (g)',
                  data: samples.map(s => s.vibration),
                  borderColor: 'rgb(102, 126, 234)',
                  backgroundColor: 'rgba(102, 126, 234, 0.1)',
                  tension: 0.4,
                  fill: true
                }]
              },
              options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                  legend: { display: true, position: 'top' }
                },
                scales: {
                  y: { beginAtZero: true }
                }
              }
            });

            // Temperature Chart
            new Chart(document.getElementById('temperatureChart'), {
              type: 'line',
              data: {
                labels: timestamps,
                datasets: [{
                  label: 'Temperature (°C)',
                  data: samples.map(s => s.temperature),
                  borderColor: 'rgb(220, 38, 127)',
                  backgroundColor: 'rgba(220, 38, 127, 0.1)',
                  tension: 0.4,
                  fill: true
                }]
              },
              options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                  legend: { display: true, position: 'top' }
                },
                scales: {
                  y: { beginAtZero: true }
                }
              }
            });

            // Sound Chart
            new Chart(document.getElementById('soundChart'), {
              type: 'line',
              data: {
                labels: timestamps,
                datasets: [{
                  label: 'Sound Level',
                  data: samples.map(s => s.sound),
                  borderColor: 'rgb(139, 92, 246)',
                  backgroundColor: 'rgba(139, 92, 246, 0.1)',
                  tension: 0.4,
                  fill: true
                }]
              },
              options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                  legend: { display: true, position: 'top' }
                },
                scales: {
                  y: { beginAtZero: true }
                }
              }
            });

            // Wait for charts to render, then convert to PDF
            setTimeout(() => {
              window.print();
            }, 2000);
          </script>
        </body>
        </html>
      `;

      // Use browser's print to PDF functionality
      const printWindow = window.open('', '_blank');
      if (printWindow) {
        printWindow.document.write(htmlContent);
        printWindow.document.close();
        // Wait a bit for charts to render before printing
        setTimeout(() => {
          printWindow.print();
        }, 2000);
      } else {
        alert('Please allow pop-ups to generate PDF report.');
      }

      document.body.removeChild(chartContainer);
      onClose();
      alert('PDF export initiated! Please use the browser print dialog to save as PDF.');
    } catch (error) {
      console.error('PDF export error:', error);
      alert('Export failed. Please check console for details.');
    } finally {
      setIsExporting(false);
    }
  };

  const handleExport = async () => {
    if (exportType === 'csv') {
      await handleCSVExport();
    } else {
      await handlePDFExport();
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-gradient-to-br from-gray-800 to-gray-900 rounded-lg shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto border border-gray-700">
        <div className="p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-3xl font-bold text-white flex items-center gap-2">
              <svg className="w-8 h-8 text-cyan-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                {/* Industrial Machine Monitoring Icon */}
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 3v2m6-2v2M9 19v2m6-2v2M5 9H3m2 6H3m18-6h-2m2 6h-2M7 19h10a2 2 0 002-2V7a2 2 0 00-2-2H7a2 2 0 00-2 2v10a2 2 0 002 2zM9 9h6v6H9V9z" />
                {/* Vibration waves */}
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 12h2m14 0h2M6 12c0 1.5 1.5 2 3 2s3-.5 3-2m0 0c0 1.5 1.5 2 3 2s3-.5 3-2" opacity="0.6" />
              </svg>
              Data Export
            </h2>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-white transition-colors"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          <div className="space-y-6">
            {/* Data Source Selection */}
            {serialData && serialData.length > 0 && (
              <div>
                <label className="block text-gray-300 text-sm mb-2 font-medium">Data Source</label>
                <div className="flex gap-4">
                  <button
                    onClick={() => setUseSerialData(false)}
                    className={`flex-1 px-4 py-3 rounded-lg font-medium transition-all ${
                      !useSerialData
                        ? 'bg-blue-600 text-white shadow-lg'
                        : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                    }`}
                  >
                    Firebase Data
                  </button>
                  <button
                    onClick={() => setUseSerialData(true)}
                    className={`flex-1 px-4 py-3 rounded-lg font-medium transition-all ${
                      useSerialData
                        ? 'bg-cyan-600 text-white shadow-lg'
                        : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                    }`}
                  >
                    Serial Data ({serialData.length} samples)
                  </button>
                </div>
              </div>
            )}

            {/* Date Range Selection */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-gray-300 text-sm mb-2 font-medium">Start Date</label>
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="w-full px-4 py-3 bg-gray-700 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 border border-gray-600"
                />
              </div>
              <div>
                <label className="block text-gray-300 text-sm mb-2 font-medium">End Date</label>
                <input
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="w-full px-4 py-3 bg-gray-700 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 border border-gray-600"
                />
              </div>
            </div>

            {/* Export Type Selection */}
            <div>
              <label className="block text-gray-300 text-sm mb-2 font-medium">Export Format</label>
              <div className="flex gap-4">
                <button
                  onClick={() => setExportType('csv')}
                  className={`flex-1 px-6 py-4 rounded-lg font-medium transition-all ${
                    exportType === 'csv'
                      ? 'bg-green-600 text-white shadow-lg'
                      : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                  }`}
                >
                  <div className="flex items-center justify-center gap-2">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                    Export as CSV
                  </div>
                </button>
                <button
                  onClick={() => setExportType('pdf')}
                  className={`flex-1 px-6 py-4 rounded-lg font-medium transition-all ${
                    exportType === 'pdf'
                      ? 'bg-red-600 text-white shadow-lg'
                      : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                  }`}
                >
                  <div className="flex items-center justify-center gap-2">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
                    </svg>
                    Export as PDF
                  </div>
                </button>
              </div>
            </div>

            {/* Preview Section */}
            {showPreview && previewData.length > 0 && (
              <div className="bg-gray-900/50 rounded-lg p-4 border border-gray-700">
                <h3 className="text-lg font-semibold text-white mb-3">Preview (First 10 rows)</h3>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="bg-gray-800">
                        <th className="px-3 py-2 text-left text-gray-300">Timestamp</th>
                        <th className="px-3 py-2 text-left text-gray-300">Vibration</th>
                        <th className="px-3 py-2 text-left text-gray-300">Temperature</th>
                        <th className="px-3 py-2 text-left text-gray-300">Sound</th>
                      </tr>
                    </thead>
                    <tbody>
                      {previewData.map((row, idx) => (
                        <tr key={idx} className="border-t border-gray-700">
                          <td className="px-3 py-2 text-gray-400">{new Date(row.timestamp).toLocaleString()}</td>
                          <td className="px-3 py-2 text-white">{row.vibration.toFixed(2)}</td>
                          <td className="px-3 py-2 text-white">{row.temperature.toFixed(1)}</td>
                          <td className="px-3 py-2 text-white">{row.sound}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex gap-4">
              <button
                onClick={handlePreview}
                disabled={isExporting}
                className="flex-1 px-6 py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
              >
                {isExporting ? 'Loading...' : 'Preview Data'}
              </button>
              <button
                onClick={handleExport}
                disabled={isExporting}
                className="flex-1 px-6 py-3 bg-gradient-to-r from-green-600 to-emerald-600 text-white rounded-lg font-semibold hover:from-green-700 hover:to-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg"
              >
                {isExporting ? 'Exporting...' : `Export ${exportType.toUpperCase()}`}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
