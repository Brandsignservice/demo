/** Sample data for the workspace. Everything here is invented for the demonstration. */

export type AgentStatus = 'active' | 'idle' | 'paused';

export interface Agent {
  id: string;
  name: string;
  role: string;
  status: AgentStatus;
  tasks: number;
  success: number;
  load: number;
}

export const AGENTS: Agent[] = [
  { id: 'ops-07', name: 'Ledger', role: 'Finance operations', status: 'active', tasks: 1284, success: 99.2, load: 72 },
  { id: 'support-11', name: 'Harbor', role: 'Customer support', status: 'active', tasks: 2940, success: 97.8, load: 64 },
  { id: 'commerce-05', name: 'Shelf', role: 'Inventory and pricing', status: 'active', tasks: 1506, success: 98.9, load: 58 },
  { id: 'sales-02', name: 'Scout', role: 'Lead routing', status: 'active', tasks: 812, success: 96.4, load: 41 },
  { id: 'data-09', name: 'Lens', role: 'Reporting', status: 'active', tasks: 388, success: 99.6, load: 33 },
  { id: 'legal-03', name: 'Clause', role: 'Contract review', status: 'idle', tasks: 142, success: 95.1, load: 12 },
  { id: 'people-01', name: 'Onboard', role: 'People operations', status: 'idle', tasks: 96, success: 99.0, load: 8 },
  { id: 'it-04', name: 'Patch', role: 'Access requests', status: 'paused', tasks: 0, success: 98.2, load: 0 },
];

export interface Workflow {
  id: string;
  name: string;
  steps: string[];
  runs: number;
  success: number;
  seconds: number;
}

export const WORKFLOWS: Workflow[] = [
  { id: 'invoice-match', name: 'Invoice matching', steps: ['Ingest', 'Extract', 'Match', 'Post'], runs: 1120, success: 99.1, seconds: 2.4 },
  { id: 'returns-eu', name: 'EU returns and refunds', steps: ['Receive', 'Check policy', 'Approve', 'Notify'], runs: 312, success: 98.4, seconds: 3.1 },
  { id: 'lead-route', name: 'Lead enrichment and routing', steps: ['Capture', 'Enrich', 'Score', 'Assign'], runs: 480, success: 96.8, seconds: 1.8 },
  { id: 'stock-sync', name: 'Stock sync and repricing', steps: ['Pull', 'Reconcile', 'Reprice', 'Publish'], runs: 2400, success: 97.2, seconds: 4.6 },
  { id: 'onboarding-v4', name: 'Customer onboarding', steps: ['Create', 'Provision', 'Welcome', 'Schedule'], runs: 64, success: 99.4, seconds: 5.2 },
];

export type Range = '7D' | '30D' | '90D';
export type Metric = 'tasks' | 'success' | 'latency';

export const SERIES: Record<Range, { labels: string[]; tasks: number[]; success: number[]; latency: number[]; teams: number[]; mix: number[] }> = {
  '7D': {
    labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    tasks: [16840, 17920, 17410, 19260, 20480, 12150, 11320],
    success: [98.1, 98.4, 98.2, 98.7, 98.9, 99.2, 99.1],
    latency: [44, 42, 43, 40, 38, 35, 36],
    teams: [5200, 4100, 3300, 2700, 1900, 1100],
    mix: [46, 31, 17, 6],
  },
  '30D': {
    labels: ['W1 Mon', 'W1 Thu', 'W2 Mon', 'W2 Thu', 'W3 Mon', 'W3 Thu', 'W4 Mon', 'W4 Thu', 'W5 Mon', 'W5 Thu'],
    tasks: [12900, 13600, 14800, 14200, 15900, 16700, 16100, 17800, 18600, 19400],
    success: [97.2, 97.5, 97.4, 97.9, 98.0, 98.3, 98.2, 98.5, 98.6, 98.8],
    latency: [58, 55, 54, 51, 49, 46, 45, 42, 40, 38],
    teams: [21400, 17800, 13900, 11200, 8300, 4600],
    mix: [42, 34, 18, 6],
  },
  '90D': {
    labels: ['Wk 1', 'Wk 2', 'Wk 3', 'Wk 4', 'Wk 5', 'Wk 6', 'Wk 7', 'Wk 8', 'Wk 9', 'Wk 10', 'Wk 11', 'Wk 12'],
    tasks: [61000, 64500, 70200, 68900, 76400, 83100, 88700, 86200, 97500, 104800, 112300, 121600],
    success: [95.8, 96.1, 96.4, 96.3, 96.9, 97.2, 97.6, 97.5, 98.0, 98.3, 98.5, 98.8],
    latency: [84, 80, 77, 74, 70, 66, 61, 58, 52, 47, 42, 38],
    teams: [58200, 49600, 38100, 30400, 22900, 12700],
    mix: [38, 36, 19, 7],
  },
};

export const TEAMS = ['Support', 'Finance', 'Commerce', 'Sales', 'Data', 'People'];
export const MIX = [
  { name: 'Agents', color: '#8b5cf6' },
  { name: 'Workflows', color: '#22d3ee' },
  { name: 'Assistants', color: '#34d399' },
  { name: 'Insights', color: '#fbbf24' },
];

export const HOURLY = [410, 380, 350, 340, 372, 468, 690, 980, 1320, 1510, 1640, 1580, 1490, 1620, 1710, 1660, 1540, 1380, 1190, 960, 820, 700, 590, 480];
export const HOURS = HOURLY.map((_, i) => `${String(i).padStart(2, '0')}:00`);

export type EventKind = 'agent' | 'workflow' | 'alert';
export interface Activity {
  id: number;
  kind: EventKind;
  who: string;
  text: string;
  when: string;
}

export const SEED_ACTIVITY: Activity[] = [
  { id: 1, kind: 'agent', who: 'Ledger', text: 'Matched 214 supplier invoices, 3 sent for review', when: '1 min' },
  { id: 2, kind: 'workflow', who: 'returns-eu', text: 'Approved 31 refunds under policy R-12', when: '3 min' },
  { id: 3, kind: 'alert', who: 'Lens', text: 'Checkout drop-off on mobile is up 12% since 09:00', when: '6 min' },
  { id: 4, kind: 'agent', who: 'Harbor', text: 'Resolved 58 delivery questions without hand-off', when: '9 min' },
  { id: 5, kind: 'workflow', who: 'stock-sync', text: 'Repriced 412 products after supplier update', when: '14 min' },
  { id: 6, kind: 'agent', who: 'Scout', text: 'Enriched 96 new leads, routed 11 to enterprise', when: '21 min' },
];

/** New entries the live stream picks from. */
export const STREAM: Array<Omit<Activity, 'id' | 'when'>> = [
  { kind: 'agent', who: 'Harbor', text: 'Drafted 14 replies, 2 sent for human review' },
  { kind: 'workflow', who: 'invoice-match', text: 'Posted 86 matched invoices to the ledger' },
  { kind: 'agent', who: 'Shelf', text: 'Reordered 9 products that fell below safety stock' },
  { kind: 'alert', who: 'Lens', text: 'Refund rate in the EU is 18% above the weekly norm' },
  { kind: 'agent', who: 'Scout', text: 'Scored 40 inbound leads, 6 marked high intent' },
  { kind: 'workflow', who: 'onboarding-v4', text: 'Provisioned 3 new customer workspaces' },
  { kind: 'agent', who: 'Ledger', text: 'Closed 22 expense reports within policy' },
  { kind: 'workflow', who: 'lead-route', text: 'Assigned 18 leads across 4 regions' },
  { kind: 'alert', who: 'Patch', text: 'An access request is waiting for approval' },
  { kind: 'agent', who: 'Clause', text: 'Reviewed 5 vendor contracts, flagged 2 clauses' },
];
