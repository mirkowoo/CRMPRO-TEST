import { useState, useEffect, useCallback } from 'react';
import {
  praxQuery,
  praxInsert,
  praxUpdate,
  praxDelete,
  TABLES,
  isPraxsuiteDataConfigured,
  isRemoteTable,
  type PraxQLQuery,
  type PraxQLResponse,
} from '../lib/praxsuite';
import { useAuth } from '../context/AuthContext';
import {
  getCollection,
  setCollection,
  createTemplateId,
  type Lead,
  type Contact,
  type Account,
  type Opportunity,
  type ActivityItem,
  type ProductItem,
  type Quote,
  type QuoteLineItem,
  type Sequence,
  type SequenceStep,
  type ForecastRow,
  type TemplateData,
} from '../lib/templateData';

type OrderBy = { field: string; direction: string };
type CoreCollectionKey = 'leads' | 'contacts' | 'accounts' | 'opportunities';
type RowObject = Record<string, unknown>;
type CoreRecord = Lead | Contact | Account | Opportunity;

const coreCollectionByTable: Record<string, CoreCollectionKey> = {
  [TABLES.LEADS]: 'leads',
  [TABLES.CONTACTS]: 'contacts',
  [TABLES.ACCOUNTS]: 'accounts',
  [TABLES.OPPORTUNITIES]: 'opportunities',
};

function getRowValue(row: object, field: string): unknown {
  return (row as RowObject)[field];
}

function getRowId(row: object): string | null {
  const value = (row as { ID?: unknown }).ID;
  return typeof value === 'string' ? value : null;
}

function compareValues(a: unknown, b: unknown): number {
  if (typeof a === 'number' && typeof b === 'number') {
    return a - b;
  }

  const aValue = Array.isArray(a) ? a.join(', ') : a ?? '';
  const bValue = Array.isArray(b) ? b.join(', ') : b ?? '';
  const aDate = typeof aValue === 'string' ? Date.parse(aValue) : Number.NaN;
  const bDate = typeof bValue === 'string' ? Date.parse(bValue) : Number.NaN;

  if (!Number.isNaN(aDate) && !Number.isNaN(bDate)) {
    return aDate - bDate;
  }

  return String(aValue).localeCompare(String(bValue), undefined, { numeric: true, sensitivity: 'base' });
}

function sortRows<T extends object>(rows: T[], orderBy?: OrderBy[]): T[] {
  if (!orderBy || orderBy.length === 0) {
    return [...rows];
  }

  const sorted = [...rows];
  sorted.sort((left, right) => {
    for (const rule of orderBy) {
      const direction = rule.direction === 'desc' ? -1 : 1;
      const diff = compareValues(getRowValue(left, rule.field), getRowValue(right, rule.field));
      if (diff !== 0) {
        return diff * direction;
      }
    }
    return 0;
  });

  return sorted;
}

function selectRows<T extends object>(rows: T[], options?: { orderBy?: OrderBy[]; limit?: number }): T[] {
  const sorted = sortRows(rows, options?.orderBy);
  return options?.limit ? sorted.slice(0, options.limit) : sorted;
}

function toLocalResponse<T>(rows: T[]): PraxQLResponse<T> {
  return {
    data: rows,
    meta: {
      count: rows.length,
      total: rows.length,
      durationMs: 0,
    },
  };
}

function getCoreCollectionKey(table: string): CoreCollectionKey | undefined {
  return coreCollectionByTable[table];
}

function isRemoteEnabledForTable(table: string): boolean {
  return isPraxsuiteDataConfigured() && isRemoteTable(table);
}

function stringValue(value: unknown, fallback = ''): string {
  return typeof value === 'string' ? value : fallback;
}

function optionalString(value: unknown): string | null {
  return typeof value === 'string' && value.trim().length > 0 ? value : null;
}

function numberValue(value: unknown, fallback = 0): number {
  return typeof value === 'number' ? value : Number(value) || fallback;
}

function arrayValue(value: unknown): string[] | null {
  if (Array.isArray(value)) {
    return value.map((item) => String(item));
  }
  if (typeof value === 'string' && value.trim()) {
    return [value.trim()];
  }
  return null;
}

// DataEngine relation (Table) columns come back as [{ Id, Record }] and Status
// columns come back as { Id, Name, Color, Position }. Flatten both into plain
// `<Field>` (display value) + `<Field>Id` (linked row id, relations only) so the
// rest of the app can keep treating every table like a flat row of scalars.
interface RelationLink { Id: string; Record: string }
interface StatusValue { Id: string; Name: string; Color?: string; Position?: number }

function isRelationArray(value: unknown): value is RelationLink[] {
  return Array.isArray(value) && value.every((item) => Boolean(item) && typeof item === 'object' && 'Id' in (item as object) && 'Record' in (item as object));
}

function isStatusValue(value: unknown): value is StatusValue {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value) && 'Id' in (value as object) && 'Name' in (value as object);
}

function flattenPraxRow(row: RowObject): RowObject {
  const flat: RowObject = { ...row };
  for (const [key, value] of Object.entries(row)) {
    if (isRelationArray(value)) {
      const first = value[0];
      flat[key] = first ? first.Record : null;
      flat[`${key}Id`] = first ? first.Id : null;
    } else if (isStatusValue(value)) {
      flat[key] = value.Name;
    }
  }
  return flat;
}

function buildLocalRecord(key: CoreCollectionKey, values: Record<string, unknown>): CoreRecord {
  const createdAt = new Date().toISOString();

  switch (key) {
    case 'leads':
      return {
        ID: createTemplateId('lead'),
        Name: stringValue(values.Name, 'New lead'),
        Company: stringValue(values.Company),
        Status: optionalString(values.Status) ?? 'New',
        Source: arrayValue(values.Source) ?? ['Website'],
        Email: stringValue(values.Email),
        Phone: stringValue(values.Phone),
        Owner: optionalString(values.Owner) ?? 'Carlos Mendoza',
        Notes: optionalString(values.Notes),
        Score: numberValue(values.Score, 55),
        CREATEDDATE: createdAt,
      };
    case 'contacts':
      return {
        ID: createTemplateId('contact'),
        Name: stringValue(values.Name, 'New contact'),
        Account: optionalString(values.Account),
        AccountId: optionalString(values.AccountId),
        Email: stringValue(values.Email),
        Phone: stringValue(values.Phone),
        Title: stringValue(values.Title),
        Owner: optionalString(values.Owner) ?? 'Carlos Mendoza',
        'Last Activity': createdAt,
        CREATEDDATE: createdAt,
      };
    case 'accounts':
      return {
        ID: createTemplateId('account'),
        Name: stringValue(values.Name, 'New account'),
        Industry: arrayValue(values.Industry) ?? ['General'],
        Segment: optionalString(values.Segment) ?? 'SMB',
        Employees: stringValue(values.Employees, '0'),
        Revenue: numberValue(values.Revenue),
        Website: optionalString(values.Website),
        Owner: optionalString(values.Owner) ?? 'Carlos Mendoza',
        Health: optionalString(values.Health) ?? 'Healthy',
        CREATEDDATE: createdAt,
      };
    case 'opportunities':
      return {
        ID: createTemplateId('opp'),
        Name: stringValue(values.Name, 'New opportunity'),
        Account: optionalString(values.Account),
        AccountId: optionalString(values.AccountId),
        Stage: optionalString(values.Stage) ?? 'Prospecting',
        Amount: numberValue(values.Amount),
        'Close Date': stringValue(values['Close Date'], createdAt.slice(0, 10)),
        Probability: numberValue(values.Probability, 0.25),
        Owner: optionalString(values.Owner) ?? 'Carlos Mendoza',
        CREATEDDATE: createdAt,
      };
  }
}

export function useTableData<T extends object = Record<string, unknown>>(
  table: string,
  options?: { orderBy?: OrderBy[]; limit?: number; mapRow?: (row: RowObject) => T },
) {
  const [data, setData] = useState<T[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const orderByKey = JSON.stringify(options?.orderBy ?? null);

  const fetchRows = useCallback(async () => {
    const localKey = getCoreCollectionKey(table);
    setLoading(true);
    setError(null);

    try {
      if (isRemoteEnabledForTable(table)) {
        const query: PraxQLQuery = { from: table, limit: options?.limit ?? 200 };
        if (options?.orderBy) {
          query.orderBy = options.orderBy;
        }
        const response = await praxQuery<RowObject>(query);
        const rows = response.data.map((row) => {
          const flat = flattenPraxRow(row);
          return options?.mapRow ? options.mapRow(flat) : (flat as unknown as T);
        });
        setData(rows);
        setLoading(false);
        return;
      }
    } catch (remoteError) {
      if (!localKey) {
        setError(remoteError instanceof Error ? remoteError.message : String(remoteError));
        setLoading(false);
        return;
      }
    }

    if (!localKey) {
      setData([]);
      setLoading(false);
      return;
    }

    setData(selectRows(getCollection(localKey) as unknown as T[], options));
    setLoading(false);
    // mapRow is intentionally excluded: callers pass a fresh closure each render
    // that is behaviorally stable for a given hook, mirroring how orderBy is
    // tracked via orderByKey instead of the raw (identity-unstable) object.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [table, options?.limit, orderByKey]);

  useEffect(() => {
    fetchRows();
  }, [fetchRows]);

  return { data, loading, error, refetch: fetchRows };
}

export function useInsertRow(table: string) {
  const { isReadOnly } = useAuth();
  const [saving, setSaving] = useState(false);

  const insert = useCallback(async (values: Record<string, unknown>) => {
    if (isReadOnly) {
      throw new Error('Read-only access');
    }

    setSaving(true);
    try {
      if (isRemoteEnabledForTable(table)) {
        try {
          return await praxInsert({ into: table, values });
        } catch (remoteError) {
          if (!getCoreCollectionKey(table)) {
            throw remoteError;
          }
        }
      }

      const localKey = getCoreCollectionKey(table);
      if (!localKey) {
        throw new Error('Unsupported table.');
      }

      const current = getCollection(localKey) as TemplateData[typeof localKey];
      const created = buildLocalRecord(localKey, values) as TemplateData[typeof localKey][number];
      setCollection(localKey, [created, ...current] as TemplateData[typeof localKey]);
      return toLocalResponse([created]);
    } finally {
      setSaving(false);
    }
  }, [isReadOnly, table]);

  return { insert, saving };
}

export function useUpdateRow(table: string) {
  const { isReadOnly } = useAuth();
  const [saving, setSaving] = useState(false);

  const update = useCallback(async (rowId: string, values: Record<string, unknown>) => {
    if (isReadOnly) {
      throw new Error('Read-only access');
    }

    setSaving(true);
    try {
      if (isRemoteEnabledForTable(table)) {
        try {
          return await praxUpdate({ table, set: values, where: [{ field: 'ID', op: 'eq', value: rowId }] });
        } catch (remoteError) {
          if (!getCoreCollectionKey(table)) {
            throw remoteError;
          }
        }
      }

      const localKey = getCoreCollectionKey(table);
      if (!localKey) {
        throw new Error('Unsupported table.');
      }

      const current = getCollection(localKey) as TemplateData[typeof localKey];
      const next = current.map((record) =>
        getRowId(record) === rowId ? ({ ...record, ...values } as TemplateData[typeof localKey][number]) : record,
      ) as TemplateData[typeof localKey];
      setCollection(localKey, next);
      return toLocalResponse(next.filter((record) => getRowId(record) === rowId));
    } finally {
      setSaving(false);
    }
  }, [isReadOnly, table]);

  return { update, saving };
}

export function useDeleteRow(table: string) {
  const { isReadOnly } = useAuth();
  const [deleting, setDeleting] = useState(false);

  const remove = useCallback(async (rowId: string) => {
    if (isReadOnly) {
      throw new Error('Read-only access');
    }

    setDeleting(true);
    try {
      if (isRemoteEnabledForTable(table)) {
        try {
          return await praxDelete({ table, where: [{ field: 'ID', op: 'eq', value: rowId }] });
        } catch (remoteError) {
          if (!getCoreCollectionKey(table)) {
            throw remoteError;
          }
        }
      }

      const localKey = getCoreCollectionKey(table);
      if (!localKey) {
        throw new Error('Unsupported table.');
      }

      const current = getCollection(localKey) as TemplateData[typeof localKey];
      const next = current.filter((record) => getRowId(record) !== rowId) as TemplateData[typeof localKey];
      setCollection(localKey, next);
      return toLocalResponse([]);
    } finally {
      setDeleting(false);
    }
  }, [isReadOnly, table]);

  return { remove, deleting };
}

export function useLeads() {
  return useTableData<Lead>(TABLES.LEADS, { orderBy: [{ field: 'CREATEDDATE', direction: 'desc' }] });
}

export function useContacts() {
  return useTableData<Contact>(TABLES.CONTACTS, { orderBy: [{ field: 'CREATEDDATE', direction: 'desc' }] });
}

export function useAccounts() {
  return useTableData<Account>(TABLES.ACCOUNTS, { orderBy: [{ field: 'Name', direction: 'asc' }] });
}

export function useOpportunities() {
  return useTableData<Opportunity>(TABLES.OPPORTUNITIES, { orderBy: [{ field: 'CREATEDDATE', direction: 'desc' }] });
}

function mapActivityRow(row: RowObject): ActivityItem {
  return {
    ID: String(row.ID ?? ''),
    Subject: String(row.Subject ?? ''),
    Type: (row.Type as ActivityItem['Type']) ?? 'Task',
    Status: (row.Status as ActivityItem['Status']) ?? 'Planned',
    Priority: (row.Priority as ActivityItem['Priority']) ?? 'Medium',
    DueDate: String(row['Due Date'] ?? ''),
    Owner: String(row.Owner ?? ''),
    Contact: (row.Contact as string) ?? '',
    ContactId: (row.ContactId as string | null) ?? null,
    Account: (row.Account as string) ?? '',
    AccountId: (row.AccountId as string | null) ?? null,
    Opportunity: (row.Opportunity as string) ?? '',
    OpportunityId: (row.OpportunityId as string | null) ?? null,
    Notes: String(row.Notes ?? ''),
    Completed: Boolean(row.Completed),
    CREATEDDATE: String(row.CREATEDDATE ?? ''),
  };
}

export function useActivities() {
  return useTableData<ActivityItem>(TABLES.ACTIVITIES, {
    orderBy: [{ field: 'Due Date', direction: 'asc' }],
    mapRow: mapActivityRow,
  });
}

export function useProducts() {
  return useTableData<ProductItem>(TABLES.PRODUCTS, { orderBy: [{ field: 'Name', direction: 'asc' }] });
}

function mapQuoteLineItem(row: RowObject): QuoteLineItem {
  return {
    ID: String(row.ID ?? ''),
    ProductName: (row.Product as string) ?? '',
    Quantity: numberValue(row.Quantity),
    UnitPrice: numberValue(row['Unit Price']),
  };
}

export function useQuotes() {
  const [data, setData] = useState<Quote[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchRows = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      if (!isRemoteEnabledForTable(TABLES.QUOTES)) {
        setData([]);
        setLoading(false);
        return;
      }

      const [quotesRes, itemsRes] = await Promise.all([
        praxQuery<RowObject>({ from: TABLES.QUOTES, orderBy: [{ field: 'CREATEDDATE', direction: 'desc' }], limit: 200 }),
        praxQuery<RowObject>({ from: TABLES.QUOTE_LINE_ITEMS, limit: 200 }),
      ]);

      const items = itemsRes.data.map(flattenPraxRow);
      const quotes = quotesRes.data.map(flattenPraxRow).map((row): Quote => {
        const id = String(row.ID ?? '');
        return {
          ID: id,
          QuoteNumber: String(row['Quote Number'] ?? ''),
          Account: (row.Account as string) ?? '',
          AccountId: (row.AccountId as string | null) ?? null,
          Opportunity: (row.Opportunity as string) ?? '',
          OpportunityId: (row.OpportunityId as string | null) ?? null,
          Status: (row.Status as Quote['Status']) ?? 'Draft',
          Amount: numberValue(row.Amount),
          ExpiryDate: String(row['Expiry Date'] ?? ''),
          Owner: String(row.Owner ?? ''),
          Terms: String(row.Terms ?? ''),
          CREATEDDATE: String(row.CREATEDDATE ?? ''),
          Items: items.filter((item) => item.QuoteId === id).map(mapQuoteLineItem),
        };
      });

      setData(quotes);
    } catch (remoteError) {
      setError(remoteError instanceof Error ? remoteError.message : String(remoteError));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchRows();
  }, [fetchRows]);

  return { data, loading, error, refetch: fetchRows };
}

function mapSequenceStep(row: RowObject): SequenceStep {
  return {
    ID: String(row.ID ?? ''),
    Day: numberValue(row.Day),
    Channel: (row.Channel as SequenceStep['Channel']) ?? 'Email',
    Title: String(row.Title ?? ''),
    PendingCount: numberValue(row['Pending Count']),
    DoneCount: numberValue(row['Done Count']),
  };
}

export function useSequences() {
  const [data, setData] = useState<Sequence[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchRows = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      if (!isRemoteEnabledForTable(TABLES.SEQUENCES)) {
        setData([]);
        setLoading(false);
        return;
      }

      const [sequencesRes, stepsRes] = await Promise.all([
        praxQuery<RowObject>({ from: TABLES.SEQUENCES, orderBy: [{ field: 'Name', direction: 'asc' }], limit: 200 }),
        praxQuery<RowObject>({ from: TABLES.SEQUENCE_STEPS, orderBy: [{ field: 'Day', direction: 'asc' }], limit: 200 }),
      ]);

      const steps = stepsRes.data.map(flattenPraxRow);
      const sequences = sequencesRes.data.map(flattenPraxRow).map((row): Sequence => {
        const id = String(row.ID ?? '');
        return {
          ID: id,
          Name: String(row.Name ?? ''),
          Persona: String(row.Persona ?? ''),
          Status: (row.Status as Sequence['Status']) ?? 'Active',
          Owner: String(row.Owner ?? ''),
          ActiveProspects: numberValue(row['Active Prospects']),
          CompletionRate: numberValue(row['Completion Rate']),
          Steps: steps.filter((step) => step.SequenceId === id).map(mapSequenceStep),
        };
      });

      setData(sequences);
    } catch (remoteError) {
      setError(remoteError instanceof Error ? remoteError.message : String(remoteError));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchRows();
  }, [fetchRows]);

  return { data, loading, error, refetch: fetchRows };
}

function mapForecastRow(row: RowObject): ForecastRow {
  return {
    ID: String(row.ID ?? ''),
    Rep: String(row.Rep ?? ''),
    Commit: numberValue(row.Commit),
    BestCase: numberValue(row['Best Case']),
    Pipeline: numberValue(row.Pipeline),
    ClosedWon: numberValue(row['Closed Won']),
    Target: numberValue(row.Target),
    Coverage: numberValue(row.Coverage),
  };
}

export function useForecasts() {
  return useTableData<ForecastRow>(TABLES.FORECASTS, {
    orderBy: [{ field: 'Rep', direction: 'asc' }],
    mapRow: mapForecastRow,
  });
}

export function useTableCount(table: string) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    const localKey = getCoreCollectionKey(table);

    if (!isRemoteEnabledForTable(table) && localKey) {
      setCount((getCollection(localKey) as Array<unknown>).length);
      return;
    }

    praxQuery({ from: table, limit: 200 })
      .then((response) => setCount(response.data.length))
      .catch(() => {
        if (localKey) {
          setCount((getCollection(localKey) as Array<unknown>).length);
        }
      });
  }, [table]);

  return count;
}

export type {
  Lead,
  Contact,
  Account,
  Opportunity,
  ActivityItem,
  ProductItem,
  Quote,
  QuoteLineItem,
  Sequence,
  SequenceStep,
  ForecastRow,
};
