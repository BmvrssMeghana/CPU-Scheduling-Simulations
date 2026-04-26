// ============================================================
// Sample Workloads — 4 predefined datasets
// ============================================================

export interface SampleProcess {
  id: string;
  arrivalTime: number;
  burstTime: number;
  priority: number;
}

export interface SampleWorkload {
  name: string;
  description: string;
  processes: SampleProcess[];
}

export const SAMPLE_WORKLOADS: SampleWorkload[] = [
  {
    name: 'Simple (5 processes)',
    description: 'Straightforward case — no ties, sequential arrivals',
    processes: [
      { id: 'P1', arrivalTime: 0, burstTime: 8, priority: 3 },
      { id: 'P2', arrivalTime: 1, burstTime: 4, priority: 1 },
      { id: 'P3', arrivalTime: 2, burstTime: 9, priority: 2 },
      { id: 'P4', arrivalTime: 3, burstTime: 5, priority: 4 },
      { id: 'P5', arrivalTime: 4, burstTime: 2, priority: 5 },
    ],
  },
  {
    name: 'Burst Test (8 processes)',
    description: 'Many processes arrive at t=0 — tests burst-time tie-breaking',
    processes: [
      { id: 'P1', arrivalTime: 0, burstTime: 5, priority: 2 },
      { id: 'P2', arrivalTime: 0, burstTime: 3, priority: 1 },
      { id: 'P3', arrivalTime: 0, burstTime: 8, priority: 3 },
      { id: 'P4', arrivalTime: 0, burstTime: 1, priority: 4 },
      { id: 'P5', arrivalTime: 2, burstTime: 6, priority: 2 },
      { id: 'P6', arrivalTime: 2, burstTime: 2, priority: 1 },
      { id: 'P7', arrivalTime: 5, burstTime: 4, priority: 3 },
      { id: 'P8', arrivalTime: 7, burstTime: 7, priority: 5 },
    ],
  },
  {
    name: 'Tie-Breaking (6 processes)',
    description: 'All processes have equal burst times — tests priority tie-breaking',
    processes: [
      { id: 'P1', arrivalTime: 0, burstTime: 4, priority: 3 },
      { id: 'P2', arrivalTime: 1, burstTime: 4, priority: 1 },
      { id: 'P3', arrivalTime: 1, burstTime: 4, priority: 2 },
      { id: 'P4', arrivalTime: 2, burstTime: 4, priority: 5 },
      { id: 'P5', arrivalTime: 3, burstTime: 4, priority: 4 },
      { id: 'P6', arrivalTime: 4, burstTime: 4, priority: 2 },
    ],
  },
  {
    name: 'Complex (10 processes)',
    description: 'Varied arrivals, burst times, and priorities — real-world simulation',
    processes: [
      { id: 'P1', arrivalTime: 0, burstTime: 7, priority: 3 },
      { id: 'P2', arrivalTime: 2, burstTime: 4, priority: 1 },
      { id: 'P3', arrivalTime: 3, burstTime: 1, priority: 4 },
      { id: 'P4', arrivalTime: 5, burstTime: 6, priority: 2 },
      { id: 'P5', arrivalTime: 5, burstTime: 3, priority: 5 },
      { id: 'P6', arrivalTime: 8, burstTime: 5, priority: 1 },
      { id: 'P7', arrivalTime: 10, burstTime: 2, priority: 3 },
      { id: 'P8', arrivalTime: 12, burstTime: 8, priority: 2 },
      { id: 'P9', arrivalTime: 13, burstTime: 3, priority: 4 },
      { id: 'P10', arrivalTime: 15, burstTime: 6, priority: 5 },
    ],
  },
];
