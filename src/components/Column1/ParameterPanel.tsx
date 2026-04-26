import { useSimulationStore } from '../../store/simulationStore';

export function ParameterPanel() {
  const { selectedAlgorithm, options, setOption, speed, setSpeed } = useSimulationStore();
  const isRR = selectedAlgorithm === 'Round Robin';
  const isPri = selectedAlgorithm?.includes('Priority');

  return (
    <div className="space-y-4">
      <h3 className="text-sm font-semibold text-slate-300 uppercase tracking-wider">Parameters</h3>

      <div>
        <label className="text-xs text-slate-400 block mb-1">Report Interval (time units)</label>
        <input type="number" value={options.timeWindow}
          onChange={(e) => setOption('timeWindow', Math.max(1, parseInt(e.target.value) || 1))}
          min={1} max={9999}
          className="w-full bg-slate-800/60 border border-slate-700/50 rounded-lg px-3 py-2 text-sm text-slate-200 focus:outline-none focus:border-indigo-500" />
      </div>

      {isRR && (
        <div>
          <label className="text-xs text-slate-400 block mb-1">Time Quantum</label>
          <input type="number" value={options.quantum}
            onChange={(e) => setOption('quantum', Math.max(1, parseInt(e.target.value) || 1))}
            min={1} max={100}
            className="w-full bg-slate-800/60 border border-slate-700/50 rounded-lg px-3 py-2 text-sm text-slate-200 focus:outline-none focus:border-indigo-500" />
        </div>
      )}

      {isPri && (
        <div>
          <label className="text-xs text-slate-400 block mb-1">Priority Order</label>
          <div className="flex gap-1 bg-slate-800/50 rounded-lg p-1">
            <button onClick={() => setOption('priorityOrder', 'asc')}
              className={`flex-1 text-xs py-2 rounded-md transition-all ${options.priorityOrder === 'asc' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'}`}>
              Lower = Higher
            </button>
            <button onClick={() => setOption('priorityOrder', 'desc')}
              className={`flex-1 text-xs py-2 rounded-md transition-all ${options.priorityOrder === 'desc' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'}`}>
              Higher = Higher
            </button>
          </div>
        </div>
      )}

      <div className="flex items-center justify-between">
        <label className="text-xs text-slate-400">Context Switch (1 tick)</label>
        <button onClick={() => setOption('contextSwitchOverhead', !options.contextSwitchOverhead)}
          className={`relative w-10 h-5 rounded-full transition-colors ${options.contextSwitchOverhead ? 'bg-indigo-600' : 'bg-slate-700'}`}>
          <span className={`absolute top-0.5 w-4 h-4 rounded-full bg-white shadow transition-transform ${options.contextSwitchOverhead ? 'translate-x-5' : 'translate-x-0.5'}`} />
        </button>
      </div>

      {isPri && (
        <div className="flex items-center justify-between">
          <label className="text-xs text-slate-400">Enable Aging</label>
          <button onClick={() => setOption('aging', !options.aging)}
            className={`relative w-10 h-5 rounded-full transition-colors ${options.aging ? 'bg-indigo-600' : 'bg-slate-700'}`}>
            <span className={`absolute top-0.5 w-4 h-4 rounded-full bg-white shadow transition-transform ${options.aging ? 'translate-x-5' : 'translate-x-0.5'}`} />
          </button>
        </div>
      )}

      <div>
        <label className="text-xs text-slate-400 block mb-2">
          Speed: <span className="text-indigo-400 font-semibold capitalize">{speed}</span>
        </label>
        <div className="flex gap-1 bg-slate-800/50 rounded-lg p-1">
          {(['slow', 'normal', 'fast', 'instant'] as const).map(s => (
            <button key={s} onClick={() => setSpeed(s)}
              className={`flex-1 text-xs py-1.5 rounded-md capitalize transition-all ${speed === s ? 'bg-indigo-600 text-white' : 'text-slate-500 hover:text-white'}`}>
              {s}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
