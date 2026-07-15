import { useOpportunities, useLeads } from '../hooks/useData';

const fmt = (n: number) => n >= 1_000_000 ? '$' + (n / 1e6).toFixed(1) + 'M' : n >= 1000 ? '$' + (n / 1000).toFixed(0) + 'K' : '$' + n;
const P = '#00A1E0';

export default function ReportsPage() {
  const { data: opps } = useOpportunities();
  const { data: leads } = useLeads();

  // Leads by source, derived from Company field groupings (since Source tag is empty)
  const companyGroups: Record<string, number> = {};
  leads.forEach(l => {
    const key = l.Company || 'Direct';
    companyGroups[key] = (companyGroups[key] || 0) + 1;
  });
  const srcColors = ['#00A1E0', '#9B59B6', '#0077B5', '#22C55E', '#F59E0B', '#EF4444'];
  const sortedCompanies = Object.entries(companyGroups).sort((a, b) => b[1] - a[1]).slice(0, 6);
  const maxSrc = Math.max(...sortedCompanies.map(c => c[1]), 1);
  const srcRows = sortedCompanies.map(([name, cnt], i) => ({
    name, cnt, color: srcColors[i % srcColors.length],
    pct: Math.round(cnt / leads.length * 100) + '%',
    w: Math.round(cnt / maxSrc * 100) + '%',
  }));

  // Opps by stage
  const stages = [
    { stage: 'Prospecting', color: '#00A1E0' },
    { stage: 'Qualification', color: '#9B59B6' },
    { stage: 'Proposal', color: '#F59E0B' },
    { stage: 'Negotiation', color: '#EF4444' },
    { stage: 'Closed Won', color: '#22C55E' },
  ];
  const probToStage = (p: number) => { if (p >= 1) return 'Closed Won'; if (p >= 0.8) return 'Negotiation'; if (p >= 0.6) return 'Proposal'; if (p >= 0.4) return 'Qualification'; return 'Prospecting'; };
  const allOppAmt = opps.reduce((a, o) => a + o.Amount, 0) || 1;
  const oppStageRows = stages.map(st => {
    const total = opps.filter(o => probToStage(o.Probability) === st.stage).reduce((a, o) => a + o.Amount, 0);
    return { stage: st.stage, color: st.color, amt: fmt(total), w: Math.round(total / allOppAmt * 100) + '%' };
  });

  // Monthly distribution, grouping opps by Close Date month
  const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const monthCounts = new Array(12).fill(0);
  opps.forEach(o => {
    if (o['Close Date']) {
      const m = new Date(o['Close Date']).getMonth();
      monthCounts[m] += o.Amount;
    }
  });
  // Show months that have data, or last 6 months
  const now = new Date();
  const currentMonth = now.getMonth();
  const monthRange = Array.from({ length: 6 }, (_, i) => (currentMonth - 5 + i + 12) % 12);
  const monthVals = monthRange.map(m => monthCounts[m]);
  const maxMV = Math.max(...monthVals, 1);
  const monthBars = monthRange.map((m, i) => ({
    lbl: monthNames[m], val: monthVals[i],
    barC: i === 5 ? P : 'var(--divider)',
    valC: i === 5 ? P : 'var(--text3)',
    h: Math.round(monthVals[i] / maxMV * 90) + '%',
  }));

  // Performance
  const closedWon = opps.filter(o => o.Probability >= 1);
  const closedAll = opps.filter(o => o.Probability >= 1 || o.Probability <= 0);
  const winRate = closedAll.length > 0 ? Math.round(closedWon.length / closedAll.length * 100) : 0;
  const avgOpp = opps.length > 0 ? Math.round(allOppAmt / opps.length) : 0;
  const convRate = leads.length > 0 ? Math.round(opps.length / leads.length * 100) : 0;

  // Average days to close for won deals
  const avgCycle = closedWon.length > 0
    ? Math.round(closedWon.reduce((a, o) => {
        const created = new Date(o.CREATEDDATE).getTime();
        const closed = o['Close Date'] ? new Date(o['Close Date']).getTime() : created;
        return a + (closed - created) / 86400000;
      }, 0) / closedWon.length)
    : 0;

  const perfRows = [
    { label: 'Conversion rate', sub: 'Leads to opportunities', value: convRate + '%', vc: P, change: `${leads.length} leads to ${opps.length} opps`, cc: 'var(--tag-ok-c)' },
    { label: 'Average opp. value', sub: 'Per opportunity', value: fmt(avgOpp), vc: 'var(--text)', change: `${opps.length} opportunities total`, cc: 'var(--tag-ok-c)' },
    { label: 'Sales cycle', sub: 'Average days to close', value: avgCycle + ' days', vc: 'var(--text)', change: `${closedWon.length} deals closed`, cc: 'var(--tag-ok-c)' },
    { label: 'Win rate', sub: 'Won vs total closed', value: winRate + '%', vc: winRate >= 50 ? 'var(--tag-ok-c)' : '#dc2626', change: winRate >= 50 ? 'Above target' : 'Below target', cc: winRate >= 50 ? 'var(--tag-ok-c)' : '#dc2626' },
  ];

  return (
    <div style={{ padding: 24, animation: 'fadeUp .3s ease' }}>
      <div style={{ marginBottom: 20 }}>
        <div style={{ fontSize: 20, fontWeight: 700, letterSpacing: -0.3 }}>Reports</div>
        <div style={{ color: 'var(--text2)', fontSize: 13, marginTop: 2 }}>Performance metrics and analysis, real-time data</div>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
        {/* Leads by company */}
        <div style={{ background: 'var(--card)', border: '1px solid var(--card-border)', borderRadius: 14, padding: 20, boxShadow: 'var(--shadow)' }}>
          <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 16 }}>Leads by Enterprise</div>
          {srcRows.length === 0 ? <div style={{ color: 'var(--text3)', fontSize: 12 }}>No data</div> : srcRows.map((s, i) => (
            <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
              <div style={{ width: 9, height: 9, borderRadius: 2, background: s.color, flexShrink: 0 }} />
              <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                  <span style={{ fontSize: 12, color: 'var(--text)' }}>{s.name}</span>
                  <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--text)' }}>{s.pct}</span>
                </div>
                <div style={{ height: 6, background: 'var(--thead)', borderRadius: 3, overflow: 'hidden' }}>
                  <div style={{ height: '100%', width: s.w, background: s.color, borderRadius: 3 }} />
                </div>
              </div>
              <span style={{ fontSize: 11, color: 'var(--text3)', minWidth: 18, textAlign: 'right' }}>{s.cnt}</span>
            </div>
          ))}
        </div>

        {/* Opps by Stage */}
        <div style={{ background: 'var(--card)', border: '1px solid var(--card-border)', borderRadius: 14, padding: 20, boxShadow: 'var(--shadow)' }}>
          <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 16 }}>Opportunities by Stage</div>
          {oppStageRows.map((o, i) => (
            <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
              <div style={{ width: 9, height: 9, borderRadius: 2, background: o.color, flexShrink: 0 }} />
              <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                  <span style={{ fontSize: 12, color: 'var(--text)' }}>{o.stage}</span>
                  <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--text)' }}>{o.amt}</span>
                </div>
                <div style={{ height: 6, background: 'var(--thead)', borderRadius: 3, overflow: 'hidden' }}>
                  <div style={{ height: '100%', width: o.w, background: o.color, borderRadius: 3 }} />
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Monthly bars */}
        <div style={{ background: 'var(--card)', border: '1px solid var(--card-border)', borderRadius: 14, padding: 20, boxShadow: 'var(--shadow)' }}>
          <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 16 }}>Monthly Pipeline (2026)</div>
          <div style={{ display: 'flex', alignItems: 'flex-end', gap: 6, height: 110, marginBottom: 8 }}>
            {monthBars.map((m, i) => (
              <div key={i} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, height: '100%', justifyContent: 'flex-end' }}>
                <div style={{ fontSize: 10, fontWeight: 600, color: m.valC }}>{m.val > 0 ? fmt(m.val) : ''}</div>
                <div style={{ width: '100%', background: m.val > 0 ? m.barC : 'transparent', borderRadius: '4px 4px 0 0', height: m.val > 0 ? m.h : '2px', minHeight: m.val > 0 ? 4 : 2 }} />
                <span style={{ fontSize: 10, color: 'var(--text3)' }}>{m.lbl}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Performance */}
        <div style={{ background: 'var(--card)', border: '1px solid var(--card-border)', borderRadius: 14, padding: 20, boxShadow: 'var(--shadow)' }}>
          <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 4 }}>Performance Summary</div>
          {perfRows.map((p, i) => (
            <div key={i} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 0', borderBottom: '1px solid var(--divider)' }}>
              <div>
                <div style={{ fontSize: 12, fontWeight: 500, color: 'var(--text)' }}>{p.label}</div>
                <div style={{ fontSize: 11, color: 'var(--text3)', marginTop: 2 }}>{p.sub}</div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontSize: 16, fontWeight: 700, color: p.vc }}>{p.value}</div>
                <div style={{ fontSize: 11, color: p.cc }}>{p.change}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
