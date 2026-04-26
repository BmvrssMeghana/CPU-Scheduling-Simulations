// ============================================================
// CPU Scheduling Algorithm Simulator — Core Types
// ============================================================

/** Process state lifecycle */
export type ProcessState = 'not_arrived' | 'ready' | 'running' | 'waiting' | 'completed';

/** Supported scheduling algorithms */
export type AlgorithmName =
  | 'FCFS'
  | 'SJF'
  | 'SRTF'
  | 'Priority (Preemptive)'
  | 'Priority (Non-Preemptive)'
  | 'Round Robin';

/** A single process in the workload */
export interface Process {
  id: string;
  arrivalTime: number;
  burstTime: number;
  priority: number;        // lower number = higher priority by default
  color: string;
  // Runtime state
  remainingTime: number;
  state: ProcessState;
  startTime: number | null;        // first CPU assignment tick
  completionTime: number | null;
  firstResponseTick: number | null;
  // Computed metrics
  turnaroundTime: number | null;
  waitingTime: number | null;
  responseTime: number | null;
  // RR tracking
  quantumUsed: number;
}

/** One tick of simulation state */
export interface Tick {
  t: number;
  runningProcessId: string | null;   // null = idle
  readyQueue: string[];              // Process IDs in queue order
  completedIds: string[];
  isContextSwitch: boolean;
  processStates: Record<string, ProcessState>;
}

/** Result of running one algorithm on a workload */
export interface AlgorithmResult {
  name: AlgorithmName;
  ticks: Tick[];
  processes: Process[];              // final state with all metrics
  avgTurnaround: number;
  avgWaiting: number;
  avgResponse: number;
  cpuUtilization: number;
  throughput: number;
  contextSwitches: number;
  totalTime: number;
}

/** Time-window snapshot report */
export interface WindowSnapshot {
  windowStart: number;
  windowEnd: number;
  completedInWindow: Process[];
  inProgress: Process[];
  notYetArrived: Process[];
  avgTurnaroundSoFar: number;
  avgWaitingSoFar: number;
  cpuUtilThisWindow: number;
  throughputThisWindow: number;
}

/** Simulation options/parameters */
export interface SimulationOptions {
  quantum: number;
  priorityOrder: 'asc' | 'desc';     // asc = lower number = higher priority
  contextSwitchOverhead: boolean;
  aging: boolean;
  agingFactor: number;
  timeWindow: number;
}

/** Input mode for workload entry */
export type InputMode = 'manual' | 'csv' | 'excel' | 'sample';

/** Playback state */
export type PlaybackState = 'idle' | 'playing' | 'paused' | 'completed';

/** Speed setting */
export type SpeedSetting = 'slow' | 'normal' | 'fast' | 'instant';

/** Validation error for a process row */
export interface ValidationError {
  rowIndex: number;
  field: string;
  message: string;
}

/** Raw process input (before validation) */
export interface RawProcessInput {
  id: string;
  arrivalTime: string | number;
  burstTime: string | number;
  priority: string | number;
}
