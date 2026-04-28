import { motion, AnimatePresence } from 'framer-motion';
import { useSimulationStore } from '../../store/simulationStore';

export function ReadyQueue() {
  const { selectedResult, currentTick } = useSimulationStore();
  if (!selectedResult) return null;

  const tick = selectedResult.ticks[currentTick];
  if (!tick) return null;

  const running = tick.runningProcessId;
  const runningProc = running ? selectedResult.processes.find(p => p.id === running) : null;
  const queueIds = tick.readyQueue;
  const completedIds = tick.completedIds;

  return (
    <div className="space-y-5">

      {/* CPU (No Box - Inline Display) */}
      <div>
        <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">
          CPU
        </div>

        {tick.isContextSwitch ? (
          <div className="text-amber-400 font-semibold text-sm">↔ Context Switch</div>
        ) : running && runningProc ? (
          <div className="flex items-center gap-3 text-base">
            <span
              className="w-4 h-4 rounded-full"
              style={{ backgroundColor: runningProc.color }}
            />
            <span className="font-mono font-bold text-white text-lg">{running}</span>
            <span className="text-sm text-slate-400">
              Rem: {selectedResult.processes.find(p => p.id === running)?.burstTime
                ? Math.max(
                    0,
                    (runningProc.burstTime) -
                      (currentTick - (runningProc.startTime || 0)) -
                      selectedResult.ticks.filter((tk, i) => i <= currentTick && tk.runningProcessId === running).length +
                      (runningProc.burstTime)
                  )
                : '?'
              }
            </span>
          </div>
        ) : (
          <div className="text-slate-600 font-mono text-sm">— IDLE —</div>
        )}
      </div>

      {/* Ready Queue (BIGGER + HIGHLIGHTED) */}
      <div className="min-h-[80px]">
        <div className="text-sm font-bold text-indigo-400 uppercase tracking-wider mb-3">
          Ready Queue ({queueIds.length})
        </div>

        <div className="flex flex-wrap gap-3">
          <AnimatePresence mode="popLayout">
            {queueIds.map((id) => {
              const proc = selectedResult.processes.find(p => p.id === id);
              return (
                <motion.div
                  key={id}
                  layout
                  initial={{ opacity: 0, scale: 0.8, x: 20 }}
                  animate={{ opacity: 1, scale: 1, x: 0 }}
                  exit={{ opacity: 0, scale: 0.8, x: -20 }}
                  className="px-4 py-2.5 rounded-xl border border-indigo-500/40 bg-indigo-900/40 text-base flex items-center gap-2 shadow-md"
                >
                  <span
                    className="w-3 h-3 rounded-full"
                    style={{ backgroundColor: proc?.color }}
                  />
                  <span className="font-mono font-bold text-white">{id}</span>
                </motion.div>
              );
            })}
          </AnimatePresence>

          {queueIds.length === 0 && (
            <span className="text-base text-slate-500 italic">Empty</span>
          )}
        </div>
      </div>

      {/* Done (MORE PROMINENT) */}
      {completedIds.length > 0 && (
        <div>
          <div className="text-sm font-bold text-emerald-400 uppercase tracking-wider mb-3">
            Done ✓ ({completedIds.length})
          </div>

          <div className="flex flex-wrap gap-3">
            {completedIds.map(id => {
              const proc = selectedResult.processes.find(p => p.id === id);
              return (
                <span
                  key={id}
                  className="px-3 py-1.5 rounded-lg text-sm font-mono bg-emerald-900/50 text-emerald-300 border border-emerald-700/50 shadow"
                >
                  <span
                    className="inline-block w-2.5 h-2.5 rounded-full mr-1"
                    style={{ backgroundColor: proc?.color }}
                  />
                  {id}
                </span>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
