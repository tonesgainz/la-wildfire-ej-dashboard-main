import React, { useState, useEffect } from 'react';
import { Flame, MapPin, BarChart3, Shield } from 'lucide-react';

const LoadingScreen: React.FC = () => {
  const [progress, setProgress] = useState(0);
  const [loadingText, setLoadingText] = useState('Initializing...');

  useEffect(() => {
    const stages = [
      { progress: 25, text: 'Loading geospatial data...' },
      { progress: 50, text: 'Processing fire locations...' },
      { progress: 75, text: 'Analyzing community risks...' },
      { progress: 100, text: 'Ready!' },
    ];

    stages.forEach((stage, index) => {
      setTimeout(() => {
        setProgress(stage.progress);
        setLoadingText(stage.text);
      }, (index + 1) * 350);
    });
  }, []);

  return (
    <div className="h-screen w-screen flex flex-col items-center justify-center bg-slate-950 text-slate-100 overflow-hidden relative">

      {/* Animated Background Particles */}
      <div className="absolute inset-0 overflow-hidden">
        {[...Array(20)].map((_, i) => (
          <div
            key={i}
            className="ember-particle absolute rounded-full"
            style={{
              left: `${Math.random() * 100}%`,
              animationDelay: `${Math.random() * 3}s`,
              animationDuration: `${3 + Math.random() * 2}s`,
            }}
          />
        ))}
      </div>

      {/* Radial Gradient Overlay */}
      <div className="absolute inset-0 bg-gradient-radial from-orange-500/10 via-transparent to-transparent" />

      {/* Main Content */}
      <div className="flex flex-col items-center gap-8 z-10">

        {/* Animated Fire Icon with Ring Effect */}
        <div className="relative">
          {/* Outer pulsing rings */}
          <div className="absolute inset-0 scale-150">
            <div className="fire-ring ring-1" />
            <div className="fire-ring ring-2" />
            <div className="fire-ring ring-3" />
          </div>

          {/* Glow effect */}
          <div className="absolute -inset-8 bg-gradient-to-t from-orange-600/40 via-orange-500/20 to-transparent rounded-full blur-2xl animate-fire-glow" />

          {/* Main icon container */}
          <div className="relative bg-gradient-to-br from-orange-500/30 to-red-600/30 p-8 rounded-full border-2 border-orange-500/60 shadow-lg shadow-orange-500/30">
            <Flame className="w-20 h-20 text-orange-400 animate-fire-flicker drop-shadow-lg" />
          </div>
        </div>

        {/* Title with gradient */}
        <div className="text-center animate-fade-in-up">
          <h1 className="text-3xl md:text-4xl font-bold tracking-tight mb-3">
            <span className="bg-gradient-to-r from-orange-400 via-orange-500 to-red-500 bg-clip-text text-transparent">
              LA Wildfire Analysis
            </span>
          </h1>
          <p className="text-sm text-slate-400 font-medium tracking-widest uppercase">
            Environmental Justice Impact Dashboard
          </p>
        </div>

        {/* Feature Icons Row */}
        <div className="flex items-center gap-6 mt-2">
          {[
            { Icon: MapPin, label: 'Maps', delay: '0s' },
            { Icon: BarChart3, label: 'Analytics', delay: '0.1s' },
            { Icon: Shield, label: 'Risk Data', delay: '0.2s' },
          ].map(({ Icon, label, delay }) => (
            <div
              key={label}
              className="flex flex-col items-center gap-2 animate-fade-in-up"
              style={{ animationDelay: delay }}
            >
              <div className="p-3 bg-slate-800/50 rounded-lg border border-slate-700/50 hover:border-orange-500/50 transition-colors">
                <Icon className="w-5 h-5 text-slate-400" />
              </div>
              <span className="text-[10px] text-slate-500 uppercase tracking-wider">{label}</span>
            </div>
          ))}
        </div>

        {/* Progress Bar */}
        <div className="w-80 mt-4">
          <div className="flex justify-between text-xs text-slate-500 mb-2">
            <span>{loadingText}</span>
            <span>{progress}%</span>
          </div>
          <div className="h-2 bg-slate-800 rounded-full overflow-hidden shadow-inner">
            <div
              className="h-full bg-gradient-to-r from-orange-600 via-orange-500 to-yellow-500 rounded-full transition-all duration-500 ease-out relative"
              style={{ width: `${progress}%` }}
            >
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent animate-shimmer" />
            </div>
          </div>
        </div>

        {/* Loading dots animation */}
        <div className="flex items-center gap-2 mt-2">
          <div className="loading-dot" style={{ animationDelay: '0s' }} />
          <div className="loading-dot" style={{ animationDelay: '0.2s' }} />
          <div className="loading-dot" style={{ animationDelay: '0.4s' }} />
        </div>
      </div>

      {/* Loading animation styles */}
      <style>{`
        @keyframes fire-flicker {
          0%, 100% { transform: scale(1) rotate(0deg); opacity: 1; }
          25% { transform: scale(1.05) rotate(-2deg); opacity: 0.9; }
          50% { transform: scale(0.98) rotate(1deg); opacity: 1; }
          75% { transform: scale(1.02) rotate(-1deg); opacity: 0.95; }
        }
        .animate-fire-flicker {
          animation: fire-flicker 0.5s ease-in-out infinite;
        }

        @keyframes fire-glow {
          0%, 100% { opacity: 0.6; transform: scale(1); }
          50% { opacity: 1; transform: scale(1.1); }
        }
        .animate-fire-glow {
          animation: fire-glow 2s ease-in-out infinite;
        }

        @keyframes ring-pulse {
          0% { transform: scale(1); opacity: 0.6; }
          100% { transform: scale(2); opacity: 0; }
        }
        .fire-ring {
          position: absolute;
          inset: 0;
          border: 2px solid rgba(249, 115, 22, 0.5);
          border-radius: 50%;
          animation: ring-pulse 2s ease-out infinite;
        }
        .ring-1 { animation-delay: 0s; }
        .ring-2 { animation-delay: 0.6s; }
        .ring-3 { animation-delay: 1.2s; }

        @keyframes ember-rise {
          0% {
            transform: translateY(100vh) scale(0);
            opacity: 0;
          }
          10% {
            opacity: 1;
          }
          90% {
            opacity: 0.8;
          }
          100% {
            transform: translateY(-20vh) scale(1);
            opacity: 0;
          }
        }
        .ember-particle {
          width: 4px;
          height: 4px;
          background: linear-gradient(to top, #f97316, #fbbf24);
          animation: ember-rise 4s ease-out infinite;
          box-shadow: 0 0 6px #f97316, 0 0 12px #f97316;
        }

        @keyframes fade-in-up {
          0% {
            opacity: 0;
            transform: translateY(20px);
          }
          100% {
            opacity: 1;
            transform: translateY(0);
          }
        }
        .animate-fade-in-up {
          animation: fade-in-up 0.6s ease-out forwards;
        }

        @keyframes shimmer {
          0% { transform: translateX(-100%); }
          100% { transform: translateX(100%); }
        }
        .animate-shimmer {
          animation: shimmer 1.5s ease-in-out infinite;
        }

        @keyframes dot-pulse {
          0%, 100% {
            transform: scale(1);
            background-color: rgb(100, 116, 139);
          }
          50% {
            transform: scale(1.5);
            background-color: rgb(249, 115, 22);
          }
        }
        .loading-dot {
          width: 8px;
          height: 8px;
          border-radius: 50%;
          background-color: rgb(100, 116, 139);
          animation: dot-pulse 1s ease-in-out infinite;
        }

        .bg-gradient-radial {
          background: radial-gradient(circle at center, var(--tw-gradient-from) 0%, var(--tw-gradient-via) 50%, var(--tw-gradient-to) 100%);
        }
      `}</style>
    </div>
  );
};

export default LoadingScreen;
