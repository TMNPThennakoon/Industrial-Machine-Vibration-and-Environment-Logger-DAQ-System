'use client'

// Hero Section Illustration
export function HeroIllustration() {
  return (
    <svg width="400" height="300" viewBox="0 0 400 300" className="w-full h-auto opacity-20">
      <defs>
        <linearGradient id="heroGradient1" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" style={{ stopColor: '#3b82f6', stopOpacity: 1 }} />
          <stop offset="100%" style={{ stopColor: '#8b5cf6', stopOpacity: 1 }} />
        </linearGradient>
        <linearGradient id="heroGradient2" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" style={{ stopColor: '#22c55e', stopOpacity: 1 }} />
          <stop offset="100%" style={{ stopColor: '#3b82f6', stopOpacity: 1 }} />
        </linearGradient>
      </defs>
      
      {/* Machine/Factory Building */}
      <rect x="50" y="100" width="120" height="140" fill="url(#heroGradient1)" rx="5" opacity="0.3" />
      <rect x="70" y="120" width="80" height="60" fill="url(#heroGradient1)" rx="3" opacity="0.5" />
      <circle cx="110" cy="150" r="15" fill="#fbbf24" />
      
      {/* Sensors */}
      <circle cx="100" cy="200" r="8" fill="url(#heroGradient2)" />
      <circle cx="130" cy="200" r="8" fill="url(#heroGradient2)" />
      <circle cx="160" cy="200" r="8" fill="url(#heroGradient2)" />
      
      {/* Data Waves */}
      <path d="M 200 180 Q 230 160, 260 180 T 320 180" stroke="url(#heroGradient2)" strokeWidth="3" fill="none" opacity="0.6" />
      <path d="M 200 200 Q 230 180, 260 200 T 320 200" stroke="url(#heroGradient2)" strokeWidth="3" fill="none" opacity="0.4" />
      <path d="M 200 220 Q 230 200, 260 220 T 320 220" stroke="url(#heroGradient2)" strokeWidth="3" fill="none" opacity="0.3" />
      
      {/* Cloud/Server */}
      <ellipse cx="280" cy="140" rx="25" ry="15" fill="url(#heroGradient1)" opacity="0.4" />
      <ellipse cx="295" cy="135" rx="20" ry="12" fill="url(#heroGradient1)" opacity="0.4" />
      <ellipse cx="310" cy="140" rx="15" ry="10" fill="url(#heroGradient1)" opacity="0.4" />
      
      {/* Connection Lines */}
      <line x1="170" y1="200" x2="250" y2="140" stroke="url(#heroGradient2)" strokeWidth="2" strokeDasharray="5,5" opacity="0.5" />
    </svg>
  );
}

// Sensor Icon
export function SensorIcon({ className = "w-6 h-6" }: { className?: string }) {
  return (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 3v2m6-2v2M9 19v2m6-2v2M5 9H3m2 6H3m18-6h-2m2 6h-2M7 19h10a2 2 0 002-2V7a2 2 0 00-2-2H7a2 2 0 00-2 2v10a2 2 0 002 2zM9 9h6v6H9V9z" />
    </svg>
  );
}

// Data Flow Icon
export function DataFlowIcon({ className = "w-6 h-6" }: { className?: string }) {
  return (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
    </svg>
  );
}

// Monitoring Icon
export function MonitoringIcon({ className = "w-6 h-6" }: { className?: string }) {
  return (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
    </svg>
  );
}

// Dashboard Background Pattern
export function DashboardPattern() {
  return (
    <svg width="100%" height="100%" className="absolute inset-0 opacity-5">
      <defs>
        <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
          <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#3b82f6" strokeWidth="1"/>
        </pattern>
        <linearGradient id="patternGradient" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" style={{ stopColor: '#3b82f6', stopOpacity: 0.1 }} />
          <stop offset="100%" style={{ stopColor: '#8b5cf6', stopOpacity: 0.1 }} />
        </linearGradient>
      </defs>
      <rect width="100%" height="100%" fill="url(#grid)" />
    </svg>
  );
}

// Connection Visual
export function ConnectionVisual({ isConnected }: { isConnected: boolean }) {
  return (
    <svg width="200" height="100" viewBox="0 0 200 100" className="w-full h-auto">
      <defs>
        <linearGradient id="connectionGrad" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" style={{ stopColor: isConnected ? '#22c55e' : '#ef4444', stopOpacity: 1 }} />
          <stop offset="100%" style={{ stopColor: isConnected ? '#3b82f6' : '#9ca3af', stopOpacity: 1 }} />
        </linearGradient>
      </defs>
      
      {/* Device 1 */}
      <rect x="10" y="40" width="30" height="20" rx="3" fill="url(#connectionGrad)" opacity="0.7" />
      <circle cx="25" cy="50" r="3" fill={isConnected ? '#22c55e' : '#ef4444'} className={isConnected ? 'animate-pulse' : ''} />
      
      {/* Connection Line */}
      <line x1="40" y1="50" x2="160" y2="50" stroke="url(#connectionGrad)" strokeWidth="3" strokeDasharray={isConnected ? "0" : "5,5"} />
      
      {/* Data Packets */}
      {isConnected && (
        <>
          <circle cx="70" cy="50" r="4" fill="#3b82f6" className="animate-pulse" style={{ animationDelay: '0s' }} />
          <circle cx="100" cy="50" r="4" fill="#3b82f6" className="animate-pulse" style={{ animationDelay: '0.2s' }} />
          <circle cx="130" cy="50" r="4" fill="#3b82f6" className="animate-pulse" style={{ animationDelay: '0.4s' }} />
        </>
      )}
      
      {/* Device 2 */}
      <rect x="160" y="40" width="30" height="20" rx="3" fill="url(#connectionGrad)" opacity="0.7" />
      <circle cx="175" cy="50" r="3" fill={isConnected ? '#22c55e' : '#ef4444'} className={isConnected ? 'animate-pulse' : ''} />
    </svg>
  );
}

// Gauge Decoration
export function GaugeDecoration() {
  return (
    <svg width="100%" height="100%" className="absolute inset-0 pointer-events-none opacity-10">
      <defs>
        <radialGradient id="gaugeGrad">
          <stop offset="0%" style={{ stopColor: '#3b82f6', stopOpacity: 0.3 }} />
          <stop offset="100%" style={{ stopColor: '#3b82f6', stopOpacity: 0 }} />
        </radialGradient>
      </defs>
      <circle cx="50%" cy="50%" r="40%" fill="url(#gaugeGrad)" />
    </svg>
  );
}

// Actuator Icon
export function ActuatorIcon({ className = "w-6 h-6" }: { className?: string }) {
  return (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4" />
    </svg>
  );
}

// Real-time Data Icon
export function RealTimeIcon({ className = "w-6 h-6" }: { className?: string }) {
  return (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
    </svg>
  );
}




