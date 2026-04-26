// ============================================================
// Metrics Computation Engine
// ============================================================
import type { Process, Tick, AlgorithmResult, AlgorithmName } from '../types';

export function computeMetrics(
  name: AlgorithmName,
  processes: Process[],
  ticks: Tick[],
  contextSwitches: number
): AlgorithmResult {
  const totalTime = ticks.length > 0 ? ticks[ticks.length - 1].t + 1 : 0;

  // Compute per-process metrics
  for (const p of processes) {
    if (p.completionTime !== null) {
      p.turnaroundTime = p.completionTime - p.arrivalTime;
      p.waitingTime = p.turnaroundTime - p.burstTime;
      p.responseTime = p.firstResponseTick !== null ? p.firstResponseTick - p.arrivalTime : 0;
    }
  }

  const completedProcesses = processes.filter(p => p.completionTime !== null);
  const n = completedProcesses.length;

  const avgTurnaround = n > 0
    ? parseFloat((completedProcesses.reduce((s, p) => s + (p.turnaroundTime || 0), 0) / n).toFixed(2))
    : 0;

  const avgWaiting = n > 0
    ? parseFloat((completedProcesses.reduce((s, p) => s + (p.waitingTime || 0), 0) / n).toFixed(2))
    : 0;

  const avgResponse = n > 0
    ? parseFloat((completedProcesses.reduce((s, p) => s + (p.responseTime || 0), 0) / n).toFixed(2))
    : 0;

  // CPU utilization: ticks where CPU was busy (not idle, not context switch)
  const busyTicks = ticks.filter(tk => tk.runningProcessId !== null && !tk.isContextSwitch).length;
  const cpuUtilization = totalTime > 0
    ? parseFloat(((busyTicks / totalTime) * 100).toFixed(2))
    : 0;

  const throughput = totalTime > 0
    ? parseFloat((n / totalTime).toFixed(4))
    : 0;

  return {
    name,
    ticks,
    processes: processes.map(p => ({ ...p })),
    avgTurnaround,
    avgWaiting,
    avgResponse,
    cpuUtilization,
    throughput,
    contextSwitches,
    totalTime,
  };
}
