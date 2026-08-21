// Mock event emitter for demo page — client side only
// Start and stop functions mutate the Zustand store to simulate telemetry.
// Usage: const runner = startMockEmitter(); runner.stop();

import { useUIStore } from '../store/useUIStore';

let intervalId: number | null = null;

export function startMockEmitter(interval = 2200) {
  const store = useUIStore.getState();
  if (intervalId) return { running: true, stop: () => stopMockEmitter() };

  intervalId = window.setInterval(() => {
    // cycle modes randomly for demo
    const modes = ['AUTO', 'ADVISORY', 'MANUAL'] as const;
    const r = Math.floor(Math.random() * 3);
    useUIStore.setState({
      metrics: {
        throughput: Math.round(6 + Math.random() * 18),
        freightHold: Math.round(2 + Math.random() * 12),
        energySaved: Math.round(3 + Math.random() * 12)
      },
      mode: modes[r]
    });

    // Occasionally trigger a brief fracture or breakdown
    if (Math.random() > 0.8) {
      useUIStore.setState({ fractureSignal: true });
      window.setTimeout(() => useUIStore.setState({ fractureSignal: false }), 1200);
    }
    if (Math.random() > 0.9) {
      useUIStore.setState({ signalFailure: true });
      window.setTimeout(() => useUIStore.setState({ signalFailure: false }), 1600);
    }
  }, interval);

  return {
    running: true,
    stop: () => stopMockEmitter()
  };
}

export function stopMockEmitter() {
  if (!intervalId) return;
  clearInterval(intervalId);
  intervalId = null;
  return { stopped: true };
}
