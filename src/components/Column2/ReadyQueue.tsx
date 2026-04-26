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
    <div className="space-y-3">
      <h3 className="text-sm font-semibold text-slate-300">CPU & Ready Queue</h3>

      {/* CPU Box */}
      <motion.div
        animate={{ scale: running ? [1, 1.02, 1] : 1 }}
        transition={{ repeat: running ? Infinity : 0, duration: 1.5 }}
        className={`rounded-xl p-3 border-2 text-center ${tick.isContextSwitch
            ? 'bg-amber-900/30 border-amber-500/50'
            : running
              ? 'border-indigo-500/50 bg-indigo-900/20'
              : 'border-slate-700/50 bg-slate-800/30'
          }`}
      >
        <div className="text-[10px] text-slate-500 uppercase tracking-wider mb-1">CPU</div>
        {tick.isContextSwitch ? (
          <div className="text-amber-400 font-bold text-sm">↔ Context Switch</div>
        ) : running && runningProc ? (
          <div className="flex items-center justify-center gap-3">
            <span className="w-4 h-4 rounded-full" style={{ backgroundColor: runningProc.color }} />
            <span className="font-mono font-bold text-white text-lg">{running}</span>
            <span className="text-xs text-slate-400">
              Rem: {selectedResult.processes.find(p => p.id === running)?.burstTime
                ? Math.max(0, (runningProc.burstTime) - (currentTick - (runningProc.startTime || 0)) -
                  selectedResult.ticks.filter((tk, i) => i <= currentTick && tk.runningProcessId === running).length +
                  (runningProc.burstTime))
                : '?'
              }
            </span>
          </div>
        ) : (
          <div className="text-slate-600 font-mono">— IDLE —</div>
        )}
      </motion.div>

      {/* Queue */}
      <div className="min-h-[40px]">
        <div className="text-[10px] text-slate-500 uppercase tracking-wider mb-1">
          Ready Queue ({queueIds.length})
        </div>
        <div className="flex flex-wrap gap-1.5">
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
                  className="px-2.5 py-1.5 rounded-lg border border-slate-600/50 bg-slate-800/60 text-xs flex items-center gap-1.5"
                >
                  <span className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ backgroundColor: proc?.color }} />
                  <span className="font-mono font-semibold text-slate-200">{id}</span>
                </motion.div>
              );
            })}
          </AnimatePresence>
          {queueIds.length === 0 && (
            <span className="text-xs text-slate-600 italic">Empty</span>
          )}
        </div>
      </div>

      {/* Done */}
      {completedIds.length > 0 && (
        <div>
          <div className="text-[10px] text-slate-500 uppercase tracking-wider mb-1">
            Done ✓ ({completedIds.length})
          </div>
          <div className="flex flex-wrap gap-1">
            {completedIds.map(id => {
              const proc = selectedResult.processes.find(p => p.id === id);
              return (
                <span key={id} className="px-2 py-0.5 rounded text-[10px] font-mono bg-emerald-900/30 text-emerald-400 border border-emerald-800/30">
                  <span className="inline-block w-2 h-2 rounded-full mr-1" style={{ backgroundColor: proc?.color }} />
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
