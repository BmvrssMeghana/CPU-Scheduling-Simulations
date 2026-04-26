// ============================================================
// Round Robin Scheduling
// ============================================================
import type { Process, Tick, AlgorithmResult, SimulationOptions } from '../types';
import { computeMetrics } from '../engine/metrics';

export function runRoundRobin(inputProcesses: Process[], options: SimulationOptions): AlgorithmResult {
  const quantum = options.quantum || 2;
  const processes = inputProcesses.map(p => ({ ...p, remainingTime: p.burstTime, state: 'not_arrived' as Process['state'], startTime: null, completionTime: null, firstResponseTick: null, turnaroundTime: null, waitingTime: null, responseTime: null, quantumUsed: 0 }));
  const ticks: Tick[] = [];
  let t = 0;
  const maxTime = Math.max(...processes.map(p => p.arrivalTime + p.burstTime)) * 3;
  let completed = 0;
  let contextSwitches = 0;
  let lastRunningId: string | null = null;

  const readyQueue: Process[] = [];
  let currentProcess: Process | null = null;
  let currentQuantumUsed = 0;

  while (completed < processes.length && t < maxTime) {
    // Add newly arrived processes to back of queue
    const newArrivals = processes.filter(p => p.arrivalTime === t && p.state === 'not_arrived');
    newArrivals.sort((a, b) => a.id.localeCompare(b.id));
    for (const p of newArrivals) {
      p.state = 'ready';
      readyQueue.push(p);
    }

    // Check if quantum expired or process completed
    if (currentProcess) {
      if (currentProcess.state === 'completed' || currentQuantumUsed >= quantum) {
        if (currentProcess.state !== 'completed' && currentProcess.remainingTime > 0) {
          // Preempted — move to back of queue
          currentProcess.state = 'waiting';
          readyQueue.push(currentProcess);
        }
        currentProcess = null;
        currentQuantumUsed = 0;
      }
    }

    // Pick next from queue
    if (!currentProcess) {
      currentProcess = readyQueue.shift() || null;
      if (currentProcess) {
        currentProcess.state = 'running';
        currentQuantumUsed = 0;
        if (currentProcess.firstResponseTick === null) currentProcess.firstResponseTick = t;
        if (currentProcess.startTime === null) currentProcess.startTime = t;
      }
    }

    // Context switch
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

    // Execute
    if (currentProcess) {
      currentProcess.remainingTime--;
      currentQuantumUsed++;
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
      currentQuantumUsed = 0;
    }

    t++;
  }

  return computeMetrics('Round Robin', processes, ticks, contextSwitches);
}
