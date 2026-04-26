import { useState } from 'react';
import { WorkloadInput } from './components/Column1/WorkloadInput';
import { AlgorithmSelector } from './components/Column1/AlgorithmSelector';
import { ParameterPanel } from './components/Column1/ParameterPanel';
import { SimulationControls } from './components/Column1/SimulationControls';
import { GanttChart } from './components/Column2/GanttChart';
import { ReadyQueue } from './components/Column2/ReadyQueue';
import { ProcessStateTimeline } from './components/Column2/ProcessStateTimeline';
import { CPUUtilizationBar } from './components/Column2/CPUUtilizationBar';
import { WindowReport } from './components/Column3/WindowReport';
import { FinalReport } from './components/Column3/FinalReport';
import { ComparisonTable } from './components/Column3/ComparisonTable';
import { Conclusion } from './components/Column3/Conclusion';
import { ExportPanel } from './components/Column3/ExportPanel';
import { useSimulationStore } from './store/simulationStore';

const TABS = ['Control Panel', 'Simulation', 'Analytics'] as const;

function App() {
  const [activeTab, setActiveTab] = useState<number>(0);
  const [showOnboarding, setShowOnboarding] = useState(() => {
    return !localStorage.getItem('cpu-sim-onboarded');
  });
  const { playbackState } = useSimulationStore();

  const dismissOnboarding = () => {
    setShowOnboarding(false);
    localStorage.setItem('cpu-sim-onboarded', '1');
  };

  return (
    <div className="h-screen flex flex-col bg-slate-950 text-white overflow-hidden">
      {/* Header */}
      <header className="flex-shrink-0 border-b border-slate-800/80 bg-slate-900/80 backdrop-blur-xl px-4 py-3">
        <div className="flex items-center justify-between max-w-[1920px] mx-auto">
          <div className="flex items-center gap-3">
            <div>
              <h1 className="text-sm font-bold bg-gradient-to-r from-indigo-400 to-purple-400 bg-clip-text text-transparent">
                CPU Scheduling Simulator
              </h1>
              <p className="text-[10px] text-slate-500">Interactive OS Algorithm Visualizer</p>
            </div>
          </div>

          {/* Status badge */}
          <div className="flex items-center gap-2">
            <span className={`px-2.5 py-1 rounded-full text-[10px] font-semibold ${playbackState === 'playing' ? 'bg-emerald-900/40 text-emerald-400 animate-pulse' :
              playbackState === 'paused' ? 'bg-amber-900/40 text-amber-400' :
                playbackState === 'completed' ? 'bg-indigo-900/40 text-indigo-400' :
                  'bg-slate-800 text-slate-500'
              }`}>
              {playbackState === 'playing' ? '● Running' :
                playbackState === 'paused' ? '⏸ Paused' :
                  playbackState === 'completed' ? '✓ Complete' : '○ Ready'}
            </span>
          </div>
        </div>
      </header>

      {/* Mobile/Tablet Tabs — visible below xl */}
      <div className="xl:hidden flex-shrink-0 border-b border-slate-800/50 bg-slate-900/50">
        <div className="flex">
          {TABS.map((tab, i) => (
            <button key={tab} onClick={() => setActiveTab(i)}
              className={`flex-1 py-2.5 text-xs font-semibold transition-all ${activeTab === i
                ? 'text-indigo-400 border-b-2 border-indigo-500 bg-indigo-950/20'
                : 'text-slate-500 hover:text-slate-300'
                }`}>
              {tab}
            </button>
          ))}
        </div>
      </div>

      {/* Three-Column Layout */}
      <div className="flex-1 overflow-hidden">
        <div className="h-full max-w-[1920px] mx-auto xl:grid xl:grid-cols-[280px_1fr_320px]">

          {/* Column 1 — Control Panel */}
          <div className={`h-full overflow-y-auto border-r border-slate-800/50 bg-slate-900/30 p-4 space-y-6 custom-scrollbar ${activeTab !== 0 ? 'hidden xl:block' : ''
            }`}>
            <WorkloadInput />
            <div className="border-t border-slate-800/50 pt-4">
              <AlgorithmSelector />
            </div>
            <div className="border-t border-slate-800/50 pt-4">
              <ParameterPanel />
            </div>
            <div className="border-t border-slate-800/50 pt-4">
              <SimulationControls />
            </div>
          </div>

          {/* Column 2 — Live Simulation */}
          <div className={`h-full overflow-y-auto p-4 space-y-4 custom-scrollbar ${activeTab !== 1 ? 'hidden xl:block' : ''
            }`}>
            <GanttChart />
            <ReadyQueue />
            <ProcessStateTimeline />
            <CPUUtilizationBar />
          </div>

          {/* Column 3 — Analytics */}
          <div id="column-3-content" className={`h-full overflow-y-auto border-l border-slate-800/50 bg-slate-900/20 p-4 space-y-4 custom-scrollbar ${activeTab !== 2 ? 'hidden xl:block' : ''
            }`}>
            <WindowReport />
            <FinalReport />
            <ComparisonTable />
            <Conclusion />
            <ExportPanel />
          </div>

        </div>
      </div>

      {/* Onboarding Overlay */}
      {showOnboarding && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-700/50 rounded-2xl p-6 max-w-md w-full shadow-2xl space-y-4">
            <div className="text-center">
              <h2 className="text-lg font-bold text-white">CPU Scheduling Simulator</h2>
              <p className="text-sm text-slate-400 mt-1">Get started in 3 simple steps</p>
            </div>

            <div className="space-y-3">
              {[
                { step: '1', title: 'Load a Workload', desc: 'Use a sample dataset or upload your own CSV/Excel file' },
                { step: '2', title: 'Pick an Algorithm', desc: 'Choose from 6 CPU scheduling algorithms' },
                { step: '3', title: 'Run & Analyze', desc: 'Watch the simulation and compare all algorithms' },
              ].map(s => (
                <div key={s.step} className="flex gap-3 items-start bg-slate-800/50 rounded-xl p-3">
                  <div>
                    <div className="text-sm font-semibold text-white">{s.title}</div>
                    <div className="text-xs text-slate-400">{s.desc}</div>
                  </div>
                </div>
              ))}
            </div>

            <button onClick={dismissOnboarding}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-bold text-sm hover:from-indigo-500 hover:to-purple-500 transition-all shadow-lg shadow-indigo-600/30 active:scale-[0.98]">
              Got it — Let's Start!
            </button>

            <p className="text-[10px] text-slate-600 text-center">
              A sample dataset is pre-loaded for you to try immediately.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
