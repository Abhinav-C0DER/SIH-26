'use client';

import React, { useState, useEffect } from 'react';
import { NetworkKPIs } from '@/types/railway';
import { Train, ShieldCheck, Flame, Leaf, AlertOctagon, Clock, Activity } from 'lucide-react';

interface HeaderProps {
  kpis: NetworkKPIs;
  showHeatmap: boolean;
  onToggleHeatmap: () => void;
  showEcoBanding: boolean;
  onToggleEcoBanding: () => void;
  onOpenSosModal: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  kpis,
  showHeatmap,
  onToggleHeatmap,
  showEcoBanding,
  onToggleEcoBanding,
  onOpenSosModal,
}) => {
  const [currentTime, setCurrentTime] = useState<string>('');

  useEffect(() => {
    const update = () => {
      const now = new Date();
      setCurrentTime(now.toLocaleTimeString('en-IN', { hour12: false }) + ' IST');
    };
    update();
    const interval = setInterval(update, 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <header className="glass-panel sticky top-0 z-40 px-6 py-3 border-b border-slate-800 backdrop-blur-xl">
      <div className="max-w-[1700px] mx-auto flex flex-wrap items-center justify-between gap-4">
        {/* Brand & Section Title */}
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-gradient-to-br from-amber-500 to-rose-600 text-white shadow-lg shadow-amber-500/20">
            <Train className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-lg font-black text-white tracking-wider font-sans">
                RAIL-AI CO-PILOT <span className="text-amber-400 font-mono text-xs">(KAVACH-AI)</span>
              </h1>
              <span className="text-[10px] uppercase font-mono px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 font-bold">
                PS 25022
              </span>
            </div>
            <p className="text-xs text-slate-400">
              Indian Railways Section Traffic Control • Anand (ANND) - Vadodara (BRC) 100km Trunk Corridor
            </p>
          </div>
        </div>

        {/* Real-Time KPIs Ribbon */}
        <div className="hidden xl:flex items-center gap-4 bg-slate-900/90 px-4 py-2 rounded-xl border border-slate-800">
          {/* Composite Throughput Score */}
          <div className="flex items-center gap-2">
            <Activity className="w-4 h-4 text-emerald-400" />
            <div>
              <div className="text-[9px] font-mono text-slate-400 uppercase">Resistant Throughput Score</div>
              <div className="text-xs font-mono font-bold text-emerald-400">
                {kpis.throughputScore.toFixed(1)} / 100
              </div>
            </div>
          </div>

          <div className="w-px h-6 bg-slate-800"></div>

          {/* Freight Loop Hold Metric */}
          <div>
            <div className="text-[9px] font-mono text-slate-400 uppercase">Freight Loop Holds</div>
            <div className="text-xs font-mono font-bold text-cyan-400">
              -35% Reduction ({kpis.freightLoopHoldTimeMin}m avg)
            </div>
          </div>

          <div className="w-px h-6 bg-slate-800"></div>

          {/* Energy Savings Metric */}
          <div className="flex items-center gap-1.5">
            <Leaf className="w-4 h-4 text-emerald-400" />
            <div>
              <div className="text-[9px] font-mono text-slate-400 uppercase">Eco Traction Saved</div>
              <div className="text-xs font-mono font-bold text-emerald-400">
                {kpis.totalEnergySavedKwh} kWh
              </div>
            </div>
          </div>
        </div>

        {/* Action Controls & Clock */}
        <div className="flex items-center gap-3">
          {/* Clock */}
          <div className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-800 font-mono text-xs text-slate-300">
            <Clock className="w-3.5 h-3.5 text-amber-400" />
            <span>{currentTime || '10:25:00 IST'}</span>
          </div>

          {/* Heatmap Toggle */}
          <button
            onClick={onToggleHeatmap}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition border ${
              showHeatmap
                ? 'bg-rose-500/20 text-rose-300 border-rose-500/50 shadow-md shadow-rose-950/40'
                : 'bg-slate-900 text-slate-400 border-slate-800 hover:text-slate-200'
            }`}
          >
            <Flame className="w-3.5 h-3.5 text-rose-400" />
            Heatmap (100km Lookahead)
          </button>

          {/* Eco Banding Toggle */}
          <button
            onClick={onToggleEcoBanding}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition border ${
              showEcoBanding
                ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/50 shadow-md shadow-emerald-950/40'
                : 'bg-slate-900 text-slate-400 border-slate-800 hover:text-slate-200'
            }`}
          >
            <Leaf className="w-3.5 h-3.5 text-emerald-400" />
            Eco-Wave Speed Advisory
          </button>

          {/* Emergency SOS Button */}
          <button
            onClick={onOpenSosModal}
            className="flex items-center gap-2 px-3.5 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold transition shadow-lg shadow-rose-950/50 border border-rose-400 animate-pulse"
          >
            <AlertOctagon className="w-4 h-4" />
            EMERGENCY SOS
          </button>
        </div>
      </div>
    </header>
  );
};
