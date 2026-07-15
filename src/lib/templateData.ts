export interface Lead {
  ID: string;
  Name: string;
  Company: string;
  Status: string | null;
  Source: string[] | null;
  Email: string;
  Phone: string;
  Owner: string | null;
  Notes: string | null;
  Score?: number;
  CREATEDDATE: string;
}

export interface Contact {
  ID: string;
  Name: string;
  Account: string | null;
  AccountId?: string | null;
  Email: string;
  Phone: string;
  Title: string;
  Owner?: string | null;
  'Last Activity': string | null;
  CREATEDDATE: string;
}

export interface Account {
  ID: string;
  Name: string;
  Industry: string[] | null;
  Segment?: string | null;
  Employees: string;
  Revenue: number;
  Website: string | null;
  Owner?: string | null;
  Health?: string | null;
  CREATEDDATE: string;
}

export interface Opportunity {
  ID: string;
  Name: string;
  Account: string | null;
  AccountId?: string | null;
  Stage: string | null;
  Amount: number;
  'Close Date': string;
  Probability: number;
  Owner: string | null;
  CREATEDDATE: string;
}

export interface ActivityItem {
  ID: string;
  Subject: string;
  Type: 'Call' | 'Email' | 'Meeting' | 'Task';
  Status: 'Planned' | 'In Progress' | 'Completed';
  Priority: 'Low' | 'Medium' | 'High';
  DueDate: string;
  Owner: string;
  Contact: string;
  ContactId?: string | null;
  Account: string;
  AccountId?: string | null;
  Opportunity: string;
  OpportunityId?: string | null;
  Notes: string;
  Completed: boolean;
  CREATEDDATE: string;
}

export interface ProductItem {
  ID: string;
  Name: string;
  Family: string;
  Price: number;
  Billing: string;
  Description: string;
}

export interface QuoteLineItem {
  ID: string;
  ProductName: string;
  Quantity: number;
  UnitPrice: number;
}

export interface Quote {
  ID: string;
  QuoteNumber: string;
  Account: string;
  AccountId?: string | null;
  Opportunity: string;
  OpportunityId?: string | null;
  Status: 'Draft' | 'Sent' | 'Approved' | 'Accepted';
  Amount: number;
  ExpiryDate: string;
  Owner: string;
  Terms: string;
  Items: QuoteLineItem[];
  CREATEDDATE: string;
}

export interface SequenceStep {
  ID: string;
  Day: number;
  Channel: 'Email' | 'Call' | 'LinkedIn' | 'Task' | 'Meeting';
  Title: string;
  PendingCount: number;
  DoneCount: number;
}

export interface Sequence {
  ID: string;
  Name: string;
  Persona: string;
  Status: 'Active' | 'Paused';
  Owner: string;
  ActiveProspects: number;
  CompletionRate: number;
  Steps: SequenceStep[];
}

export interface ForecastRow {
  ID: string;
  Rep: string;
  Commit: number;
  BestCase: number;
  Pipeline: number;
  ClosedWon: number;
  Target: number;
  Coverage: number;
}

export interface TemplateData {
  leads: Lead[];
  contacts: Contact[];
  accounts: Account[];
  opportunities: Opportunity[];
  activities: ActivityItem[];
  products: ProductItem[];
  quotes: Quote[];
  sequences: Sequence[];
  forecasts: ForecastRow[];
}

const STORAGE_KEY = 'crmpro-template-data-v1';

function cloneValue<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

const seededData: TemplateData = {
  accounts: [
    { ID: 'acc-nova', Name: 'Nova Industrial', Industry: ['Manufacturing'], Segment: 'Enterprise', Employees: '860', Revenue: 9200000, Website: 'novaindustrial.com', Owner: 'Carlos Mendoza', Health: 'Healthy', CREATEDDATE: '2026-05-03T10:00:00.000Z' },
    { ID: 'acc-lighthouse', Name: 'Lighthouse Health', Industry: ['Healthcare'], Segment: 'Mid-Market', Employees: '420', Revenue: 6100000, Website: 'lighthousehealth.io', Owner: 'Ana Torres', Health: 'Expansion', CREATEDDATE: '2026-05-10T11:30:00.000Z' },
    { ID: 'acc-harbor', Name: 'Harbor Retail Group', Industry: ['Retail'], Segment: 'Enterprise', Employees: '1500', Revenue: 18400000, Website: 'harborretail.com', Owner: 'Carlos Mendoza', Health: 'At Risk', CREATEDDATE: '2026-05-14T09:15:00.000Z' },
    { ID: 'acc-vector', Name: 'Vector Labs', Industry: ['Technology'], Segment: 'SMB', Employees: '120', Revenue: 2400000, Website: 'vectorlabs.dev', Owner: 'Lucia Perez', Health: 'Healthy', CREATEDDATE: '2026-06-01T08:45:00.000Z' },
    { ID: 'acc-summit', Name: 'Summit Logistics', Industry: ['Logistics'], Segment: 'Mid-Market', Employees: '540', Revenue: 7700000, Website: 'summitlogistics.co', Owner: 'Ana Torres', Health: 'Needs Attention', CREATEDDATE: '2026-06-06T13:00:00.000Z' },
  ],
  contacts: [
    { ID: 'con-mia', Name: 'Mia Reynolds', Account: 'Nova Industrial', AccountId: 'acc-nova', Email: 'mia@novaindustrial.com', Phone: '+1 555 0101', Title: 'VP Operations', Owner: 'Carlos Mendoza', 'Last Activity': '2026-07-01T15:00:00.000Z', CREATEDDATE: '2026-05-04T12:00:00.000Z' },
    { ID: 'con-jordan', Name: 'Jordan Kim', Account: 'Lighthouse Health', AccountId: 'acc-lighthouse', Email: 'jordan@lighthousehealth.io', Phone: '+1 555 0102', Title: 'Chief Information Officer', Owner: 'Ana Torres', 'Last Activity': '2026-07-01T18:00:00.000Z', CREATEDDATE: '2026-05-11T09:00:00.000Z' },
    { ID: 'con-priya', Name: 'Priya Nair', Account: 'Harbor Retail Group', AccountId: 'acc-harbor', Email: 'priya@harborretail.com', Phone: '+1 555 0103', Title: 'Director of Revenue', Owner: 'Carlos Mendoza', 'Last Activity': '2026-06-28T17:00:00.000Z', CREATEDDATE: '2026-05-15T09:30:00.000Z' },
    { ID: 'con-noah', Name: 'Noah Silva', Account: 'Vector Labs', AccountId: 'acc-vector', Email: 'noah@vectorlabs.dev', Phone: '+1 555 0104', Title: 'Founder', Owner: 'Lucia Perez', 'Last Activity': '2026-07-02T11:20:00.000Z', CREATEDDATE: '2026-06-02T11:40:00.000Z' },
    { ID: 'con-elena', Name: 'Elena Ortiz', Account: 'Summit Logistics', AccountId: 'acc-summit', Email: 'elena@summitlogistics.co', Phone: '+1 555 0105', Title: 'Head of Customer Experience', Owner: 'Ana Torres', 'Last Activity': '2026-06-30T16:10:00.000Z', CREATEDDATE: '2026-06-07T10:20:00.000Z' },
  ],
  leads: [
    { ID: 'lead-1', Name: 'Apex Commerce rollout', Company: 'Apex Commerce', Status: 'Qualified', Source: ['Referral'], Email: 'ops@apexcommerce.com', Phone: '+1 555 0201', Owner: 'Carlos Mendoza', Notes: 'Looking for a multi-brand rollout in Q3.', Score: 88, CREATEDDATE: '2026-06-20T10:30:00.000Z' },
    { ID: 'lead-2', Name: 'Northwind renewal expansion', Company: 'Northwind', Status: 'Contacted', Source: ['Webinar'], Email: 'revops@northwind.io', Phone: '+1 555 0202', Owner: 'Ana Torres', Notes: 'Wants a customer service add-on and SLA review.', Score: 76, CREATEDDATE: '2026-06-22T15:10:00.000Z' },
    { ID: 'lead-3', Name: 'Mercury field sales pilot', Company: 'Mercury Transport', Status: 'New', Source: ['Website'], Email: 'hello@mercurytransport.com', Phone: '+1 555 0203', Owner: 'Lucia Perez', Notes: 'Inbound request for mobile-first activity logging.', Score: 61, CREATEDDATE: '2026-06-26T09:25:00.000Z' },
    { ID: 'lead-4', Name: 'Helio clinic migration', Company: 'Helio Clinics', Status: 'Qualified', Source: ['Partner'], Email: 'cio@helioclinics.com', Phone: '+1 555 0204', Owner: 'Ana Torres', Notes: 'Needs migration support and analytics onboarding.', Score: 84, CREATEDDATE: '2026-06-29T14:45:00.000Z' },
    { ID: 'lead-5', Name: 'Bluepeak SDR workflow', Company: 'Bluepeak AI', Status: 'New', Source: ['LinkedIn'], Email: 'team@bluepeak.ai', Phone: '+1 555 0205', Owner: 'Carlos Mendoza', Notes: 'Asking for call sequencing and quote templates.', Score: 58, CREATEDDATE: '2026-07-01T08:20:00.000Z' },
  ],
  opportunities: [
    { ID: 'opp-1', Name: 'Nova multi-plant standardization', Account: 'Nova Industrial', AccountId: 'acc-nova', Stage: 'Negotiation', Amount: 185000, 'Close Date': '2026-07-18', Probability: 82, Owner: 'Carlos Mendoza', CREATEDDATE: '2026-05-18T09:00:00.000Z' },
    { ID: 'opp-2', Name: 'Lighthouse care operations suite', Account: 'Lighthouse Health', AccountId: 'acc-lighthouse', Stage: 'Proposal', Amount: 128000, 'Close Date': '2026-07-26', Probability: 64, Owner: 'Ana Torres', CREATEDDATE: '2026-05-25T10:45:00.000Z' },
    { ID: 'opp-3', Name: 'Harbor omni-channel support desk', Account: 'Harbor Retail Group', AccountId: 'acc-harbor', Stage: 'Qualification', Amount: 94000, 'Close Date': '2026-08-04', Probability: 48, Owner: 'Carlos Mendoza', CREATEDDATE: '2026-06-02T13:20:00.000Z' },
    { ID: 'opp-4', Name: 'Vector product launch workspace', Account: 'Vector Labs', AccountId: 'acc-vector', Stage: 'Closed Won', Amount: 42000, 'Close Date': '2026-06-27', Probability: 100, Owner: 'Lucia Perez', CREATEDDATE: '2026-05-29T16:00:00.000Z' },
    { ID: 'opp-5', Name: 'Summit service recovery initiative', Account: 'Summit Logistics', AccountId: 'acc-summit', Stage: 'Prospecting', Amount: 73000, 'Close Date': '2026-08-16', Probability: 32, Owner: 'Ana Torres', CREATEDDATE: '2026-06-11T11:15:00.000Z' },
  ],
  activities: [
    { ID: 'act-1', Subject: 'Review security appendix', Type: 'Task', Status: 'Planned', Priority: 'High', DueDate: '2026-07-03', Owner: 'Carlos Mendoza', Contact: 'Mia Reynolds', ContactId: 'con-mia', Account: 'Nova Industrial', AccountId: 'acc-nova', Opportunity: 'Nova multi-plant standardization', OpportunityId: 'opp-1', Notes: 'Send redlines before legal sync.', Completed: false, CREATEDDATE: '2026-07-01T08:30:00.000Z' },
    { ID: 'act-2', Subject: 'Discovery call follow-up', Type: 'Call', Status: 'In Progress', Priority: 'Medium', DueDate: '2026-07-02', Owner: 'Ana Torres', Contact: 'Jordan Kim', ContactId: 'con-jordan', Account: 'Lighthouse Health', AccountId: 'acc-lighthouse', Opportunity: 'Lighthouse care operations suite', OpportunityId: 'opp-2', Notes: 'Confirm stakeholder map and budget owner.', Completed: false, CREATEDDATE: '2026-07-01T09:50:00.000Z' },
    { ID: 'act-3', Subject: 'Prepare quote revision', Type: 'Task', Status: 'Planned', Priority: 'High', DueDate: '2026-07-04', Owner: 'Carlos Mendoza', Contact: 'Priya Nair', ContactId: 'con-priya', Account: 'Harbor Retail Group', AccountId: 'acc-harbor', Opportunity: 'Harbor omni-channel support desk', OpportunityId: 'opp-3', Notes: 'Reflect new support tier in the proposal.', Completed: false, CREATEDDATE: '2026-07-01T13:10:00.000Z' },
    { ID: 'act-4', Subject: 'Launch kickoff completed', Type: 'Meeting', Status: 'Completed', Priority: 'Low', DueDate: '2026-06-28', Owner: 'Lucia Perez', Contact: 'Noah Silva', ContactId: 'con-noah', Account: 'Vector Labs', AccountId: 'acc-vector', Opportunity: 'Vector product launch workspace', OpportunityId: 'opp-4', Notes: 'Implementation checklist approved.', Completed: true, CREATEDDATE: '2026-06-28T16:30:00.000Z' },
    { ID: 'act-5', Subject: 'Customer service workflow mapping', Type: 'Meeting', Status: 'Planned', Priority: 'Medium', DueDate: '2026-07-05', Owner: 'Ana Torres', Contact: 'Elena Ortiz', ContactId: 'con-elena', Account: 'Summit Logistics', AccountId: 'acc-summit', Opportunity: 'Summit service recovery initiative', OpportunityId: 'opp-5', Notes: 'Workshop with operations and CX leads.', Completed: false, CREATEDDATE: '2026-07-02T07:45:00.000Z' },
  ],
  products: [
    { ID: 'prd-1', Name: 'Sales Workspace', Family: 'Platform', Price: 18000, Billing: 'Annual', Description: 'Core workspace for pipeline, reporting, and user collaboration.' },
    { ID: 'prd-2', Name: 'Service Recovery Console', Family: 'Operations', Price: 22000, Billing: 'Annual', Description: 'Case monitoring, escalation workflows, and SLA snapshots.' },
    { ID: 'prd-3', Name: 'Executive Forecast Pack', Family: 'Analytics', Price: 12000, Billing: 'Annual', Description: 'Forecast views, target tracking, and manager rollups.' },
    { ID: 'prd-4', Name: 'Inbox Hub', Family: 'Communications', Price: 9000, Billing: 'Annual', Description: 'Shared inbox timelines, assignment, and quick replies.' },
    { ID: 'prd-5', Name: 'Quote Builder', Family: 'CPQ', Price: 7000, Billing: 'Annual', Description: 'Guided quote assembly with products, totals, and approvals.' },
  ],
  quotes: [
    { ID: 'quo-1', QuoteNumber: 'Q-2026-041', Account: 'Nova Industrial', AccountId: 'acc-nova', Opportunity: 'Nova multi-plant standardization', OpportunityId: 'opp-1', Status: 'Sent', Amount: 185000, ExpiryDate: '2026-07-15', Owner: 'Carlos Mendoza', Terms: 'Annual agreement billed upfront with implementation milestone payment.', CREATEDDATE: '2026-06-30T12:10:00.000Z', Items: [{ ID: 'qli-1', ProductName: 'Sales Workspace', Quantity: 6, UnitPrice: 18000 }, { ID: 'qli-2', ProductName: 'Executive Forecast Pack', Quantity: 1, UnitPrice: 12000 }, { ID: 'qli-3', ProductName: 'Quote Builder', Quantity: 1, UnitPrice: 7000 }] },
    { ID: 'quo-2', QuoteNumber: 'Q-2026-052', Account: 'Lighthouse Health', AccountId: 'acc-lighthouse', Opportunity: 'Lighthouse care operations suite', OpportunityId: 'opp-2', Status: 'Draft', Amount: 128000, ExpiryDate: '2026-07-22', Owner: 'Ana Torres', Terms: 'Implementation services included for the first 60 days.', CREATEDDATE: '2026-07-01T09:40:00.000Z', Items: [{ ID: 'qli-4', ProductName: 'Sales Workspace', Quantity: 4, UnitPrice: 18000 }, { ID: 'qli-5', ProductName: 'Inbox Hub', Quantity: 2, UnitPrice: 9000 }, { ID: 'qli-6', ProductName: 'Service Recovery Console', Quantity: 1, UnitPrice: 22000 }] },
    { ID: 'quo-3', QuoteNumber: 'Q-2026-057', Account: 'Harbor Retail Group', AccountId: 'acc-harbor', Opportunity: 'Harbor omni-channel support desk', OpportunityId: 'opp-3', Status: 'Approved', Amount: 94000, ExpiryDate: '2026-07-28', Owner: 'Carlos Mendoza', Terms: 'Regional support add-on valid for 45 days.', CREATEDDATE: '2026-07-01T15:30:00.000Z', Items: [{ ID: 'qli-7', ProductName: 'Inbox Hub', Quantity: 4, UnitPrice: 9000 }, { ID: 'qli-8', ProductName: 'Service Recovery Console', Quantity: 1, UnitPrice: 22000 }, { ID: 'qli-9', ProductName: 'Quote Builder', Quantity: 1, UnitPrice: 7000 }] },
  ],
  sequences: [
    { ID: 'seq-1', Name: 'Enterprise discovery cadence', Persona: 'Operations leader', Status: 'Active', Owner: 'Carlos Mendoza', ActiveProspects: 14, CompletionRate: 68, Steps: [{ ID: 'seq-1-step-1', Day: 1, Channel: 'Email', Title: 'Value hypothesis intro', PendingCount: 3, DoneCount: 14 }, { ID: 'seq-1-step-2', Day: 3, Channel: 'Call', Title: 'Call to map buying committee', PendingCount: 5, DoneCount: 9 }, { ID: 'seq-1-step-3', Day: 7, Channel: 'LinkedIn', Title: 'Follow-up with case study', PendingCount: 6, DoneCount: 8 }] },
    { ID: 'seq-2', Name: 'Healthcare champion nurture', Persona: 'IT sponsor', Status: 'Active', Owner: 'Ana Torres', ActiveProspects: 9, CompletionRate: 74, Steps: [{ ID: 'seq-2-step-1', Day: 1, Channel: 'Email', Title: 'Security checklist send', PendingCount: 2, DoneCount: 9 }, { ID: 'seq-2-step-2', Day: 4, Channel: 'Task', Title: 'Prep business case summary', PendingCount: 3, DoneCount: 7 }, { ID: 'seq-2-step-3', Day: 6, Channel: 'Call', Title: 'Confirm workshop attendance', PendingCount: 4, DoneCount: 6 }] },
    { ID: 'seq-3', Name: 'Expansion recovery sequence', Persona: 'Existing account', Status: 'Paused', Owner: 'Lucia Perez', ActiveProspects: 4, CompletionRate: 51, Steps: [{ ID: 'seq-3-step-1', Day: 1, Channel: 'Email', Title: 'Usage review summary', PendingCount: 2, DoneCount: 4 }, { ID: 'seq-3-step-2', Day: 5, Channel: 'Meeting', Title: 'Expansion planning session', PendingCount: 3, DoneCount: 2 }, { ID: 'seq-3-step-3', Day: 9, Channel: 'Task', Title: 'Renewal objection handling', PendingCount: 3, DoneCount: 2 }] },
  ],
  forecasts: [
    { ID: 'for-1', Rep: 'Carlos Mendoza', Commit: 185000, BestCase: 279000, Pipeline: 94000, ClosedWon: 42000, Target: 250000, Coverage: 1.49 },
    { ID: 'for-2', Rep: 'Ana Torres', Commit: 128000, BestCase: 201000, Pipeline: 73000, ClosedWon: 0, Target: 210000, Coverage: 0.96 },
    { ID: 'for-3', Rep: 'Lucia Perez', Commit: 42000, BestCase: 42000, Pipeline: 0, ClosedWon: 42000, Target: 80000, Coverage: 0.53 },
  ],
};

export type TemplateCollectionKey = keyof TemplateData;

function ensureData(): TemplateData {
  if (typeof window === 'undefined') {
    return cloneValue(seededData);
  }

  const existing = window.localStorage.getItem(STORAGE_KEY);
  if (!existing) {
    const initial = cloneValue(seededData);
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(initial));
    return initial;
  }

  try {
    return JSON.parse(existing) as TemplateData;
  } catch {
    const fallback = cloneValue(seededData);
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(fallback));
    return fallback;
  }
}

export function getTemplateData(): TemplateData {
  return cloneValue(ensureData());
}

export function getCollection<K extends TemplateCollectionKey>(key: K): TemplateData[K] {
  return cloneValue(ensureData()[key]);
}

export function setCollection<K extends TemplateCollectionKey>(key: K, value: TemplateData[K]): TemplateData[K] {
  const data = ensureData();
  data[key] = cloneValue(value);
  if (typeof window !== 'undefined') {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  }
  return cloneValue(data[key]);
}

export function resetTemplateData(): void {
  if (typeof window !== 'undefined') {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(cloneValue(seededData)));
  }
}

export function createTemplateId(prefix: string): string {
  return `${prefix}-${Math.random().toString(36).slice(2, 8)}`;
}
