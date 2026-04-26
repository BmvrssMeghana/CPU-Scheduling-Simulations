// ============================================================
// SRTF — Shortest Remaining Time First (Preemptive SJF)
// ============================================================
import type { Process, Tick, AlgorithmResult, SimulationOptions } from '../types';
import { computeMetrics } from '../engine/metrics';

export function runSRTF(inputProcesses: Process[], options: SimulationOptions): AlgorithmResult {
  const processes = inputProcesses.map(p => ({ ...p, remainingTime: p.burstTime, state: 'not_arrived' as Process['state'], startTime: null, completionTime: null, firstResponseTick: null, turnaroundTime: null, waitingTime: null, responseTime: null, quantumUsed: 0 }));
  const ticks: Tick[] = [];
  let t = 0;
  const maxTime = Math.max(...processes.map(p => p.arrivalTime + p.burstTime)) * 3;
  let completed = 0;
  let currentProcess: Process | null = null;
  let contextSwitches = 0;
  let lastRunningId: string | null = null;

  while (completed < processes.length && t < maxTime) {
    // Mark newly arrived
    for (const p of processes) {
      if (p.arrivalTime === t && p.state === 'not_arrived') {
        p.state = 'ready';
      }
    }

    // Gather all ready + currently running processes
    const candidates = processes.filter(p => p.state === 'ready' || p.state === 'running' || p.state === 'waiting');

    if (candidates.length > 0) {
      // Sort by remaining time, then arrival, then ID
      candidates.sort((a, b) => a.remainingTime - b.remainingTime || a.arrivalTime - b.arrivalTime || a.id.localeCompare(b.id));
      const best = candidates[0];

      // Preemption check
      if (currentProcess && currentProcess.id !== best.id && currentProcess.state === 'running') {
        currentProcess.state = 'waiting';
        contextSwitches++;
      }

      if (!currentProcess || currentProcess.id !== best.id) {
        // Context switch overhead
        if (lastRunningId !== null && lastRunningId !== best.id && options.contextSwitchOverhead) {
          ticks.push({
            t,
            runningProcessId: null,
            readyQueue: processes.filter(p => (p.state === 'ready' || p.state === 'waiting') && p.id !== best.id).map(p => p.id),
            completedIds: processes.filter(p => p.state === 'completed').map(p => p.id),
            isContextSwitch: true,
            processStates: Object.fromEntries(processes.map(p => [p.id, p.state])),
          });
          lastRunningId = best.id;
          currentProcess = best;
          currentProcess.state = 'running';
          if (currentProcess.firstResponseTick === null) currentProcess.firstResponseTick = t + 1;
          if (currentProcess.startTime === null) currentProcess.startTime = t + 1;
          t++;
          continue;
        }
      }

      currentProcess = best;
      currentProcess.state = 'running';
      if (currentProcess.firstResponseTick === null) currentProcess.firstResponseTick = t;
      if (currentProcess.startTime === null) currentProcess.startTime = t;
    } else {
      currentProcess = null;
    }

    // Execute
    if (currentProcess) {
      currentProcess.remainingTime--;
      lastRunningId = currentProcess.id;

      if (currentProcess.remainingTime === 0) {
        currentProcess.state = 'completed';
        currentProcess.completionTime = t + 1;
        completed++;
      }
    }

    const readyQueue = processes.filter(p => (p.state === 'ready' || p.state === 'waiting') && (!currentProcess || p.id !== currentProcess.id));
    readyQueue.sort((a, b) => a.remainingTime - b.remainingTime || a.arrivalTime - b.arrivalTime || a.id.localeCompare(b.id));

    ticks.push({
      t,
      runningProcessId: currentProcess?.id || null,
      readyQueue: readyQueue.map(p => p.id),
      completedIds: processes.filter(p => p.state === 'completed').map(p => p.id),
      isContextSwitch: false,
      processStates: Object.fromEntries(processes.map(p => [p.id, p.state])),
    });

    if (currentProcess && currentProcess.state === 'completed') {
      currentProcess = null;
    }

    t++;
  }

  return computeMetrics('SRTF', processes, ticks, contextSwitches);
}
