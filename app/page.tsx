/**
 * Industrial Machine Vibration & Environment Logger - Main Dashboard Page
 * 
 * Developer: T.M.N.P.Thennakoont
 * License: MIT License
 * Repository: https://github.com/TMNPThennakoon/Industrial-Machine-Vibration-and-Environment-Logger-DAQ-System
 * Copyright (c) 2025 T.M.N.P.Thennakoont
 */

'use client'

import { useEffect, useState } from 'react';
import Dashboard from '@/components/Dashboard';
import ExportModal from '@/components/ExportModal';
import InstructionsPanel from '@/components/InstructionsPanel';
import { DashboardPattern } from '@/components/VectorIllustrations';
import { AnimatedHeaderIcon, IndustrialMachineIcon, animatedHeaderStyles } from '@/components/AnimatedHeader';
import { db } from '@/lib/firebase';
import { collection, onSnapshot, query, orderBy, limit } from 'firebase/firestore';

export interface SensorData {
  timestamp: number;
  vibration: number;
  temperature: number;
  sound: number;
  ax_g: number;
  ay_g: number;
  az_g: number;
  alarm: number;
  flame?: number; // Flame sensor: 0 = no flame, 1 = flame detected
}

export default function Home() {
  const [data, setData] = useState<SensorData[]>([]);
  const [latest, setLatest] = useState<SensorData | null>(null);
  const [machineId] = useState<string>('machine-001'); // Default machine ID
  const [isExportModalOpen, setIsExportModalOpen] = useState(false);
  const [isInstructionsOpen, setIsInstructionsOpen] = useState(false);
  const [serialData, setSerialData] = useState<SensorData[]>([]);

  useEffect(() => {
    if (!db) {
      console.warn('Firebase not initialized. Please configure Firebase in .env.local');
      return;
    }

    // Query latest 100 samples
    const q = query(
      collection(db, 'machines', machineId, 'samples'),
      orderBy('timestamp', 'desc'),
      limit(100)
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const samples: SensorData[] = [];
      snapshot.forEach((doc) => {
        samples.push(doc.data() as SensorData);
      });
      setData(samples.reverse()); // Reverse to show chronological order
      if (samples.length > 0) {
        setLatest(samples[samples.length - 1]);
      }
    }, (error) => {
      console.error('Firestore error:', error);
    });

    return () => unsubscribe();
  }, [machineId]);

  return (
    <main className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 relative overflow-hidden">
      <style>{animatedHeaderStyles}</style>
      <DashboardPattern />
      
      {/* Fixed Instructions Button - Top Right Corner */}
      <button
        onClick={() => setIsInstructionsOpen(true)}
        className="fixed top-6 right-6 z-50 w-14 h-14 bg-gradient-to-r from-blue-600 to-cyan-600 text-white rounded-full font-semibold hover:from-blue-700 hover:to-cyan-700 transition-all shadow-lg hover:shadow-xl flex items-center justify-center transform hover:scale-110 active:scale-95 group"
        title="Instructions"
        aria-label="Open Instructions"
      >
        <svg className="w-6 h-6 group-hover:rotate-12 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      </button>
      <div className="container mx-auto px-4 py-8 max-w-7xl relative z-10">
        {/* Header Section */}
        <div className="text-center mb-8 relative">
          {/* Animated Machine Illustration Background with enhanced vibrations */}
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-lg h-56 opacity-15 -z-10 pointer-events-none">
            <IndustrialMachineIcon />
          </div>
          
          {/* Floating data particles background */}
          <div className="absolute inset-0 overflow-hidden pointer-events-none">
            {[...Array(12)].map((_, i) => (
              <div
                key={i}
                className="absolute w-1 h-1 rounded-full bg-blue-400/40"
                style={{
                  left: `${Math.random() * 100}%`,
                  top: `${Math.random() * 100}%`,
                  animation: `float ${3 + Math.random() * 2}s ease-in-out infinite`,
                  animationDelay: `${Math.random() * 2}s`,
                }}
              />
            ))}
          </div>
          
          {/* Data flow lines */}
          <svg className="absolute inset-0 w-full h-full opacity-5 pointer-events-none" viewBox="0 0 100 100" preserveAspectRatio="none">
            <defs>
              <linearGradient id="dataFlow" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" style={{ stopColor: '#3b82f6', stopOpacity: 0.3 }} />
                <stop offset="100%" style={{ stopColor: '#8b5cf6', stopOpacity: 0.3 }} />
              </linearGradient>
            </defs>
            <path
              d="M 10 50 Q 30 30, 50 50 T 90 50"
              stroke="url(#dataFlow)"
              strokeWidth="0.5"
              fill="none"
              strokeDasharray="1 2"
              style={{
                animation: 'dashMove 4s linear infinite',
              }}
            />
            <path
              d="M 10 60 Q 30 40, 50 60 T 90 60"
              stroke="url(#dataFlow)"
              strokeWidth="0.5"
              fill="none"
              strokeDasharray="1 2"
              style={{
                animation: 'dashMove 4s linear infinite',
                animationDelay: '1s',
              }}
            />
          </svg>

          <div className="flex items-center justify-between mb-6 relative z-10">
            <div className="flex-1"></div>
            <div className="flex-1 flex flex-col items-center">
              {/* Animated Icon with enhanced vibration theme */}
              <div className="mb-6 flex items-center justify-center">
                <AnimatedHeaderIcon />
              </div>

              {/* Main Heading - Strictly 2 Lines Only */}
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold mb-4 leading-tight" style={{ lineHeight: '1.1' }}>
                <div className="bg-gradient-to-r from-purple-400 via-blue-400 to-cyan-400 bg-clip-text text-transparent whitespace-nowrap">
                  Industrial Machine Vibration &
                </div>
                <div className="bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400 bg-clip-text text-transparent whitespace-nowrap">
                  Environment Logger
                </div>
              </h1>

              {/* Subtitle */}
              <p className="text-gray-400 text-lg md:text-xl max-w-2xl">
                Real-time Monitoring of Vibration, Temperature & Sound Sensors
              </p>

              {/* Status Badges */}
              <div className="mt-6 flex items-center justify-center gap-6 text-sm">
                <div className="flex items-center gap-2 bg-gray-800/50 px-4 py-2 rounded-full border border-gray-700">
                  <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
                  <span className="text-gray-300">3 Sensors Active</span>
                </div>
                <div className="flex items-center gap-2 bg-gray-800/50 px-4 py-2 rounded-full border border-gray-700">
                  <div className="w-2 h-2 rounded-full bg-blue-500 animate-pulse"></div>
                  <span className="text-gray-300">Real-time Graphs</span>
                </div>
                <div className="flex items-center gap-2 bg-gray-800/50 px-4 py-2 rounded-full border border-gray-700">
                  <div className="w-2 h-2 rounded-full bg-purple-500 animate-pulse"></div>
                  <span className="text-gray-300">Actuator Control</span>
                </div>
              </div>
            </div>
            <div className="flex-1 flex justify-end">
              <button
                onClick={() => setIsExportModalOpen(true)}
                className="px-6 py-3 bg-gradient-to-r from-green-600 to-emerald-600 text-white rounded-lg font-semibold hover:from-green-700 hover:to-emerald-700 transition-all shadow-lg hover:shadow-xl flex items-center gap-2 transform hover:scale-105"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
                Data Export
              </button>
            </div>
          </div>
        </div>
        <Dashboard data={data} latest={latest} machineId={machineId} onSerialDataChange={setSerialData} />
      </div>
      
      {/* Export Modal */}
      <ExportModal
        isOpen={isExportModalOpen}
        onClose={() => setIsExportModalOpen(false)}
        machineId={machineId}
        serialData={serialData}
      />

      {/* Instructions Panel */}
      <InstructionsPanel
        isOpen={isInstructionsOpen}
        onClose={() => setIsInstructionsOpen(false)}
      />
    </main>
  );
}
