import { useSimulationStore } from '../../store/simulationStore';

export function CPUUtilizationBar() {
  const { selectedResult, currentTick } = useSimulationStore();
  if (!selectedResult) return null;

  const ticksUpToNow = selectedResult.ticks.filter(t => t.t <= currentTick);
  const busyTicks = ticksUpToNow.filter(t => t.runningProcessId !== null && !t.isContextSwitch).length;
  const total = ticksUpToNow.length || 1;
  const utilPercent = ((busyTicks / total) * 100).toFixed(1);
  const idlePercent = (100 - parseFloat(utilPercent)).toFixed(1);
  const csSoFar = ticksUpToNow.filter(t => t.isContextSwitch).length;

  return (
    <div className="space-y-2">
      <h3 className="text-sm font-semibold text-slate-300">CPU Utilization</h3>
      <div className="bg-slate-800/40 rounded-xl p-3 border border-slate-700/30">
        <div className="flex justify-between text-xs mb-1.5">
          <span className="text-emerald-400">Busy: {utilPercent}%</span>
          <span className="text-slate-500">Idle: {idlePercent}%</span>
        </div>
        <div className="w-full bg-slate-700/50 rounded-full h-3 overflow-hidden">
          <div className="h-full bg-gradient-to-r from-emerald-500 to-teal-400 rounded-full transition-all duration-300"
            style={{ width: `${utilPercent}%` }} />
        </div>
        <div className="text-[10px] text-slate-500 mt-1.5">
          Context Switches: <span className="text-amber-400 font-semibold">{csSoFar}</span>
        </div>
      </div>
    </div>
  );
}
