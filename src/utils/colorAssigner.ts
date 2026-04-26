// ============================================================
// Process Color Palette — vivid, color-blind accessible
// ============================================================

export const PROCESS_COLORS = [
  '#FF6B6B', // coral red
  '#4ECDC4', // teal
  '#FFE66D', // yellow
  '#A8E6CF', // mint
  '#FF8B94', // pink
  '#C7B8EA', // lavender
  '#81ECEC', // cyan
  '#FDCB6E', // orange
  '#6C5CE7', // purple
  '#00B894', // green
  '#E17055', // amber orange
  '#74B9FF', // sky blue
];

export const IDLE_COLOR = '#2D3748';
export const CONTEXT_SWITCH_COLOR = '#F6AD55';

export function assignColor(index: number): string {
  return PROCESS_COLORS[index % PROCESS_COLORS.length];
}
