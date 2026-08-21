'use client';

import dynamic from 'next/dynamic';
import { useEffect, useState } from 'react';
import { startMockEmitter, stopMockEmitter } from '../../lib/mockEvents';
import { useUIStore } from '../../store/useUIStore';
import Toggle from '../../components/ui/Toggle';

const PixiCanvas = dynamic(() => import('../../components/PixiCanvas'), { ssr: false });

export default function DemoPage() {
  const [running, setRunning] = useState(false);
  const fractureSignal = useUIStore((s) => s.fractureSignal);
  const signalFailure = useUIStore((s) => s.signalFailure);
  const priorityOverride = useUIStore((s) => s.priorityOverride);
  const mode = useUIStore((s) => s.mode);
  const metrics = useUIStore((s) => s.metrics);
  const toggleInject = useUIStore((s) => s.toggleInjectFracture);
  const toggleSignal = useUIStore((s) => s.toggleSignalFailure);
  const togglePriority = useUIStore((s) => s.togglePriorityOverride);
  const triggerSOS = useUIStore((s) => s.triggerSOS);
  const clearEmergency = useUIStore((s) => s.clearEmergency);

  useEffect(() => {
    return () => {
      stopMockEmitter();
    };
  }, []);

  return (
    <main className="w-screen h-screen relative bg-[#05060a] text-white">
      <div className="absolute inset-0 z-0">
        <PixiCanvas />
      </div>

      <div className="absolute top-6 left-6 z-20 max-w-lg">
        <div className="backdrop-blur-[16px] bg-[rgba(8,10,12,0.5)] border border-[rgba(255,255,255,0.04)] rounded-xl p-4">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-xs text-gray-300">Demo Controls</div>
              <div className="text-lg font-semibold">Mock Telemetry & Events</div>
            </div>
            <button
              onClick={() => {
                if (!running) {
                  startMockEmitter();
                  setRunning(true);
                } else {
                  stopMockEmitter();
                  setRunning(false);
                }
              }}
              className={`px-3 py-2 rounded-md text-sm font-semibold ${running ? 'bg-red-600' : 'bg-cyan-600'}`}
            >
              {running ? 'Stop Emitter' : 'Start Emitter'}
            </button>
          </div>

          <div className="mt-4 space-y-3 text-sm">
            <div className="flex items-center justify-between">
              <div>Inject Track Fracture</div>
              <Toggle active={fractureSignal} onChange={() => toggleInject()} accent="crimson" />
            </div>

            <div className="flex items-center justify-between">
              <div>Signal Failure / Breakdown</div>
              <button onClick={() => toggleSignal()} className="px-3 py-1 rounded bg-[rgba(255,40,40,0.06)] text-red-300">
                Trigger
              </button>
            </div>

            <div className="flex items-center justify-between">
              <div>Priority Override</div>
              <Toggle active={priorityOverride} onChange={() => togglePriority()} accent="cyan" />
            </div>

            <div className="pt-2 border-t border-[rgba(255,255,255,0.03)]">
              <div className="text-xs text-gray-400">HITL Mode</div>
              <div className="mt-2 flex gap-2">
                {['AUTO','ADVISORY','MANUAL'].map((m) => (
                  <button key={m} onClick={() => useUIStore.setState({ mode: m as any })} className={`px-2 py-1 rounded ${mode===m ? 'bg-cyan-500 text-black' : 'bg-transparent text-gray-300'}`}>
                    {m}
                  </button>
                ))}
              </div>
            </div>

            <div className="pt-3 border-t border-[rgba(255,255,255,0.03)] flex items-center gap-2">
              <button onClick={() => triggerSOS()} className="px-3 py-1 rounded bg-red-600">Trigger SOS</button>
              <button onClick={() => clearEmergency()} className="px-3 py-1 rounded bg-[rgba(255,255,255,0.03)]">Clear</button>
            </div>
          </div>

          <div className="mt-3 text-xs text-gray-400">
            Metrics: Throughput {metrics.throughput}% — Freight Hold {metrics.freightHold}% — Energy Saved {metrics.energySaved}%
          </div>
        </div>
      </div>
    </main>
  );
}
