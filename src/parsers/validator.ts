// ============================================================
// Workload Validator
// ============================================================
import type { RawProcessInput, ValidationError } from '../types';

export function validateWorkload(processes: RawProcessInput[]): ValidationError[] {
  const errors: ValidationError[] = [];
  const ids = new Set<string>();

  processes.forEach((p, i) => {
    // ID validation
    if (!p.id || p.id.trim() === '') {
      errors.push({ rowIndex: i, field: 'id', message: 'Process ID is required' });
    } else if (ids.has(p.id.trim())) {
      errors.push({ rowIndex: i, field: 'id', message: `Duplicate Process ID: ${p.id}` });
    } else {
      ids.add(p.id.trim());
    }

    // Arrival time validation
    const arrival = Number(p.arrivalTime);
    if (isNaN(arrival)) {
      errors.push({ rowIndex: i, field: 'arrivalTime', message: 'Arrival time must be a number' });
    } else if (arrival < 0) {
      errors.push({ rowIndex: i, field: 'arrivalTime', message: 'Arrival time must be ≥ 0' });
    } else if (!Number.isInteger(arrival)) {
      errors.push({ rowIndex: i, field: 'arrivalTime', message: 'Arrival time should be an integer (will be rounded)' });
    }

    // Burst time validation
    const burst = Number(p.burstTime);
    if (isNaN(burst)) {
      errors.push({ rowIndex: i, field: 'burstTime', message: 'Burst time must be a number' });
    } else if (burst < 1) {
      errors.push({ rowIndex: i, field: 'burstTime', message: 'Burst time must be ≥ 1' });
    } else if (!Number.isInteger(burst)) {
      errors.push({ rowIndex: i, field: 'burstTime', message: 'Non-integer burst time will be rounded' });
    }

    // Priority validation (optional but if present, should be valid)
    const priority = Number(p.priority);
    if (p.priority !== '' && p.priority !== undefined && isNaN(priority)) {
      errors.push({ rowIndex: i, field: 'priority', message: 'Priority must be a number' });
    }
  });

  return errors;
}

export function hasBlockingErrors(errors: ValidationError[]): boolean {
  return errors.some(e =>
    e.field === 'id' ||
    (e.field === 'arrivalTime' && !e.message.includes('rounded')) ||
    (e.field === 'burstTime' && !e.message.includes('rounded'))
  );
}
