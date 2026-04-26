// ============================================================
// Priority Scheduling — Non-Preemptive
// ============================================================
import type { Process, Tick, AlgorithmResult, SimulationOptions } from '../types';
import { computeMetrics } from '../engine/metrics';

function getPriorityValue(p: Process, order: 'asc' | 'desc'): number {
  return order === 'asc' ? p.priority : -p.priority;
}

export function runPriorityNonPreemptive(inputProcesses: Process[], options: SimulationOptions): AlgorithmResult {
  const processes = inputProcesses.map(p => ({ ...p, remainingTime: p.burstTime, state: 'not_arrived' as Process['state'], startTime: null, completionTime: null, firstResponseTick: null, turnaroundTime: null, waitingTime: null, responseTime: null, quantumUsed: 0 }));
  const ticks: Tick[] = [];
  let t = 0;
  const maxTime = Math.max(...processes.map(p => p.arrivalTime + p.burstTime)) * 3;
  let completed = 0;
  let currentProcess: Process | null = null;
  let contextSwitches = 0;
  let lastRunningId: string | null = null;

  const readyQueue: Process[] = [];

  while (completed < processes.length && t < maxTime) {
    // Mark newly arrived
    for (const p of processes) {
      if (p.arrivalTime === t && p.state === 'not_arrived') {
        p.state = 'ready';
        readyQueue.push(p);
      }
    }

    // If no current process, pick highest priority from ready queue
    if (!currentProcess || currentProcess.state === 'completed') {
      readyQueue.sort((a, b) => {
        const pa = getPriorityValue(a, options.priorityOrder);
        const pb = getPriorityValue(b, options.priorityOrder);
        if (pa !== pb) return pa - pb;
        if (a.arrivalTime !== b.arrivalTime) return a.arrivalTime - b.arrivalTime;
        return a.id.localeCompare(b.id);
      });
      currentProcess = readyQueue.shift() || null;
      if (currentProcess) {
        currentProcess.state = 'running';
        if (currentProcess.firstResponseTick === null) currentProcess.firstResponseTick = t;
        if (currentProcess.startTime === null) currentProcess.startTime = t;
      }
    }

    // Context switch check
    if (currentProcess && lastRunningId !== null && lastRunningId !== currentProcess.id && options.contextSwitchOverhead) {
      contextSwitches++;
      ticks.push({
        t, runningProcessId: null,
        readyQueue: readyQueue.map(p => p.id),
        completedIds: processes.filter(p => p.state === 'completed').map(p => p.id),
        isContextSwitch: true,
        processStates: Object.fromEntries(processes.map(p => [p.id, p.state])),
      });
      lastRunningId = currentProcess.id;
      t++;
      continue;
    }

    if (currentProcess) {
      currentProcess.remainingTime--;
      lastRunningId = currentProcess.id;
      if (currentProcess.remainingTime === 0) {
        currentProcess.state = 'completed';
        currentProcess.completionTime = t + 1;
        completed++;
      }
    }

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

  return computeMetrics('Priority (Non-Preemptive)', processes, ticks, contextSwitches);
}
