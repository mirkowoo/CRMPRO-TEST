import { useState, useMemo } from 'react';
import { useContacts, useUpdateRow, useDeleteRow } from '../hooks/useData';
import { useAuth } from '../context/AuthContext';
import { TABLES } from '../lib/praxsuite';

const avColors = ['#00A1E0', '#9B59B6', '#2ECC71', '#E74C3C', '#F39C12', '#1ABC9C'];

interface Props { onNew: () => void; searchQ: string; toast: (msg: string) => void }

export default function ContactsPage({ onNew, searchQ, toast }: Props) {
  const { data: contacts, loading, error, refetch } = useContacts();
  const { isReadOnly } = useAuth();
  const { update } = useUpdateRow(TABLES.CONTACTS);
  const { remove } = useDeleteRow(TABLES.CONTACTS);
  const [editId, setEditId] = useState<string | null>(null);
  const [editValues, setEditValues] = useState<Record<string, string>>({});

  const filtered = useMemo(() => {
    if (!searchQ) return contacts;
    const q = searchQ.toLowerCase();
    return contacts.filter(c => c.Name.toLowerCase().includes(q) || c.Email?.toLowerCase().includes(q) || c.Title?.toLowerCase().includes(q));
  }, [contacts, searchQ]);

  function startEdit(ct: typeof contacts[0]) {
    setEditId(ct.ID);
    setEditValues({ Name: ct.Name, Email: ct.Email || '', Phone: ct.Phone || '', Title: ct.Title || '' });
  }

  async function saveEdit() {
    if (!editId) return;
    try { await update(editId, editValues); toast('Contact updated'); setEditId(null); refetch(); }
    catch (e) { toast(e instanceof Error ? e.message : 'Error'); }
  }

  async function handleDelete(id: string, name: string) {
    if (!confirm(`Delete "${name}"?`)) return;
    try { await remove(id); toast('Contact deleted'); refetch(); }
    catch (e) { toast(e instanceof Error ? e.message : 'Error'); }
  }

  const inputStyle = { padding: '4px 8px', border: '1.5px solid var(--input-border)', borderRadius: 6, background: 'var(--input-bg)', color: 'var(--text)', fontSize: 12, width: '100%', outline: 'none' } as const;

  return (
    <div style={{ padding: 24, animation: 'fadeUp .3s ease' }}>
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 20 }}>
        <div>
          <div style={{ fontSize: 20, fontWeight: 700, letterSpacing: -0.3 }}>Contacts</div>
          <div style={{ color: 'var(--text2)', fontSize: 13, marginTop: 2 }}>{filtered.length} contacts{searchQ ? ` (filtered from ${contacts.length})` : ''}</div>
        </div>
        {!isReadOnly && <button onClick={onNew} className="primary-btn" style={{ padding: '7px 14px', background: '#00A1E0', color: '#fff', border: 'none', borderRadius: 9, fontSize: 13, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit' }}>+ New Contact</button>}
      </div>

      {error && <div style={{ background: '#fef2f2', border: '1px solid #fecaca', borderRadius: 8, padding: '10px 14px', color: '#dc2626', fontSize: 13, marginBottom: 14 }}>{error}</div>}

      <div style={{ background: 'var(--card)', border: '1px solid var(--card-border)', borderRadius: 14, overflow: 'hidden', boxShadow: 'var(--shadow)' }}>
        {loading ? (
          <div style={{ padding: 40, textAlign: 'center', color: 'var(--text3)' }}>Loading...</div>
        ) : (
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ background: 'var(--thead)', borderBottom: '1px solid var(--card-border)' }}>
                {['Contact', 'Email', 'Phone', 'Title', 'Last Activity', ''].map(h => (
                  <th key={h} style={{ padding: '11px 16px', textAlign: 'left', fontSize: 11, fontWeight: 600, color: 'var(--text2)', textTransform: 'uppercase', letterSpacing: '.5px' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map((ct, i) => {
                const initials = ct.Name.split(' ').map((w: string) => w[0]).join('').slice(0, 2).toUpperCase();
                const editing = editId === ct.ID;
                return (
                  <tr key={ct.ID} className="table-row" style={{ borderBottom: '1px solid var(--divider)' }}>
                    <td style={{ padding: '13px 16px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <div style={{ width: 32, height: 32, borderRadius: '50%', background: avColors[i % avColors.length], display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, fontWeight: 700, color: '#fff', flexShrink: 0 }}>{initials}</div>
                        {editing ? <input value={editValues.Name} onChange={e => setEditValues(v => ({ ...v, Name: e.target.value }))} style={{ ...inputStyle, fontSize: 13, fontWeight: 600 }} /> : <span style={{ fontSize: 13, fontWeight: 600, color: '#00A1E0' }}>{ct.Name}</span>}
                      </div>
                    </td>
                    <td style={{ padding: '13px 16px', fontSize: 12, color: 'var(--text2)' }}>{editing ? <input value={editValues.Email} onChange={e => setEditValues(v => ({ ...v, Email: e.target.value }))} style={inputStyle} /> : ct.Email}</td>
                    <td style={{ padding: '13px 16px', fontSize: 12, color: 'var(--text2)' }}>{editing ? <input value={editValues.Phone} onChange={e => setEditValues(v => ({ ...v, Phone: e.target.value }))} style={inputStyle} /> : ct.Phone}</td>
                    <td style={{ padding: '13px 16px', fontSize: 12, color: 'var(--text2)' }}>{editing ? <input value={editValues.Title} onChange={e => setEditValues(v => ({ ...v, Title: e.target.value }))} style={inputStyle} /> : ct.Title}</td>
                    <td style={{ padding: '13px 16px', fontSize: 12, color: 'var(--text2)' }}>{ct['Last Activity'] ? new Date(ct['Last Activity']).toLocaleDateString('en-US') : '-'}</td>
                    <td style={{ padding: '13px 16px' }}>
                      <div style={{ display: 'flex', gap: 4 }}>
                        {editing ? (<>
                          <button onClick={saveEdit} style={{ padding: '4px 9px', background: '#22C55E', color: '#fff', border: 'none', borderRadius: 6, fontSize: 11, cursor: 'pointer' }}>Save</button>
                          <button onClick={() => setEditId(null)} style={{ padding: '4px 9px', background: 'transparent', border: '1px solid var(--input-border)', borderRadius: 6, fontSize: 11, color: 'var(--text2)', cursor: 'pointer' }}>×</button>
                        </>) : (<>
                          {!isReadOnly && <button onClick={() => startEdit(ct)} className="outline-btn-sm" style={{ padding: '4px 9px', background: 'transparent', border: '1px solid var(--input-border)', borderRadius: 6, fontSize: 11, color: 'var(--text2)', cursor: 'pointer' }}>Edit</button>}
                          {!isReadOnly && <button onClick={() => handleDelete(ct.ID, ct.Name)} style={{ padding: '4px 9px', background: 'transparent', border: '1px solid #fecaca', borderRadius: 6, fontSize: 11, color: '#dc2626', cursor: 'pointer' }}>×</button>}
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
