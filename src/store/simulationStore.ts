// ============================================================
// Simulation Store — Zustand
// ============================================================
import { create } from 'zustand';
import type { AlgorithmName, AlgorithmResult, SimulationOptions, PlaybackState, SpeedSetting, WindowSnapshot } from '../types';
import { runAllAlgorithms } from '../algorithms';
import { extractWindowSnapshots } from '../engine/snapshots';
import { useWorkloadStore } from './workloadStore';

interface SimulationState {
  // Algorithm selection
  selectedAlgorithm: AlgorithmName | null;

  // Parameters
  options: SimulationOptions;

  // Results
  selectedResult: AlgorithmResult | null;
  allResults: AlgorithmResult[];
  windowSnapshots: WindowSnapshot[];

  // Playback
  playbackState: PlaybackState;
  currentTick: number;
  speed: SpeedSetting;
  animationFrameId: number | null;
  intervalId: ReturnType<typeof setInterval> | null;

  // Actions
  setAlgorithm: (algo: AlgorithmName) => void;
  setOption: <K extends keyof SimulationOptions>(key: K, value: SimulationOptions[K]) => void;
  setSpeed: (s: SpeedSetting) => void;

  runSimulation: () => void;
  pause: () => void;
  resume: () => void;
  step: () => void;
  reset: () => void;
  jumpToTick: (t: number) => void;
  setCurrentTick: (t: number) => void;

  // Internal
  _startPlayback: () => void;
  _stopPlayback: () => void;
}

const SPEED_MAP: Record<SpeedSetting, number> = {
  slow: 1000,
  normal: 200,
  fast: 50,
  instant: 0,
};

export const useSimulationStore = create<SimulationState>((set, get) => ({
  selectedAlgorithm: null,
  options: {
    quantum: 2,
    priorityOrder: 'asc',
    contextSwitchOverhead: false,
    aging: false,
    agingFactor: 5,
    timeWindow: 10,
  },
  selectedResult: null,
  allResults: [],
  windowSnapshots: [],
  playbackState: 'idle',
  currentTick: 0,
  speed: 'normal',
  animationFrameId: null,
  intervalId: null,

  setAlgorithm: (algo) => set({ selectedAlgorithm: algo }),

  setOption: (key, value) => set(state => ({
    options: { ...state.options, [key]: value },
  })),

  setSpeed: (s) => {
    set({ speed: s });
    // Restart playback if currently playing
    const state = get();
    if (state.playbackState === 'playing') {
      state._stopPlayback();
      state._startPlayback();
    }
  },

  runSimulation: () => {
    const state = get();
    const algo = state.selectedAlgorithm;
    if (!algo) return;

    const workload = useWorkloadStore.getState();
    if (!workload.validate()) return;

    const processes = workload.getSimulationProcesses();

    // Run all algorithms for comparison
    const allResults = runAllAlgorithms(processes, state.options);

    // Find the selected algorithm result
    const selectedResult = allResults.find(r => r.name === algo) || null;

    // Extract window snapshots
    const windowSnapshots = selectedResult
      ? extractWindowSnapshots(selectedResult.ticks, selectedResult.processes, state.options.timeWindow)
      : [];

    set({
      allResults,
      selectedResult,
      windowSnapshots,
      currentTick: 0,
      playbackState: 'playing',
    });

    // Start playback
    if (state.speed === 'instant') {
      // Jump to end
      set({
        currentTick: selectedResult ? selectedResult.totalTime - 1 : 0,
        playbackState: 'completed',
      });
    } else {
      get()._startPlayback();
    }
  },

  pause: () => {
    get()._stopPlayback();
    set({ playbackState: 'paused' });
  },

  resume: () => {
    set({ playbackState: 'playing' });
    get()._startPlayback();
  },

  step: () => {
    const state = get();
    if (!state.selectedResult) return;
    const maxTick = state.selectedResult.totalTime - 1;
    const nextTick = Math.min(state.currentTick + 1, maxTick);
    set({
      currentTick: nextTick,
      playbackState: nextTick >= maxTick ? 'completed' : 'paused',
    });
  },

  reset: () => {
    get()._stopPlayback();
    set({
      selectedResult: null,
      allResults: [],
      windowSnapshots: [],
      currentTick: 0,
      playbackState: 'idle',
    });
  },

  jumpToTick: (t) => {
    const state = get();
    if (!state.selectedResult) return;
    const maxTick = state.selectedResult.totalTime - 1;
    const clampedTick = Math.max(0, Math.min(t, maxTick));
    set({
      currentTick: clampedTick,
      playbackState: clampedTick >= maxTick ? 'completed' : state.playbackState,
    });
  },

  setCurrentTick: (t) => set({ currentTick: t }),

  _startPlayback: () => {
    const state = get();
    if (!state.selectedResult) return;

    const interval = setInterval(() => {
      const s = get();
      if (!s.selectedResult) {
        clearInterval(interval);
        return;
      }
      const maxTick = s.selectedResult.totalTime - 1;
      if (s.currentTick >= maxTick) {
        clearInterval(interval);
        set({ playbackState: 'completed', intervalId: null });
        return;
      }
      set({ currentTick: s.currentTick + 1 });
    }, SPEED_MAP[state.speed]);

    set({ intervalId: interval });
  },

  _stopPlayback: () => {
    const state = get();
    if (state.intervalId) {
      clearInterval(state.intervalId);
      set({ intervalId: null });
    }
  },
}));
