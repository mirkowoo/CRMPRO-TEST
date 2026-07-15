import { useMemo } from 'react';
import {
  useOpportunities,
  useLeads,
  useActivities,
  useQuotes,
  useSequences,
  useForecasts,
  useTableCount,
} from '../hooks/useData';
import { TABLES } from '../lib/praxsuite';
import { useAuth } from '../context/AuthContext';
import { PhoneIcon, MailIcon, CalendarIcon, StarIcon, LeadsIcon as PersonIcon } from '../components/Icons';

const brand = '#00A1E0';
const money = (value: number) => value >= 1_000_000 ? `$${(value / 1e6).toFixed(1)}M` : value >= 1000 ? `$${(value / 1000).toFixed(0)}K` : `$${value}`;

function timeAgo(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins} min ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}

function stageLabel(probability: number): string {
  if (probability >= 1) return 'Closed Won';
  if (probability >= 0.8) return 'Negotiation';
  if (probability >= 0.6) return 'Proposal';
  if (probability >= 0.4) return 'Qualification';
  return 'Prospecting';
}

export default function DashboardPage() {
  const { user } = useAuth();
  const { data: opportunities } = useOpportunities();
  const { data: leads } = useLeads();
  const { data: activities } = useActivities();
  const { data: quotes } = useQuotes();
  const { data: sequences } = useSequences();
  const { data: forecasts } = useForecasts();
  const leadCount = useTableCount(TABLES.LEADS);
  const accountCount = useTableCount(TABLES.ACCOUNTS);

  const dueToday = activities.filter((activity) => !activity.Completed && new Date(activity.DueDate).toDateString() === new Date().toDateString()).length;
  const pendingQuotes = quotes.filter((quote) => quote.Status === 'Draft' || quote.Status === 'Sent').length;
  const activeSequences = sequences.filter((sequence) => sequence.Status === 'Active').length;
  const closedWon = opportunities.filter((opp) => opp.Probability >= 1);
  const closedRevenue = closedWon.reduce((sum, opp) => sum + opp.Amount, 0);
  const forecastCoverage = forecasts.length > 0 ? Math.round((forecasts.reduce((sum, row) => sum + row.Coverage, 0) / forecasts.length) * 100) / 100 : 0;

  const pipelineRows = useMemo(() => {
    const colors: Record<string, string> = {
      Prospecting: '#00A1E0',
      Qualification: '#9B59B6',
      Proposal: '#F59E0B',
      Negotiation: '#EF4444',
      'Closed Won': '#22C55E',
    };

    const totals: Record<string, number> = {};
    opportunities.forEach((opp) => {
      const stage = stageLabel(opp.Probability);
      totals[stage] = (totals[stage] || 0) + opp.Amount;
    });

    const maxValue = Math.max(...Object.values(totals), 1);
    return Object.entries(colors).map(([stage, color]) => ({
      stage,
      color,
      amount: totals[stage] || 0,
      width: `${Math.round(((totals[stage] || 0) / maxValue) * 100)}%`,
      count: opportunities.filter((opp) => stageLabel(opp.Probability) === stage).length,
    }));
  }, [opportunities]);

  const ownerWorkload = useMemo(() => {
    const counts: Record<string, number> = {};
    activities.forEach((activity) => {
      if (!activity.Completed) {
        counts[activity.Owner] = (counts[activity.Owner] || 0) + 1;
      }
    });

    return Object.entries(counts).sort((left, right) => right[1] - left[1]).slice(0, 4);
  }, [activities]);

  const quoteSnapshot = quotes.slice(0, 3);
  const activityFeed = [
    ...leads.slice(0, 2).map((lead, index) => ({
      icon: [<PhoneIcon key="phone" />, <MailIcon key="mail" />, <CalendarIcon key="calendar" />, <StarIcon key="star" />, <PersonIcon key="person" size={16} />][index % 5],
      tone: ['var(--tag-new)', 'var(--tag-ql)', 'var(--tag-ok)', '#fef9ee'][index % 4],
      text: `Lead created: ${lead.Name}`,
      subtext: `${lead.Company || 'No company'} · ${lead.Owner || 'Unassigned'}`,
      time: timeAgo(lead.CREATEDDATE),
      date: lead.CREATEDDATE,
    })),
  ].sort((left, right) => new Date(right.date).getTime() - new Date(left.date).getTime()).slice(0, 5);

  const cards = [
    { label: 'Leads', value: String(leadCount), trend: `${accountCount} accounts`, tone: 'var(--tag-new)', accent: brand },
    { label: 'Pending Quotes', value: String(pendingQuotes), trend: `${quoteSnapshot.length} active this week`, tone: 'var(--tag-ok)', accent: '#22C55E' },
    { label: 'Coverage', value: `${forecastCoverage}x`, trend: `${activeSequences} active sequences`, tone: 'var(--tag-new)', accent: '#F59E0B' },
  ];

  return (
    <div style={{ padding: 24, animation: 'fadeUp .3s ease' }}>
      <div style={{ marginBottom: 20, display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 16, flexWrap: 'wrap' }}>
        <div>
          <div style={{ fontSize: 20, fontWeight: 700, letterSpacing: -0.3 }}>Welcome back, {user?.firstName}</div>
          <div style={{ color: 'var(--text2)', fontSize: 13, marginTop: 3 }}>Your CRM template is seeded with activity, quote, sequence, and forecast examples.</div>
        </div>
        <div className="template-chip" style={{ background: 'var(--tag-new)', color: 'var(--tag-new-c)' }}>
          Template mode
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 14, marginBottom: 20 }}>
        {cards.map((card) => (
          <div key={card.label} style={{ background: 'var(--card)', border: '1px solid var(--card-border)', borderRadius: 14, padding: 20, boxShadow: 'var(--shadow)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              <span className="template-chip" style={{ background: card.tone, color: card.accent }}>{card.label}</span>
              <span style={{ width: 12, height: 12, borderRadius: 999, background: card.accent, display: 'inline-block' }} />
            </div>
            <div style={{ fontSize: 30, fontWeight: 700, letterSpacing: -1, color: 'var(--text)' }}>{card.value}</div>
            <div style={{ fontSize: 12, color: 'var(--text2)', marginTop: 4 }}>{card.trend}</div>
          </div>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1.2fr) minmax(320px, .8fr)', gap: 14, marginBottom: 14 }}>
        <section style={{ background: 'var(--card)', border: '1px solid var(--card-border)', borderRadius: 14, padding: 20, boxShadow: 'var(--shadow)' }}>
          <div style={{ fontSize: 14, fontWeight: 700, marginBottom: 18 }}>Pipeline snapshot</div>
          {pipelineRows.map((row) => (
            <div key={row.stage} style={{ marginBottom: 16 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                <span style={{ fontSize: 12, color: 'var(--text2)' }}>{row.stage}</span>
                <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--text)' }}>{money(row.amount)} · {row.count} deals</span>
              </div>
              <div style={{ height: 8, background: 'var(--thead)', borderRadius: 999, overflow: 'hidden' }}>
                <div style={{ height: '100%', width: row.width, background: row.color, borderRadius: 999 }} />
              </div>
            </div>
          ))}
        </section>

        <section style={{ background: 'var(--card)', border: '1px solid var(--card-border)', borderRadius: 14, padding: 20, boxShadow: 'var(--shadow)' }}>
          <div style={{ fontSize: 14, fontWeight: 700, marginBottom: 14 }}>Revenue and focus</div>
          <div style={{ display: 'grid', gap: 12 }}>
            <div style={{ padding: 14, borderRadius: 12, background: 'var(--thead)' }}>
              <div style={{ fontSize: 11, color: 'var(--text3)', textTransform: 'uppercase', letterSpacing: '.5px' }}>Closed won</div>
              <div style={{ fontSize: 24, fontWeight: 700, marginTop: 4 }}>{money(closedRevenue)}</div>
            </div>
            <div style={{ padding: 14, borderRadius: 12, background: 'var(--thead)' }}>
              <div style={{ fontSize: 11, color: 'var(--text3)', textTransform: 'uppercase', letterSpacing: '.5px' }}>Tasks due today</div>
              <div style={{ fontSize: 24, fontWeight: 700, marginTop: 4 }}>{dueToday}</div>
            </div>
          </div>
        </section>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) minmax(280px, .9fr) minmax(280px, .9fr)', gap: 14 }}>
        <section style={{ background: 'var(--card)', border: '1px solid var(--card-border)', borderRadius: 14, padding: 20, boxShadow: 'var(--shadow)' }}>
          <div style={{ fontSize: 14, fontWeight: 700, marginBottom: 14 }}>Recent activity</div>
          {activityFeed.map((item, index) => (
            <div key={`${item.text}-${index}`} style={{ display: 'flex', gap: 10, padding: '10px 0', borderBottom: index === activityFeed.length - 1 ? 'none' : '1px solid var(--divider)' }}>
              <div style={{ width: 34, height: 34, borderRadius: 10, background: item.tone, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>{item.icon}</div>
              <div style={{ minWidth: 0 }}>
                <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--text)' }}>{item.text}</div>
                <div style={{ fontSize: 11, color: 'var(--text2)', marginTop: 2 }}>{item.subtext}</div>
                <div style={{ fontSize: 11, color: 'var(--text3)', marginTop: 2 }}>{item.time}</div>
              </div>
            </div>
          ))}
        </section>

        <section style={{ background: 'var(--card)', border: '1px solid var(--card-border)', borderRadius: 14, padding: 20, boxShadow: 'var(--shadow)' }}>
          <div style={{ fontSize: 14, fontWeight: 700, marginBottom: 14 }}>Owner workload</div>
          {ownerWorkload.map(([owner, count]) => (
            <div key={owner} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 0', borderBottom: '1px solid var(--divider)' }}>
              <span style={{ fontSize: 12, color: 'var(--text)' }}>{owner}</span>
              <span className="template-chip" style={{ background: 'var(--tag-no)', color: 'var(--tag-no-c)' }}>{count} open</span>
            </div>
          ))}
        </section>

        <section style={{ background: 'var(--card)', border: '1px solid var(--card-border)', borderRadius: 14, padding: 20, boxShadow: 'var(--shadow)' }}>
          <div style={{ fontSize: 14, fontWeight: 700, marginBottom: 14 }}>Quote desk</div>
          {quoteSnapshot.map((quote) => (
            <div key={quote.ID} style={{ padding: '12px 0', borderBottom: '1px solid var(--divider)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}>
                <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--text)' }}>{quote.QuoteNumber}</span>
                <span className="template-chip" style={{ background: quote.Status === 'Approved' ? 'var(--tag-ok)' : 'var(--tag-new)', color: quote.Status === 'Approved' ? 'var(--tag-ok-c)' : 'var(--tag-new-c)' }}>{quote.Status}</span>
              </div>
              <div style={{ fontSize: 11, color: 'var(--text2)', marginTop: 4 }}>{quote.Account}</div>
              <div style={{ fontSize: 12, color: 'var(--text)', marginTop: 6 }}>{money(quote.Amount)} · expires {new Date(quote.ExpiryDate).toLocaleDateString()}</div>
            </div>
          ))}
        </section>
      </div>
    </div>
  );
}
