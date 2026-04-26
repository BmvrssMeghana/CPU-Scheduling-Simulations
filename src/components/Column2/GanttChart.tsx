import { useEffect, useRef, useState, useCallback } from 'react';
import { useSimulationStore } from '../../store/simulationStore';
import { IDLE_COLOR, CONTEXT_SWITCH_COLOR } from '../../utils/colorAssigner';

interface GanttBlock { processId: string | null; start: number; end: number; color: string; isCS: boolean; }

export function GanttChart() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [tooltip, setTooltip] = useState<{ x: number; y: number; text: string } | null>(null);
  const [zoom, setZoom] = useState(1);
  const { selectedResult, currentTick, options } = useSimulationStore();

  const TICK_WIDTH = 30 * zoom;
  const BAR_HEIGHT = 50;
  const TOP_MARGIN = 30;
  const BOTTOM_MARGIN = 30;

  const getBlocks = useCallback((): GanttBlock[] => {
    if (!selectedResult) return [];
    const blocks: GanttBlock[] = [];
    const ticks = selectedResult.ticks;
    if (ticks.length === 0) return [];

    let currentBlock: GanttBlock = {
      processId: ticks[0].runningProcessId,
      start: ticks[0].t,
      end: ticks[0].t + 1,
      color: ticks[0].isContextSwitch ? CONTEXT_SWITCH_COLOR
        : ticks[0].runningProcessId
          ? selectedResult.processes.find(p => p.id === ticks[0].runningProcessId)?.color || IDLE_COLOR
          : IDLE_COLOR,
      isCS: ticks[0].isContextSwitch,
    };

    for (let i = 1; i < ticks.length; i++) {
      const tick = ticks[i];
      const isSame = tick.runningProcessId === currentBlock.processId && tick.isContextSwitch === currentBlock.isCS;
      if (isSame) {
        currentBlock.end = tick.t + 1;
      } else {
        blocks.push(currentBlock);
        currentBlock = {
          processId: tick.runningProcessId,
          start: tick.t,
          end: tick.t + 1,
          color: tick.isContextSwitch ? CONTEXT_SWITCH_COLOR
            : tick.runningProcessId
              ? selectedResult.processes.find(p => p.id === tick.runningProcessId)?.color || IDLE_COLOR
              : IDLE_COLOR,
          isCS: tick.isContextSwitch,
        };
      }
    }
    blocks.push(currentBlock);
    return blocks;
  }, [selectedResult]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !selectedResult) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const totalTicks = selectedResult.totalTime;
    const width = Math.max(totalTicks * TICK_WIDTH + 60, containerRef.current?.clientWidth || 600);
    const height = TOP_MARGIN + BAR_HEIGHT + BOTTOM_MARGIN + 10;
    canvas.width = width * window.devicePixelRatio;
    canvas.height = height * window.devicePixelRatio;
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    ctx.scale(window.devicePixelRatio, window.devicePixelRatio);

    // Clear
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, width, height);

    const blocks = getBlocks();
    const offsetX = 40;

    // Draw blocks up to current tick
    for (const block of blocks) {
      const visibleEnd = Math.min(block.end, currentTick + 1);
      if (block.start > currentTick) continue;
      const x = offsetX + block.start * TICK_WIDTH;
      const w = (visibleEnd - block.start) * TICK_WIDTH;

      if (block.processId === null && !block.isCS) {
        // Idle — hatching
        ctx.fillStyle = IDLE_COLOR;
        ctx.fillRect(x, TOP_MARGIN, w, BAR_HEIGHT);
        ctx.strokeStyle = '#4a5568';
        ctx.lineWidth = 1;
        for (let hx = x; hx < x + w; hx += 8) {
          ctx.beginPath();
          ctx.moveTo(hx, TOP_MARGIN);
          ctx.lineTo(hx + BAR_HEIGHT, TOP_MARGIN + BAR_HEIGHT);
          ctx.stroke();
        }
      } else {
        ctx.fillStyle = block.color;
        ctx.fillRect(x, TOP_MARGIN, w, BAR_HEIGHT);
        // Label
        if (w > 20 && block.processId) {
          ctx.fillStyle = '#000';
          ctx.font = 'bold 11px monospace';
          ctx.textAlign = 'center';
          ctx.fillText(block.processId, x + w / 2, TOP_MARGIN + BAR_HEIGHT / 2 + 4);
        }
        if (block.isCS && w > 15) {
          ctx.fillStyle = '#000';
          ctx.font = '9px sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText('CS', x + w / 2, TOP_MARGIN + BAR_HEIGHT / 2 + 4);
        }
      }
      // Border
      ctx.strokeStyle = '#1e293b';
      ctx.lineWidth = 1;
      ctx.strokeRect(x, TOP_MARGIN, w, BAR_HEIGHT);
    }

    // Time axis
    ctx.fillStyle = '#64748b';
    ctx.font = '10px monospace';
    ctx.textAlign = 'center';
    for (let t = 0; t <= Math.min(totalTicks, currentTick + 1); t++) {
      const x = offsetX + t * TICK_WIDTH;
      ctx.fillText(`${t}`, x, TOP_MARGIN + BAR_HEIGHT + 15);
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 0.5;
      ctx.beginPath(); ctx.moveTo(x, TOP_MARGIN + BAR_HEIGHT); ctx.lineTo(x, TOP_MARGIN + BAR_HEIGHT + 5); ctx.stroke();
    }

    // Time window boundaries
    const tw = options.timeWindow;
    ctx.setLineDash([4, 4]);
    ctx.strokeStyle = '#818cf8';
    ctx.lineWidth = 1;
    for (let wt = tw; wt <= totalTicks; wt += tw) {
      const x = offsetX + wt * TICK_WIDTH;
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, TOP_MARGIN + BAR_HEIGHT); ctx.stroke();
      ctx.fillStyle = '#818cf8';
      ctx.font = '9px sans-serif';
      ctx.fillText(`t=${wt}`, x, 12);
    }
    ctx.setLineDash([]);

    // Animated cursor
    const cursorX = offsetX + currentTick * TICK_WIDTH + TICK_WIDTH / 2;
    ctx.strokeStyle = '#f43f5e';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(cursorX, TOP_MARGIN - 5); ctx.lineTo(cursorX, TOP_MARGIN + BAR_HEIGHT + 5); ctx.stroke();
    // Cursor head
    ctx.fillStyle = '#f43f5e';
    ctx.beginPath(); ctx.arc(cursorX, TOP_MARGIN - 5, 4, 0, Math.PI * 2); ctx.fill();

    // Y-axis label
    ctx.fillStyle = '#94a3b8';
    ctx.font = 'bold 11px sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText('CPU', offsetX - 8, TOP_MARGIN + BAR_HEIGHT / 2 + 4);
  }, [selectedResult, currentTick, zoom, getBlocks, options.timeWindow, TICK_WIDTH]);

  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    if (!selectedResult || !canvasRef.current) { setTooltip(null); return; }
    const rect = canvasRef.current.getBoundingClientRect();
    const mx = e.clientX - rect.left;
    const my = e.clientY - rect.top;
    const offsetX = 40;
    if (my < TOP_MARGIN || my > TOP_MARGIN + BAR_HEIGHT) { setTooltip(null); return; }
    const tick = Math.floor((mx - offsetX) / TICK_WIDTH);
    const blocks = getBlocks();
    const block = blocks.find(b => tick >= b.start && tick < b.end);
    if (block) {
      const label = block.isCS ? 'Context Switch' : block.processId || 'IDLE';
      setTooltip({
        x: e.clientX - rect.left, y: e.clientY - rect.top - 40,
        text: `${label} | t=${block.start}–${block.end} | Duration: ${block.end - block.start}`
      });
    } else { setTooltip(null); }
  }, [selectedResult, getBlocks, TICK_WIDTH]);

  if (!selectedResult) {
    return (
      <div className="flex items-center justify-center h-40 bg-slate-800/30 rounded-xl border border-slate-700/30">
        <p className="text-slate-600 text-sm">Run a simulation to see the Gantt chart</p>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-slate-300">Gantt Chart</h3>
        <div className="flex gap-1">
          <button onClick={() => setZoom(z => Math.max(0.3, z - 0.2))}
            className="w-7 h-7 rounded bg-slate-700 hover:bg-slate-600 text-slate-300 text-sm">−</button>
          <button onClick={() => setZoom(z => Math.min(3, z + 0.2))}
            className="w-7 h-7 rounded bg-slate-700 hover:bg-slate-600 text-slate-300 text-sm">+</button>
        </div>
      </div>
      <div ref={containerRef} className="overflow-x-auto rounded-xl border border-slate-700/30 bg-slate-900/50 relative">
        <canvas ref={canvasRef} onMouseMove={handleMouseMove} onMouseLeave={() => setTooltip(null)} className="cursor-crosshair" />
        {tooltip && (
          <div className="absolute bg-slate-800 border border-slate-600 rounded-lg px-3 py-1.5 text-xs text-slate-200 pointer-events-none shadow-xl z-10"
            style={{ left: tooltip.x, top: tooltip.y }}>
            {tooltip.text}
          </div>
        )}
      </div>
    </div>
  );
}
