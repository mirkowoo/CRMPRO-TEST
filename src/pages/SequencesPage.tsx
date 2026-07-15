import { useMemo } from 'react';
import { useSequences, useUpdateRow, type Sequence } from '../hooks/useData';
import { useAuth } from '../context/AuthContext';
import { TABLES } from '../lib/praxsuite';

interface Props {
  searchQ: string;
  toast: (message: string) => void;
}

export default function SequencesPage({ searchQ, toast }: Props) {
  const { data: sequences, refetch } = useSequences();
  const { isReadOnly } = useAuth();
  const { update } = useUpdateRow(TABLES.SEQUENCES);

  const filtered = useMemo(() => {
    const query = searchQ.toLowerCase();
    return sequences.filter((sequence) => !searchQ || sequence.Name.toLowerCase().includes(query) || sequence.Persona.toLowerCase().includes(query) || sequence.Owner.toLowerCase().includes(query));
  }, [sequences, searchQ]);

  async function toggleSequence(sequence: Sequence) {
    try {
      await update(sequence.ID, { Status: sequence.Status === 'Active' ? 'Paused' : 'Active' });
      refetch();
      toast(sequence.Status === 'Active' ? 'Sequence paused' : 'Sequence resumed');
    } catch (reason) {
      toast(reason instanceof Error ? reason.message : 'Unable to update sequence');
    }
  }

  return (
    <div style={{ padding: 24, animation: 'fadeUp .3s ease' }}>
      <div style={{ marginBottom: 20 }}>
        <div style={{ fontSize: 20, fontWeight: 700, letterSpacing: -0.3 }}>Sequences</div>
        <div style={{ color: 'var(--text2)', fontSize: 13, marginTop: 2 }}>Structured cadences turn the template into a more realistic outbound and expansion workspace.</div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 14 }}>
        {filtered.map((sequence) => (
          <section key={sequence.ID} style={{ background: 'var(--card)', border: '1px solid var(--card-border)', borderRadius: 14, padding: 18, boxShadow: 'var(--shadow)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, alignItems: 'flex-start', marginBottom: 14 }}>
              <div>
                <div style={{ fontSize: 16, fontWeight: 700 }}>{sequence.Name}</div>
                <div style={{ fontSize: 12, color: 'var(--text2)', marginTop: 4 }}>{sequence.Persona} · {sequence.Owner}</div>
              </div>
              <span className="template-chip" style={{ background: sequence.Status === 'Active' ? 'var(--tag-ok)' : 'var(--tag-no)', color: sequence.Status === 'Active' ? 'var(--tag-ok-c)' : 'var(--tag-no-c)' }}>{sequence.Status}</span>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 10, marginBottom: 14 }}>
              <div style={{ padding: 12, borderRadius: 12, background: 'var(--thead)' }}>
                <div style={{ fontSize: 11, color: 'var(--text3)' }}>Active prospects</div>
                <div style={{ fontSize: 20, fontWeight: 700, marginTop: 4 }}>{sequence.ActiveProspects}</div>
              </div>
              <div style={{ padding: 12, borderRadius: 12, background: 'var(--thead)' }}>
                <div style={{ fontSize: 11, color: 'var(--text3)' }}>Completion rate</div>
                <div style={{ fontSize: 20, fontWeight: 700, marginTop: 4 }}>{Math.round(sequence.CompletionRate * 100)}%</div>
              </div>
            </div>

            <div style={{ display: 'grid', gap: 8 }}>
              {sequence.Steps.map((step) => (
                <div key={step.ID} style={{ padding: 12, borderRadius: 12, border: '1px solid var(--card-border)', background: 'var(--thead)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10 }}>
                    <div>
                      <div style={{ fontSize: 12, fontWeight: 700 }}>Day {step.Day} · {step.Channel}</div>
                      <div style={{ fontSize: 11, color: 'var(--text2)', marginTop: 4 }}>{step.Title}</div>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <div style={{ fontSize: 11, color: 'var(--text3)' }}>{step.DoneCount} done</div>
                      <div style={{ fontSize: 11, color: 'var(--text3)', marginTop: 4 }}>{step.PendingCount} pending</div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {!isReadOnly && (
              <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 14 }}>
                <button type="button" onClick={() => { void toggleSequence(sequence); }} style={{ padding: '8px 12px', border: '1px solid var(--input-border)', background: 'transparent', borderRadius: 8, cursor: 'pointer', color: 'var(--text2)' }}>
                  {sequence.Status === 'Active' ? 'Pause sequence' : 'Resume sequence'}
                </button>
              </div>
            )}
          </section>
        ))}
      </div>
    </div>
  );
}
