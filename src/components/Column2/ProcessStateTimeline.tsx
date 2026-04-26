import { useRef } from 'react';
import { useSimulationStore } from '../../store/simulationStore';

const STATE_COLORS: Record<string, string> = {
  not_arrived: 'transparent',
  ready: '#eab308',
  running: '#22c55e',
  waiting: '#f97316',
  completed: '#64748b',
};

export function ProcessStateTimeline() {
  const containerRef = useRef<HTMLDivElement>(null);
  const { selectedResult, currentTick } = useSimulationStore();
  if (!selectedResult || selectedResult.ticks.length === 0) return null;

  const processes = selectedResult.processes;
  const totalTicks = Math.min(selectedResult.totalTime, currentTick + 1);
  const cellSize = 18;

  return (
    <div className="space-y-2">
      <h3 className="text-sm font-semibold text-slate-300">Process State Timeline</h3>
      <div ref={containerRef} className="overflow-x-auto rounded-xl border border-slate-700/30 bg-slate-900/50 p-2">
        <div style={{ minWidth: 60 + totalTicks * cellSize }}>
          {/* Header row */}
          <div className="flex items-center" style={{ height: cellSize }}>
            <div className="w-[50px] flex-shrink-0" />
            {Array.from({ length: totalTicks }, (_, i) => (
              <div key={i} className={`flex-shrink-0 text-center text-[8px] font-mono ${i === currentTick ? 'text-red-400 font-bold' : 'text-slate-600'
                }`} style={{ width: cellSize }}>
                {i % 5 === 0 ? i : ''}
              </div>
            ))}
          </div>

          {/* Process rows */}
          {processes.map((proc) => (
            <div key={proc.id} className="flex items-center" style={{ height: cellSize }}>
              <div className="w-[50px] flex-shrink-0 text-[10px] font-mono text-slate-400 pr-1 text-right flex items-center justify-end gap-1">
                <span className="w-2 h-2 rounded-full" style={{ backgroundColor: proc.color }} />
                {proc.id}
              </div>
              {Array.from({ length: totalTicks }, (_, t) => {
                const tick = selectedResult.ticks[t];
                const state = tick?.processStates[proc.id] || 'not_arrived';
                return (
                  <div
                    key={t}
                    className={`flex-shrink-0 border border-slate-800/50 ${t === currentTick ? 'ring-1 ring-red-500/50' : ''}`}
                    style={{
                      width: cellSize - 1,
                      height: cellSize - 1,
                      backgroundColor: STATE_COLORS[state] || 'transparent',
                      opacity: state === 'not_arrived' ? 0.1 : 0.8,
                    }}
                    title={`${proc.id} at t=${t}: ${state}`}
                  />
                );
              })}
            </div>
          ))}

          {/* Legend */}
          <div className="flex gap-3 mt-2 pl-[50px]">
            {Object.entries(STATE_COLORS).filter(([k]) => k !== 'not_arrived').map(([state, color]) => (
              <div key={state} className="flex items-center gap-1">
                <div className="w-3 h-3 rounded-sm" style={{ backgroundColor: color, opacity: 0.8 }} />
                <span className="text-[9px] text-slate-500 capitalize">{state}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
