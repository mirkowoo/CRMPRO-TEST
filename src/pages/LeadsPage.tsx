import { useState, useMemo } from 'react';
import { useLeads, useUpdateRow, useDeleteRow } from '../hooks/useData';
import { useAuth } from '../context/AuthContext';
import { TABLES, WEBHOOKS, triggerWebhook } from '../lib/praxsuite';

interface Props { onNew: () => void; searchQ: string; toast: (msg: string) => void }

export default function LeadsPage({ onNew, searchQ, toast }: Props) {
  const { data: leads, loading, error, refetch } = useLeads();
  const { isReadOnly } = useAuth();
  const { update } = useUpdateRow(TABLES.LEADS);
  const { remove } = useDeleteRow(TABLES.LEADS);
  const [editId, setEditId] = useState<string | null>(null);
  const [editValues, setEditValues] = useState<Record<string, string>>({});

  const filtered = useMemo(() => {
    if (!searchQ) return leads;
    const q = searchQ.toLowerCase();
    return leads.filter(l => l.Name.toLowerCase().includes(q) || l.Company?.toLowerCase().includes(q) || l.Email?.toLowerCase().includes(q));
  }, [leads, searchQ]);

  const sStyle = (status: string | null) => {
    switch (status) {
      case 'Qualified': return { bg: 'var(--tag-ok)', color: 'var(--tag-ok-c)', label: 'Qualified' };
      case 'Contacted': return { bg: 'var(--tag-new)', color: 'var(--tag-new-c)', label: 'Contacted' };
      case 'New': return { bg: 'var(--tag-new)', color: 'var(--tag-new-c)', label: 'New' };
      default: return { bg: 'var(--tag-no)', color: 'var(--tag-no-c)', label: 'No status' };
    }
  };

  const STATUS_OPTIONS = ['New', 'Contacted', 'Qualified'];

  function startEdit(lead: typeof leads[0]) {
    setEditId(lead.ID);
    setEditValues({ Name: lead.Name, Company: lead.Company || '', Email: lead.Email || '', Phone: lead.Phone || '', Notes: lead.Notes || '', Status: lead.Status || 'New' });
  }

  async function saveEdit() {
    if (!editId) return;
    try { await update(editId, editValues); toast('Lead updated'); triggerWebhook(WEBHOOKS.LEAD_STATUS, { leadId: editId, ...editValues }); setEditId(null); refetch(); }
    catch (e) { toast(e instanceof Error ? e.message : 'Error updating lead'); }
  }

  async function handleDelete(id: string, name: string) {
    if (!confirm(`Delete "${name}"?`)) return;
    try { await remove(id); toast('Lead deleted'); refetch(); }
    catch (e) { toast(e instanceof Error ? e.message : 'Error deleting lead'); }
  }

  const inputStyle = { padding: '4px 8px', border: '1.5px solid var(--input-border)', borderRadius: 6, background: 'var(--input-bg)', color: 'var(--text)', fontSize: 13, width: '100%', outline: 'none' } as const;

  return (
    <div style={{ padding: 24, animation: 'fadeUp .3s ease' }}>
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 20 }}>
        <div>
          <div style={{ fontSize: 20, fontWeight: 700, letterSpacing: -0.3 }}>Leads</div>
          <div style={{ color: 'var(--text2)', fontSize: 13, marginTop: 2 }}>{filtered.length} leads{searchQ ? ` (filtered from ${leads.length})` : ' total'}</div>
        </div>
        {!isReadOnly && <button onClick={onNew} className="primary-btn" style={{ padding: '7px 14px', background: '#00A1E0', color: '#fff', border: 'none', borderRadius: 9, fontSize: 13, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit' }}>+ New Lead</button>}
      </div>

      {error && <div style={{ background: '#fef2f2', border: '1px solid #fecaca', borderRadius: 8, padding: '10px 14px', color: '#dc2626', fontSize: 13, marginBottom: 14 }}>{error}</div>}

      <div style={{ background: 'var(--card)', border: '1px solid var(--card-border)', borderRadius: 14, overflow: 'hidden', boxShadow: 'var(--shadow)' }}>
        {loading ? (
          <div style={{ padding: 40, textAlign: 'center', color: 'var(--text3)' }}>Loading...</div>
        ) : (
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ background: 'var(--thead)', borderBottom: '1px solid var(--card-border)' }}>
                {['Name', 'Company', 'Status', 'Email', 'Phone', 'Created', ''].map(h => (
                  <th key={h} style={{ padding: '11px 16px', textAlign: 'left', fontSize: 11, fontWeight: 600, color: 'var(--text2)', textTransform: 'uppercase', letterSpacing: '.5px' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map(lead => {
                const s = sStyle(lead.Status);
                const editing = editId === lead.ID;
                return (
                  <tr key={lead.ID} className="table-row" style={{ borderBottom: '1px solid var(--divider)' }}>
                    <td style={{ padding: '13px 16px', fontSize: 13, fontWeight: 600, color: '#00A1E0' }}>{editing ? <input value={editValues.Name} onChange={e => setEditValues(v => ({ ...v, Name: e.target.value }))} style={inputStyle} /> : lead.Name}</td>
                    <td style={{ padding: '13px 16px', fontSize: 13, color: 'var(--text)' }}>{editing ? <input value={editValues.Company} onChange={e => setEditValues(v => ({ ...v, Company: e.target.value }))} style={inputStyle} /> : lead.Company}</td>
                    <td style={{ padding: '13px 16px' }}>{editing ? (
                      <select value={editValues.Status} onChange={e => setEditValues(v => ({ ...v, Status: e.target.value }))} style={{ ...inputStyle, fontSize: 12 }}>
                        {STATUS_OPTIONS.map(o => <option key={o} value={o}>{o}</option>)}
                      </select>
                    ) : (
                      <span style={{ fontSize: 11, fontWeight: 600, padding: '3px 9px', borderRadius: 20, background: s.bg, color: s.color }}>{s.label}</span>
                    )}</td>
                    <td style={{ padding: '13px 16px', fontSize: 12, color: 'var(--text2)' }}>{editing ? <input value={editValues.Email} onChange={e => setEditValues(v => ({ ...v, Email: e.target.value }))} style={{ ...inputStyle, fontSize: 12 }} /> : lead.Email}</td>
                    <td style={{ padding: '13px 16px', fontSize: 12, color: 'var(--text2)' }}>{editing ? <input value={editValues.Phone} onChange={e => setEditValues(v => ({ ...v, Phone: e.target.value }))} style={{ ...inputStyle, fontSize: 12 }} /> : lead.Phone}</td>
                    <td style={{ padding: '13px 16px', fontSize: 12, color: 'var(--text2)' }}>{new Date(lead.CREATEDDATE).toLocaleDateString('en-US')}</td>
                    <td style={{ padding: '13px 16px' }}>
                      <div style={{ display: 'flex', gap: 4 }}>
                        {editing ? (<>
                          <button onClick={saveEdit} style={{ padding: '4px 9px', background: '#22C55E', color: '#fff', border: 'none', borderRadius: 6, fontSize: 11, cursor: 'pointer' }}>Save</button>
                          <button onClick={() => setEditId(null)} style={{ padding: '4px 9px', background: 'transparent', border: '1px solid var(--input-border)', borderRadius: 6, fontSize: 11, color: 'var(--text2)', cursor: 'pointer' }}>×</button>
                        </>) : (<>
                          {!isReadOnly && <button onClick={() => startEdit(lead)} className="outline-btn-sm" style={{ padding: '4px 9px', background: 'transparent', border: '1px solid var(--input-border)', borderRadius: 6, fontSize: 11, color: 'var(--text2)', cursor: 'pointer' }}>Edit</button>}
                          {!isReadOnly && <button onClick={() => handleDelete(lead.ID, lead.Name)} style={{ padding: '4px 9px', background: 'transparent', border: '1px solid #fecaca', borderRadius: 6, fontSize: 11, color: '#dc2626', cursor: 'pointer' }}>×</button>}
                        </>)}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
