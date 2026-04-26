// ============================================================
// Algorithm Dispatcher — run any or all algorithms
// ============================================================
import type { Process, AlgorithmResult, AlgorithmName, SimulationOptions } from '../types';
import { runFCFS } from './fcfs';
import { runSJF } from './sjf';
import { runSRTF } from './srtf';
import { runPriorityPreemptive } from './priorityPreemptive';
import { runPriorityNonPreemptive } from './priorityNonPreemptive';
import { runRoundRobin } from './roundRobin';

const ALGORITHM_MAP: Record<AlgorithmName, (p: Process[], o: SimulationOptions) => AlgorithmResult> = {
  'FCFS': runFCFS,
  'SJF': runSJF,
  'SRTF': runSRTF,
  'Priority (Preemptive)': runPriorityPreemptive,
  'Priority (Non-Preemptive)': runPriorityNonPreemptive,
  'Round Robin': runRoundRobin,
};

export const ALL_ALGORITHMS: AlgorithmName[] = [
  'FCFS', 'SJF', 'SRTF', 'Priority (Preemptive)', 'Priority (Non-Preemptive)', 'Round Robin'
];

export function runAlgorithm(name: AlgorithmName, processes: Process[], options: SimulationOptions): AlgorithmResult {
  const fn = ALGORITHM_MAP[name];
  if (!fn) throw new Error(`Unknown algorithm: ${name}`);
  return fn(processes, options);
}

export function runAllAlgorithms(processes: Process[], options: SimulationOptions): AlgorithmResult[] {
  return ALL_ALGORITHMS.map(name => runAlgorithm(name, processes, options));
}
