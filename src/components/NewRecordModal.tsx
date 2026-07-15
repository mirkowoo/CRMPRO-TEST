import { useState } from 'react';
import { CloseIcon } from './Icons';
import { useInsertRow } from '../hooks/useData';
import { TABLES, WEBHOOKS, triggerWebhook } from '../lib/praxsuite';
import { useAuth } from '../context/AuthContext';

interface Props { open: boolean; onClose: () => void; onSaved: () => void }
type RecordType = 'Lead' | 'Contact' | 'Account' | 'Opportunity';

export default function NewRecordModal({ open, onClose, onSaved }: Props) {
  const { isReadOnly } = useAuth();
  const [type, setType] = useState<RecordType>('Lead');
  const [name, setName] = useState('');
  const [company, setCompany] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [notes, setNotes] = useState('');
  const [amount, setAmount] = useState('');
  const [employees, setEmployees] = useState('');
  const [website, setWebsite] = useState('');
  const [title, setTitle] = useState('');
  const [error, setError] = useState('');

  const { insert: insertLead, saving: s1 } = useInsertRow(TABLES.LEADS);
  const { insert: insertContact, saving: s2 } = useInsertRow(TABLES.CONTACTS);
  const { insert: insertOpp, saving: s3 } = useInsertRow(TABLES.OPPORTUNITIES);
  const { insert: insertAccount, saving: s4 } = useInsertRow(TABLES.ACCOUNTS);
  const saving = s1 || s2 || s3 || s4;

  if (!open || isReadOnly) return null;

  function reset() { setName(''); setCompany(''); setEmail(''); setPhone(''); setNotes(''); setAmount(''); setEmployees(''); setWebsite(''); setTitle(''); setError(''); }

  async function handleSave() {
    setError('');
    if (!name.trim()) { setError('Name is required'); return; }
    try {
      if (type === 'Lead') {
        await insertLead({ Name: name, Company: company, Email: email, Phone: phone, Notes: notes });
        triggerWebhook(WEBHOOKS.NEW_LEAD, { leadName: name, company, email });
      } else if (type === 'Contact') {
        await insertContact({ Name: name, Email: email, Phone: phone, Title: title });
      } else if (type === 'Account') {
        await insertAccount({ Name: name, Employees: employees, Revenue: Number(amount) || 0, Website: website });
      } else {
        await insertOpp({ Name: name, Amount: Number(amount) || 0, Probability: 0.2, 'Close Date': new Date().toISOString().split('T')[0] });
      }
      onSaved();
      onClose();
      reset();
    } catch (e) { setError(e instanceof Error ? e.message : 'Error saving record'); }
  }

  const P = '#00A1E0';
  const types: RecordType[] = ['Lead', 'Contact', 'Account', 'Opportunity'];
  const inputStyle = { width: '100%', padding: '9px 12px', border: '1.5px solid var(--input-border)', borderRadius: 9, background: 'var(--input-bg)', color: 'var(--text)', fontSize: 13, outline: 'none', fontFamily: 'inherit' } as const;
  const labelStyle = { display: 'block', fontSize: 11, fontWeight: 600, color: 'var(--text2)', marginBottom: 6, textTransform: 'uppercase' as const, letterSpacing: '.5px' } as const;

  return (
    <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20 }} onClick={onClose}>
      <div style={{ background: 'var(--card)', borderRadius: 18, width: 520, maxHeight: '85vh', overflowY: 'auto', boxShadow: 'var(--shadow-lg)', animation: 'modalIn .25s ease' }} onClick={e => e.stopPropagation()}>
        <div style={{ padding: '20px 24px 16px', borderBottom: '1px solid var(--divider)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', position: 'sticky', top: 0, background: 'var(--card)', borderRadius: '18px 18px 0 0', zIndex: 1 }}>
          <div style={{ fontSize: 15, fontWeight: 700 }}>New Record</div>
          <button onClick={onClose} style={{ width: 30, height: 30, border: 'none', background: 'transparent', borderRadius: 8, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text2)' }}><CloseIcon /></button>
        </div>
        <div style={{ padding: '20px 24px', display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div>
            <label style={labelStyle}>Record Type</label>
            <div style={{ display: 'flex', gap: 6 }}>
              {types.map(t => (
                <button key={t} type="button" onClick={() => setType(t)} style={{ padding: '6px 14px', borderRadius: 8, fontSize: 12, fontWeight: 500, cursor: 'pointer', fontFamily: 'inherit', border: `1.5px solid ${type === t ? P : 'var(--input-border)'}`, background: type === t ? P : 'transparent', color: type === t ? '#fff' : 'var(--text2)' }}>{t}</button>
              ))}
            </div>
          </div>
          <div>
            <label style={labelStyle}>Name</label>
            <input type="text" placeholder="Full name or title..." value={name} onChange={e => setName(e.target.value)} style={inputStyle} />
          </div>

          {(type === 'Lead' || type === 'Contact') && (
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <div>
                <label style={labelStyle}>Email</label>
                <input type="email" placeholder="email@company.com" value={email} onChange={e => setEmail(e.target.value)} style={inputStyle} />
              </div>
              <div>
                <label style={labelStyle}>Phone</label>
                <input type="tel" placeholder="+1 555 000-0000" value={phone} onChange={e => setPhone(e.target.value)} style={inputStyle} />
              </div>
            </div>
          )}

          {type === 'Lead' && (
            <div>
              <label style={labelStyle}>Company</label>
              <input type="text" placeholder="Company..." value={company} onChange={e => setCompany(e.target.value)} style={inputStyle} />
            </div>
          )}

          {type === 'Contact' && (
            <div>
              <label style={labelStyle}>Title</label>
              <input type="text" placeholder="CEO, CTO, VP Sales..." value={title} onChange={e => setTitle(e.target.value)} style={inputStyle} />
            </div>
          )}

          {type === 'Account' && (
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <div>
                <label style={labelStyle}>Employees</label>
                <input type="text" placeholder="120" value={employees} onChange={e => setEmployees(e.target.value)} style={inputStyle} />
              </div>
              <div>
                <label style={labelStyle}>Revenue (USD)</label>
                <input type="number" placeholder="1000000" value={amount} onChange={e => setAmount(e.target.value)} style={inputStyle} />
              </div>
              <div style={{ gridColumn: 'span 2' }}>
                <label style={labelStyle}>Website</label>
                <input type="text" placeholder="company.com" value={website} onChange={e => setWebsite(e.target.value)} style={inputStyle} />
              </div>
            </div>
          )}

          {type === 'Opportunity' && (
            <div>
              <label style={labelStyle}>Amount (USD)</label>
              <input type="number" placeholder="50000" value={amount} onChange={e => setAmount(e.target.value)} style={inputStyle} />
            </div>
          )}

          {type === 'Lead' && (
            <div>
              <label style={labelStyle}>Notes</label>
              <textarea placeholder="Additional notes..." rows={3} value={notes} onChange={e => setNotes(e.target.value)} style={{ ...inputStyle, resize: 'vertical' }} />
            </div>
          )}

          {error && <div style={{ background: '#fef2f2', border: '1px solid #fecaca', borderRadius: 8, padding: '10px 14px', color: '#dc2626', fontSize: 13 }}>{error}</div>}
        </div>
        <div style={{ padding: '14px 24px 20px', borderTop: '1px solid var(--divider)', display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
          <button onClick={onClose} className="outline-btn" style={{ padding: '9px 18px', background: 'transparent', border: '1.5px solid var(--input-border)', borderRadius: 9, fontSize: 13, color: 'var(--text2)', cursor: 'pointer', fontFamily: 'inherit' }}>Cancel</button>
          <button onClick={handleSave} disabled={saving} className="primary-btn" style={{ padding: '9px 18px', background: '#00A1E0', color: '#fff', border: 'none', borderRadius: 9, fontSize: 13, fontWeight: 600, cursor: saving ? 'wait' : 'pointer', fontFamily: 'inherit', opacity: saving ? 0.7 : 1 }}>
            {saving ? 'Saving...' : 'Save'}
          </button>
        </div>
      </div>
    </div>
  );
}
