import { useState } from 'react';
import { useSimulationStore } from '../../store/simulationStore';

export function SimulationControls() {
  const { playbackState, currentTick, selectedResult, selectedAlgorithm,
    runSimulation, pause, resume, step, reset, jumpToTick } = useSimulationStore();
  const [jumpValue, setJumpValue] = useState('');
  const totalTicks = selectedResult?.totalTime || 0;
  const progress = totalTicks > 0 ? (currentTick / (totalTicks - 1)) * 100 : 0;

  return (
    <div className="space-y-4">
      <h3 className="text-sm font-semibold text-slate-300 uppercase tracking-wider">Controls</h3>

      <div className="grid grid-cols-2 gap-2">
        <button onClick={() => { if (playbackState === 'idle' || playbackState === 'completed') runSimulation(); else resume(); }}
          disabled={!selectedAlgorithm}
          className="py-3 rounded-xl font-bold text-sm bg-emerald-600 hover:bg-emerald-500 text-white disabled:opacity-30 disabled:cursor-not-allowed transition-all shadow-lg shadow-emerald-600/20 active:scale-95">
          ▶ {playbackState === 'idle' || playbackState === 'completed' ? 'RUN' : 'RESUME'}
        </button>
        <button onClick={pause} disabled={playbackState !== 'playing'}
          className="py-3 rounded-xl font-bold text-sm bg-amber-600 hover:bg-amber-500 text-white disabled:opacity-30 disabled:cursor-not-allowed transition-all shadow-lg shadow-amber-600/20 active:scale-95">
          ⏸ PAUSE
        </button>
        <button onClick={step} disabled={!selectedResult || playbackState === 'playing'}
          className="py-3 rounded-xl font-bold text-sm bg-sky-600 hover:bg-sky-500 text-white disabled:opacity-30 disabled:cursor-not-allowed transition-all shadow-lg shadow-sky-600/20 active:scale-95">
          ⏭ STEP
        </button>
        <button onClick={reset}
          className="py-3 rounded-xl font-bold text-sm bg-red-600 hover:bg-red-500 text-white transition-all shadow-lg shadow-red-600/20 active:scale-95">
          ↺ RESET
        </button>
      </div>

      {/* Jump to tick */}
      <div className="flex gap-2">
        <input type="number" placeholder="Jump to t=" value={jumpValue}
          onChange={(e) => setJumpValue(e.target.value)}
          className="flex-1 bg-slate-800/60 border border-slate-700/50 rounded-lg px-3 py-2 text-sm text-slate-200 focus:outline-none focus:border-indigo-500" />
        <button onClick={() => { jumpToTick(parseInt(jumpValue) || 0); setJumpValue(''); }}
          disabled={!selectedResult}
          className="px-4 py-2 rounded-lg bg-slate-700 hover:bg-slate-600 text-sm text-slate-200 disabled:opacity-30 transition-all">
          Go
        </button>
      </div>

      {/* Current time + progress */}
      <div className="bg-slate-800/40 rounded-xl p-3 border border-slate-700/50">
        <div className="flex justify-between items-center mb-2">
          <span className="text-xs text-slate-500">Simulation Clock</span>
          <span className="text-lg font-mono font-bold text-indigo-400">t = {currentTick}</span>
        </div>
        <div className="w-full bg-slate-700/50 rounded-full h-2 overflow-hidden">
          <div className="h-full bg-gradient-to-r from-indigo-500 to-purple-500 rounded-full transition-all duration-200"
            style={{ width: `${Math.min(progress, 100)}%` }} />
        </div>
        <div className="flex justify-between mt-1">
          <span className="text-[10px] text-slate-600">0</span>
          <span className="text-[10px] text-slate-600">{totalTicks > 0 ? totalTicks - 1 : '—'}</span>
        </div>
      </div>
    </div>
  );
}
