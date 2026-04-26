import { useSimulationStore } from '../../store/simulationStore';

export function ComparisonTable() {
  const { allResults, selectedAlgorithm, playbackState, options } = useSimulationStore();
  if (allResults.length === 0 || playbackState === 'idle') return null;

  const metrics = ['avgTurnaround', 'avgWaiting', 'avgResponse', 'cpuUtilization', 'throughput', 'contextSwitches'] as const;
  const metricLabels = ['Avg TAT', 'Avg Wait', 'Avg Resp', 'CPU %', 'Thruput', 'Ctx Sw'];

  const bestIdx: Record<string, number> = {};
  const worstIdx: Record<string, number> = {};
  metrics.forEach((m, mi) => {
    let bestI = 0, worstI = 0;
    allResults.forEach((r, i) => {
      const val = r[m];
      const bestVal = allResults[bestI][m];
      const worstVal = allResults[worstI][m];
      if (m === 'cpuUtilization' || m === 'throughput') {
        if (val > bestVal) bestI = i;
        if (val < worstVal) worstI = i;
      } else {
        if (val < bestVal) bestI = i;
        if (val > worstVal) worstI = i;
      }
    });
    bestIdx[metrics[mi]] = bestI;
    worstIdx[metrics[mi]] = worstI;
  });

  return (
    <div className="space-y-3">
      <h3 className="text-sm font-semibold text-slate-300">Algorithm Comparison</h3>
      <div className="bg-slate-800/40 rounded-xl border border-slate-700/30 overflow-hidden overflow-x-auto">
        <table className="w-full text-[10px]">
          <thead>
            <tr className="text-slate-500 border-b border-slate-700/30">
              <th className="text-left px-2 py-1.5">Algorithm</th>
              {metricLabels.map(l => <th key={l} className="text-left px-2 py-1.5">{l}</th>)}
            </tr>
          </thead>
          <tbody>
            {allResults.map((r, ri) => {
              const isSelected = r.name === selectedAlgorithm;
              const label = r.name === 'Round Robin' ? `Round Robin (q=${options.quantum})` : r.name;
              return (
                <tr key={r.name}
                  className={`border-b border-slate-800/50 ${isSelected ? 'bg-indigo-900/20 border-l-2 border-l-indigo-500' : 'hover:bg-slate-700/20'}`}>
                  <td className={`px-2 py-1.5 font-semibold whitespace-nowrap ${isSelected ? 'text-indigo-400' : 'text-slate-300'}`}>
                    {isSelected && '▸ '}{label}
                  </td>
                  {metrics.map((m) => {
                    const isBest = bestIdx[m] === ri;
                    const isWorst = worstIdx[m] === ri;
                    return (
                      <td key={m} className={`px-2 py-1.5 ${isBest ? 'text-emerald-400 font-bold' : isWorst ? 'text-red-400' : 'text-slate-300'}`}>
                        {isBest}{isWorst}
                        {m === 'throughput' ? r[m].toFixed(3) : r[m]}
                      </td>
                    );
                  })}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
