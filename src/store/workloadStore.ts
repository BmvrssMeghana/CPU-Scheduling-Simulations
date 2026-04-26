// ============================================================
// Workload Store — Zustand
// ============================================================
import { create } from 'zustand';
import type { Process, RawProcessInput, InputMode, ValidationError } from '../types';
import { assignColor } from '../utils/colorAssigner';
import { validateWorkload, hasBlockingErrors } from '../parsers/validator';
import { SAMPLE_WORKLOADS } from '../data/sampleWorkloads';

interface WorkloadState {
  processes: RawProcessInput[];
  inputMode: InputMode;
  validationErrors: ValidationError[];
  warnings: string[];

  setInputMode: (mode: InputMode) => void;
  setProcesses: (p: RawProcessInput[]) => void;
  addProcess: () => void;
  removeProcess: (index: number) => void;
  updateProcess: (index: number, field: keyof RawProcessInput, value: string) => void;
  loadSample: (index: number) => void;
  clearAll: () => void;
  validate: () => boolean;
  setWarnings: (w: string[]) => void;
  getSimulationProcesses: () => Process[];
}

// Pre-load Sample A
const defaultProcesses: RawProcessInput[] = SAMPLE_WORKLOADS[0].processes.map(p => ({
  id: p.id,
  arrivalTime: p.arrivalTime,
  burstTime: p.burstTime,
  priority: p.priority,
}));

export const useWorkloadStore = create<WorkloadState>((set, get) => ({
  processes: defaultProcesses,
  inputMode: 'sample',
  validationErrors: [],
  warnings: [],

  setInputMode: (mode) => set({ inputMode: mode }),

  setProcesses: (p) => set({ processes: p, validationErrors: [] }),

  addProcess: () => set(state => ({
    processes: [
      ...state.processes,
      { id: `P${state.processes.length + 1}`, arrivalTime: 0, burstTime: 1, priority: 0 },
    ],
  })),

  removeProcess: (index) => set(state => ({
    processes: state.processes.filter((_, i) => i !== index),
  })),

  updateProcess: (index, field, value) => set(state => {
    const updated = [...state.processes];
    updated[index] = { ...updated[index], [field]: value };
    return { processes: updated };
  }),

  loadSample: (index) => {
    const sample = SAMPLE_WORKLOADS[index];
    if (sample) {
      set({
        processes: sample.processes.map(p => ({
          id: p.id,
          arrivalTime: p.arrivalTime,
          burstTime: p.burstTime,
          priority: p.priority,
        })),
        inputMode: 'sample',
        validationErrors: [],
        warnings: [],
      });
    }
  },

  clearAll: () => set({ processes: [], validationErrors: [], warnings: [] }),

  validate: () => {
    const errors = validateWorkload(get().processes);
    set({ validationErrors: errors });
    return !hasBlockingErrors(errors);
  },

  setWarnings: (w) => set({ warnings: w }),

  getSimulationProcesses: (): Process[] => {
    return get().processes.map((p, i) => ({
      id: p.id.trim(),
      arrivalTime: Math.round(Number(p.arrivalTime)),
      burstTime: Math.round(Number(p.burstTime)),
      priority: Number(p.priority) || 0,
      color: assignColor(i),
      remainingTime: Math.round(Number(p.burstTime)),
      state: 'not_arrived' as const,
      startTime: null,
      completionTime: null,
      firstResponseTick: null,
      turnaroundTime: null,
      waitingTime: null,
      responseTime: null,
      quantumUsed: 0,
    }));
  },
}));
