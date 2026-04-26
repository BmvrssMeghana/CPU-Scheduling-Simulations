// ============================================================
// Excel Parser (.xlsx)
// ============================================================
import * as XLSX from 'xlsx';
import type { RawProcessInput } from '../types';

const COLUMN_MAP: Record<string, string> = {
  'process_id': 'id', 'pid': 'id', 'id': 'id', 'process id': 'id',
  'arrival_time': 'arrivalTime', 'arrival': 'arrivalTime', 'arrival time': 'arrivalTime',
  'burst_time': 'burstTime', 'burst': 'burstTime', 'burst time': 'burstTime',
  'priority': 'priority',
};

export function parseExcelFile(file: File): Promise<{ processes: RawProcessInput[]; warnings: string[] }> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = new Uint8Array(e.target?.result as ArrayBuffer);
        const workbook = XLSX.read(data, { type: 'array' });
        const firstSheet = workbook.SheetNames[0];
        const sheet = workbook.Sheets[firstSheet];
        const jsonData = XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet);

        const warnings: string[] = [];
        if (!jsonData.length) {
          warnings.push('Excel file is empty');
          resolve({ processes: [], warnings });
          return;
        }

        const headers = Object.keys(jsonData[0]);
        const mappedHeaders: Record<string, string> = {};
        for (const h of headers) {
          const normalized = h.toLowerCase().trim();
          if (COLUMN_MAP[normalized]) {
            mappedHeaders[h] = COLUMN_MAP[normalized];
          }
        }

        const mappedValues = Object.values(mappedHeaders);
        if (!mappedValues.includes('arrivalTime')) warnings.push("Column 'Arrival_Time' not found");
        if (!mappedValues.includes('burstTime')) warnings.push("Column 'Burst_Time' not found");

        const processes: RawProcessInput[] = jsonData.map((row, i) => {
          const mapped: Record<string, string> = {};
          for (const [orig, target] of Object.entries(mappedHeaders)) {
            mapped[target] = String(row[orig] ?? '');
          }
          return {
            id: mapped['id'] || `P${i + 1}`,
            arrivalTime: mapped['arrivalTime'] || '0',
            burstTime: mapped['burstTime'] || '1',
            priority: mapped['priority'] || '0',
          };
        });

        resolve({ processes, warnings });
      } catch (err) {
        reject(new Error(`Failed to parse Excel file: ${err}`));
      }
    };
    reader.onerror = () => reject(new Error('Failed to read Excel file'));
    reader.readAsArrayBuffer(file);
  });
}
