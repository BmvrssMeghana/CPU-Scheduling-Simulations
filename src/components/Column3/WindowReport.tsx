import { useState } from 'react';
import { useSimulationStore } from '../../store/simulationStore';

export function WindowReport() {
  const { windowSnapshots, currentTick, selectedResult } = useSimulationStore();
  const [collapsed, setCollapsed] = useState<Record<number, boolean>>({});

  if (!selectedResult || windowSnapshots.length === 0) return null;

  // Only show windows up to current tick
  const visibleSnapshots = windowSnapshots.filter(s => s.windowStart <= currentTick);

  return (
    <div className="space-y-3">
      <h3 className="text-sm font-semibold text-slate-300">Time-Window Reports</h3>
      {visibleSnapshots.map((snap, i) => {
        const isCollapsed = collapsed[i];
        const colors = ['border-indigo-800/40', 'border-purple-800/40', 'border-cyan-800/40', 'border-emerald-800/40'];
        return (
          <div key={i} className={`bg-slate-800/40 rounded-xl border ${colors[i % colors.length]} overflow-hidden`}>
            <button onClick={() => setCollapsed(c => ({ ...c, [i]: !c[i] }))}
              className="w-full px-3 py-2 flex items-center justify-between text-left hover:bg-slate-700/20 transition-colors">
              <span className="text-xs font-semibold text-slate-300">
                Window: t={snap.windowStart} → t={snap.windowEnd}
              </span>
              <span className="text-slate-500 text-xs">{isCollapsed ? '▸' : '▾'}</span>
            </button>

            {!isCollapsed && (
              <div className="px-3 pb-3 space-y-3">
                {/* Completed */}
                <div>
                  <div className="text-[10px] text-emerald-400 font-semibold mb-1">Completed ({snap.completedInWindow.length})</div>
                  {snap.completedInWindow.length > 0 ? (
                    <div className="overflow-x-auto">
                      <table className="w-full text-[10px]">
                        <thead><tr className="text-slate-500">
                          <th className="text-left px-1 py-0.5">ID</th>
                          <th className="text-left px-1 py-0.5">Arr</th>
                          <th className="text-left px-1 py-0.5">Burst</th>
                          <th className="text-left px-1 py-0.5">Comp</th>
                          <th className="text-left px-1 py-0.5">TAT</th>
                          <th className="text-left px-1 py-0.5">Wait</th>
                          <th className="text-left px-1 py-0.5">Resp</th>
                        </tr></thead>
                        <tbody>
                          {snap.completedInWindow.map(p => (
                            <tr key={p.id} className="text-slate-300">
                              <td className="px-1 py-0.5 font-mono" style={{ color: p.color }}>{p.id}</td>
                              <td className="px-1 py-0.5">{p.arrivalTime}</td>
                              <td className="px-1 py-0.5">{p.burstTime}</td>
                              <td className="px-1 py-0.5">{p.completionTime}</td>
                              <td className="px-1 py-0.5">{p.turnaroundTime}</td>
                              <td className="px-1 py-0.5">{p.waitingTime}</td>
                              <td className="px-1 py-0.5">{p.responseTime}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  ) : <p className="text-[10px] text-slate-600 italic">None</p>}
                </div>

                {/* In Progress */}
                <div>
                  <div className="text-[10px] text-amber-400 font-semibold mb-1">In Progress ({snap.inProgress.length})</div>
                  {snap.inProgress.length > 0 ? (
                    <div className="flex flex-wrap gap-1">
                      {snap.inProgress.map(p => (
                        <span key={p.id} className="px-1.5 py-0.5 rounded text-[10px] font-mono bg-amber-900/20 text-amber-300 border border-amber-800/30">
                          {p.id}
                        </span>
                      ))}
                    </div>
                  ) : <p className="text-[10px] text-slate-600 italic">None</p>}
                </div>

                {/* Not Yet Arrived */}
                {snap.notYetArrived.length > 0 && (
                  <div>
                    <div className="text-[10px] text-slate-500 font-semibold mb-1">Not Yet Arrived</div>
                    <p className="text-[10px] text-slate-600">
                      {snap.notYetArrived.map(p => `${p.id} (t=${p.arrivalTime})`).join(', ')}
                    </p>
                  </div>
                )}

                {/* Metrics */}
                <div className="grid grid-cols-2 gap-2 pt-1 border-t border-slate-700/30">
                  <div className="text-[10px]">
                    <span className="text-slate-500">Avg TAT: </span>
                    <span className="text-slate-300 font-semibold">{snap.avgTurnaroundSoFar}</span>
                  </div>
                  <div className="text-[10px]">
                    <span className="text-slate-500">Avg Wait: </span>
                    <span className="text-slate-300 font-semibold">{snap.avgWaitingSoFar}</span>
                  </div>
                  <div className="text-[10px]">
                    <span className="text-slate-500">CPU Util: </span>
                    <span className="text-slate-300 font-semibold">{snap.cpuUtilThisWindow}%</span>
                  </div>
                  <div className="text-[10px]">
                    <span className="text-slate-500">Throughput: </span>
                    <span className="text-slate-300 font-semibold">{snap.throughputThisWindow}</span>
                  </div>
                </div>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
