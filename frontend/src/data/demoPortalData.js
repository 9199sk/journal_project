export const DEMO_AUTHOR_SUBMISSIONS = [
  {
    id: 'DEMO-MS-2026-014',
    title: '[DEMO] Municipal Fiscal Decentralization and Service Equity',
    category: 'Public Policy',
    round: 1,
    status: 'Under Peer Review',
    submittedDate: '2026-11-18',
  },
  {
    id: 'DEMO-MS-2026-009',
    title: '[DEMO] Participatory Budgeting in Regional Councils',
    category: 'Governance',
    round: 2,
    status: 'Minor Revision Requested',
    submittedDate: '2026-10-03',
  },
  {
    id: 'DEMO-MS-2026-004',
    title: '[DEMO] Digital Records Management in Local Administration',
    category: 'E-Governance',
    round: 1,
    status: 'Accepted (Demo Sample)',
    submittedDate: '2026-08-21',
  },
];

export const DEMO_REVIEW_INVITATIONS = [
  {
    id: 'DEMO-REV-101',
    manuscriptId: 'DEMO-MS-2026-014',
    blindedTitle: '[DEMO] Municipal Fiscal Decentralization and Service Equity',
    category: 'Public Policy',
    dueDate: '2026-12-28',
    status: 'Invited',
    abstract:
      '[DEMO SAMPLE ABSTRACT] This study evaluates fiscal allocation formulas across 40 municipal districts using panel regression methods.',
  },
  {
    id: 'DEMO-REV-098',
    blindedTitle: '[DEMO] Civil Society Oversight in Public Procurement',
    manuscriptId: 'DEMO-MS-2026-011',
    category: 'Governance',
    dueDate: '2026-12-19',
    status: 'Accepted — Review Pending',
    abstract:
      '[DEMO SAMPLE ABSTRACT] Mixed-methods analysis of transparency portals and citizen audit committees.',
  },
];

export const DEMO_EDITORIAL_QUEUE = [
  {
    id: 'DEMO-MS-2026-018',
    title: '[DEMO] Urban Mobility Governance in Emerging Cities',
    author: 'Dr. Sample Author A',
    stage: 'Initial Screening',
    assignedReviewers: 0,
    daysInStage: 2,
  },
  {
    id: 'DEMO-MS-2026-014',
    title: '[DEMO] Municipal Fiscal Decentralization and Service Equity',
    author: 'Dr. Sample Author B',
    stage: 'Under Review',
    assignedReviewers: 2,
    daysInStage: 11,
  },
  {
    id: 'DEMO-MS-2026-009',
    title: '[DEMO] Participatory Budgeting in Regional Councils',
    author: 'Prof. Sample Author C',
    stage: 'Decision Pending',
    assignedReviewers: 2,
    daysInStage: 4,
  },
];

export const DEMO_REVIEWERS_POOL = [
  { id: 'rev-1', name: '[DEMO] Dr. Reviewer Alpha', expertise: 'Public Policy', activeLoad: 1 },
  { id: 'rev-2', name: '[DEMO] Prof. Reviewer Beta', expertise: 'Governance', activeLoad: 2 },
  { id: 'rev-3', name: '[DEMO] Dr. Reviewer Gamma', expertise: 'Development Economics', activeLoad: 0 },
];

export const DEMO_ANALYTICS = [
  { label: 'Sample Submissions (YTD)', value: '42', note: 'Demo metric' },
  { label: 'Avg. Screening Time', value: '4.2 days', note: 'Demo metric' },
  { label: 'Avg. Peer Review Turnaround', value: '21 days', note: 'Demo metric' },
  { label: 'Sample Acceptance Rate', value: '28%', note: 'Demo metric' },
];

export const DEMO_NOTIFICATIONS = [
  {
    id: 'notif-1',
    title: '[DEMO] Reviewer Accepted Invitation',
    detail: 'Dr. Reviewer Alpha accepted review for DEMO-MS-2026-014.',
    time: '12 mins ago',
  },
  {
    id: 'notif-2',
    title: '[DEMO] Revision Uploaded',
    detail: 'Author submitted Round 2 response letter for DEMO-MS-2026-009.',
    time: '2 hours ago',
  },
  {
    id: 'notif-3',
    title: '[DEMO] Screening Due Reminder',
    detail: 'DEMO-MS-2026-018 awaiting initial editorial screening.',
    time: '1 day ago',
  },
];
