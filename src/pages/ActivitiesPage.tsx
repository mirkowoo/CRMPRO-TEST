import { useMemo, useState } from 'react';
import { useActivities, useAccounts, useContacts, useInsertRow, useUpdateRow, useDeleteRow, type ActivityItem } from '../hooks/useData';
import { useAuth } from '../context/AuthContext';
import { TABLES } from '../lib/praxsuite';

interface Props {
  searchQ: string;
  toast: (message: string) => void;
}

export default function ActivitiesPage({ searchQ, toast }: Props) {
  const { data: activities, refetch } = useActivities();
  const { data: accounts } = useAccounts();
  const { data: contacts } = useContacts();
  const { isReadOnly } = useAuth();
  const { insert, saving } = useInsertRow(TABLES.ACTIVITIES);
  const { update } = useUpdateRow(TABLES.ACTIVITIES);
  const { remove } = useDeleteRow(TABLES.ACTIVITIES);
  const [showComposer, setShowComposer] = useState(false);
  const [form, setForm] = useState({ Subject: '', Type: 'Task', Priority: 'Medium', DueDate: new Date().toISOString().slice(0, 10), Owner: 'Carlos Mendoza', AccountId: accounts[0]?.ID || '', ContactId: contacts[0]?.ID || '', Notes: '' });

  const filtered = useMemo(() => {
    const query = searchQ.toLowerCase();
    return activities.filter((activity) => !searchQ || activity.Subject.toLowerCase().includes(query) || activity.Account.toLowerCase().includes(query) || activity.Owner.toLowerCase().includes(query));
  }, [activities, searchQ]);

  async function handleCreate() {
    const values: Record<string, unknown> = {
      Subject: form.Subject || 'New activity',
      Type: form.Type,
      Status: 'Planned',
      Priority: form.Priority,
      'Due Date': form.DueDate,
      Owner: form.Owner,
      Notes: form.Notes,
      Completed: false,
    };
    if (form.ContactId) values.Contact = form.ContactId;
    if (form.AccountId) values.Account = form.AccountId;

    try {
      await insert(values);
      setShowComposer(false);
      setForm({ Subject: '', Type: 'Task', Priority: 'Medium', DueDate: new Date().toISOString().slice(0, 10), Owner: 'Carlos Mendoza', AccountId: accounts[0]?.ID || '', ContactId: contacts[0]?.ID || '', Notes: '' });
      refetch();
      toast('Activity created');
    } catch (reason) {
      toast(reason instanceof Error ? reason.message : 'Unable to create activity');
    }
  }

  async function toggleComplete(activity: ActivityItem) {
    try {
      await update(activity.ID, { Completed: !activity.Completed, Status: activity.Completed ? 'Planned' : 'Completed' });
      refetch();
      toast(activity.Completed ? 'Activity reopened' : 'Activity completed');
    } catch (reason) {
      toast(reason instanceof Error ? reason.message : 'Unable to update activity');
    }
  }

  async function deleteActivity(activity: ActivityItem) {
    if (!confirm(`Delete "${activity.Subject}"?`)) return;
    try {
      await remove(activity.ID);
      refetch();
      toast('Activity deleted');
    } catch (reason) {
      toast(reason instanceof Error ? reason.message : 'Unable to delete activity');
    }
  }

  return (
    <div style={{ padding: 24, animation: 'fadeUp .3s ease' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 16, marginBottom: 20 }}>
        <div>
          <div style={{ fontSize: 20, fontWeight: 700, letterSpacing: -0.3 }}>Activities</div>
          <div style={{ color: 'var(--text2)', fontSize: 13, marginTop: 2 }}>Tasks, calls, and meetings come pre-seeded so the template feels alive on first open.</div>
        </div>
        {!isReadOnly && (
          <button type="button" onClick={() => setShowComposer((current) => !current)} className="primary-btn" style={{ padding: '8px 14px', background: '#00A1E0', color: '#fff', border: 'none', borderRadius: 9, fontSize: 13, fontWeight: 600, cursor: 'pointer' }}>
            {showComposer ? 'Close composer' : '+ Add activity'}
          </button>
        )}
      </div>

      {showComposer && !isReadOnly && (
        <section style={{ background: 'var(--card)', border: '1px solid var(--card-border)', borderRadius: 14, padding: 18, boxShadow: 'var(--shadow)', marginBottom: 14 }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 10 }}>
            <input value={form.Subject} onChange={(event) => setForm((current) => ({ ...current, Subject: event.target.value }))} placeholder="Subject" style={{ padding: '9px 12px', border: '1.5px solid var(--input-border)', borderRadius: 8, background: 'var(--input-bg)', color: 'var(--text)' }} />
            <select value={form.Type} onChange={(event) => setForm((current) => ({ ...current, Type: event.target.value }))} style={{ padding: '9px 12px', border: '1.5px solid var(--input-border)', borderRadius: 8, background: 'var(--input-bg)', color: 'var(--text)' }}>
              <option>Task</option>
              <option>Call</option>
              <option>Email</option>
              <option>Meeting</option>
            </select>
            <select value={form.AccountId} onChange={(event) => setForm((current) => ({ ...current, AccountId: event.target.value }))} style={{ padding: '9px 12px', border: '1.5px solid var(--input-border)', borderRadius: 8, background: 'var(--input-bg)', color: 'var(--text)' }}>
              {accounts.map((account) => <option key={account.ID} value={account.ID}>{account.Name}</option>)}
            </select>
            <select value={form.ContactId} onChange={(event) => setForm((current) => ({ ...current, ContactId: event.target.value }))} style={{ padding: '9px 12px', border: '1.5px solid var(--input-border)', borderRadius: 8, background: 'var(--input-bg)', color: 'var(--text)' }}>
              {contacts.map((contact) => <option key={contact.ID} value={contact.ID}>{contact.Name}</option>)}
            </select>
            <input value={form.DueDate} onChange={(event) => setForm((current) => ({ ...current, DueDate: event.target.value }))} type="date" style={{ padding: '9px 12px', border: '1.5px solid var(--input-border)', borderRadius: 8, background: 'var(--input-bg)', color: 'var(--text)' }} />
            <select value={form.Priority} onChange={(event) => setForm((current) => ({ ...current, Priority: event.target.value }))} style={{ padding: '9px 12px', border: '1.5px solid var(--input-border)', borderRadius: 8, background: 'var(--input-bg)', color: 'var(--text)' }}>
              <option>Low</option>
              <option>Medium</option>
              <option>High</option>
            </select>
            <textarea value={form.Notes} onChange={(event) => setForm((current) => ({ ...current, Notes: event.target.value }))} placeholder="Notes" rows={3} style={{ gridColumn: 'span 2', padding: '9px 12px', border: '1.5px solid var(--input-border)', borderRadius: 8, background: 'var(--input-bg)', color: 'var(--text)', resize: 'vertical' }} />
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 12 }}>
            <button type="button" onClick={() => setShowComposer(false)} style={{ padding: '8px 12px', border: '1px solid var(--input-border)', background: 'transparent', borderRadius: 8, cursor: 'pointer', color: 'var(--text2)' }}>Cancel</button>
            <button type="button" onClick={() => { void handleCreate(); }} disabled={saving} style={{ padding: '8px 12px', border: 'none', background: '#00A1E0', color: '#fff', borderRadius: 8, cursor: 'pointer' }}>{saving ? 'Saving...' : 'Create activity'}</button>
          </div>
        </section>
      )}

      <section style={{ background: 'var(--card)', border: '1px solid var(--card-border)', borderRadius: 14, overflow: 'hidden', boxShadow: 'var(--shadow)' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ background: 'var(--thead)', borderBottom: '1px solid var(--card-border)' }}>
              {['Subject', 'Account', 'Owner', 'Due', 'Status', ''].map((heading) => (
                <th key={heading} style={{ padding: '11px 16px', textAlign: 'left', fontSize: 11, fontWeight: 600, color: 'var(--text2)', textTransform: 'uppercase', letterSpacing: '.5px' }}>{heading}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.map((activity) => (
              <tr key={activity.ID} className="table-row" style={{ borderBottom: '1px solid var(--divider)' }}>
                <td style={{ padding: '13px 16px' }}>
                  <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--text)' }}>{activity.Subject}</div>
                  <div style={{ fontSize: 11, color: 'var(--text3)', marginTop: 4 }}>{activity.Type} · {activity.Priority}</div>
                </td>
                <td style={{ padding: '13px 16px', fontSize: 12, color: 'var(--text)' }}>{activity.Account}</td>
                <td style={{ padding: '13px 16px', fontSize: 12, color: 'var(--text)' }}>{activity.Owner}</td>
                <td style={{ padding: '13px 16px', fontSize: 12, color: 'var(--text)' }}>{new Date(activity.DueDate).toLocaleDateString()}</td>
                <td style={{ padding: '13px 16px' }}>
                  <span className="template-chip" style={{ background: activity.Completed ? 'var(--tag-ok)' : 'var(--tag-new)', color: activity.Completed ? 'var(--tag-ok-c)' : 'var(--tag-new-c)' }}>{activity.Completed ? 'Completed' : activity.Status}</span>
                </td>
                <td style={{ padding: '13px 16px' }}>
                  <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
                    {!isReadOnly && <button type="button" onClick={() => { void toggleComplete(activity); }} style={{ padding: '5px 9px', border: '1px solid var(--input-border)', background: 'transparent', borderRadius: 6, cursor: 'pointer', color: 'var(--text2)' }}>{activity.Completed ? 'Reopen' : 'Done'}</button>}
                    {!isReadOnly && <button type="button" onClick={() => { void deleteActivity(activity); }} style={{ padding: '5px 9px', border: '1px solid #fecaca', background: 'transparent', borderRadius: 6, cursor: 'pointer', color: '#dc2626' }}>Delete</button>}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  );
}
