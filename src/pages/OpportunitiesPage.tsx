import { useMemo } from 'react';
import { useOpportunities, useDeleteRow, useUpdateRow } from '../hooks/useData';
import { useAuth } from '../context/AuthContext';
import { TABLES, WEBHOOKS, triggerWebhook } from '../lib/praxsuite';

const fmt = (n: number) => n >= 1_000_000 ? '$' + (n / 1e6).toFixed(1) + 'M' : n >= 1000 ? '$' + (n / 1000).toFixed(0) + 'K' : '$' + n;
const probColor = (p: number) => p >= 0.8 ? '#22C55E' : p >= 0.6 ? '#F59E0B' : p >= 0.4 ? '#9B59B6' : '#00A1E0';
const probToStage = (p: number) => { if (p >= 1) return 'Closed Won'; if (p >= 0.8) return 'Negotiation'; if (p >= 0.6) return 'Proposal'; if (p >= 0.4) return 'Qualification'; return 'Prospecting'; };

const stages = [
  { stage: 'Prospecting', color: '#00A1E0' },
  { stage: 'Qualification', color: '#9B59B6' },
  { stage: 'Proposal', color: '#F59E0B' },
  { stage: 'Negotiation', color: '#EF4444' },
  { stage: 'Closed Won', color: '#22C55E' },
];
const STAGE_NAMES = stages.map(s => s.stage);
// The real Stage column is the source of truth; fall back to the probability-derived
// stage only for legacy rows that were created before Stage was populated.
const stageOf = (o: { Stage: string | null; Probability: number }) => o.Stage || probToStage(o.Probability);

interface Props { onNew: () => void; searchQ: string; toast: (msg: string) => void }

export default function OpportunitiesPage({ onNew, searchQ, toast }: Props) {
  const { data: opps, loading, error, refetch } = useOpportunities();
  const { isReadOnly } = useAuth();
  const { remove } = useDeleteRow(TABLES.OPPORTUNITIES);
  const { update } = useUpdateRow(TABLES.OPPORTUNITIES);

  const filtered = useMemo(() => {
    if (!searchQ) return opps;
    const q = searchQ.toLowerCase();
    return opps.filter(o => o.Name.toLowerCase().includes(q));
  }, [opps, searchQ]);

  const pipelineTotal = fmt(filtered.filter(o => stageOf(o) !== 'Closed Won').reduce((a, o) => a + o.Amount, 0));

  const kanban = stages.map(st => {
    const matched = filtered.filter(o => stageOf(o) === st.stage);
    return { stage: st.stage, color: st.color, cnt: matched.length, total: fmt(matched.reduce((a, o) => a + o.Amount, 0)), opps: matched };
  });

  async function handleDelete(id: string, name: string) {
    if (!confirm(`Delete "${name}"?`)) return;
    try { await remove(id); toast('Opportunity deleted'); refetch(); }
    catch (e) { toast(e instanceof Error ? e.message : 'Error'); }
  }

  async function changeStage(id: string, name: string, newStage: string) {
    try {
      await update(id, { Stage: newStage });
      toast(`Moved to ${newStage}`);
      triggerWebhook(WEBHOOKS.OPP_STAGE, { oppId: id, Name: name, Stage: newStage });
      refetch();
    } catch (e) { toast(e instanceof Error ? e.message : 'Error moving opportunity'); }
  }

  if (loading) return <div style={{ padding: 40, textAlign: 'center', color: 'var(--text3)' }}>Loading...</div>;

  return (
    <div style={{ padding: 24, animation: 'fadeUp .3s ease', display: 'flex', flexDirection: 'column', height: '100%' }}>
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 20, flexShrink: 0 }}>
        <div>
          <div style={{ fontSize: 20, fontWeight: 700, letterSpacing: -0.3 }}>Opportunities</div>
          <div style={{ color: 'var(--text2)', fontSize: 13, marginTop: 2 }}>Total pipeline: {pipelineTotal}{searchQ ? ` (filtered)` : ''}</div>
        </div>
        {!isReadOnly && <button onClick={onNew} className="primary-btn" style={{ padding: '7px 14px', background: '#00A1E0', color: '#fff', border: 'none', borderRadius: 9, fontSize: 13, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit' }}>+ New Opportunity</button>}
      </div>

      {error && <div style={{ background: '#fef2f2', border: '1px solid #fecaca', borderRadius: 8, padding: '10px 14px', color: '#dc2626', fontSize: 13, marginBottom: 14 }}>{error}</div>}

      <div style={{ display: 'flex', gap: 12, overflowX: 'auto', flex: 1, alignItems: 'flex-start', paddingBottom: 12 }}>
        {kanban.map(col => (
          <div key={col.stage} style={{ flexShrink: 0, width: 256, display: 'flex', flexDirection: 'column' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 12px', background: 'var(--card)', border: '1px solid var(--card-border)', borderRadius: '11px 11px 0 0', borderBottom: 'none' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
                <div style={{ width: 8, height: 8, borderRadius: '50%', background: col.color }} />
                <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--text)' }}>{col.stage}</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                <span style={{ fontSize: 11, color: 'var(--text3)', background: 'var(--thead)', padding: '1px 6px', borderRadius: 10 }}>{col.cnt}</span>
                <span style={{ fontSize: 11, fontWeight: 600, color: 'var(--text2)' }}>{col.total}</span>
              </div>
            </div>
            <div style={{ background: 'var(--bg)', border: '1px solid var(--card-border)', borderRadius: '0 0 11px 11px', padding: 8, display: 'flex', flexDirection: 'column', gap: 8, minHeight: 100 }}>
              {col.opps.map(opp => (
                <div key={opp.ID} className="kanban-card" style={{ background: 'var(--card)', border: '1px solid var(--card-border)', borderRadius: 10, padding: 12, cursor: 'pointer', boxShadow: 'var(--shadow)', position: 'relative' }}>
                  {!isReadOnly && (
                    <button onClick={() => handleDelete(opp.ID, opp.Name)} style={{ position: 'absolute', top: 6, right: 6, width: 18, height: 18, background: 'transparent', border: 'none', fontSize: 12, color: 'var(--text3)', cursor: 'pointer', borderRadius: 4, lineHeight: 1 }} title="Delete">×</button>
                  )}
                  <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--text)', lineHeight: 1.4, marginBottom: 6, paddingRight: 16 }}>{opp.Name}</div>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 }}>
                    <span style={{ fontSize: 14, fontWeight: 700, color: 'var(--text)' }}>{fmt(opp.Amount)}</span>
                    <span style={{ fontSize: 11, color: 'var(--text3)' }}>{Math.round(opp.Probability * 100)}%</span>
                  </div>
                  <div style={{ height: 4, background: 'var(--divider)', borderRadius: 2, overflow: 'hidden' }}>
                    <div style={{ height: '100%', width: (opp.Probability * 100) + '%', background: probColor(opp.Probability), borderRadius: 2 }} />
                  </div>
                  <div style={{ fontSize: 10, color: 'var(--text3)', marginTop: 6 }}>Closes: {opp['Close Date'] ? new Date(opp['Close Date']).toLocaleDateString('en-US') : '-'}</div>
                  {!isReadOnly && (
                    <select
                      value={stageOf(opp)}
                      onChange={e => changeStage(opp.ID, opp.Name, e.target.value)}
                      onClick={e => e.stopPropagation()}
                      style={{ marginTop: 8, width: '100%', padding: '4px 6px', fontSize: 11, border: '1px solid var(--input-border)', borderRadius: 6, background: 'var(--input-bg)', color: 'var(--text)', outline: 'none', cursor: 'pointer', fontFamily: 'inherit' }}
                    >
                      {STAGE_NAMES.map(sn => <option key={sn} value={sn}>{sn}</option>)}
                    </select>
                  )}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
