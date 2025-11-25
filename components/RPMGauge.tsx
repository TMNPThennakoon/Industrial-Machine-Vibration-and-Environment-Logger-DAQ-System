'use client'

import { useEffect, useRef, useState } from 'react';

interface RPMGaugeProps {
  label: string;
  value: number;
  min: number;
  max: number;
  unit: string;
  color: string;
  warningThreshold?: number;
  dangerThreshold?: number;
}

export default function RPMGauge({
  label,
  value,
  min,
  max,
  unit,
  color,
  warningThreshold,
  dangerThreshold,
}: RPMGaugeProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [animatedValue, setAnimatedValue] = useState(value);
  const animationRef = useRef<number>();

  // Smooth value animation
  useEffect(() => {
    if (animationRef.current) {
      cancelAnimationFrame(animationRef.current);
    }

    const animate = () => {
      setAnimatedValue((prev) => {
        const diff = value - prev;
        if (Math.abs(diff) < 0.01) return value;
        return prev + diff * 0.15;
      });
      animationRef.current = requestAnimationFrame(animate);
    };
    animate();

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [value]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = canvas.width;
    const height = canvas.height;
    const centerX = width / 2;
    const centerY = height / 2 + 20; // Offset for better visual balance
    const radius = Math.min(width, height) / 2 - 25;

    // Clear canvas
    ctx.clearRect(0, 0, width, height);

    // Full circular gauge (270 degrees - speedometer style)
    const startAngle = Math.PI * 0.75; // Start from bottom-left (225°)
    const endAngle = Math.PI * 0.25; // End at bottom-right (45°)
    const angleRange = Math.PI * 1.5; // 270 degrees
    const normalizedValue = Math.min(Math.max((animatedValue - min) / (max - min), 0), 1);
    const currentAngle = startAngle - normalizedValue * angleRange;

    // Draw gauge background circle
    ctx.beginPath();
    ctx.arc(centerX, centerY, radius + 15, 0, 2 * Math.PI);
    const bgGradient = ctx.createRadialGradient(centerX, centerY, 0, centerX, centerY, radius + 15);
    bgGradient.addColorStop(0, 'rgba(15, 23, 42, 0.95)');
    bgGradient.addColorStop(0.5, 'rgba(30, 41, 59, 0.9)');
    bgGradient.addColorStop(1, 'rgba(51, 65, 85, 0.85)');
    ctx.fillStyle = bgGradient;
    ctx.fill();
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.2)';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Draw colored zones on the gauge track
    if (warningThreshold && dangerThreshold) {
      const warningAngle = startAngle - ((warningThreshold - min) / (max - min)) * angleRange;
      const dangerAngle = startAngle - ((dangerThreshold - min) / (max - min)) * angleRange;

      // Normal zone - Green
      ctx.beginPath();
      ctx.arc(centerX, centerY, radius, startAngle, warningAngle);
      ctx.strokeStyle = '#10b981';
      ctx.lineWidth = 18;
      ctx.lineCap = 'round';
      ctx.shadowColor = 'rgba(16, 185, 129, 0.5)';
      ctx.shadowBlur = 8;
      ctx.stroke();
      ctx.shadowBlur = 0;

      // Warning zone - Orange/Yellow
      ctx.beginPath();
      ctx.arc(centerX, centerY, radius, warningAngle, dangerAngle);
      ctx.strokeStyle = '#f59e0b';
      ctx.lineWidth = 18;
      ctx.lineCap = 'round';
      ctx.shadowColor = 'rgba(245, 158, 11, 0.5)';
      ctx.shadowBlur = 8;
      ctx.stroke();
      ctx.shadowBlur = 0;

      // Danger zone - Red
      ctx.beginPath();
      ctx.arc(centerX, centerY, radius, dangerAngle, endAngle);
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 18;
      ctx.lineCap = 'round';
      ctx.shadowColor = 'rgba(239, 68, 68, 0.5)';
      ctx.shadowBlur = 8;
      ctx.stroke();
      ctx.shadowBlur = 0;
    } else {
      // Default single color arc
      ctx.beginPath();
      ctx.arc(centerX, centerY, radius, startAngle, endAngle);
      ctx.strokeStyle = color;
      ctx.lineWidth = 18;
      ctx.lineCap = 'round';
      ctx.shadowColor = color + '80';
      ctx.shadowBlur = 8;
      ctx.stroke();
      ctx.shadowBlur = 0;
    }

    // Draw tick marks
    const numTicks = 13;
    for (let i = 0; i <= numTicks; i++) {
      const tickAngle = startAngle - (i / numTicks) * angleRange;
      const isMajor = i % 3 === 0;
      const tickLength = isMajor ? 15 : 10;
      const tickStartX = centerX + Math.cos(tickAngle) * (radius - tickLength);
      const tickStartY = centerY + Math.sin(tickAngle) * (radius - tickLength);
      const tickEndX = centerX + Math.cos(tickAngle) * radius;
      const tickEndY = centerY + Math.sin(tickAngle) * radius;

      ctx.beginPath();
      ctx.moveTo(tickStartX, tickStartY);
      ctx.lineTo(tickEndX, tickEndY);
      ctx.strokeStyle = isMajor ? '#e2e8f0' : '#94a3b8';
      ctx.lineWidth = isMajor ? 2.5 : 1.5;
      ctx.lineCap = 'round';
      ctx.stroke();

      // Draw labels for major ticks
      if (isMajor) {
        const labelValue = min + (i / numTicks) * (max - min);
        let formattedLabel: string;
        
        if (max - min > 100) {
          formattedLabel = Math.round(labelValue).toString();
        } else if (max - min < 5) {
          formattedLabel = labelValue.toFixed(1);
        } else {
          formattedLabel = Math.round(labelValue).toString();
        }
        
        const labelX = centerX + Math.cos(tickAngle) * (radius + 25);
        const labelY = centerY + Math.sin(tickAngle) * (radius + 25);
        
        ctx.fillStyle = '#cbd5e1';
        ctx.font = 'bold 12px "Inter", "Segoe UI", system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(formattedLabel, labelX, labelY);
      }
    }

    // Draw center hub
    const hubGradient = ctx.createRadialGradient(centerX, centerY, 0, centerX, centerY, 15);
    hubGradient.addColorStop(0, '#1e293b');
    hubGradient.addColorStop(0.6, '#0f172a');
    hubGradient.addColorStop(1, '#020617');
    ctx.beginPath();
    ctx.arc(centerX, centerY, 15, 0, 2 * Math.PI);
    ctx.fillStyle = hubGradient;
    ctx.fill();
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 3;
    ctx.stroke();

    // Draw inner rim
    ctx.beginPath();
    ctx.arc(centerX, centerY, radius - 25, 0, 2 * Math.PI);
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.15)';
    ctx.lineWidth = 1;
    ctx.stroke();

    // Draw needle with shadow
    const needleLength = radius - 15;
    const needleEndX = centerX + Math.cos(currentAngle) * needleLength;
    const needleEndY = centerY + Math.sin(currentAngle) * needleLength;

    // Needle shadow
    ctx.beginPath();
    ctx.moveTo(centerX, centerY);
    ctx.lineTo(needleEndX + 2, needleEndY + 2);
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.4)';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.stroke();

    // Main needle
    const needleGradient = ctx.createLinearGradient(centerX, centerY, needleEndX, needleEndY);
    needleGradient.addColorStop(0, '#f1f5f9');
    needleGradient.addColorStop(0.5, '#e2e8f0');
    needleGradient.addColorStop(1, '#cbd5e1');
    ctx.beginPath();
    ctx.moveTo(centerX, centerY);
    ctx.lineTo(needleEndX, needleEndY);
    ctx.strokeStyle = needleGradient;
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.stroke();
    
    // Needle tip
    ctx.beginPath();
    ctx.arc(needleEndX, needleEndY, 5, 0, 2 * Math.PI);
    const tipGradient = ctx.createRadialGradient(needleEndX, needleEndY, 0, needleEndX, needleEndY, 5);
    tipGradient.addColorStop(0, '#ffffff');
    tipGradient.addColorStop(0.7, '#e2e8f0');
    tipGradient.addColorStop(1, '#94a3b8');
    ctx.fillStyle = tipGradient;
    ctx.fill();
    ctx.strokeStyle = '#64748b';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Draw value indicator arc (current value highlight)
    if (normalizedValue > 0) {
      ctx.beginPath();
      ctx.arc(centerX, centerY, radius, startAngle, currentAngle, true);
      const valueGradient = ctx.createLinearGradient(centerX - radius, centerY, centerX + radius, centerY);
      valueGradient.addColorStop(0, 'rgba(59, 130, 246, 0.3)');
      valueGradient.addColorStop(1, 'rgba(59, 130, 246, 0.1)');
      ctx.strokeStyle = valueGradient;
      ctx.lineWidth = 12;
      ctx.lineCap = 'round';
      ctx.stroke();
    }

  }, [animatedValue, min, max, color, warningThreshold, dangerThreshold, value]);

  const getStatusColor = () => {
    if (!warningThreshold || !dangerThreshold) return 'text-blue-400';
    if (animatedValue >= dangerThreshold) return 'text-red-400';
    if (animatedValue >= warningThreshold) return 'text-yellow-400';
    return 'text-green-400';
  };

  const getValueColor = () => {
    if (!warningThreshold || !dangerThreshold) return 'text-white';
    if (animatedValue >= dangerThreshold) return 'text-red-400';
    if (animatedValue >= warningThreshold) return 'text-yellow-400';
    return 'text-green-400';
  };

  const getGaugeTheme = () => {
    if (label.includes('Vibration')) {
      return {
        gradient: 'from-green-500/10 via-emerald-500/10 to-teal-500/10',
        border: 'border-green-500/30',
        glow: 'hover:shadow-green-500/20'
      };
    }
    if (label.includes('Temperature')) {
      return {
        gradient: 'from-blue-500/10 via-cyan-500/10 to-blue-600/10',
        border: 'border-blue-500/30',
        glow: 'hover:shadow-blue-500/20'
      };
    }
    return {
      gradient: 'from-purple-500/10 via-pink-500/10 to-purple-600/10',
      border: 'border-purple-500/30',
      glow: 'hover:shadow-purple-500/20'
    };
  };

  const theme = getGaugeTheme();

  return (
    <div className={`relative bg-gradient-to-br ${theme.gradient} backdrop-blur-sm rounded-3xl p-6 border-2 ${theme.border} shadow-2xl ${theme.glow} transition-all duration-300 group overflow-hidden`}>
      {/* Animated background glow */}
      <div className={`absolute inset-0 bg-gradient-to-br ${theme.gradient} opacity-0 group-hover:opacity-100 transition-opacity duration-500 rounded-3xl`} />
      
      {/* Decorative corner elements */}
      <div className="absolute top-0 left-0 w-20 h-20 bg-gradient-to-br from-white/5 to-transparent rounded-br-3xl" />
      <div className="absolute top-0 right-0 w-20 h-20 bg-gradient-to-bl from-white/5 to-transparent rounded-bl-3xl" />
      
      {/* Header */}
      <div className="relative z-10 mb-4">
        <h3 className={`text-base font-bold uppercase tracking-wide ${getStatusColor()} flex items-center justify-center gap-2`}>
          <div className={`w-2.5 h-2.5 rounded-full ${getStatusColor().replace('text-', 'bg-')} animate-pulse shadow-lg`} />
          <span className="font-mono">{label.split(' ')[0]}</span>
        </h3>
      </div>

      {/* Gauge Canvas */}
      <div className="relative z-10 flex justify-center mb-3">
        <canvas 
          ref={canvasRef} 
          width={320} 
          height={200} 
          className="w-full max-w-sm drop-shadow-2xl"
          style={{ filter: 'drop-shadow(0 8px 16px rgba(0, 0, 0, 0.3))' }}
        />
      </div>
        
      {/* Digital Readout */}
      <div className="relative z-10 text-center">
        <div className={`text-6xl font-black mb-2 transition-all duration-300 ${getValueColor()} tracking-tight`} style={{
          textShadow: '0 2px 8px rgba(0, 0, 0, 0.3)',
          fontFamily: '"Inter", "Segoe UI", system-ui, sans-serif'
        }}>
            {animatedValue < 0.1 ? '0.0' : animatedValue.toFixed(1)}
          </div>
        <div className="text-base text-slate-300 font-semibold uppercase tracking-wider">
          {unit}
        </div>
      </div>

      {/* Status bar */}
      <div className="absolute bottom-0 left-0 right-0 h-1.5 bg-gradient-to-r from-transparent via-slate-600/50 to-transparent" />
    </div>
  );
}
