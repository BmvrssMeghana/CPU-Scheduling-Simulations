// ============================================================
// CSV Parser
// ============================================================
import Papa from 'papaparse';
import type { RawProcessInput } from '../types';

const COLUMN_MAP: Record<string, string> = {
  'process_id': 'id', 'pid': 'id', 'id': 'id', 'process id': 'id',
  'arrival_time': 'arrivalTime', 'arrival': 'arrivalTime', 'arrival time': 'arrivalTime',
  'burst_time': 'burstTime', 'burst': 'burstTime', 'burst time': 'burstTime',
  'priority': 'priority',
};

export function parseCSV(content: string): { processes: RawProcessInput[]; warnings: string[] } {
  const warnings: string[] = [];
  const result = Papa.parse(content, { header: true, skipEmptyLines: true, transformHeader: h => h.trim() });

  if (result.errors.length > 0) {
    warnings.push(...result.errors.map(e => `Row ${e.row}: ${e.message}`));
  }

  const headers = result.meta.fields || [];
  const mappedHeaders: Record<string, string> = {};

  for (const h of headers) {
    const normalized = h.toLowerCase().trim();
    if (COLUMN_MAP[normalized]) {
      mappedHeaders[h] = COLUMN_MAP[normalized];
    }
  }

  // Check required columns
  const mappedValues = Object.values(mappedHeaders);
  if (!mappedValues.includes('arrivalTime')) warnings.push("Column 'Arrival_Time' not found");
  if (!mappedValues.includes('burstTime')) warnings.push("Column 'Burst_Time' not found");

  const unknownCols = headers.filter(h => !COLUMN_MAP[h.toLowerCase().trim()]);
  if (unknownCols.length > 0) {
    warnings.push(`Extra columns ignored: ${unknownCols.join(', ')}`);
  }

  const processes: RawProcessInput[] = (result.data as Record<string, string>[]).map((row, i) => {
    const mapped: Record<string, string> = {};
    for (const [orig, target] of Object.entries(mappedHeaders)) {
      mapped[target] = row[orig] || '';
    }
    return {
      id: mapped['id'] || `P${i + 1}`,
      arrivalTime: mapped['arrivalTime'] || '0',
      burstTime: mapped['burstTime'] || '1',
      priority: mapped['priority'] || '0',
    };
  });

  return { processes, warnings };
}

export function parseCSVFile(file: File): Promise<{ processes: RawProcessInput[]; warnings: string[] }> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const content = e.target?.result as string;
      resolve(parseCSV(content));
    };
    reader.onerror = () => reject(new Error('Failed to read CSV file'));
    reader.readAsText(file);
  });
}
