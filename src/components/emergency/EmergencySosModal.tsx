'use client';

import React, { useState } from 'react';
import { AlertOctagon, PhoneCall, ShieldAlert, CheckCircle2, Send } from 'lucide-react';

interface EmergencySosModalProps {
  isOpen: boolean;
  onClose: () => void;
  onDispatchRescueCorridor: (locationKm: number) => void;
}

export const EmergencySosModal: React.FC<EmergencySosModalProps> = ({
  isOpen,
  onClose,
  onDispatchRescueCorridor,
}) => {
  const [dispatchSent, setDispatchSent] = useState<boolean>(false);
  const [sosLocationKm, setSosLocationKm] = useState<number>(45.2);

  if (!isOpen) return null;

  const handleDispatch = () => {
    setDispatchSent(true);
    onDispatchRescueCorridor(sosLocationKm);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
      <div className="glass-panel-danger max-w-xl w-full rounded-2xl p-6 border-2 border-rose-600 shadow-2xl relative">
        {/* Top Header */}
        <div className="flex items-center gap-3 pb-4 border-b border-rose-900/50">
          <div className="p-3 rounded-xl bg-rose-600 text-white animate-bounce shadow-lg shadow-rose-600/50">
            <AlertOctagon className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-lg font-black text-white tracking-wide uppercase flex items-center gap-2">
              Zero-Latency Emergency SOS Protocol
              <span className="text-xs font-mono px-2 py-0.5 rounded bg-rose-950 text-rose-300 border border-rose-600">
                Kavach Hook Active
              </span>
            </h2>
            <p className="text-xs text-slate-300">
              Real-time telemetry ingestion detected uncommanded deceleration / emergency alert.
            </p>
          </div>
        </div>

        {/* SOS Telemetry Details */}
        <div className="my-5 space-y-3">
          <div className="bg-slate-950/90 rounded-xl p-4 border border-rose-900/60 font-mono text-xs text-slate-200 space-y-2">
            <div className="flex justify-between border-b border-slate-800 pb-1.5">
              <span className="text-slate-400">Telemetry Ingestion:</span>
              <span className="text-rose-400 font-bold">KAVACH-API-V4 (STN-NDSR / Km {sosLocationKm})</span>
            </div>
            <div className="flex justify-between border-b border-slate-800 pb-1.5">
              <span className="text-slate-400">GPS Coordinates:</span>
              <span className="text-white">22.4182° N, 73.1390° E</span>
            </div>
            <div className="flex justify-between border-b border-slate-800 pb-1.5">
              <span className="text-slate-400">Impacted Section:</span>
              <span className="text-amber-400 font-bold">Block 04 (Vasad - Nandesari)</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Adjacent Track Protection:</span>
              <span className="text-emerald-400 font-bold">AUTOMATIC EMERGENCY RED SIGNAL APPLIED</span>
            </div>
          </div>

          {dispatchSent ? (
            <div className="bg-emerald-950/60 border border-emerald-500/50 rounded-xl p-4 text-center space-y-2">
              <CheckCircle2 className="w-8 h-8 text-emerald-400 mx-auto animate-pulse" />
              <h4 className="text-sm font-bold text-emerald-300">RESCUE CORRIDOR SUCCESSFULLY CLEARED!</h4>
              <p className="text-xs text-slate-300">
                NDRF Rescue Rake (RESC-001) given absolute P10 corridor priority. All opposing traffic held in loop lines. Automated manifest sent to Vadodara General Hospital & Disaster Management HQ.
              </p>
            </div>
          ) : (
            <div className="bg-slate-900/60 rounded-xl p-4 border border-slate-800 text-xs text-slate-300 space-y-2">
              <h4 className="font-bold text-white flex items-center gap-1.5">
                <PhoneCall className="w-4 h-4 text-amber-400" />
                Automated Dispatch & Rescue Corridor Action Plan:
              </h4>
              <ul className="list-disc list-inside space-y-1 text-slate-400 font-mono">
                <li>Transmit manifest & precise coordinates to Medical Disaster Response Teams.</li>
                <li>Clear zero-collision path for NDRF Rescue Rake RESC-001 from Anand.</li>
                <li>Apply emergency brake overrides on adjacent lines to prevent secondary impact.</li>
              </ul>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="flex items-center justify-end gap-3 pt-3 border-t border-rose-900/50">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-300 text-xs font-semibold transition border border-slate-800"
          >
            Close Window
          </button>
          {!dispatchSent && (
            <button
              onClick={handleDispatch}
              className="flex items-center gap-2 px-5 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold transition shadow-lg shadow-rose-950/60 border border-rose-400"
            >
              <Send className="w-4 h-4" />
              Execute Automated Rescue Dispatch
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
