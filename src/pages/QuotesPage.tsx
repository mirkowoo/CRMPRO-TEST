import { useEffect, useMemo, useState } from 'react';
import { useQuotes, useProducts, useUpdateRow, type Quote } from '../hooks/useData';
import { useAuth } from '../context/AuthContext';
import { TABLES } from '../lib/praxsuite';

interface Props {
  searchQ: string;
  toast: (message: string) => void;
}

const money = (value: number) => value >= 1_000_000 ? `$${(value / 1e6).toFixed(1)}M` : value >= 1000 ? `$${(value / 1000).toFixed(0)}K` : `$${value}`;

export default function QuotesPage({ searchQ, toast }: Props) {
  const { data: quotes, refetch } = useQuotes();
  const { data: products } = useProducts();
  const { isReadOnly } = useAuth();
  const { update } = useUpdateRow(TABLES.QUOTES);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const query = searchQ.toLowerCase();
    return quotes.filter((quote) => !searchQ || quote.QuoteNumber.toLowerCase().includes(query) || quote.Account.toLowerCase().includes(query) || quote.Opportunity.toLowerCase().includes(query));
  }, [quotes, searchQ]);

  useEffect(() => {
    if (!selectedId && filtered[0]) {
      setSelectedId(filtered[0].ID);
    }
  }, [filtered, selectedId]);

  const selected = filtered.find((quote) => quote.ID === selectedId) ?? filtered[0] ?? null;
  const pipelineValue = filtered.reduce((sum, quote) => sum + quote.Amount, 0);
  const sentQuotes = filtered.filter((quote) => quote.Status === 'Sent').length;
  const approvedQuotes = filtered.filter((quote) => quote.Status === 'Approved' || quote.Status === 'Accepted').length;

  async function setStatus(quote: Quote, status: Quote['Status']) {
    try {
      await update(quote.ID, { Status: status });
      refetch();
      toast(`Quote moved to ${status}`);
    } catch (reason) {
      toast(reason instanceof Error ? reason.message : 'Unable to update quote');
    }
  }

  return (
    <div style={{ padding: 24, animation: 'fadeUp .3s ease' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 16, marginBottom: 20 }}>
        <div>
          <div style={{ fontSize: 20, fontWeight: 700, letterSpacing: -0.3 }}>Quotes</div>
          <div style={{ color: 'var(--text2)', fontSize: 13, marginTop: 2 }}>CPQ-lite template data with products, line items, and approval states.</div>
        </div>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <span className="template-chip" style={{ background: 'var(--tag-new)', color: 'var(--tag-new-c)' }}>{money(pipelineValue)} quoted</span>
          <span className="template-chip" style={{ background: 'var(--tag-ql)', color: 'var(--tag-ql-c)' }}>{sentQuotes} sent</span>
          <span className="template-chip" style={{ background: 'var(--tag-ok)', color: 'var(--tag-ok-c)' }}>{approvedQuotes} approved</span>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(320px, .95fr) minmax(0, 1.05fr)', gap: 14 }}>
        <section style={{ background: 'var(--card)', border: '1px solid var(--card-border)', borderRadius: 14, overflow: 'hidden', boxShadow: 'var(--shadow)' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ background: 'var(--thead)', borderBottom: '1px solid var(--card-border)' }}>
                {['Quote', 'Account', 'Amount', 'Status'].map((heading) => (
                  <th key={heading} style={{ padding: '11px 16px', textAlign: 'left', fontSize: 11, fontWeight: 600, color: 'var(--text2)', textTransform: 'uppercase', letterSpacing: '.5px' }}>{heading}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map((quote) => (
                <tr key={quote.ID} className="table-row" style={{ borderBottom: '1px solid var(--divider)' }}>
                  <td style={{ padding: '13px 16px' }}>
                    <button type="button" onClick={() => setSelectedId(quote.ID)} style={{ background: 'transparent', border: 'none', padding: 0, textAlign: 'left', cursor: 'pointer' }}>
                      <div style={{ fontSize: 13, fontWeight: 700, color: '#00A1E0' }}>{quote.QuoteNumber}</div>
                      <div style={{ fontSize: 11, color: 'var(--text3)', marginTop: 4 }}>{quote.Opportunity}</div>
                    </button>
                  </td>
                  <td style={{ padding: '13px 16px', fontSize: 12, color: 'var(--text)' }}>{quote.Account}</td>
                  <td style={{ padding: '13px 16px', fontSize: 12, color: 'var(--text)' }}>{money(quote.Amount)}</td>
                  <td style={{ padding: '13px 16px' }}>
                    <span className="template-chip" style={{ background: quote.Status === 'Approved' || quote.Status === 'Accepted' ? 'var(--tag-ok)' : 'var(--tag-new)', color: quote.Status === 'Approved' || quote.Status === 'Accepted' ? 'var(--tag-ok-c)' : 'var(--tag-new-c)' }}>{quote.Status}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        <section style={{ background: 'var(--card)', border: '1px solid var(--card-border)', borderRadius: 14, padding: 20, boxShadow: 'var(--shadow)' }}>
          {!selected ? (
            <div style={{ color: 'var(--text3)', fontSize: 13 }}>Select a quote to inspect pricing, terms, and product mix.</div>
          ) : (
            <>
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, alignItems: 'flex-start', marginBottom: 16 }}>
                <div>
                  <div style={{ fontSize: 18, fontWeight: 700 }}>{selected.QuoteNumber}</div>
                  <div style={{ fontSize: 12, color: 'var(--text2)', marginTop: 4 }}>{selected.Account} · {selected.Opportunity}</div>
                </div>
                <span className="template-chip" style={{ background: selected.Status === 'Approved' || selected.Status === 'Accepted' ? 'var(--tag-ok)' : 'var(--tag-new)', color: selected.Status === 'Approved' || selected.Status === 'Accepted' ? 'var(--tag-ok-c)' : 'var(--tag-new-c)' }}>{selected.Status}</span>
              </div>

              <div style={{ padding: 14, borderRadius: 12, background: 'var(--thead)', marginBottom: 14 }}>
                <div style={{ fontSize: 11, color: 'var(--text3)', textTransform: 'uppercase', letterSpacing: '.5px' }}>Commercial terms</div>
                <div style={{ fontSize: 13, color: 'var(--text)', marginTop: 8, lineHeight: 1.6 }}>{selected.Terms}</div>
              </div>

              <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 8 }}>Line items</div>
              {selected.Items.map((item) => (
                <div key={item.ID} style={{ display: 'flex', justifyContent: 'space-between', gap: 12, padding: '10px 0', borderBottom: '1px solid var(--divider)' }}>
                  <div>
                    <div style={{ fontSize: 12, fontWeight: 600 }}>{item.ProductName}</div>
                    <div style={{ fontSize: 11, color: 'var(--text3)', marginTop: 2 }}>{item.Quantity} x {money(item.UnitPrice)}</div>
                  </div>
                  <div style={{ fontSize: 12, fontWeight: 600 }}>{money(item.Quantity * item.UnitPrice)}</div>
                </div>
              ))}

              {!isReadOnly && (
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 14, marginBottom: 18 }}>
                  <button type="button" onClick={() => { void setStatus(selected, 'Sent'); }} style={{ padding: '8px 12px', border: 'none', background: '#00A1E0', color: '#fff', borderRadius: 8, cursor: 'pointer' }}>Send</button>
                  <button type="button" onClick={() => { void setStatus(selected, 'Approved'); }} style={{ padding: '8px 12px', border: 'none', background: '#22C55E', color: '#fff', borderRadius: 8, cursor: 'pointer' }}>Approve</button>
                  <button type="button" onClick={() => { void setStatus(selected, 'Accepted'); }} style={{ padding: '8px 12px', border: 'none', background: '#7C3AED', color: '#fff', borderRadius: 8, cursor: 'pointer' }}>Accept</button>
                </div>
              )}

              <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 8 }}>Recommended products</div>
              <div style={{ display: 'grid', gap: 10 }}>
                {products.slice(0, 3).map((product) => (
                  <div key={product.ID} style={{ padding: 12, borderRadius: 12, border: '1px solid var(--card-border)', background: 'var(--thead)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10 }}>
                      <div>
                        <div style={{ fontSize: 12, fontWeight: 700 }}>{product.Name}</div>
                        <div style={{ fontSize: 11, color: 'var(--text2)', marginTop: 4 }}>{product.Description}</div>
                      </div>
                      <div style={{ fontSize: 12, fontWeight: 700 }}>{money(product.Price)}</div>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </section>
      </div>
    </div>
  );
}
