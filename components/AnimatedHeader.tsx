'use client'

import { useEffect, useState } from 'react';

export function AnimatedHeaderIcon() {
  const [rotation, setRotation] = useState(0);
  const [vibration, setVibration] = useState(0);

  useEffect(() => {
    const rotationInterval = setInterval(() => {
      setRotation((prev) => (prev + 1.5) % 360);
    }, 30);
    
    // Simulate vibration effect
    const vibrationInterval = setInterval(() => {
      setVibration(Math.sin(Date.now() / 200) * 2);
    }, 50);
    
    return () => {
      clearInterval(rotationInterval);
      clearInterval(vibrationInterval);
    };
  }, []);

  return (
    <div className="relative w-24 h-24 mx-auto">
      {/* Outer rotating ring with data pulses */}
      <svg width="96" height="96" viewBox="0 0 96 96" className="absolute inset-0">
        {/* Rotating dashed ring */}
        <circle
          cx="48"
          cy="48"
          r="42"
          fill="none"
          stroke="url(#ringGradient)"
          strokeWidth="2"
          strokeDasharray="3 3"
          style={{
            transform: `rotate(${rotation}deg)`,
            transformOrigin: '48px 48px',
          }}
        />
        
        {/* Pulsing outer ring */}
        <circle
          cx="48"
          cy="48"
          r="44"
          fill="none"
          stroke="url(#pulseGradient)"
          strokeWidth="1"
          opacity="0.6"
          style={{
            transform: `rotate(${-rotation}deg)`,
            transformOrigin: '48px 48px',
          }}
        >
          <animate attributeName="r" values="44;46;44" dur="2s" repeatCount="indefinite" />
        </circle>
        
        <defs>
          <linearGradient id="ringGradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" style={{ stopColor: '#3b82f6', stopOpacity: 1 }} />
            <stop offset="50%" style={{ stopColor: '#8b5cf6', stopOpacity: 1 }} />
            <stop offset="100%" style={{ stopColor: '#ec4899', stopOpacity: 1 }} />
          </linearGradient>
          <linearGradient id="pulseGradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" style={{ stopColor: '#22c55e', stopOpacity: 0.8 }} />
            <stop offset="100%" style={{ stopColor: '#3b82f6', stopOpacity: 0.8 }} />
          </linearGradient>
        </defs>
      </svg>

      {/* Vibration sensor core with shake effect */}
      <div 
        className="absolute inset-0 flex items-center justify-center"
        style={{
          transform: `translate(${vibration * 0.5}px, ${vibration * 0.5}px)`,
        }}
      >
        <div className="w-20 h-20 rounded-full bg-gradient-to-br from-blue-500 via-purple-500 to-pink-500 flex items-center justify-center shadow-2xl relative">
          {/* Inner pulse ring */}
          <div className="absolute inset-0 rounded-full border-2 border-white/30 animate-ping"></div>
          
          {/* Sensor icon */}
          <div className="relative z-10">
            <svg className="w-12 h-12 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9 3v2m6-2v2M9 19v2m6-2v2M5 9H3m2 6H3m18-6h-2m2 6h-2M7 19h10a2 2 0 002-2V7a2 2 0 00-2-2H7a2 2 0 00-2 2v10a2 2 0 002 2zM9 9h6v6H9V9z"
              />
            </svg>
          </div>
        </div>
      </div>

      {/* Floating data particles with motion */}
      {[...Array(8)].map((_, i) => {
        const angle = (i * Math.PI * 2) / 8;
        const radius = 38;
        return (
          <div
            key={i}
            className="absolute w-2 h-2 rounded-full bg-blue-400"
            style={{
              left: `calc(50% + ${Math.cos(angle) * radius}px)`,
              top: `calc(50% + ${Math.sin(angle) * radius}px)`,
              transform: `translate(-50%, -50%)`,
              animation: `float ${2 + i * 0.2}s ease-in-out infinite`,
              animationDelay: `${i * 0.15}s`,
              boxShadow: '0 0 6px rgba(59, 130, 246, 0.8)',
            }}
          />
        );
      })}
    </div>
  );
}

export function IndustrialMachineIcon() {
  const [vibration, setVibration] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      // More realistic vibration pattern
      const time = Date.now() / 100;
      setVibration(Math.sin(time) * 2 + Math.cos(time * 1.5) * 1);
    }, 50);
    return () => clearInterval(interval);
  }, []);

  return (
    <svg width="200" height="150" viewBox="0 0 200 150" className="w-full h-auto">
      <defs>
        <linearGradient id="machineGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" style={{ stopColor: '#3b82f6', stopOpacity: 1 }} />
          <stop offset="100%" style={{ stopColor: '#8b5cf6', stopOpacity: 1 }} />
        </linearGradient>
        <linearGradient id="sensorGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" style={{ stopColor: '#22c55e', stopOpacity: 1 }} />
          <stop offset="100%" style={{ stopColor: '#3b82f6', stopOpacity: 1 }} />
        </linearGradient>
      </defs>

      {/* Machine Base */}
      <rect
        x="60"
        y="80"
        width="80"
        height="50"
        rx="5"
        fill="url(#machineGrad)"
        opacity="0.8"
        style={{ transform: `translateX(${vibration}px)` }}
      />

      {/* Machine Top */}
      <rect
        x="70"
        y="60"
        width="60"
        height="30"
        rx="3"
        fill="url(#machineGrad)"
        opacity="0.6"
        style={{ transform: `translateX(${vibration * 0.8}px)` }}
      />

      {/* Control Panel */}
      <circle cx="85" cy="95" r="4" fill="#fbbf24" opacity="0.9" />
      <circle cx="100" cy="95" r="4" fill="#fbbf24" opacity="0.9" />
      <circle cx="115" cy="95" r="4" fill="#fbbf24" opacity="0.9" />

      {/* Vibration Sensor */}
      <circle
        cx="80"
        cy="75"
        r="6"
        fill="url(#sensorGrad)"
        style={{
          animation: 'pulse 2s infinite',
          animationDelay: '0s',
        }}
      >
        <animate attributeName="r" values="6;8;6" dur="2s" repeatCount="indefinite" />
      </circle>

      {/* Temperature Sensor */}
      <circle
        cx="100"
        cy="75"
        r="6"
        fill="url(#sensorGrad)"
        style={{
          animation: 'pulse 2s infinite',
          animationDelay: '0.3s',
        }}
      >
        <animate attributeName="r" values="6;8;6" dur="2s" repeatCount="indefinite" />
      </circle>

      {/* Sound Sensor */}
      <circle
        cx="120"
        cy="75"
        r="6"
        fill="url(#sensorGrad)"
        style={{
          animation: 'pulse 2s infinite',
          animationDelay: '0.6s',
        }}
      >
        <animate attributeName="r" values="6;8;6" dur="2s" repeatCount="indefinite" />
      </circle>

      {/* Data Waves */}
      <path
        d="M 140 75 Q 155 65, 170 75 T 200 75"
        stroke="url(#sensorGrad)"
        strokeWidth="2"
        fill="none"
        opacity="0.6"
        style={{
          strokeDasharray: '5,5',
          animation: 'dashMove 3s linear infinite',
        }}
      />
      <path
        d="M 140 85 Q 155 75, 170 85 T 200 85"
        stroke="url(#sensorGrad)"
        strokeWidth="2"
        fill="none"
        opacity="0.4"
        style={{
          strokeDasharray: '5,5',
          animation: 'dashMove 3s linear infinite',
          animationDelay: '0.5s',
        }}
      />

      {/* Cloud/Server */}
      <g opacity="0.7">
        <ellipse cx="175" cy="50" rx="15" ry="10" fill="url(#machineGrad)" />
        <ellipse cx="185" cy="48" rx="12" ry="8" fill="url(#machineGrad)" />
        <ellipse cx="195" cy="50" rx="8" ry="6" fill="url(#machineGrad)" />
      </g>
    </svg>
  );
}

// Add CSS for animations
export const animatedHeaderStyles = `
  @keyframes dashMove {
    0% { stroke-dashoffset: 0; }
    100% { stroke-dashoffset: 20; }
  }
  
  @keyframes float {
    0%, 100% {
      transform: translate(-50%, -50%) scale(1);
      opacity: 0.8;
    }
    50% {
      transform: translate(-50%, -50%) scale(1.3) translateY(-5px);
      opacity: 1;
    }
  }
  
  @keyframes vibration {
    0%, 100% { transform: translateX(0); }
    25% { transform: translateX(-1px); }
    75% { transform: translateX(1px); }
  }
  
  @keyframes pulse-ring {
    0% {
      transform: scale(0.8);
      opacity: 1;
    }
    100% {
      transform: scale(1.4);
      opacity: 0;
    }
  }
`;
