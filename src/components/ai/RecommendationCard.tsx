'use client';

import React from 'react';
import { AIRecommendation } from '@/types/railway';
import { Brain, ShieldCheck, CheckCircle2, XCircle, AlertCircle, Play, X, SlidersHorizontal, AlertOctagon } from 'lucide-react';

interface RecommendationCardProps {
  recommendation: AIRecommendation;
  onAccept: () => void;
  onReject: () => void;
  onModify: () => void;
  onEmergencyOverride: () => void;
}

export const RecommendationCard: React.FC<RecommendationCardProps> = ({
  recommendation,
  onAccept,
  onReject,
  onModify,
  onEmergencyOverride,
}) => {
  return (
    <div className="glass-panel-glow rounded-xl p-5 border border-cyan-500/40 relative overflow-hidden">
      {/* Top Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-800">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-cyan-500/20 text-cyan-400 border border-cyan-500/40">
            <Brain className="w-5 h-5 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-bold text-white tracking-wide">{recommendation.title}</h3>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 font-bold">
                SAFETY SHIELD: APPROVED
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">{recommendation.description}</p>
          </div>
        </div>

        {/* Expected Savings Pill */}
        <div className="flex items-center gap-3 bg-slate-900/80 px-3 py-1.5 rounded-lg border border-slate-800">
          <div>
            <div className="text-[10px] font-mono text-slate-400 uppercase">Network Delay Saved</div>
            <div className="text-xs font-mono font-bold text-emerald-400">
              +{recommendation.expectedDelaySavingsMinutes} Minutes
            </div>
          </div>
          <div className="w-px h-6 bg-slate-800"></div>
          <div>
            <div className="text-[10px] font-mono text-slate-400 uppercase">Traction Energy Saved</div>
            <div className="text-xs font-mono font-bold text-cyan-400">
              {recommendation.energySavedImpactKwh} kWh
            </div>
          </div>
        </div>
      </div>

      {/* Two-Brain Breakdown Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 my-4">
        {/* Brain 1: AI Brain Proposal */}
        <div className="bg-slate-900/70 rounded-lg p-3.5 border border-slate-800">
          <div className="flex items-center gap-2 mb-2 text-xs font-bold text-cyan-400">
            <Brain className="w-4 h-4" />
            <span>AI Brain Proposal (Multi-Agent RL)</span>
          </div>
          <p className="text-xs text-slate-300 bg-slate-950/80 p-2.5 rounded border border-slate-800/80 leading-relaxed font-mono">
            "{recommendation.aiBrainProposal}"
          </p>
        </div>

        {/* Brain 2: Safety Brain Checks */}
        <div className="bg-slate-900/70 rounded-lg p-3.5 border border-slate-800">
          <div className="flex items-center gap-2 mb-2 text-xs font-bold text-emerald-400">
            <ShieldCheck className="w-4 h-4" />
            <span>Deterministic Safety Brain Shield (CP-SAT)</span>
          </div>
          <div className="grid grid-cols-2 gap-2 text-[11px]">
            <div className="flex items-center gap-1.5 text-emerald-300">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
              <span>Block Occupancy: Clear</span>
            </div>
            <div className="flex items-center gap-1.5 text-emerald-300">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
              <span>Safe Headway: Valid</span>
            </div>
            <div className="flex items-center gap-1.5 text-emerald-300">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
              <span>Braking Distance: Safe</span>
            </div>
            <div className="flex items-center gap-1.5 text-emerald-300">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
              <span>Boundary Clearance: Clear</span>
            </div>
          </div>
        </div>
      </div>

      {/* Counterfactual Explanations: Why Selected vs Why Rejected */}
      <div className="bg-slate-950/80 rounded-lg p-3.5 border border-slate-800 mb-4">
        <h4 className="text-xs font-bold text-slate-200 mb-2 flex items-center gap-2">
          <AlertCircle className="w-3.5 h-3.5 text-amber-400" />
          Counterfactual Decision Explanations ("Why this decision, not the other?")
        </h4>

        <div className="space-y-2">
          {/* Chosen Option */}
          <div className="flex items-start gap-2.5 p-2 rounded bg-emerald-950/30 border border-emerald-500/30">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
            <div>
              <span className="text-xs font-bold text-emerald-300">
                SELECTED OPTION: {recommendation.chosenOption.actionSummary}
              </span>
              <p className="text-[11px] text-slate-300 mt-0.5 font-mono">
                Total Network Delay: {recommendation.chosenOption.networkDelayMinutes} mins. Optimal balance of throughput and energy efficiency.
              </p>
            </div>
          </div>

          {/* Rejected Options */}
          {recommendation.rejectedOptions.map((rej) => (
            <div key={rej.optionId} className="flex items-start gap-2.5 p-2 rounded bg-rose-950/20 border border-rose-900/30">
              <XCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
              <div>
                <span className="text-xs font-semibold text-rose-300">
                  REJECTED: {rej.actionSummary} (+{rej.networkDelayMinutes} min delay)
                </span>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  <strong className="text-rose-400">Reason:</strong> {rej.rejectionReason}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Controller Actions (HITL Fail-Safe Control) */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-800">
        <div className="text-[11px] text-slate-400 flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
          Human-in-the-Loop Controller Workflow Active
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={onReject}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold transition border border-slate-700"
          >
            <X className="w-3.5 h-3.5 text-rose-400" />
            Reject
          </button>
          <button
            onClick={onModify}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold transition border border-slate-700"
          >
            <SlidersHorizontal className="w-3.5 h-3.5 text-amber-400" />
            Modify Constraints
          </button>
          <button
            onClick={onEmergencyOverride}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold transition border border-rose-400"
          >
            <AlertOctagon className="w-3.5 h-3.5" />
            Emergency Override
          </button>
          <button
            onClick={onAccept}
            className="flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition shadow-lg shadow-emerald-900/40 border border-emerald-400"
          >
            <Play className="w-3.5 h-3.5 fill-current" />
            Accept & Promote Live
          </button>
        </div>
      </div>
    </div>
  );
};
