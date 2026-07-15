import { useMemo, useState } from 'react';
import {
  useAccounts,
  useContacts,
  useOpportunities,
  useActivities,
  useQuotes,
  useUpdateRow,
  useDeleteRow,
} from '../hooks/useData';
import { useAuth } from '../context/AuthContext';
import { TABLES } from '../lib/praxsuite';

const money = (value: number) => value >= 1_000_000 ? `$${(value / 1e6).toFixed(1)}M` : value >= 1000 ? `$${(value / 1000).toFixed(0)}K` : `$${value}`;

interface Props {
  onNew: () => void;
  searchQ: string;
  toast: (message: string) => void;
}

export default function AccountsPage({ onNew, searchQ, toast }: Props) {
  const { data: accounts, loading, error, refetch } = useAccounts();
  const { data: contacts } = useContacts();
  const { data: opportunities } = useOpportunities();
  const { data: activities } = useActivities();
  const { data: quotes } = useQuotes();
  const { isReadOnly } = useAuth();
  const { update } = useUpdateRow(TABLES.ACCOUNTS);
  const { remove } = useDeleteRow(TABLES.ACCOUNTS);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [editId, setEditId] = useState<string | null>(null);
  const [editValues, setEditValues] = useState<Record<string, string>>({});

  const filtered = useMemo(() => {
    if (!searchQ) return accounts;
    const query = searchQ.toLowerCase();
    return accounts.filter((account) =>
      account.Name.toLowerCase().includes(query) ||
      account.Website?.toLowerCase().includes(query) ||
      account.Industry?.join(' ').toLowerCase().includes(query),
    );
  }, [accounts, searchQ]);

  const selected = filtered.find((account) => account.ID === selectedId) ?? filtered[0] ?? null;
  const selectedContacts = contacts.filter((contact) => contact.AccountId === selected?.ID || contact.Account === selected?.Name);
  const selectedOpportunities = opportunities.filter((opp) => opp.AccountId === selected?.ID || opp.Account === selected?.Name);
  const selectedActivities = activities.filter((activity) => activity.AccountId === selected?.ID || activity.Account === selected?.Name);
  const selectedQuotes = quotes.filter((quote) => quote.AccountId === selected?.ID || quote.Account === selected?.Name);

  function startEdit() {
    if (!selected) return;
    setEditId(selected.ID);
    setEditValues({
      Name: selected.Name,
      Employees: selected.Employees || '',
      Revenue: String(selected.Revenue || 0),
      Website: selected.Website || '',
      Health: selected.Health || 'Healthy',
    });
  }

  async function saveEdit() {
    if (!editId) return;
    try {
      await update(editId, { ...editValues, Revenue: Number(editValues.Revenue) || 0 });
      toast('Account updated');
      setEditId(null);
      refetch();
    } catch (reason) {
      toast(reason instanceof Error ? reason.message : 'Unable to update account');
    }
  }

  async function handleDelete(id: string, name: string) {
    if (!confirm(`Delete "${name}"?`)) return;
    try {
      await remove(id);
      toast('Account deleted');
      setSelectedId(null);
      refetch();
    } catch (reason) {
      toast(reason instanceof Error ? reason.message : 'Unable to delete account');
    }
  }

  const inputStyle = {
    width: '100%',
    padding: '8px 10px',
    border: '1.5px solid var(--input-border)',
    borderRadius: 8,
    background: 'var(--input-bg)',
    color: 'var(--text)',
    fontSize: 13,
    outline: 'none',
  } as const;

  return (
    <div style={{ padding: 24, animation: 'fadeUp .3s ease' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 16, marginBottom: 20 }}>
        <div>
          <div style={{ fontSize: 20, fontWeight: 700, letterSpacing: -0.3 }}>Accounts</div>
          <div style={{ color: 'var(--text2)', fontSize: 13, marginTop: 2 }}>Each account includes a seeded customer 360 panel with contacts, activity, and quotes.</div>
        </div>
        {!isReadOnly && (
          <button type="button" onClick={onNew} className="primary-btn" style={{ padding: '8px 14px', background: '#00A1E0', color: '#fff', border: 'none', borderRadius: 9, fontSize: 13, fontWeight: 600, cursor: 'pointer' }}>
            + New Account
          </button>
        )}
      </div>

      {error && <div style={{ background: '#fef2f2', border: '1px solid #fecaca', borderRadius: 8, padding: '10px 14px', color: '#dc2626', fontSize: 13, marginBottom: 14 }}>{error}</div>}

      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1.05fr) minmax(340px, .95fr)', gap: 14 }}>
        <section style={{ background: 'var(--card)', border: '1px solid var(--card-border)', borderRadius: 14, overflow: 'hidden', boxShadow: 'var(--shadow)' }}>
          {loading ? (
            <div style={{ padding: 40, textAlign: 'center', color: 'var(--text3)' }}>Loading accounts...</div>
          ) : (
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ background: 'var(--thead)', borderBottom: '1px solid var(--card-border)' }}>
                  {['Account', 'Industry', 'Revenue', 'Health', ''].map((heading) => (
                    <th key={heading} style={{ padding: '11px 16px', textAlign: 'left', fontSize: 11, fontWeight: 600, color: 'var(--text2)', textTransform: 'uppercase', letterSpacing: '.5px' }}>{heading}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.map((account) => {
                  const active = selected?.ID === account.ID;
                  return (
                    <tr key={account.ID} className="table-row" style={{ borderBottom: '1px solid var(--divider)', background: active ? 'rgba(0,161,224,.05)' : undefined }}>
                      <td style={{ padding: '13px 16px' }}>
                        <button type="button" onClick={() => setSelectedId(account.ID)} style={{ background: 'transparent', border: 'none', padding: 0, cursor: 'pointer', textAlign: 'left' }}>
                          <div style={{ fontSize: 13, fontWeight: 700, color: '#00A1E0' }}>{account.Name}</div>
                          <div style={{ fontSize: 11, color: 'var(--text3)', marginTop: 4 }}>{account.Website || 'No website'}</div>
                        </button>
                      </td>
                      <td style={{ padding: '13px 16px', fontSize: 12, color: 'var(--text)' }}>{account.Industry?.join(', ') || 'General'}</td>
                      <td style={{ padding: '13px 16px', fontSize: 12, color: 'var(--text)' }}>{money(account.Revenue)}</td>
                      <td style={{ padding: '13px 16px' }}>
                        <span className="template-chip" style={{ background: account.Health === 'Healthy' ? 'var(--tag-ok)' : 'var(--tag-new)', color: account.Health === 'Healthy' ? 'var(--tag-ok-c)' : 'var(--tag-new-c)' }}>{account.Health || 'Healthy'}</span>
                      </td>
                      <td style={{ padding: '13px 16px' }}>
                        {!isReadOnly && (
                          <button type="button" onClick={() => handleDelete(account.ID, account.Name)} style={{ padding: '4px 9px', background: 'transparent', border: '1px solid #fecaca', borderRadius: 6, fontSize: 11, color: '#dc2626', cursor: 'pointer' }}>Delete</button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </section>

        <section style={{ background: 'var(--card)', border: '1px solid var(--card-border)', borderRadius: 14, padding: 20, boxShadow: 'var(--shadow)' }}>
          {!selected ? (
            <div style={{ color: 'var(--text3)', fontSize: 13 }}>Select an account to open the customer 360 panel.</div>
          ) : (
            <>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12, marginBottom: 18 }}>
                <div>
                  {editId === selected.ID ? (
                    <input value={editValues.Name} onChange={(event) => setEditValues((current) => ({ ...current, Name: event.target.value }))} style={{ ...inputStyle, fontSize: 18, fontWeight: 700 }} />
                  ) : (
                    <div style={{ fontSize: 18, fontWeight: 700 }}>{selected.Name}</div>
                  )}
                  <div style={{ fontSize: 12, color: 'var(--text2)', marginTop: 4 }}>{selected.Segment || 'Mid-Market'} · {selected.Owner || 'Unassigned'} owner</div>
                </div>
                {!isReadOnly && editId !== selected.ID && (
                  <button type="button" onClick={startEdit} className="outline-btn-sm" style={{ padding: '7px 12px', background: 'transparent', border: '1px solid var(--input-border)', borderRadius: 8, fontSize: 12, color: 'var(--text2)', cursor: 'pointer' }}>Edit 360</button>
                )}
              </div>

              {editId === selected.ID && (
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 16 }}>
                  <label>
                    <span className="sr-only">Employees</span>
                    <input value={editValues.Employees} onChange={(event) => setEditValues((current) => ({ ...current, Employees: event.target.value }))} style={inputStyle} placeholder="Employees" />
                  </label>
                  <label>
                    <span className="sr-only">Revenue</span>
                    <input value={editValues.Revenue} onChange={(event) => setEditValues((current) => ({ ...current, Revenue: event.target.value }))} style={inputStyle} placeholder="Revenue" />
                  </label>
                  <label style={{ gridColumn: 'span 2' }}>
                    <span className="sr-only">Website</span>
                    <input value={editValues.Website} onChange={(event) => setEditValues((current) => ({ ...current, Website: event.target.value }))} style={inputStyle} placeholder="Website" />
                  </label>
                  <label style={{ gridColumn: 'span 2' }}>
                    <span className="sr-only">Health</span>
                    <input value={editValues.Health} onChange={(event) => setEditValues((current) => ({ ...current, Health: event.target.value }))} style={inputStyle} placeholder="Health" />
                  </label>
                  <div style={{ display: 'flex', gap: 8, gridColumn: 'span 2' }}>
                    <button type="button" onClick={() => { void saveEdit(); }} style={{ padding: '8px 12px', background: '#22C55E', color: '#fff', border: 'none', borderRadius: 8, cursor: 'pointer' }}>Save</button>
                    <button type="button" onClick={() => setEditId(null)} style={{ padding: '8px 12px', background: 'transparent', border: '1px solid var(--input-border)', borderRadius: 8, cursor: 'pointer', color: 'var(--text2)' }}>Cancel</button>
                  </div>
                </div>
              )}

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 10, marginBottom: 18 }}>
                <div style={{ padding: 12, borderRadius: 12, background: 'var(--thead)' }}>
                  <div style={{ fontSize: 11, color: 'var(--text3)' }}>Contacts</div>
                  <div style={{ fontSize: 20, fontWeight: 700, marginTop: 4 }}>{selectedContacts.length}</div>
                </div>
                <div style={{ padding: 12, borderRadius: 12, background: 'var(--thead)' }}>
                  <div style={{ fontSize: 11, color: 'var(--text3)' }}>Open deals</div>
                  <div style={{ fontSize: 20, fontWeight: 700, marginTop: 4 }}>{selectedOpportunities.length}</div>
                </div>
                <div style={{ padding: 12, borderRadius: 12, background: 'var(--thead)' }}>
                  <div style={{ fontSize: 11, color: 'var(--text3)' }}>Quote value</div>
                  <div style={{ fontSize: 20, fontWeight: 700, marginTop: 4 }}>{money(selectedQuotes.reduce((sum, quote) => sum + quote.Amount, 0))}</div>
                </div>
              </div>

              <div style={{ display: 'grid', gap: 14 }}>
                <div>
                  <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 8 }}>Primary contacts</div>
                  {selectedContacts.map((contact) => (
                    <div key={contact.ID} style={{ padding: '10px 0', borderBottom: '1px solid var(--divider)' }}>
                      <div style={{ fontSize: 12, fontWeight: 600 }}>{contact.Name}</div>
                      <div style={{ fontSize: 11, color: 'var(--text2)', marginTop: 2 }}>{contact.Title} · {contact.Email}</div>
                    </div>
                  ))}
                </div>

                <div>
                  <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 8 }}>Recent work</div>
                  {selectedActivities.slice(0, 3).map((activity) => (
                    <div key={activity.ID} style={{ padding: '10px 0', borderBottom: '1px solid var(--divider)' }}>
                      <div style={{ fontSize: 12, fontWeight: 600 }}>{activity.Subject}</div>
                      <div style={{ fontSize: 11, color: 'var(--text2)', marginTop: 2 }}>{activity.Type} · due {new Date(activity.DueDate).toLocaleDateString()}</div>
                    </div>
                  ))}
                </div>

                <div>
                  <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 8 }}>Open opportunities</div>
                  {selectedOpportunities.map((opp) => (
                    <div key={opp.ID} style={{ padding: '10px 0', borderBottom: '1px solid var(--divider)' }}>
                      <div style={{ fontSize: 12, fontWeight: 600 }}>{opp.Name}</div>
                      <div style={{ fontSize: 11, color: 'var(--text2)', marginTop: 2 }}>{money(opp.Amount)} · {Math.round(opp.Probability * 100)}% probability</div>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}
        </section>
      </div>
    </div>
  );
}
