/**
 * The playground simulation.
 *
 * Nothing here calls a model. A task is matched to a topic by keyword, and a scripted plan,
 * result and set of actions are assembled from templates. The interface says so.
 */

export type AgentType = 'operations' | 'support' | 'commerce' | 'analyst';

export const AGENT_TYPES: Array<{ id: AgentType; name: string; blurb: string; samples: string[] }> = [
  {
    id: 'operations',
    name: 'Operations',
    blurb: 'Back-office work across finance, people and IT.',
    samples: ['Reconcile last week’s supplier invoices against the ledger', 'Set up accounts and access for three new hires starting Monday', 'Chase every expense report that is more than 10 days overdue'],
  },
  {
    id: 'support',
    name: 'Support',
    blurb: 'Answers customers and resolves their requests.',
    samples: ['Reply to every ticket about late deliveries from this morning', 'Refund order 48213 and apologise for the damaged item', 'Summarise the top five complaints from this week'],
  },
  {
    id: 'commerce',
    name: 'Commerce',
    blurb: 'Catalogue, stock, pricing and orders.',
    samples: ['Reorder any product that will run out of stock within 14 days', 'Lower prices by 10% on products with no sales in 60 days', 'Find orders stuck in processing for more than 48 hours'],
  },
  {
    id: 'analyst',
    name: 'Analyst',
    blurb: 'Finds what changed and explains why.',
    samples: ['Write a report on why checkout conversion fell last week', 'Forecast next quarter’s demand for our top 20 products', 'Which leads from the spring campaign are most likely to buy?'],
  },
];

type Topic = 'refunds' | 'finance' | 'support' | 'inventory' | 'sales' | 'report' | 'onboarding' | 'general';

const KEYWORDS: Array<[Topic, RegExp]> = [
  ['refunds', /refund|return|chargeback|damaged/i],
  ['finance', /invoice|ledger|reconcil|expense|payment|payroll|budget/i],
  ['onboarding', /onboard|new hire|account|access|provision|welcome/i],
  ['inventory', /stock|inventor|reorder|price|pricing|catalog|product|order|shipping|warehouse/i],
  ['sales', /lead|sales|crm|pipeline|prospect|deal|campaign/i],
  ['report', /report|summar|analy|forecast|trend|why|insight|conversion|dashboard/i],
  ['support', /ticket|reply|customer|complain|support|email|question|deliver/i],
];

interface Script {
  tools: string[];
  plan: string[];
  result: string[];
  actions: string[];
  trace: string[];
  saved: string;
  items: string;
}

const SCRIPTS: Record<Topic, Script> = {
  refunds: {
    tools: ['Orders', 'Payments', 'Policy R-12', 'Email'],
    plan: ['Look up the order, its payment and its delivery record', 'Check the request against refund policy R-12', 'Prepare the refund and a reply to the customer'],
    result: ['The order is within the 30-day window and qualifies for a full refund.', 'Refund prepared for the original payment method.', 'Reply drafted in your support voice, with the return label attached.'],
    actions: ['Issue refund', 'Send reply to customer', 'Log outcome on the order'],
    trace: ['policy R-12 §2: damaged on arrival → full refund, no return required', 'payment captured 6 days ago → refundable to source', 'tone: apologetic, short, no upsell'],
    saved: '9 min',
    items: '1 order',
  },
  finance: {
    tools: ['Ledger', 'Inbox', 'Supplier portal', 'Approvals'],
    plan: ['Collect the documents in scope from the inbox and the supplier portal', 'Extract amounts, dates and references, then match them to ledger entries', 'Post what matches and queue the exceptions for a person'],
    result: ['214 documents read. 211 match a ledger entry exactly.', '3 amounts disagree by more than tolerance and are queued for review.', 'Summary prepared for the finance channel.'],
    actions: ['Post 211 matched entries', 'Open 3 review tasks', 'Send summary to finance'],
    trace: ['tolerance set by policy F-04: ±0.5% or 2.00, whichever is larger', 'duplicate check: 2 documents share a reference → kept the later one', 'exceptions grouped by supplier to save reviewer time'],
    saved: '3 h 40 min',
    items: '214 documents',
  },
  onboarding: {
    tools: ['Directory', 'HR system', 'Device management', 'Calendar'],
    plan: ['Read the new starters and their roles from the HR system', 'Create accounts and request the access each role needs', 'Schedule first-week sessions and send a welcome note'],
    result: ['3 accounts prepared with role-based access.', '2 access requests need a manager’s approval and are waiting.', 'First-week calendar drafted for each person.'],
    actions: ['Create 3 accounts', 'Send 2 approval requests', 'Send welcome notes'],
    trace: ['least privilege: access derived from role template, nothing extra', 'admin rights are never granted without a named approver', 'start date Monday → invitations scheduled for Friday 16:00'],
    saved: '2 h 10 min',
    items: '3 people',
  },
  inventory: {
    tools: ['Catalogue', 'Stock levels', 'Supplier lead times', 'Pricing rules'],
    plan: ['Pull current stock, sales velocity and supplier lead times', 'Project when each product crosses its safety level', 'Prepare the changes and check them against pricing and budget rules'],
    result: ['412 products checked. 9 will cross their safety level within the window.', 'Purchase orders drafted for 9 products across 4 suppliers.', 'Total stays inside this month’s purchasing budget.'],
    actions: ['Create 4 purchase orders', 'Update 9 stock forecasts', 'Notify the buying team'],
    trace: ['velocity uses the trailing 28 days, weighted toward the last 7', 'lead time + 3 days buffer for suppliers with late history', 'budget rule B-02: no single order above 12% of monthly spend'],
    saved: '1 h 25 min',
    items: '412 products',
  },
  sales: {
    tools: ['CRM', 'Enrichment', 'Scoring model', 'Calendar'],
    plan: ['Collect the leads in scope and fill in missing company details', 'Score each lead on fit and recent intent', 'Route the strongest to the right owner with a suggested first message'],
    result: ['96 leads enriched. 11 score as high intent.', '11 routed to owners by region and segment.', 'First-touch messages drafted for each owner to review.'],
    actions: ['Assign 11 leads', 'Create follow-up tasks', 'Share shortlist with sales'],
    trace: ['fit: company size, industry, tech stack; intent: visits and replies in 14 days', 'leads with an open deal are excluded to avoid double contact', 'drafts never send without the owner’s approval'],
    saved: '2 h 50 min',
    items: '96 leads',
  },
  report: {
    tools: ['Warehouse', 'Product analytics', 'Finance data', 'Docs'],
    plan: ['Pull the relevant metrics and compare them with the previous period', 'Find the segments where the change is concentrated', 'Write up what changed, the likely cause and a recommended next step'],
    result: ['The change is concentrated in one segment: mobile, new visitors, EU.', 'Likely cause: a slower payment step after last Tuesday’s release.', 'One-page report drafted with three charts and a recommendation.'],
    actions: ['Publish report to Docs', 'Open a ticket for the payment step', 'Schedule a re-check in 7 days'],
    trace: ['compared 7 days against the prior 28-day average, per segment', 'ruled out traffic mix: share of mobile visitors is unchanged', 'correlation is not proof → recommendation is phrased as a test'],
    saved: '4 h 15 min',
    items: '18 metrics',
  },
  support: {
    tools: ['Help desk', 'Orders', 'Knowledge base', 'Carrier status'],
    plan: ['Collect the conversations in scope and group them by cause', 'Look up each customer’s order and the current carrier status', 'Draft a reply for each, grounded in the knowledge base'],
    result: ['58 conversations found, in 3 groups by cause.', '52 replies drafted with the customer’s actual delivery date.', '6 need a person: they mention a second failed delivery.'],
    actions: ['Send 52 replies', 'Escalate 6 conversations', 'Add a note to the carrier incident'],
    trace: ['grouping: carrier delay (41), address issue (11), other (6)', 'each reply cites the order and the carrier status it relied on', 'anything mentioning compensation is escalated, not answered'],
    saved: '5 h 05 min',
    items: '58 conversations',
  },
  general: {
    tools: ['Workspace search', 'Docs', 'Task tracker', 'Email'],
    plan: ['Work out what a finished result looks like and what it depends on', 'Gather the information and people the task touches', 'Do the work in order and report what was done'],
    result: ['The task was broken into 4 steps, 3 of which can run without help.', 'Supporting material collected and linked.', 'One step needs a decision from you before it can continue.'],
    actions: ['Create the task plan', 'Share a status note', 'Ask for the open decision'],
    trace: ['no matching playbook found → falling back to a general plan', 'ambiguous scope is resolved by asking, not by guessing', 'all steps are reversible until the final send'],
    saved: '50 min',
    items: '4 steps',
  },
};

export interface Run {
  topic: Topic;
  stages: Array<{ label: string; detail: string }>;
  lines: Array<{ kind: 'meta' | 'plan' | 'result' | 'trace' | 'note'; text: string }>;
  actions: string[];
  summary: Array<{ label: string; value: string }>;
  needsApproval: boolean;
}

export function topicOf(task: string): Topic {
  return KEYWORDS.find(([, re]) => re.test(task))?.[0] ?? 'general';
}

/** Builds the scripted run for a task. Deterministic: the same input gives the same output. */
export function simulate(task: string, agent: AgentType, options: { approval: boolean; trace: boolean }): Run {
  const topic = topicOf(task);
  const script = SCRIPTS[topic];
  const name = AGENT_TYPES.find((a) => a.id === agent)!.name;
  const short = task.trim().replace(/\s+/g, ' ');
  const quoted = short.length > 110 ? `${short.slice(0, 107)}…` : short;

  const lines: Run['lines'] = [
    { kind: 'meta', text: `Task received: “${quoted}”` },
    { kind: 'meta', text: `${name} agent selected. Tools in scope: ${script.tools.join(', ')}.` },
    ...script.plan.map((text, i) => ({ kind: 'plan' as const, text: `${i + 1}. ${text}` })),
    ...(options.trace ? script.trace.map((text) => ({ kind: 'trace' as const, text })) : []),
    ...script.result.map((text) => ({ kind: 'result' as const, text })),
    {
      kind: 'note',
      text: options.approval ? 'Holding for your approval. Nothing has been sent or changed.' : 'Carried out automatically, inside the limits your policies allow.',
    },
  ];

  return {
    topic,
    stages: [
      { label: 'Understanding the task', detail: `Topic recognised: ${topic}` },
      { label: 'Selecting tools', detail: script.tools.join(' · ') },
      { label: 'Carrying out the plan', detail: `${script.plan.length} steps` },
      { label: 'Checking the results', detail: 'Compared against policy and source records' },
      { label: options.approval ? 'Waiting for approval' : 'Completed', detail: options.approval ? `${script.actions.length} actions ready` : `${script.actions.length} actions carried out` },
    ],
    lines,
    actions: script.actions,
    summary: [
      { label: 'Scope', value: script.items },
      { label: 'Actions', value: String(script.actions.length) },
      { label: 'Time saved', value: script.saved },
    ],
    needsApproval: options.approval,
  };
}
