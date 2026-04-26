import { useMemo } from 'react';
import { useSimulationStore } from '../../store/simulationStore';

export function Conclusion() {
  const { allResults, playbackState } = useSimulationStore();

  const conclusion = useMemo(() => {
    if (allResults.length === 0 || playbackState !== 'completed') return null;
    const r = allResults;
    const bestTAT = r.reduce((a, b) => a.avgTurnaround < b.avgTurnaround ? a : b);
    const bestWait = r.reduce((a, b) => a.avgWaiting < b.avgWaiting ? a : b);
    const bestResp = r.reduce((a, b) => a.avgResponse < b.avgResponse ? a : b);
    const bestCPU = r.reduce((a, b) => a.cpuUtilization > b.cpuUtilization ? a : b);
    const worstWait = r.reduce((a, b) => a.avgWaiting > b.avgWaiting ? a : b);

    const scores: Record<string, number> = {};
    r.forEach(res => { scores[res.name] = 0; });
    if (scores[bestTAT.name] !== undefined) scores[bestTAT.name] += 2;
    if (scores[bestWait.name] !== undefined) scores[bestWait.name] += 2;
    if (scores[bestResp.name] !== undefined) scores[bestResp.name] += 1;
    if (scores[bestCPU.name] !== undefined) scores[bestCPU.name] += 1;

    const overallBest = Object.entries(scores).sort((a, b) => b[1] - a[1])[0][0];
    const starvationAlgos = ['SJF', 'SRTF', 'Priority (Preemptive)', 'Priority (Non-Preemptive)'];
    const n = r[0]?.processes?.length || 0;

    const improvement = worstWait.avgWaiting > 0
      ? ((1 - bestWait.avgWaiting / worstWait.avgWaiting) * 100).toFixed(0)
      : '0';

    return { bestTAT, bestWait, bestResp, bestCPU, overallBest, starvationAlgos, n, improvement, worstWait };
  }, [allResults, playbackState]);

  if (!conclusion) return null;

  return (
    <div className="space-y-3">
      <h3 className="text-sm font-semibold text-slate-300">Recommendation</h3>
      <div className="bg-gradient-to-br from-indigo-900/30 to-purple-900/20 rounded-xl border border-indigo-800/30 p-4 space-y-3">
        <p className="text-xs text-slate-300 leading-relaxed">
          For this workload of <span className="text-indigo-400 font-semibold">{conclusion.n} processes</span>:
        </p>

        <ul className="space-y-1.5 text-xs">
          <li className="text-slate-300">
            <span className="text-indigo-400">Best Avg Waiting Time:</span>{' '}
            <span className="font-bold text-white">{conclusion.bestWait.name}</span>{' '}
            <span className="text-slate-400">({conclusion.bestWait.avgWaiting} units)</span>
            {' — '}
            <span className="text-emerald-400">{conclusion.improvement}% better</span>
            <span className="text-slate-500"> than worst ({conclusion.worstWait.name}: {conclusion.worstWait.avgWaiting})</span>
          </li>
          <li className="text-slate-300">
            <span className="text-indigo-400">Best Turnaround Time:</span>{' '}
            <span className="font-bold text-white">{conclusion.bestTAT.name}</span>{' '}
            <span className="text-slate-400">({conclusion.bestTAT.avgTurnaround} units)</span>
          </li>
          <li className="text-slate-300">
            <span className="text-indigo-400">Best Responsiveness:</span>{' '}
            <span className="font-bold text-white">{conclusion.bestResp.name}</span>{' '}
            <span className="text-slate-400">({conclusion.bestResp.avgResponse} units first response)</span>
          </li>
          <li className="text-slate-300">
            <span className="text-indigo-400">Best CPU Utilization:</span>{' '}
            <span className="font-bold text-white">{conclusion.bestCPU.name}</span>{' '}
            <span className="text-slate-400">({conclusion.bestCPU.cpuUtilization}%)</span>
          </li>
        </ul>

        <div className="pt-2 border-t border-indigo-800/30">
          <p className="text-xs text-white font-semibold">
            Overall Recommendation: <span className="text-emerald-400">{conclusion.overallBest}</span>
          </p>
          <p className="text-[11px] text-slate-400 mt-1 leading-relaxed">
            {conclusion.overallBest} achieves the best balance of metrics for this workload.
            {conclusion.starvationAlgos.includes(conclusion.overallBest)
            }
            {' '}FCFS and Round Robin are starvation-free alternatives.
          </p>
        </div>
      </div>
    </div >
  );
}
