export type TrainType = 'high_speed' | 'express' | 'freight' | 'kisan_rail' | 'rescue';
export type TrackId = 'main_up' | 'main_down' | 'loop_a' | 'loop_b';
export type SignalState = 'green' | 'double_yellow' | 'yellow' | 'red';
export type DisruptionType = 'none' | 'track_fracture' | 'signal_failure' | 'loco_breakdown' | 'heavy_fog' | 'upstream_overflow';

export interface Train {
  id: string;
  name: string;
  type: TrainType;
  speed: number;            // Current speed in km/h
  maxSpeed: number;         // Max speed capacity
  targetSpeed: number;      // Speed assigned by AI
  positionKm: number;       // Position along section (0 to 100 km)
  currentTrack: TrackId;
  currentStationId: string | null;
  status: 'moving' | 'holding_loop' | 'decelerating' | 'coasting_green' | 'sos_halted';
  priority: number;         // 1 to 10 scale
  delayMinutes: number;
  ecoMode: boolean;
  ecoSpeedAdvisory: number | null;
  energySavedKwh: number;
  cargoType: string;
  crewDutyRemainingHours: number;
  nextSignal: SignalState;
  nextSignalDistanceKm: number;
  trajectoryHistory: Array<{ timeMin: number; positionKm: number }>;
}

export interface Station {
  id: string;
  name: string;
  code: string;
  positionKm: number;
  hasLoopLine: boolean;
  loopLineOccupants: string[]; // Train IDs
  loopCapacity: number;
}

export interface TrackBlock {
  id: string;
  name: string;
  startKm: number;
  endKm: number;
  maxSpeed: number;
  signalState: SignalState;
  occupiedByTrainId: string | null;
  isFractured: boolean;
  heatLevel: number; // 0.0 (green/clear) to 1.0 (red bottleneck)
}

export interface ChaosState {
  activeDisruption: DisruptionType;
  locationKm: number;
  impactedTrainId: string | null;
  solverLatencyMs: number;
  permutationsEvaluated: number;
  lastRecalculatedAt: string | null;
}

export interface SafetyCheck {
  blockOccupancy: boolean;
  headwayValidation: boolean;
  brakingConstraint: boolean;
  interlockingRules: boolean;
  sectionBoundaryClearance: boolean;
}

export interface CounterfactualOption {
  optionId: string;
  actionSummary: string;
  networkDelayMinutes: number;
  safetyPassed: boolean;
  rejectionReason?: string;
}

export interface AIRecommendation {
  id: string;
  timestamp: string;
  title: string;
  description: string;
  aiBrainProposal: string;
  safetyBrainStatus: 'APPROVED' | 'OVERRIDDEN' | 'REJECTED';
  safetyChecks: SafetyCheck;
  chosenOption: CounterfactualOption;
  rejectedOptions: CounterfactualOption[];
  expectedDelaySavingsMinutes: number;
  energySavedImpactKwh: number;
  status: 'PENDING_APPROVAL' | 'ACCEPTED' | 'AUTO_EXECUTED' | 'REJECTED';
}

export interface NetworkKPIs {
  throughputScore: number;       // Composite gaming-resistant score
  activeTrains: number;
  avgDelayMinutes: number;
  freightLoopHoldTimeMin: number; // Down 35%
  totalEnergySavedKwh: number;   // Cumulative 12% savings
  sectionCapacityPercent: number;
  safetyViolations: number;      // Must strictly be 0
}
