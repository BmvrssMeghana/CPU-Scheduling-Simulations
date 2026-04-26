// ============================================================
// Column 1: Algorithm Selector
// ============================================================
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useSimulationStore } from '../../store/simulationStore';
import type { AlgorithmName } from '../../types';

interface AlgoInfo {
  name: AlgorithmName;
  label: string;
  description: string;
  preemptive: boolean;
  bestFor: string;
  starvationRisk: boolean;
}

const ALGORITHMS: AlgoInfo[] = [
  {
    name: 'FCFS',
    label: 'FCFS — First Come First Served',
    description: 'Processes are executed in the order they arrive. Simple and fair but can cause convoy effect.',
    preemptive: false,
    bestFor: 'Simple workloads with similar burst times',
    starvationRisk: false,
  },
  {
    name: 'SJF',
    label: 'SJF — Shortest Job First',
    description: 'Selects the process with shortest burst time. Optimal for minimizing average waiting time.',
    preemptive: false,
    bestFor: 'Minimizing average waiting time (batch systems)',
    starvationRisk: true,
  },
  {
    name: 'SRTF',
    label: 'SRTF — Shortest Remaining Time',
    description: 'Preemptive version of SJF. Always runs the process with least remaining time.',
    preemptive: true,
    bestFor: 'Minimizing turnaround time with dynamic arrivals',
    starvationRisk: true,
  },
  {
    name: 'Priority (Preemptive)',
    label: 'Priority — Preemptive',
    description: 'Highest-priority process runs immediately, preempting lower-priority processes.',
    preemptive: true,
    bestFor: 'Real-time systems with priority constraints',
    starvationRisk: true,
  },
  {
    name: 'Priority (Non-Preemptive)',
    label: 'Priority — Non-Preemptive',
    description: 'Selects highest-priority process when CPU is free, but does not preempt running process.',
    preemptive: false,
    bestFor: 'Systems with priority levels but no preemption needed',
    starvationRisk: true,
  },
  {
    name: 'Round Robin',
    label: 'Round Robin',
    description: 'Each process gets a fixed time quantum. Fair distribution of CPU among all processes.',
    preemptive: true,
    bestFor: 'Time-sharing and interactive systems',
    starvationRisk: false,
  },
];

export function AlgorithmSelector() {
  const { selectedAlgorithm, setAlgorithm } = useSimulationStore();
  const [hoveredAlgo, setHoveredAlgo] = useState<AlgorithmName | null>(null);

  return (
    <div className="space-y-3">
      <h3 className="text-sm font-semibold text-slate-300 uppercase tracking-wider">
        Algorithm
      </h3>

      <div className="space-y-1">
        {ALGORITHMS.map((algo) => (
          <div key={algo.name} className="relative">
            <button
              onClick={() => setAlgorithm(algo.name)}
              onMouseEnter={() => setHoveredAlgo(algo.name)}
              onMouseLeave={() => setHoveredAlgo(null)}
              className={`w-full text-left px-3 py-2.5 rounded-lg text-xs font-medium transition-all flex items-center gap-2 ${selectedAlgorithm === algo.name
                  ? 'bg-indigo-600/30 text-indigo-300 border border-indigo-500/50 shadow-lg shadow-indigo-600/10'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-700/40 border border-transparent'
                }`}
            >
              <span className={`w-3 h-3 rounded-full border-2 flex-shrink-0 flex items-center justify-center ${selectedAlgorithm === algo.name
                  ? 'border-indigo-400'
                  : 'border-slate-600'
                }`}>
                {selectedAlgorithm === algo.name && (
                  <span className="w-1.5 h-1.5 rounded-full bg-indigo-400" />
                )}
              </span>
              <span className="flex-1">{algo.label}</span>
            </button>

            {/* Tooltip */}
            <AnimatePresence>
              {hoveredAlgo === algo.name && (
                <motion.div
                  initial={{ opacity: 0, y: -5, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -5, scale: 0.95 }}
                  transition={{ duration: 0.15 }}
                  className="absolute left-full ml-3 top-0 z-50 w-64 bg-slate-800 border border-slate-600/50 rounded-xl p-3 shadow-2xl shadow-black/50"
                >
                  <p className="text-xs text-slate-300 mb-2">{algo.description}</p>
                  <div className="flex flex-wrap gap-2 text-[10px]">
                    <span className={`px-2 py-0.5 rounded-full ${algo.preemptive ? 'bg-amber-900/40 text-amber-400' : 'bg-emerald-900/40 text-emerald-400'
                      }`}>
                      {algo.preemptive ? 'Preemptive' : 'Non-Preemptive'}
                    </span>
                    {algo.starvationRisk && (
                      <span className="px-2 py-0.5 rounded-full bg-red-900/40 text-red-400">
                        Starvation Risk
                      </span>
                    )}
                  </div>
                  <p className="text-[10px] text-slate-500 mt-2">Best for: {algo.bestFor}</p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        ))}
      </div>
    </div>
  );
}
