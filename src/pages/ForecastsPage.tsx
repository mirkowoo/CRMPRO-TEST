import { useMemo } from 'react';
import { useForecasts, useOpportunities } from '../hooks/useData';

const money = (value: number) => value >= 1_000_000 ? `$${(value / 1e6).toFixed(1)}M` : value >= 1000 ? `$${(value / 1000).toFixed(0)}K` : `$${value}`;

interface Props {
  searchQ: string;
}

export default function ForecastsPage({ searchQ }: Props) {
  const { data: forecasts } = useForecasts();
  const { data: opportunities } = useOpportunities();

  const filteredForecasts = useMemo(() => {
    const query = searchQ.toLowerCase();
    return forecasts.filter((row) => !searchQ || row.Rep.toLowerCase().includes(query));
  }, [forecasts, searchQ]);

  const riskDeals = useMemo(() => {
    return opportunities
      .filter((opp) => opp.Probability < 0.6)
      .sort((left, right) => new Date(left['Close Date']).getTime() - new Date(right['Close Date']).getTime())
      .slice(0, 4);
  }, [opportunities]);

  const totalCommit = filteredForecasts.reduce((sum, row) => sum + row.Commit, 0);
  const totalBestCase = filteredForecasts.reduce((sum, row) => sum + row.BestCase, 0);
  const totalTarget = filteredForecasts.reduce((sum, row) => sum + row.Target, 0);
  const averageCoverage = filteredForecasts.length > 0 ? filteredForecasts.reduce((sum, row) => sum + row.Coverage, 0) / filteredForecasts.length : 0;

  return (
    <div style={{ padding: 24, animation: 'fadeUp .3s ease' }}>
      <div style={{ marginBottom: 20 }}>
        <div style={{ fontSize: 20, fontWeight: 700, letterSpacing: -0.3 }}>Forecasts</div>
        <div style={{ color: 'var(--text2)', fontSize: 13, marginTop: 2 }}>A sales cockpit view gives the template the kind of manager workflow found in larger CRMs.</div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', gap: 14, marginBottom: 16 }}>
        <div style={{ background: 'var(--card)', border: '1px solid var(--card-border)', borderRadius: 14, padding: 18, boxShadow: 'var(--shadow)' }}>
          <div style={{ fontSize: 11, color: 'var(--text3)', textTransform: 'uppercase', letterSpacing: '.5px' }}>Commit</div>
          <div style={{ fontSize: 26, fontWeight: 700, marginTop: 6 }}>{money(totalCommit)}</div>
        </div>
        <div style={{ background: 'var(--card)', border: '1px solid var(--card-border)', borderRadius: 14, padding: 18, boxShadow: 'var(--shadow)' }}>
          <div style={{ fontSize: 11, color: 'var(--text3)', textTransform: 'uppercase', letterSpacing: '.5px' }}>Best case</div>
          <div style={{ fontSize: 26, fontWeight: 700, marginTop: 6 }}>{money(totalBestCase)}</div>
        </div>
        <div style={{ background: 'var(--card)', border: '1px solid var(--card-border)', borderRadius: 14, padding: 18, boxShadow: 'var(--shadow)' }}>
          <div style={{ fontSize: 11, color: 'var(--text3)', textTransform: 'uppercase', letterSpacing: '.5px' }}>Target</div>
          <div style={{ fontSize: 26, fontWeight: 700, marginTop: 6 }}>{money(totalTarget)}</div>
        </div>
        <div style={{ background: 'var(--card)', border: '1px solid var(--card-border)', borderRadius: 14, padding: 18, boxShadow: 'var(--shadow)' }}>
          <div style={{ fontSize: 11, color: 'var(--text3)', textTransform: 'uppercase', letterSpacing: '.5px' }}>Coverage</div>
          <div style={{ fontSize: 26, fontWeight: 700, marginTop: 6 }}>{averageCoverage.toFixed(2)}x</div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1.1fr) minmax(300px, .9fr)', gap: 14 }}>
        <section style={{ background: 'var(--card)', border: '1px solid var(--card-border)', borderRadius: 14, overflow: 'hidden', boxShadow: 'var(--shadow)' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ background: 'var(--thead)', borderBottom: '1px solid var(--card-border)' }}>
                {['Rep', 'Commit', 'Best case', 'Pipeline', 'Won', 'Coverage'].map((heading) => (
                  <th key={heading} style={{ padding: '11px 16px', textAlign: 'left', fontSize: 11, fontWeight: 600, color: 'var(--text2)', textTransform: 'uppercase', letterSpacing: '.5px' }}>{heading}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filteredForecasts.map((row) => (
                <tr key={row.ID} className="table-row" style={{ borderBottom: '1px solid var(--divider)' }}>
                  <td style={{ padding: '13px 16px', fontSize: 12, fontWeight: 700, color: 'var(--text)' }}>{row.Rep}</td>
                  <td style={{ padding: '13px 16px', fontSize: 12, color: 'var(--text)' }}>{money(row.Commit)}</td>
                  <td style={{ padding: '13px 16px', fontSize: 12, color: 'var(--text)' }}>{money(row.BestCase)}</td>
                  <td style={{ padding: '13px 16px', fontSize: 12, color: 'var(--text)' }}>{money(row.Pipeline)}</td>
                  <td style={{ padding: '13px 16px', fontSize: 12, color: 'var(--text)' }}>{money(row.ClosedWon)}</td>
                  <td style={{ padding: '13px 16px' }}>
                    <span className="template-chip" style={{ background: row.Coverage >= 1 ? 'var(--tag-ok)' : 'var(--tag-new)', color: row.Coverage >= 1 ? 'var(--tag-ok-c)' : 'var(--tag-new-c)' }}>{row.Coverage.toFixed(2)}x</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        <section style={{ background: 'var(--card)', border: '1px solid var(--card-border)', borderRadius: 14, padding: 20, boxShadow: 'var(--shadow)' }}>
          <div style={{ fontSize: 14, fontWeight: 700, marginBottom: 14 }}>Deals at risk</div>
          {riskDeals.map((deal) => (
            <div key={deal.ID} style={{ padding: '12px 0', borderBottom: '1px solid var(--divider)' }}>
              <div style={{ fontSize: 12, fontWeight: 700 }}>{deal.Name}</div>
              <div style={{ fontSize: 11, color: 'var(--text2)', marginTop: 4 }}>{deal.Account} · closes {new Date(deal['Close Date']).toLocaleDateString()}</div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 8 }}>
                <span style={{ fontSize: 12 }}>{money(deal.Amount)}</span>
                <span className="template-chip" style={{ background: 'var(--tag-new)', color: 'var(--tag-new-c)' }}>{Math.round(deal.Probability * 100)}%</span>
              </div>
            </div>
          ))}
        </section>
      </div>
    </div>
  );
}
