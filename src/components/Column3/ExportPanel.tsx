import { useCallback } from 'react';
import { useSimulationStore } from '../../store/simulationStore';
import { useWorkloadStore } from '../../store/workloadStore';

export function ExportPanel() {
  const { selectedResult, playbackState } = useSimulationStore();
  const { processes } = useWorkloadStore();

  const exportCSV = useCallback(() => {
    if (!selectedResult) return;
    const headers = 'Process_ID,Arrival_Time,Burst_Time,Priority,Completion_Time,Turnaround_Time,Waiting_Time,Response_Time\n';
    const rows = selectedResult.processes.map(p =>
      `${p.id},${p.arrivalTime},${p.burstTime},${p.priority},${p.completionTime},${p.turnaroundTime},${p.waitingTime},${p.responseTime}`
    ).join('\n');
    const avg = `\nAverage,,,,, ${selectedResult.avgTurnaround},${selectedResult.avgWaiting},${selectedResult.avgResponse}`;
    download(headers + rows + avg, 'simulation_results.csv', 'text/csv');
  }, [selectedResult]);

  const exportWorkload = useCallback(() => {
    const headers = 'Process_ID,Arrival_Time,Burst_Time,Priority\n';
    const rows = processes.map(p => `${p.id},${p.arrivalTime},${p.burstTime},${p.priority}`).join('\n');
    download(headers + rows, 'workload.csv', 'text/csv');
  }, [processes]);

  const exportGanttPNG = useCallback(() => {
    const canvas = document.querySelector('canvas');
    if (!canvas) return;
    const link = document.createElement('a');
    link.download = 'gantt_chart.png';
    link.href = canvas.toDataURL('image/png');
    link.click();
  }, []);

  const exportPDF = useCallback(async () => {
    try {
      const { default: jsPDF } = await import('jspdf');
      const { default: html2canvas } = await import('html2canvas');
      const doc = new jsPDF('landscape', 'mm', 'a4');
      const col3 = document.getElementById('column-3-content');
      if (col3) {
        const canvas = await html2canvas(col3, { backgroundColor: '#0f172a', scale: 1.5 });
        const imgData = canvas.toDataURL('image/png');
        const w = doc.internal.pageSize.getWidth() - 20;
        const h = (canvas.height * w) / canvas.width;
        doc.addImage(imgData, 'PNG', 10, 10, w, Math.min(h, doc.internal.pageSize.getHeight() - 20));
      }
      doc.save('cpu_scheduling_report.pdf');
    } catch {
      alert('PDF export failed. Please try again.');
    }
  }, []);

  if (playbackState === 'idle') return null;

  return (
    <div className="space-y-2">
      <h3 className="text-sm font-semibold text-slate-300">Export</h3>
      <div className="grid grid-cols-2 gap-2">
        <button onClick={exportPDF} disabled={playbackState !== 'completed'}
          className="px-3 py-2 rounded-lg bg-slate-700/50 hover:bg-slate-600/50 text-xs text-slate-300 border border-slate-600/30 disabled:opacity-30 transition-all">
          PDF Report
        </button>
        <button onClick={exportCSV} disabled={!selectedResult}
          className="px-3 py-2 rounded-lg bg-slate-700/50 hover:bg-slate-600/50 text-xs text-slate-300 border border-slate-600/30 disabled:opacity-30 transition-all">
          CSV Data
        </button>
        <button onClick={exportGanttPNG} disabled={!selectedResult}
          className="px-3 py-2 rounded-lg bg-slate-700/50 hover:bg-slate-600/50 text-xs text-slate-300 border border-slate-600/30 disabled:opacity-30 transition-all">
          Gantt PNG
        </button>
        <button onClick={exportWorkload}
          className="px-3 py-2 rounded-lg bg-slate-700/50 hover:bg-slate-600/50 text-xs text-slate-300 border border-slate-600/30 transition-all">
          Workload CSV
        </button>
      </div>
    </div>
  );
}

function download(content: string, filename: string, type: string) {
  const blob = new Blob([content], { type });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = filename;
  link.click();
  URL.revokeObjectURL(link.href);
}
