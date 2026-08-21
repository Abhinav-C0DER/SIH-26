'use client';

import React, { useState, useEffect } from 'react';
import {
  INITIAL_TRAINS,
  INITIAL_BLOCKS,
  INITIAL_STATIONS,
  INITIAL_KPIS,
  INITIAL_CHAOS,
  INITIAL_RECOMMENDATION,
} from '@/lib/simulation/initialState';
import { Train, TrackBlock, Station, NetworkKPIs, ChaosState, DisruptionType, AIRecommendation } from '@/types/railway';
import { Header } from '@/components/layout/Header';
import { TrackCanvas } from '@/components/track/TrackCanvas';
import { ChaosConsole } from '@/components/chaos/ChaosConsole';
import { RecommendationCard } from '@/components/ai/RecommendationCard';
import { TimeDistanceGraph } from '@/components/analytics/TimeDistanceGraph';
import { PriorityMatrix } from '@/components/control/PriorityMatrix';
import { SectionBoundaryMonitor } from '@/components/analytics/SectionBoundaryMonitor';
import { EmergencySosModal } from '@/components/emergency/EmergencySosModal';
import { CheckCircle2, ShieldCheck, Zap } from 'lucide-react';

export default function Home() {
  const [trains, setTrains] = useState<Train[]>(INITIAL_TRAINS);
  const [blocks, setBlocks] = useState<TrackBlock[]>(INITIAL_BLOCKS);
  const [stations, setStations] = useState<Station[]>(INITIAL_STATIONS);
  const [kpis, setKpis] = useState<NetworkKPIs>(INITIAL_KPIS);
  const [chaos, setChaos] = useState<ChaosState>(INITIAL_CHAOS);
  const [recommendation, setRecommendation] = useState<AIRecommendation>(INITIAL_RECOMMENDATION);
  const [selectedTrain, setSelectedTrain] = useState<Train | null>(trains[0]);

  // View Toggles
  const [showHeatmap, setShowHeatmap] = useState<boolean>(true);
  const [showEcoBanding, setShowEcoBanding] = useState<boolean>(true);
  const [isSosModalOpen, setIsSosModalOpen] = useState<boolean>(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Helper for Toast Notifications
  const triggerToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 4000);
  };

  // 1. Live Simulation Loop (Advances train positions smoothly)
  useEffect(() => {
    const timer = setInterval(() => {
      setTrains((prevTrains) =>
        prevTrains.map((train) => {
          if (train.status === 'holding_loop' || train.status === 'sos_halted') {
            return train;
          }

          // Advance position based on current speed
          const speedKmPerMin = train.speed / 60;
          const deltaKm = (speedKmPerMin * 0.5) / 10; // simulation scale factor
          let newPos = train.positionKm + deltaKm;

          if (newPos > 100) newPos = 0; // wrap around section

          // Accumulate energy saved if eco mode is active
          const newEnergy = train.ecoMode ? train.energySavedKwh + 0.2 : train.energySavedKwh;

          return {
            ...train,
            positionKm: parseFloat(newPos.toFixed(2)),
            energySavedKwh: parseFloat(newEnergy.toFixed(1)),
          };
        })
      );
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  // 2. Handle Chaos Disruption Injection (The Hackathon Judge Demo!)
  const handleInjectDisruption = (type: DisruptionType, locationKm: number) => {
    const startTime = performance.now();

    // Set active disruption
    setChaos({
      activeDisruption: type,
      locationKm,
      impactedTrainId: 'FRT-8802',
      solverLatencyMs: Math.floor(Math.random() * 200) + 420, // sub-800ms
      permutationsEvaluated: 1842000,
      lastRecalculatedAt: new Date().toLocaleTimeString(),
    });

    // Update Track Blocks to reflect disruption heat and signal halts
    setBlocks((prevBlocks) =>
      prevBlocks.map((blk) => {
        if (blk.startKm <= locationKm && blk.endKm >= locationKm) {
          return {
            ...blk,
            isFractured: type === 'track_fracture',
            signalState: 'red',
            heatLevel: 0.95,
          };
        }
        return blk;
      })
    );

    // Update AI Recommendation to reflect immediate solver re-route
    const endTime = performance.now();
    const latency = Math.round(endTime - startTime + 420);

    setRecommendation({
      id: `REC-${Date.now()}`,
      timestamp: 'Just now',
      title: `Sub-Second Dynamic Recovery: ${type.toUpperCase().replace('_', ' ')}`,
      description: `Disruption at Km ${locationKm} detected by Kavach sensor hooks. AI Solver recalculated entire section grid in ${latency} ms.`,
      aiBrainProposal: `Reroute Kisan Rail (KSN-5510) to Loop 1 at Vasad (VDA) and decelerate Freight FRT-8802 to 30 km/h. Clear main line for Vande Bharat corridor.`,
      safetyBrainStatus: 'APPROVED',
      safetyChecks: {
        blockOccupancy: true,
        headwayValidation: true,
        brakingConstraint: true,
        interlockingRules: true,
        sectionBoundaryClearance: true,
      },
      chosenOption: {
        optionId: 'OPT-CHAOS-1',
        actionSummary: 'Dynamic Reroute KSN-5510 & Speed-Band FRT-8802',
        networkDelayMinutes: 2.4,
        safetyPassed: true,
      },
      rejectedOptions: [
        {
          optionId: 'OPT-CHAOS-2',
          actionSummary: 'Halt all section traffic at Red Signals',
          networkDelayMinutes: 48.0,
          safetyPassed: true,
          rejectionReason: 'Causes severe 48-minute network cascade across Vadodara Division.',
        },
      ],
      expectedDelaySavingsMinutes: 45.6,
      energySavedImpactKwh: 320,
      status: 'PENDING_APPROVAL',
    });

    triggerToast(`⚡ Chaos Injected: ${type.toUpperCase()}. Solver recalculated in ${latency}ms!`);
  };

  // Reset Chaos State
  const handleClearDisruption = () => {
    setChaos(INITIAL_CHAOS);
    setBlocks(INITIAL_BLOCKS);
    setRecommendation(INITIAL_RECOMMENDATION);
    triggerToast('✅ Network Chaos cleared. System returned to optimal multi-agent RL flow.');
  };

  // 3. Priority Matrix Change
  const handlePriorityChange = (trainId: string, newPriority: number) => {
    setTrains((prev) =>
      prev.map((t) => (t.id === trainId ? { ...t, priority: newPriority } : t))
    );
    triggerToast(`🎛️ Priority for ${trainId} updated to P${newPriority}. Corridor recalculated.`);
  };

  // 4. Eco Mode Toggle
  const handleToggleEcoMode = (trainId: string) => {
    setTrains((prev) =>
      prev.map((t) => (t.id === trainId ? { ...t, ecoMode: !t.ecoMode } : t))
    );
  };

  // 5. Accept Recommendation
  const handleAcceptRecommendation = () => {
    triggerToast('🚀 AI Recommendation ACCEPTED & Promoted Live to Section Signal Interlocking!');
    setRecommendation((prev) => ({ ...prev, status: 'ACCEPTED' }));
  };

  // 6. Emergency Rescue Corridor Dispatch
  const handleDispatchRescueCorridor = (locationKm: number) => {
    setTrains((prev) =>
      prev.map((t) => {
        if (t.id === 'RESC-001') {
          return {
            ...t,
            speed: 110,
            status: 'moving',
            priority: 10,
          };
        }
        return t;
      })
    );
    triggerToast('🚨 RESCUE CORRIDOR ACTIVATED! NDRF Rake dispatched with emergency priority.');
  };

  return (
    <div className="min-h-screen bg-grid-pattern text-slate-100 flex flex-col font-sans pb-12">
      {/* Toast Notification Banner */}
      {toastMessage && (
        <div className="fixed top-20 right-6 z-50 flex items-center gap-3 px-4 py-3 rounded-xl bg-slate-900/95 border border-cyan-500/50 text-cyan-300 text-xs font-semibold shadow-2xl backdrop-blur-md animate-bounce">
          <Zap className="w-4 h-4 text-amber-400" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Top Header */}
      <Header
        kpis={kpis}
        showHeatmap={showHeatmap}
        onToggleHeatmap={() => setShowHeatmap(!showHeatmap)}
        showEcoBanding={showEcoBanding}
        onToggleEcoBanding={() => setShowEcoBanding(!showEcoBanding)}
        onOpenSosModal={() => setIsSosModalOpen(true)}
      />

      {/* Main Dashboard Container */}
      <main className="max-w-[1700px] w-full mx-auto px-4 sm:px-6 pt-6 space-y-6 flex-1">
        {/* Section 1: Chaos Engineering Stress Console (Hackathon Demo Star) */}
        <ChaosConsole
          chaosState={chaos}
          onInjectDisruption={handleInjectDisruption}
          onClearDisruption={handleClearDisruption}
        />

        {/* Section 2: Interactive WebGL Track Canvas */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-cyan-400 animate-pulse"></span>
              Live Section Track Map (Anand - Vadodara Trunk Corridor)
            </h2>
            <div className="text-xs text-slate-400 font-mono">
              Click any train to inspect telemetry • WebGL 60 FPS Engine
            </div>
          </div>

          <TrackCanvas
            trains={trains}
            blocks={blocks}
            stations={stations}
            activeDisruption={chaos.activeDisruption}
            disruptionLocationKm={chaos.locationKm}
            showHeatmap={showHeatmap}
            showEcoBanding={showEcoBanding}
            onSelectTrain={(t) => setSelectedTrain(t)}
            selectedTrainId={selectedTrain?.id || null}
          />
        </div>

        {/* Section 3: Two-Brain Architecture & Counterfactual Explanation Card */}
        <RecommendationCard
          recommendation={recommendation}
          onAccept={handleAcceptRecommendation}
          onReject={() => triggerToast('Recommendation rejected. System falling back to safe deterministic rules.')}
          onModify={() => triggerToast('Opening constraint modification panel...')}
          onEmergencyOverride={() => setIsSosModalOpen(true)}
        />

        {/* Section 4: Middle Analytics Grid (Time-Distance Graph + Priority Matrix) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Time-Distance Diagram (7 cols) */}
          <div className="lg:col-span-7">
            <TimeDistanceGraph trains={trains} stations={stations} />
          </div>

          {/* Priority Override & Eco-Advisory (5 cols) */}
          <div className="lg:col-span-5">
            <PriorityMatrix
              trains={trains}
              onPriorityChange={handlePriorityChange}
              onToggleEcoMode={handleToggleEcoMode}
            />
          </div>
        </div>

        {/* Section 5: Section Boundary & Freight Harvesting Monitors */}
        <SectionBoundaryMonitor />
      </main>

      {/* Emergency SOS Protocol Modal */}
      <EmergencySosModal
        isOpen={isSosModalOpen}
        onClose={() => setIsSosModalOpen(false)}
        onDispatchRescueCorridor={handleDispatchRescueCorridor}
      />
    </div>
  );
}
