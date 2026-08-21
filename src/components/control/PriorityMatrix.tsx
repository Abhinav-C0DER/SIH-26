'use client';

import React from 'react';
import { Train } from '@/types/railway';
import { ShieldAlert, Zap, Leaf, Sliders, ArrowUpRight } from 'lucide-react';

interface PriorityMatrixProps {
  trains: Train[];
  onPriorityChange: (trainId: string, newPriority: number) => void;
  onToggleEcoMode: (trainId: string) => void;
}

export const PriorityMatrix: React.FC<PriorityMatrixProps> = ({
  trains,
  onPriorityChange,
  onToggleEcoMode,
}) => {
  return (
    <div className="glass-panel rounded-xl p-5 border border-slate-800 space-y-4">
      {/* Top Header */}
      <div className="flex items-center justify-between pb-3 border-b border-slate-800">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-lg bg-amber-500/20 text-amber-400 border border-amber-500/30">
            <Sliders className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-white">Priority Override Matrix & Eco-Advisory</h3>
            <p className="text-xs text-slate-400">Dynamic priority re-weighting & Kinetic Speed Advisories</p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 px-3 py-1 rounded-lg bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 text-xs font-mono">
          <Leaf className="w-3.5 h-3.5 text-emerald-400" />
          <span>Eco-Mode Active</span>
        </div>
      </div>

      {/* Train Priority Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="text-slate-400 border-b border-slate-800/60 pb-2">
              <th className="pb-2 font-semibold">Train Identifier</th>
              <th className="pb-2 font-semibold">Cargo / Class</th>
              <th className="pb-2 font-semibold">Priority Weight</th>
              <th className="pb-2 font-semibold">Speed Advisory</th>
              <th className="pb-2 font-semibold">Eco Banding</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/40 text-slate-200">
            {trains.map((train) => (
              <tr key={train.id} className="hover:bg-slate-900/50 transition">
                {/* Train Name & ID */}
                <td className="py-2.5 pr-3 font-semibold text-white">
                  <div className="flex items-center gap-2">
                    <span
                      className={`w-2 h-2 rounded-full ${
                        train.type === 'high_speed'
                          ? 'bg-cyan-400'
                          : train.type === 'kisan_rail'
                          ? 'bg-emerald-400'
                          : train.type === 'freight'
                          ? 'bg-purple-400'
                          : train.type === 'rescue'
                          ? 'bg-rose-500'
                          : 'bg-amber-400'
                      }`}
                    ></span>
                    <div>
                      <div>{train.name}</div>
                      <div className="text-[10px] text-slate-400 font-mono">ID: {train.id}</div>
                    </div>
                  </div>
                </td>

                {/* Cargo */}
                <td className="py-2.5 pr-3 text-slate-300">
                  <span className="px-2 py-0.5 rounded bg-slate-900 border border-slate-800 text-[10px]">
                    {train.cargoType}
                  </span>
                </td>

                {/* Priority Selector slider/buttons */}
                <td className="py-2.5 pr-3">
                  <div className="flex items-center gap-2">
                    <select
                      value={train.priority}
                      onChange={(e) => onPriorityChange(train.id, parseInt(e.target.value))}
                      className="bg-slate-950 text-amber-400 border border-slate-800 rounded px-2 py-1 font-mono font-bold text-xs focus:outline-none focus:border-amber-500"
                    >
                      <option value={10}>P10 (Emergency/VIP)</option>
                      <option value={9}>P9 (Vande Bharat)</option>
                      <option value={8}>P8 (Rajdhani Express)</option>
                      <option value={7}>P7 (Kisan Perishables)</option>
                      <option value={5}>P5 (Standard Mail)</option>
                      <option value={3}>P3 (Heavy Freight Rake)</option>
                    </select>

                    {train.priority >= 9 && (
                      <span className="text-[10px] px-1.5 py-0.5 rounded bg-rose-500/20 text-rose-300 font-bold border border-rose-500/30">
                        CLEAR CORRIDOR
                      </span>
                    )}
                  </div>
                </td>

                {/* Speed Advisory */}
                <td className="py-2.5 pr-3 font-mono">
                  {train.ecoSpeedAdvisory ? (
                    <span className="text-emerald-400 flex items-center gap-1 font-bold">
                      {train.ecoSpeedAdvisory} km/h
                      <ArrowUpRight className="w-3 h-3 text-emerald-400" />
                    </span>
                  ) : (
                    <span className="text-slate-500">Standard ({train.targetSpeed} km/h)</span>
                  )}
                </td>

                {/* Eco Mode Toggle */}
                <td className="py-2.5">
                  <button
                    onClick={() => onToggleEcoMode(train.id)}
                    className={`px-2.5 py-1 rounded-md text-[11px] font-bold transition flex items-center gap-1 ${
                      train.ecoMode
                        ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                        : 'bg-slate-800 text-slate-400 border border-slate-700'
                    }`}
                  >
                    <Leaf className="w-3 h-3" />
                    {train.ecoMode ? 'ACTIVE' : 'OFF'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
