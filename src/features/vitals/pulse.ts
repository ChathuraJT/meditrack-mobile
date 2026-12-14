import { useSyncExternalStore } from 'react';

/** Simulated readings. The app has no real heart-rate sensor. */
export type PulseReading = { at: Date; bpm: number };

const HOUR = 3_600_000;

// Fixed numbers, so the demo history does not change on every visit.
function demoHistory(now: Date): PulseReading[] {
  const steps = [0, -5, 4, 2, 8, -3, -7, 6, 1, 11, -2, 3, 18, -4];
  return Array.from({ length: 730 }, (_, index) => ({
    at: new Date(now.getTime() - (730 - index) * 12 * HOUR),
    bpm: 72 + steps[(index * 5) % steps.length] - (index % 3),
  }));
}

let readings: PulseReading[] = [
  ...demoHistory(new Date()),
  { at: new Date(), bpm: 72 },
];
const listeners = new Set<() => void>();

export function addSimulatedReading() {
  const bpm = Math.floor(70 + Math.random() * 8);
  readings = [...readings, { at: new Date(), bpm }];
  listeners.forEach((listener) => listener());
}

export function usePulseReadings() {
  return useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    () => readings,
    () => readings,
  );
}

export function readingTime(at: Date) {
  return at.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
}
