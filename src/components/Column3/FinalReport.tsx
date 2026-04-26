import { useSimulationStore } from '../../store/simulationStore';

export function FinalReport() {
  const { selectedResult, playbackState } = useSimulationStore();
  if (!selectedResult || playbackState !== 'completed') return null;

  const procs = [...selectedResult.processes].sort((a, b) => a.id.localeCompare(b.id));

  return (
    <div className="space-y-3">
      <h3 className="text-sm font-semibold text-slate-300">
        Final Report — {selectedResult.name}
      </h3>

      {/* Full process table */}
      <div className="bg-slate-800/40 rounded-xl border border-slate-700/30 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-[10px]">
            <thead>
              <tr className="text-slate-500 border-b border-slate-700/30">
                <th className="text-left px-2 py-1.5">Process</th>
                <th className="text-left px-2 py-1.5" title="Arrival Time">Arr</th>
                <th className="text-left px-2 py-1.5" title="Burst Time">Burst</th>
                <th className="text-left px-2 py-1.5" title="Priority">Pri</th>
                <th className="text-left px-2 py-1.5" title="Completion Time">Comp</th>
                <th className="text-left px-2 py-1.5" title="Turnaround Time = Completion - Arrival">TAT</th>
                <th className="text-left px-2 py-1.5" title="Waiting Time = TAT - Burst">Wait</th>
                <th className="text-left px-2 py-1.5" title="Response Time = First CPU - Arrival">Resp</th>
              </tr>
            </thead>
            <tbody>
              {procs.map(p => (
                <tr key={p.id} className="border-b border-slate-800/50 hover:bg-slate-700/20">
                  <td className="px-2 py-1 font-mono font-semibold" style={{ color: p.color }}>{p.id}</td>
                  <td className="px-2 py-1 text-slate-300">{p.arrivalTime}</td>
                  <td className="px-2 py-1 text-slate-300">{p.burstTime}</td>
                  <td className="px-2 py-1 text-slate-300">{p.priority}</td>
                  <td className="px-2 py-1 text-slate-300">{p.completionTime}</td>
                  <td className="px-2 py-1 text-indigo-400 font-semibold">{p.turnaroundTime}</td>
                  <td className="px-2 py-1 text-amber-400 font-semibold">{p.waitingTime}</td>
                  <td className="px-2 py-1 text-cyan-400 font-semibold">{p.responseTime}</td>
                </tr>
              ))}
              {/* Averages row */}
              <tr className="bg-slate-700/20 font-bold text-slate-200">
                <td className="px-2 py-1.5" colSpan={4}>Average</td>
                <td className="px-2 py-1.5">—</td>
                <td className="px-2 py-1.5 text-indigo-400">{selectedResult.avgTurnaround}</td>
                <td className="px-2 py-1.5 text-amber-400">{selectedResult.avgWaiting}</td>
                <td className="px-2 py-1.5 text-cyan-400">{selectedResult.avgResponse}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* Summary metrics */}
      <div className="grid grid-cols-2 gap-2">
        {[
          { label: 'Total Time', value: `${selectedResult.totalTime} units`, color: 'text-slate-200' },
          { label: 'CPU Utilization', value: `${selectedResult.cpuUtilization}%`, color: 'text-emerald-400' },
          { label: 'Avg Turnaround', value: `${selectedResult.avgTurnaround}`, color: 'text-indigo-400' },
          { label: 'Avg Waiting', value: `${selectedResult.avgWaiting}`, color: 'text-amber-400' },
          { label: 'Avg Response', value: `${selectedResult.avgResponse}`, color: 'text-cyan-400' },
          { label: 'Context Switches', value: `${selectedResult.contextSwitches}`, color: 'text-orange-400' },
        ].map(m => (
          <div key={m.label} className="bg-slate-800/40 rounded-lg p-2 border border-slate-700/30">
            <div className="text-[10px] text-slate-500">{m.label}</div>
            <div className={`text-sm font-bold ${m.color}`}>{m.value}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
