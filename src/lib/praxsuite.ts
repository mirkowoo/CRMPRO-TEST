// ─────────────────────────────────────────────────────────────────────────────
// Praxsuite connection layer.
//
// Config resolution order (first non-empty wins):
//   1. Runtime config  — fetched at boot from the app's public runtime-config endpoint
//                        (populated by the Praxsuite "Data" tab / a template install).
//   2. Build-time env  — VITE_PRAXSUITE_* / VITE_TABLE_* baked into the build.
//   3. Demo data       — "__demo_*__" placeholders so the app runs with sample data.
//
// This lets a single generic build connect to any workspace: the deployed shell calls
// loadRuntimeConfig() once before rendering (see main.tsx), and everything below reads
// the resolved values lazily.
// ─────────────────────────────────────────────────────────────────────────────

interface RuntimeConfig {
  workspaceId?: string;
  gatewayUrl?: string;
  apiKey?: string;
  tables?: Record<string, string>;
  automations?: Record<string, string>;
  webhooks?: Record<string, string>;
}

let RUNTIME: RuntimeConfig = {};

/**
 * Fetches this app's runtime config from Praxsuite (resolved by subdomain) and caches it.
 * No-op in local dev (localhost) so build-time env keeps working. Safe to call once at boot.
 */
export async function loadRuntimeConfig(): Promise<void> {
  const base = import.meta.env.VITE_PRAXSUITE_CONFIG_BASE || 'https://api.praxsuite.com';
  const host = typeof window !== 'undefined' ? window.location.hostname : '';
  const subdomain = host.split('.')[0];

  // Local/dev hosts keep the build-time env config.
  if (!subdomain || host === 'localhost' || host.startsWith('127.') || host.endsWith('.local')) {
    return;
  }

  try {
    const res = await fetch(`${base}/api/v1/appruntimeconfig/public/${subdomain}`);
    if (!res.ok) return;
    const json = await res.json();
    const d = json?.result ?? json?.data ?? json;
    if (!d) return;
    RUNTIME = {
      workspaceId: d.workspaceId ?? undefined,
      gatewayUrl:  d.gatewayUrl ?? undefined,
      apiKey:      d.apiKey ?? undefined,
      tables:      d.tables ?? {},
      automations: d.automations ?? {},
      webhooks:    d.webhooks ?? {},
    };
  } catch {
    // Keep env/demo fallback on any error.
  }
}

// ── Resolved connection values (runtime → env) ────────────────────────────────

const ENV = {
  workspaceId: import.meta.env.VITE_PRAXSUITE_WORKSPACE_ID as string | undefined,
  gatewayUrl:  import.meta.env.VITE_PRAXSUITE_GATEWAY_URL as string | undefined,
  apiKey:      import.meta.env.VITE_PRAXSUITE_API_KEY as string | undefined,
};

function workspaceId(): string { return RUNTIME.workspaceId || ENV.workspaceId || ''; }
function gatewayUrl():  string { return RUNTIME.gatewayUrl  || ENV.gatewayUrl  || ''; }
function getApiKey():   string { return RUNTIME.apiKey      || ENV.apiKey      || ''; }

function hasGatewayConfig(): boolean {
  return Boolean(workspaceId() && gatewayUrl() && getApiKey());
}

function queryUrl(): string { return `${gatewayUrl()}/${workspaceId()}/query`; }
function authUrl(path: string): string { return `${gatewayUrl()}/${workspaceId()}/auth${path}`; }

// ── Table / automation / webhook maps (runtime → env → demo) ──────────────────

const ENV_TABLES: Record<string, string | undefined> = {
  LEADS:            import.meta.env.VITE_TABLE_LEADS,
  CONTACTS:         import.meta.env.VITE_TABLE_CONTACTS,
  ACCOUNTS:         import.meta.env.VITE_TABLE_ACCOUNTS,
  OPPORTUNITIES:    import.meta.env.VITE_TABLE_OPPORTUNITIES,
  ACTIVITIES:       import.meta.env.VITE_TABLE_ACTIVITIES,
  PRODUCTS:         import.meta.env.VITE_TABLE_PRODUCTS,
  QUOTES:           import.meta.env.VITE_TABLE_QUOTES,
  QUOTE_LINE_ITEMS: import.meta.env.VITE_TABLE_QUOTE_LINE_ITEMS,
  SEQUENCES:        import.meta.env.VITE_TABLE_SEQUENCES,
  SEQUENCE_STEPS:   import.meta.env.VITE_TABLE_SEQUENCE_STEPS,
  FORECASTS:        import.meta.env.VITE_TABLE_FORECASTS,
};

const ENV_AUTOMATIONS: Record<string, string | undefined> = {
  NEW_LEAD:        import.meta.env.VITE_AUTOMATION_NEW_LEAD,
  LEAD_STATUS:     import.meta.env.VITE_AUTOMATION_LEAD_STATUS,
  OPP_STAGE:       import.meta.env.VITE_AUTOMATION_OPP_STAGE,
  PIPELINE_DIGEST: import.meta.env.VITE_AUTOMATION_PIPELINE_DIGEST,
};

const ENV_WEBHOOKS: Record<string, string | undefined> = {
  NEW_LEAD:        import.meta.env.VITE_WEBHOOK_NEW_LEAD,
  LEAD_STATUS:     import.meta.env.VITE_WEBHOOK_LEAD_STATUS,
  OPP_STAGE:       import.meta.env.VITE_WEBHOOK_OPP_STAGE,
  PIPELINE_DIGEST: import.meta.env.VITE_WEBHOOK_PIPELINE_DIGEST,
};

/**
 * Logical table key → table GUID. Resolves runtime config first, then build-time env,
 * then a "__demo_<key>__" placeholder so the app renders sample data when unconfigured.
 */
export const TABLES: Record<string, string> = new Proxy({} as Record<string, string>, {
  get(_target, prop: string | symbol) {
    if (typeof prop !== 'string') return undefined;
    return RUNTIME.tables?.[prop] || ENV_TABLES[prop] || `__demo_${prop.toLowerCase()}__`;
  },
});

/** Logical automation key → automation id (empty disables the trigger; guarded by callers). */
export const AUTOMATIONS: Record<string, string> = new Proxy({} as Record<string, string>, {
  get(_target, prop: string | symbol) {
    if (typeof prop !== 'string') return '';
    return RUNTIME.automations?.[prop] || ENV_AUTOMATIONS[prop] || '';
  },
});

/** Logical webhook key → webhook receiver id (empty disables the call; guarded by callers). */
export const WEBHOOKS: Record<string, string> = new Proxy({} as Record<string, string>, {
  get(_target, prop: string | symbol) {
    if (typeof prop !== 'string') return '';
    return RUNTIME.webhooks?.[prop] || ENV_WEBHOOKS[prop] || '';
  },
});

export function isPraxsuiteAuthConfigured(): boolean {
  return hasGatewayConfig();
}

export function isPraxsuiteDataConfigured(): boolean {
  return hasGatewayConfig() &&
    isRemoteTable(TABLES.LEADS) && isRemoteTable(TABLES.CONTACTS) &&
    isRemoteTable(TABLES.ACCOUNTS) && isRemoteTable(TABLES.OPPORTUNITIES);
}

/** A real (non-demo) table id — i.e. one backed by the gateway rather than sample data. */
export function isRemoteTable(tableId: string): boolean {
  return Boolean(tableId) && !tableId.startsWith('__demo_');
}

export interface PraxQLQuery {
  from: string;
  select?: string[];
  where?: { field: string; op: string; value: unknown }[];
  orderBy?: { field: string; direction: string }[];
  limit?: number;
  offset?: number;
}

export interface PraxQLInsert {
  into: string;
  values: Record<string, unknown>;
}

export interface PraxQLUpdate {
  table: string;
  set: Record<string, unknown>;
  where: { field: string; op: string; value: unknown }[];
}

export interface PraxQLDelete {
  table: string;
  where: { field: string; op: string; value: unknown }[];
}

export interface PraxQLResponse<T = Record<string, unknown>> {
  data: T[];
  meta?: { limit?: number; offset?: number; count?: number; total?: number | null; durationMs: number };
  affectedRows?: number;
}

export async function praxQuery<T = Record<string, unknown>>(query: PraxQLQuery): Promise<PraxQLResponse<T>> {
  if (!hasGatewayConfig()) {
    throw new Error('Praxsuite data is not configured.');
  }

  const { from, ...rest } = query;
  const res = await fetch(queryUrl(), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${getApiKey()}` },
    body: JSON.stringify({ refs: { t: from }, query: { from: 't', ...rest } }),
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`PraxQL query failed (${res.status}): ${text}`);
  }

  return res.json();
}

export async function praxInsert<T = Record<string, unknown>>(insert: PraxQLInsert): Promise<PraxQLResponse<T>> {
  if (!hasGatewayConfig()) {
    throw new Error('Praxsuite data is not configured.');
  }

  const res = await fetch(queryUrl(), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${getApiKey()}` },
    body: JSON.stringify({ refs: { t: insert.into }, mutation: { type: 'insert', table: 't', values: [insert.values] } }),
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`PraxQL insert failed (${res.status}): ${text}`);
  }

  return res.json();
}

export async function praxUpdate<T = Record<string, unknown>>(update: PraxQLUpdate): Promise<PraxQLResponse<T>> {
  if (!hasGatewayConfig()) {
    throw new Error('Praxsuite data is not configured.');
  }

  const res = await fetch(queryUrl(), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${getApiKey()}` },
    body: JSON.stringify({ refs: { t: update.table }, mutation: { type: 'update', table: 't', set: update.set, where: update.where } }),
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`PraxQL update failed (${res.status}): ${text}`);
  }

  return res.json();
}

export async function praxDelete(del: PraxQLDelete): Promise<PraxQLResponse> {
  if (!hasGatewayConfig()) {
    throw new Error('Praxsuite data is not configured.');
  }

  const res = await fetch(queryUrl(), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${getApiKey()}` },
    body: JSON.stringify({ refs: { t: del.table }, mutation: { type: 'delete', table: 't', where: del.where } }),
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`PraxQL delete failed (${res.status}): ${text}`);
  }

  return res.json();
}

async function authRefresh(refreshToken: string): Promise<AuthResponse> {
  if (!hasGatewayConfig()) {
    throw new Error('Praxsuite auth is not configured.');
  }

  const res = await fetch(authUrl('/refresh'), {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${getApiKey()}`,
    },
    body: JSON.stringify({ refreshToken }),
  });

  if (!res.ok) {
    throw new Error('Session expired');
  }

  return res.json();
}

export interface AuthResponse {
  isSuccess: boolean;
  message: string;
  data: {
    accessToken: string;
    refreshToken: string;
    tokenType: string;
    user: {
      id: string;
      email: string;
      firstName: string;
      lastName: string;
      username: string;
      roles: string[];
    };
  };
}

async function authLogin(email: string, password: string): Promise<AuthResponse> {
  if (!hasGatewayConfig()) {
    throw new Error('Praxsuite auth is not configured.');
  }

  const res = await fetch(authUrl('/login'), {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${getApiKey()}`,
    },
    body: JSON.stringify({ email, password }),
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(text || 'Invalid credentials');
  }

  return res.json();
}

export async function authLogout(token: string): Promise<void> {
  if (!hasGatewayConfig()) {
    return;
  }

  await fetch(authUrl('/logout'), {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${getApiKey()}`,
      'x-end-user-token': token,
    },
  });
}

function webhookUrl(receiverId: string): string {
  return `${gatewayUrl()}/${workspaceId()}/endpoint/${receiverId}`;
}

export function triggerWebhook(receiverId: string, payload?: Record<string, unknown>): void {
  if (!receiverId || !hasGatewayConfig()) {
    return;
  }

  fetch(webhookUrl(receiverId), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload ?? {}),
  }).catch(() => {});
}

export interface WorkspaceEndUser {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  username: string;
  isActive: boolean;
  roles: string[];
}

// Lists the workspace's end users via the gateway MCP endpoint (same channel as
// triggerAutomation). Returns [] if unconfigured or on any error so the UI can
// fall back gracefully.
export async function listWorkspaceUsers(): Promise<WorkspaceEndUser[]> {
  if (!hasGatewayConfig()) {
    return [];
  }

  try {
    const res = await fetch(`${gatewayUrl()}/${workspaceId()}/mcp`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json, text/event-stream',
        Authorization: `Bearer ${getApiKey()}`,
      },
      body: JSON.stringify({
        jsonrpc: '2.0',
        id: 1,
        method: 'tools/call',
        params: { name: 'list_users', arguments: {} },
      }),
    });

    if (!res.ok) return [];

    const payload = await res.json();
    const text: string | undefined = payload?.result?.content?.[0]?.text;
    if (!text) return [];

    const parsed = JSON.parse(text);
    return Array.isArray(parsed) ? (parsed as WorkspaceEndUser[]) : [];
  } catch {
    return [];
  }
}

export function triggerAutomation(automationId: string, inputBody?: Record<string, unknown>): void {
  if (!automationId || !hasGatewayConfig()) {
    return;
  }

  const body = {
    jsonrpc: '2.0',
    id: Date.now(),
    method: 'tools/call',
    params: {
      name: 'trigger_automation',
      arguments: {
        automation_id: automationId,
        ...(inputBody ? { input_body: JSON.stringify(inputBody) } : {}),
      },
    },
  };

  fetch(`${gatewayUrl()}/${workspaceId()}/mcp`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${getApiKey()}` },
    body: JSON.stringify(body),
  }).catch(() => {});
}

export { authLogin, authRefresh };
