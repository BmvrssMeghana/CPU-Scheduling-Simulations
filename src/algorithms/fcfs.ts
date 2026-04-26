// ============================================================
// FCFS — First Come First Served
// ============================================================
import type { Process, Tick, AlgorithmResult, SimulationOptions } from '../types';
import { computeMetrics } from '../engine/metrics';

export function runFCFS(inputProcesses: Process[], options: SimulationOptions): AlgorithmResult {
  const processes = inputProcesses.map(p => ({ ...p, remainingTime: p.burstTime, state: 'not_arrived' as Process['state'], startTime: null, completionTime: null, firstResponseTick: null, turnaroundTime: null, waitingTime: null, responseTime: null, quantumUsed: 0 }));
  const ticks: Tick[] = [];
  let t = 0;
  const maxTime = Math.max(...processes.map(p => p.arrivalTime + p.burstTime)) * 3;
  let completed = 0;
  let currentProcess: Process | null = null;
  let contextSwitches = 0;
  let lastRunningId: string | null = null;

  // Sort by arrival time, then by ID
  const queue: Process[] = [];

  while (completed < processes.length && t < maxTime) {
    // Add newly arrived processes to queue
    for (const p of processes) {
      if (p.arrivalTime === t && p.state === 'not_arrived') {
        p.state = 'ready';
        queue.push(p);
      }
    }

    // Sort queue by arrival time, then by ID (FCFS order)
    queue.sort((a, b) => a.arrivalTime - b.arrivalTime || a.id.localeCompare(b.id));

    // If no current process, pick from queue
    if (!currentProcess || currentProcess.state === 'completed') {
      currentProcess = queue.shift() || null;
      if (currentProcess) {
        currentProcess.state = 'running';
        if (currentProcess.firstResponseTick === null) {
          currentProcess.firstResponseTick = t;
        }
        if (currentProcess.startTime === null) {
          currentProcess.startTime = t;
        }
      }
    }

    // Check for context switch
    let isCS = false;
    if (currentProcess && lastRunningId !== null && lastRunningId !== currentProcess.id && options.contextSwitchOverhead) {
      isCS = true;
      contextSwitches++;
      // Record context switch tick
      ticks.push({
        t,
        runningProcessId: null,
        readyQueue: queue.map(p => p.id),
        completedIds: processes.filter(p => p.state === 'completed').map(p => p.id),
        isContextSwitch: true,
        processStates: Object.fromEntries(processes.map(p => [p.id, p.state])),
      });
      lastRunningId = currentProcess.id;
      t++;
      continue;
    }

    // Execute current process
    if (currentProcess) {
      currentProcess.remainingTime--;
      lastRunningId = currentProcess.id;

      if (currentProcess.remainingTime === 0) {
        currentProcess.state = 'completed';
        currentProcess.completionTime = t + 1;
        completed++;
      }
    }

    // Record tick
    const tick: Tick = {
      t,
      runningProcessId: currentProcess?.id || null,
      readyQueue: queue.map(p => p.id),
      completedIds: processes.filter(p => p.state === 'completed').map(p => p.id),
      isContextSwitch: isCS,
      processStates: Object.fromEntries(processes.map(p => [p.id, p.state])),
    };
    ticks.push(tick);

    // Mark completed process
    if (currentProcess && currentProcess.state === 'completed') {
      currentProcess = null;
    }

    t++;
  }

  return computeMetrics('FCFS', processes, ticks, contextSwitches);
}
