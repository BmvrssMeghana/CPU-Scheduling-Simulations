// ============================================================
// Column 1: Workload Input Component
// ============================================================
import { useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useWorkloadStore } from '../../store/workloadStore';
import { parseCSVFile } from '../../parsers/csvParser';
import { parseExcelFile } from '../../parsers/excelParser';
import { SAMPLE_WORKLOADS } from '../../data/sampleWorkloads';
import type { InputMode } from '../../types';

const INPUT_MODES: { key: InputMode; label: string }[] = [
  { key: 'manual', label: 'Manual' },
  { key: 'csv', label: 'CSV' },
  { key: 'excel', label: 'Excel' },
  { key: 'sample', label: 'Samples' },
];

export function WorkloadInput() {
  const {
    processes, inputMode, validationErrors, warnings,
    setInputMode, setProcesses, addProcess, removeProcess,
    updateProcess, loadSample, clearAll, setWarnings,
  } = useWorkloadStore();

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = useCallback(async (file: File) => {
    try {
      const ext = file.name.split('.').pop()?.toLowerCase();
      let result;
      if (ext === 'csv') {
        result = await parseCSVFile(file);
      } else if (ext === 'xlsx') {
        result = await parseExcelFile(file);
      } else {
        setWarnings(['Unsupported file format. Please use CSV or XLSX.']);
        return;
      }
      setProcesses(result.processes);
      setWarnings(result.warnings);
    } catch (err) {
      setWarnings([`File error: ${err instanceof Error ? err.message : 'Unknown error'}`]);
    }
  }, [setProcesses, setWarnings]);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (file) handleFileUpload(file);
  }, [handleFileUpload]);

  const isPriorityAlgo = false; // Will be determined by simulation store

  const getErrorForCell = (rowIndex: number, field: string) => {
    return validationErrors.find(e => e.rowIndex === rowIndex && e.field === field);
  };

  return (
    <div className="space-y-4">
      <h3 className="text-sm font-semibold text-slate-300 uppercase tracking-wider">
        Workload Input
      </h3>

      {/* Input Mode Tabs */}
      <div className="flex gap-1 bg-slate-800/50 rounded-lg p-1">
        {INPUT_MODES.map(mode => (
          <button
            key={mode.key}
            onClick={() => setInputMode(mode.key)}
            className={`flex-1 text-xs py-2 px-2 rounded-md font-medium transition-all ${inputMode === mode.key
              ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30'
              : 'text-slate-400 hover:text-white hover:bg-slate-700/50'
              }`}
          >
            {mode.label}
          </button>
        ))}
      </div>

      {/* Warnings */}
      <AnimatePresence>
        {warnings.length > 0 && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="bg-amber-900/30 border border-amber-700/50 rounded-lg p-3"
          >
            {warnings.map((w, i) => (
              <p key={i} className="text-xs text-amber-400"> {w}</p>
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      {/* File Upload Zone */}
      {(inputMode === 'csv' || inputMode === 'excel') && (
        <div
          onDrop={handleDrop}
          onDragOver={(e) => e.preventDefault()}
          onClick={() => fileInputRef.current?.click()}
          className="border-2 border-dashed border-slate-600 hover:border-indigo-500 rounded-xl p-6 text-center cursor-pointer transition-colors group"
        >
          <p className="text-sm text-slate-400">
            Drop {inputMode === 'csv' ? 'CSV' : 'XLSX'} here or <span className="text-indigo-400">click to browse</span>
          </p>
          <input
            ref={fileInputRef}
            type="file"
            accept={inputMode === 'csv' ? '.csv' : '.xlsx'}
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) handleFileUpload(file);
            }}
          />
        </div>
      )}

      {/* Sample Datasets */}
      {inputMode === 'sample' && (
        <div className="grid grid-cols-2 gap-2">
          {SAMPLE_WORKLOADS.map((sample, i) => (
            <button
              key={i}
              onClick={() => loadSample(i)}
              className="text-left p-3 rounded-lg bg-slate-800/60 hover:bg-slate-700/80 border border-slate-700/50 hover:border-indigo-500/50 transition-all group"
            >
              <div className="text-xs font-semibold text-indigo-400 group-hover:text-indigo-300">
                {sample.name}
              </div>
              <div className="text-[10px] text-slate-500 mt-1">{sample.description}</div>
            </button>
          ))}
        </div>
      )}

      {/* Editable Process Table */}
      <div className="bg-slate-800/40 rounded-xl border border-slate-700/50 overflow-hidden">
        <div className="flex items-center justify-between px-3 py-2 border-b border-slate-700/50">
          <span className="text-xs font-medium text-slate-400">
            {processes.length} process{processes.length !== 1 ? 'es' : ''}
          </span>
          <div className="flex gap-2">
            <button
              onClick={addProcess}
              className="text-xs px-3 py-1 rounded-md bg-emerald-600/20 text-emerald-400 hover:bg-emerald-600/40 transition-colors"
            >
              + Add
            </button>
            <button
              onClick={clearAll}
              className="text-xs px-3 py-1 rounded-md bg-red-600/20 text-red-400 hover:bg-red-600/40 transition-colors"
            >
              Clear
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="text-slate-500 border-b border-slate-700/30">
                <th className="px-3 py-2 text-left">ID</th>
                <th className="px-3 py-2 text-left">Arrival</th>
                <th className="px-3 py-2 text-left">Burst</th>
                <th className="px-3 py-2 text-left">Priority</th>
                <th className="px-2 py-2"></th>
              </tr>
            </thead>
            <tbody>
              <AnimatePresence>
                {processes.map((p, i) => (
                  <motion.tr
                    key={`${p.id}-${i}`}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 20 }}
                    className="border-b border-slate-800/50 hover:bg-slate-700/20"
                  >
                    <td className="px-2 py-1">
                      <input
                        value={p.id}
                        onChange={(e) => updateProcess(i, 'id', e.target.value)}
                        className={`w-14 bg-transparent border-b px-1 py-0.5 text-slate-200 focus:outline-none focus:border-indigo-500 ${getErrorForCell(i, 'id') ? 'border-red-500' : 'border-slate-600'
                          }`}
                        title={getErrorForCell(i, 'id')?.message}
                      />
                    </td>
                    <td className="px-2 py-1">
                      <input
                        type="number"
                        value={p.arrivalTime}
                        onChange={(e) => updateProcess(i, 'arrivalTime', e.target.value)}
                        className={`w-14 bg-transparent border-b px-1 py-0.5 text-slate-200 focus:outline-none focus:border-indigo-500 ${getErrorForCell(i, 'arrivalTime') ? 'border-red-500' : 'border-slate-600'
                          }`}
                        title={getErrorForCell(i, 'arrivalTime')?.message}
                        min={0}
                      />
                    </td>
                    <td className="px-2 py-1">
                      <input
                        type="number"
                        value={p.burstTime}
                        onChange={(e) => updateProcess(i, 'burstTime', e.target.value)}
                        className={`w-14 bg-transparent border-b px-1 py-0.5 text-slate-200 focus:outline-none focus:border-indigo-500 ${getErrorForCell(i, 'burstTime') ? 'border-red-500' : 'border-slate-600'
                          }`}
                        title={getErrorForCell(i, 'burstTime')?.message}
                        min={1}
                      />
                    </td>
                    <td className="px-2 py-1">
                      <input
                        type="number"
                        value={p.priority}
                        onChange={(e) => updateProcess(i, 'priority', e.target.value)}
                        className={`w-14 bg-transparent border-b px-1 py-0.5 text-slate-200 focus:outline-none focus:border-indigo-500 ${isPriorityAlgo ? 'border-slate-600' : 'border-slate-700 text-slate-500'
                          }`}
                      />
                    </td>
                    <td className="px-2 py-1">
                      <button
                        onClick={() => removeProcess(i)}
                        className="text-red-500/50 hover:text-red-400 transition-colors"
                      >
                        ✕
                      </button>
                    </td>
                  </motion.tr>
                ))}
              </AnimatePresence>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
