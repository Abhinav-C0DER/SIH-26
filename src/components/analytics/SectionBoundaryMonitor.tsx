'use client';

import React from 'react';
import { ArrowRight, Layers, Box, CheckCircle } from 'lucide-react';

export const SectionBoundaryMonitor: React.FC = () => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {/* 1. Section Boundary Coordination Panel */}
      <div className="glass-panel rounded-xl p-4 border border-slate-800 space-y-3">
        <div className="flex items-center gap-2 text-xs font-bold text-cyan-400 pb-2 border-b border-slate-800">
          <Layers className="w-4 h-4" />
          <span>Section-Boundary Coordination ("Think Beyond Your Section")</span>
        </div>

        <div className="flex items-center justify-between text-xs font-mono bg-slate-950/80 p-3 rounded-lg border border-slate-800">
          <div className="text-center">
            <div className="text-slate-400 text-[10px]">UPSTREAM (ANND)</div>
            <div className="text-emerald-400 font-bold text-sm">82% Free</div>
            <div className="text-[9px] text-slate-500">Flow: Normal</div>
          </div>

          <div className="flex flex-col items-center">
            <ArrowRight className="w-5 h-5 text-cyan-400 animate-pulse" />
            <span className="text-[9px] text-cyan-300 font-sans mt-0.5">Optimal Release Decision</span>
          </div>

          <div className="text-center">
            <div className="text-slate-400 text-[10px]">DOWNSTREAM (BRC)</div>
            <div className="text-amber-400 font-bold text-sm">45% Capacity</div>
            <div className="text-[9px] text-slate-500">Accepting 4 Trains</div>
          </div>
        </div>

        <p className="text-[11px] text-slate-300 leading-snug">
          <strong className="text-cyan-300">AI Boundary Insight:</strong> Downstream Vadodara section has clear acceptance headroom. Releasing Vande Bharat (VB-20901) will not create queueing bottlenecks at BRC junction.
        </p>
      </div>

      {/* 2. Freight Residual Capacity Harvesting Panel */}
      <div className="glass-panel rounded-xl p-4 border border-slate-800 space-y-3">
        <div className="flex items-center gap-2 text-xs font-bold text-emerald-400 pb-2 border-b border-slate-800">
          <Box className="w-4 h-4" />
          <span>Freight Residual-Capacity Harvesting ("Use the Empty Gaps")</span>
        </div>

        <div className="bg-slate-950/80 p-3 rounded-lg border border-slate-800 space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="text-slate-300 font-semibold">Detected Empty Slot:</span>
            <span className="text-emerald-400 font-mono font-bold">14.5 Minute Gap Detected</span>
          </div>

          <div className="w-full bg-slate-900 rounded-full h-2 overflow-hidden flex">
            <div className="bg-cyan-500 h-full w-[35%]" title="Vande Bharat"></div>
            <div className="bg-emerald-500 h-full w-[30%]" title="Harvested Freight Slot"></div>
            <div className="bg-amber-500 h-full w-[35%]" title="Rajdhani Express"></div>
          </div>

          <div className="flex justify-between text-[10px] text-slate-400 font-mono">
            <span>08:15 (VB-20901)</span>
            <span className="text-emerald-400 font-bold">08:29 (FRT-8802 Safe Slot)</span>
            <span>08:44 (RAJ-12951)</span>
          </div>
        </div>

        <div className="flex items-center gap-1.5 text-[11px] text-emerald-300">
          <CheckCircle className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
          <span>Freight Rake FRT-8802 scheduled without disturbing passenger punctuality!</span>
        </div>
      </div>
    </div>
  );
};
