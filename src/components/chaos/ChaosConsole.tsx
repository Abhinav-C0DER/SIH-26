'use client';

import React, { useState } from 'react';
import { DisruptionType, ChaosState } from '@/types/railway';
import { Zap, AlertTriangle, Cpu, ShieldCheck, Activity, RefreshCw } from 'lucide-react';

interface ChaosConsoleProps {
  chaosState: ChaosState;
  onInjectDisruption: (type: DisruptionType, locationKm: number) => void;
  onClearDisruption: () => void;
}

export const ChaosConsole: React.FC<ChaosConsoleProps> = ({
  chaosState,
  onInjectDisruption,
  onClearDisruption,
}) => {
  const [selectedLocation, setSelectedLocation] = useState<number>(45);

  const disruptions: Array<{ type: DisruptionType; title: string; desc: string; icon: string }> = [
    {
      type: 'track_fracture',
      title: 'Track Rail Fracture',
      desc: 'Simulates rail break at Km 45. Instantly halts block traffic.',
      icon: '💥',
    },
    {
      type: 'signal_failure',
      title: 'Signal Interlocking Failure',
      desc: 'Simulates red-signal lock at Nandesari Junction (Km 50).',
      icon: '🚥',
    },
    {
      type: 'loco_breakdown',
      title: 'WAG-12 Locomotive Failure',
      desc: 'Simulates 5,200T Freight Rake power trip at Km 48.',
      icon: '🚂',
    },
    {
      type: 'heavy_fog',
      title: 'Dense Winter Fog (Visibility < 50m)',
      desc: 'Forces visibility safety speed drop to 30 km/h across section.',
      icon: '🌫️',
    },
    {
      type: 'upstream_overflow',
      title: 'Upstream Network Surge',
      desc: 'Simulates 3 unexpected express trains released from Anand.',
      icon: '⚡',
    },
  ];

  return (
    <div className="glass-panel rounded-xl p-5 border border-rose-900/50 shadow-2xl relative overflow-hidden">
      {/* Background Glow Effect */}
      <div className="absolute -right-12 -top-12 w-48 h-48 bg-rose-600/10 rounded-full blur-3xl pointer-events-none"></div>

      {/* Header */}
      <div className="flex items-center justify-between pb-4 mb-4 border-b border-slate-800">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-lg bg-rose-500/20 text-rose-400 border border-rose-500/40">
            <Zap className="w-5 h-5 animate-pulse" />
          </div>
          <div>
            <h3 className="text-base font-bold text-white tracking-wide flex items-center gap-2">
              "Chaos Engineering" Stress Test Console
              <span className="text-[10px] uppercase font-mono px-2 py-0.5 rounded bg-rose-500/20 text-rose-300 border border-rose-500/30">
                Live Demo Tool
              </span>
            </h3>
            <p className="text-xs text-slate-400">
              Inject live infrastructure failures to trigger CP-SAT / Multi-Agent RL sub-second re-optimization.
            </p>
          </div>
        </div>

        {chaosState.activeDisruption !== 'none' && (
          <button
            onClick={onClearDisruption}
            className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-400 border border-emerald-500/40 text-xs font-semibold transition"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Reset Chaos Network
          </button>
        )}
      </div>

      {/* Chaos Ingestion Buttons Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 mb-5">
        {disruptions.map((item) => {
          const isActive = chaosState.activeDisruption === item.type;
          return (
            <button
              key={item.type}
              onClick={() => onInjectDisruption(item.type, selectedLocation)}
              className={`p-3 rounded-lg border text-left transition-all relative ${
                isActive
                  ? 'bg-rose-950/80 border-rose-500 text-white shadow-lg shadow-rose-950/50 scale-[1.02]'
                  : 'bg-slate-900/60 border-slate-800 text-slate-300 hover:border-slate-700 hover:bg-slate-800/80'
              }`}
            >
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-xl">{item.icon}</span>
                {isActive && (
                  <span className="w-2 h-2 rounded-full bg-rose-500 animate-ping"></span>
                )}
              </div>
              <h4 className="text-xs font-bold text-slate-100">{item.title}</h4>
              <p className="text-[10px] text-slate-400 mt-1 leading-snug">{item.desc}</p>
            </button>
          );
        })}
      </div>

      {/* Live Solver Response Metrics Panel */}
      <div className="bg-slate-950/90 rounded-lg p-4 border border-slate-800 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-6">
          {/* Solver Latency Metric */}
          <div className="flex items-center gap-3">
            <Cpu className="w-5 h-5 text-cyan-400" />
            <div>
              <div className="text-[10px] font-mono text-slate-400 uppercase tracking-wider">
                Solver Latency
              </div>
              <div className="text-base font-mono font-bold text-cyan-400">
                {chaosState.solverLatencyMs} ms{' '}
                <span className="text-[11px] font-normal text-emerald-400">&lt; 800ms SLA</span>
              </div>
            </div>
          </div>

          {/* Permutations Evaluated Metric */}
          <div className="flex items-center gap-3">
            <Activity className="w-5 h-5 text-purple-400" />
            <div>
              <div className="text-[10px] font-mono text-slate-400 uppercase tracking-wider">
                Graph Permutations
              </div>
              <div className="text-base font-mono font-bold text-purple-400">
                {chaosState.permutationsEvaluated.toLocaleString()} / sec
              </div>
            </div>
          </div>

          {/* Safety Shield Verification */}
          <div className="flex items-center gap-3">
            <ShieldCheck className="w-5 h-5 text-emerald-400" />
            <div>
              <div className="text-[10px] font-mono text-slate-400 uppercase tracking-wider">
                Safety Guarantee
              </div>
              <div className="text-xs font-bold text-emerald-400 flex items-center gap-1">
                CP-SAT Safety Shield: 100% Zero Collision
              </div>
            </div>
          </div>
        </div>

        {/* Current Active Status Badge */}
        <div className="flex items-center gap-2">
          {chaosState.activeDisruption !== 'none' ? (
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-rose-500/20 text-rose-300 border border-rose-500/40 text-xs font-mono font-semibold">
              <AlertTriangle className="w-4 h-4 text-rose-400 animate-bounce" />
              DISRUPTION ACTIVE: {chaosState.activeDisruption.toUpperCase()}
            </div>
          ) : (
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 text-xs font-mono font-semibold">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              SYSTEM OPTIMAL (NO ACTIVE DISRUPTIONS)
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
