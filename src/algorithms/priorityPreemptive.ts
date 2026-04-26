// ============================================================
// Priority Scheduling — Preemptive
// ============================================================
import type { Process, Tick, AlgorithmResult, SimulationOptions } from '../types';
import { computeMetrics } from '../engine/metrics';

function getPriorityValue(p: Process, order: 'asc' | 'desc'): number {
  return order === 'asc' ? p.priority : -p.priority;
}

export function runPriorityPreemptive(inputProcesses: Process[], options: SimulationOptions): AlgorithmResult {
  const processes = inputProcesses.map(p => ({ ...p, remainingTime: p.burstTime, state: 'not_arrived' as Process['state'], startTime: null, completionTime: null, firstResponseTick: null, turnaroundTime: null, waitingTime: null, responseTime: null, quantumUsed: 0 }));
  const ticks: Tick[] = [];
  let t = 0;
  const maxTime = Math.max(...processes.map(p => p.arrivalTime + p.burstTime)) * 3;
  let completed = 0;
  let currentProcess: Process | null = null;
  let contextSwitches = 0;
  let lastRunningId: string | null = null;

  // Aging tracking
  const waitTicks: Record<string, number> = {};
  const agingBoost: Record<string, number> = {};
  processes.forEach(p => { waitTicks[p.id] = 0; agingBoost[p.id] = 0; });

  while (completed < processes.length && t < maxTime) {
    // Mark newly arrived
    for (const p of processes) {
      if (p.arrivalTime === t && p.state === 'not_arrived') {
        p.state = 'ready';
      }
    }

    // Aging: increment wait ticks for ready/waiting processes
    if (options.aging) {
      for (const p of processes) {
        if (p.state === 'ready' || p.state === 'waiting') {
          waitTicks[p.id]++;
          if (waitTicks[p.id] >= options.agingFactor) {
            agingBoost[p.id]++;
            waitTicks[p.id] = 0;
          }
        }
      }
    }

    // Gather candidates
    const candidates = processes.filter(p => p.state === 'ready' || p.state === 'running' || p.state === 'waiting');

    if (candidates.length > 0) {
      // Sort by effective priority, then arrival, then ID
      candidates.sort((a, b) => {
        const pa = getPriorityValue(a, options.priorityOrder) - agingBoost[a.id];
        const pb = getPriorityValue(b, options.priorityOrder) - agingBoost[b.id];
        if (pa !== pb) return pa - pb;
        if (a.arrivalTime !== b.arrivalTime) return a.arrivalTime - b.arrivalTime;
        return a.id.localeCompare(b.id);
      });

      const best = candidates[0];

      // Preemption
      if (currentProcess && currentProcess.id !== best.id && currentProcess.state === 'running') {
        currentProcess.state = 'waiting';
        contextSwitches++;
      }

      if (lastRunningId !== null && lastRunningId !== best.id && options.contextSwitchOverhead) {
        ticks.push({
          t, runningProcessId: null,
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

      currentProcess = best;
      currentProcess.state = 'running';
      if (currentProcess.firstResponseTick === null) currentProcess.firstResponseTick = t;
      if (currentProcess.startTime === null) currentProcess.startTime = t;
      // Reset aging for running process
      waitTicks[currentProcess.id] = 0;
    } else {
      currentProcess = null;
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

    const readyQueue = processes.filter(p => (p.state === 'ready' || p.state === 'waiting') && (!currentProcess || p.id !== currentProcess.id));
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

  return computeMetrics('Priority (Preemptive)', processes, ticks, contextSwitches);
}
