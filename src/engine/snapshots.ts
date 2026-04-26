// ============================================================
// Time-Window Snapshot Extraction
// ============================================================
import type { Process, Tick, WindowSnapshot } from '../types';

export function extractWindowSnapshots(
  ticks: Tick[],
  processes: Process[],
  windowSize: number
): WindowSnapshot[] {
  if (ticks.length === 0 || windowSize <= 0) return [];

  const totalTime = ticks[ticks.length - 1].t + 1;
  const snapshots: WindowSnapshot[] = [];
  const completedBefore = new Set<string>();

  for (let windowStart = 0; windowStart < totalTime; windowStart += windowSize) {
    const windowEnd = Math.min(windowStart + windowSize, totalTime);
    const windowTicks = ticks.filter(tk => tk.t >= windowStart && tk.t < windowEnd);

    // Processes completed in this window
    const completedInWindow = processes.filter(p => {
      return p.completionTime !== null &&
             p.completionTime > windowStart &&
             p.completionTime <= windowEnd &&
             !completedBefore.has(p.id);
    });

    // Mark as completed before for next window
    completedInWindow.forEach(p => completedBefore.add(p.id));

    // All completed so far
    const allCompletedSoFar = processes.filter(p =>
      p.completionTime !== null && p.completionTime <= windowEnd
    );

    // In progress: arrived but not completed
    const inProgress = processes.filter(p =>
      p.arrivalTime < windowEnd &&
      (p.completionTime === null || p.completionTime > windowEnd) &&
      p.arrivalTime <= windowEnd
    );

    // Not yet arrived
    const notYetArrived = processes.filter(p => p.arrivalTime >= windowEnd);

    // Metrics for completed so far
    const n = allCompletedSoFar.length;
    const avgTurnaroundSoFar = n > 0
      ? parseFloat((allCompletedSoFar.reduce((s, p) => s + (p.turnaroundTime || 0), 0) / n).toFixed(2))
      : 0;
    const avgWaitingSoFar = n > 0
      ? parseFloat((allCompletedSoFar.reduce((s, p) => s + (p.waitingTime || 0), 0) / n).toFixed(2))
      : 0;

    // CPU utilization this window
    const busyTicks = windowTicks.filter(tk => tk.runningProcessId !== null && !tk.isContextSwitch).length;
    const windowDuration = windowEnd - windowStart;
    const cpuUtilThisWindow = windowDuration > 0
      ? parseFloat(((busyTicks / windowDuration) * 100).toFixed(2))
      : 0;

    const throughputThisWindow = windowDuration > 0
      ? parseFloat((completedInWindow.length / windowDuration).toFixed(4))
      : 0;

    snapshots.push({
      windowStart,
      windowEnd,
      completedInWindow: completedInWindow.map(p => ({ ...p })),
      inProgress: inProgress.map(p => ({ ...p })),
      notYetArrived: notYetArrived.map(p => ({ ...p })),
      avgTurnaroundSoFar,
      avgWaitingSoFar,
      cpuUtilThisWindow,
      throughputThisWindow,
    });
  }

  return snapshots;
}
