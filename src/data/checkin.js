// Sample guest list for the gate. Codes are matched case-insensitively.
export const GATE_NAME = 'Gate A'

export const REGISTRY = {
  'TKT-8F92A-2025': {
    name: 'Alex Morgan',
    email: 'alex.morgan@university.edu',
    tier: 'VIP',
    seat: 'Hall A • Row B • Seat 12',
    access: 'All Access Pass',
    status: 'valid',
  },
  'TKT-1C88B-2025': {
    name: 'Sam Rivera',
    email: 'sam.rivera@university.edu',
    tier: 'Standard',
    seat: 'Hall A • General Admission',
    access: 'Standard Pass',
    status: 'valid',
  },
  'TKT-5D20E-2025': {
    name: 'Miruna-Antonia Bratan',
    email: 'miruna.bratan@university.edu',
    tier: 'General',
    seat: 'Hall A • General Admission',
    access: 'General Pass',
    status: 'valid',
  },
  'TKT-3B71C-2025': {
    name: 'David K. Vance',
    email: 'david.vance@university.edu',
    tier: 'Standard',
    seat: 'Hall A • Row F • Seat 3',
    access: 'Standard Pass',
    status: 'valid',
  },
  'TKT-9A44F-2025': {
    name: 'Aya Chaabane',
    email: 'aya.chaabane@university.edu',
    tier: 'Speaker',
    seat: 'Stage Access',
    access: 'Speaker Pass',
    status: 'valid',
  },
  'TKT-VOID-0042': {
    name: 'Jordan Lee',
    email: 'jordan.lee@university.edu',
    tier: 'Student',
    seat: 'Hall A • General Admission',
    access: 'Student Pass',
    status: 'cancelled',
  },
}

// Tickets already scanned before this session.
export const INITIAL_CHECKED_IN = {
  'TKT-9A44F-2025': { time: '10:11', gate: 'Gate A' },
  'TKT-3B71C-2025': { time: '10:12', gate: 'Gate B (South Entrance)' },
  'TKT-5D20E-2025': { time: '10:13', gate: 'Gate A' },
}

export const INITIAL_ACTIVITY = [
  { id: 'a3', name: 'Miruna-Antonia Bratan', time: '10:13', tier: 'General', result: 'admitted' },
  { id: 'a2', name: 'David K. Vance', time: '10:12', tier: 'Standard', result: 'duplicate' },
  { id: 'a1', name: 'Aya Chaabane', time: '10:11', tier: 'Speaker', result: 'admitted' },
]

export const INITIAL_STATS = { admitted: 514, remaining: 156, flagged: 4 }

// Shown under the manual entry box so the flow can be tried without a camera.
export const DEMO_CODES = [
  { code: 'TKT-8F92A-2025', hint: 'valid' },
  { code: 'TKT-3B71C-2025', hint: 'already used' },
  { code: 'TKT-VOID-0042', hint: 'cancelled' },
]
