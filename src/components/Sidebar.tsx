import { type ReactNode } from 'react';
import { useAuth } from '../context/AuthContext';
import {
  DashboardIcon,
  LeadsIcon,
  ContactsIcon,
  AccountsIcon,
  OppsIcon,
  ActivitiesIcon,
  QuotesIcon,
  SequencesIcon,
  ForecastIcon,
  ReportsIcon,
  SettingsIcon,
  CollapseIcon,
} from './Icons';

export type Page =
  | 'dashboard'
  | 'leads'
  | 'contacts'
  | 'accounts'
  | 'opportunities'
  | 'activities'
  | 'quotes'
  | 'sequences'
  | 'forecasts'
  | 'reports'
  | 'settings';

const navDefs: { label: string; page: Page; icon: ReactNode }[] = [
  { label: 'Dashboard', page: 'dashboard', icon: <DashboardIcon /> },
  { label: 'Leads', page: 'leads', icon: <LeadsIcon /> },
  { label: 'Contacts', page: 'contacts', icon: <ContactsIcon /> },
  { label: 'Accounts', page: 'accounts', icon: <AccountsIcon /> },
  { label: 'Opportunities', page: 'opportunities', icon: <OppsIcon /> },
  { label: 'Activities', page: 'activities', icon: <ActivitiesIcon /> },
  { label: 'Quotes', page: 'quotes', icon: <QuotesIcon /> },
  { label: 'Sequences', page: 'sequences', icon: <SequencesIcon /> },
  { label: 'Forecasts', page: 'forecasts', icon: <ForecastIcon /> },
  { label: 'Reports', page: 'reports', icon: <ReportsIcon /> },
  { label: 'Settings', page: 'settings', icon: <SettingsIcon /> },
];

interface Props {
  page: Page;
  onNavigate: (page: Page) => void;
  collapsed: boolean;
  onToggle: () => void;
}

export default function Sidebar({ page, onNavigate, collapsed, onToggle }: Props) {
  const { user, logout } = useAuth();
  const initials = user ? `${user.firstName[0]}${user.lastName[0]}`.toUpperCase() : 'U';

  return (
    <aside style={{ width: collapsed ? 64 : 252, background: 'var(--sidebar)', display: 'flex', flexDirection: 'column', transition: 'width .22s ease', overflow: 'hidden', flexShrink: 0 }}>
      <div style={{ padding: '18px 14px 14px', borderBottom: '1px solid rgba(255,255,255,0.07)', flexShrink: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{ width: 34, height: 34, background: '#00A1E0', borderRadius: 9, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
            <svg width={16} height={16} viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
              <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
              <circle cx={9} cy={7} r={4} />
              <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
              <path d="M16 3.13a4 4 0 0 1 0 7.75" />
            </svg>
          </div>
          {!collapsed && <span style={{ fontSize: 16, fontWeight: 700, color: '#fff', whiteSpace: 'nowrap', letterSpacing: -0.3 }}>CRM Pro</span>}
        </div>
      </div>

      <nav aria-label="Primary" style={{ flex: 1, overflowY: 'auto', padding: '10px 8px', display: 'flex', flexDirection: 'column', gap: 2 }}>
        {navDefs.map((item) => {
          const active = page === item.page;
          return (
            <button
              key={item.page}
              type="button"
              onClick={() => onNavigate(item.page)}
              className="sidebar-item"
              aria-current={active ? 'page' : undefined}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                padding: '9px 11px',
                borderRadius: 9,
                cursor: 'pointer',
                background: active ? 'var(--sidebar-active)' : 'transparent',
                color: active ? 'var(--sidebar-txt-active)' : 'var(--sidebar-txt)',
                whiteSpace: 'nowrap',
                border: 'none',
                textAlign: 'left',
                width: '100%',
              }}
            >
              <span style={{ flexShrink: 0, width: 20, height: 20, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{item.icon}</span>
              {!collapsed && <span style={{ fontSize: 13, fontWeight: active ? 600 : 400 }}>{item.label}</span>}
            </button>
          );
        })}
      </nav>

      <div style={{ padding: '10px 8px', borderTop: '1px solid rgba(255,255,255,0.07)', flexShrink: 0, display: 'flex', flexDirection: 'column', gap: 2 }}>
        <button type="button" onClick={onToggle} className="sidebar-item" style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '9px 11px', borderRadius: 9, cursor: 'pointer', color: 'var(--sidebar-txt)', whiteSpace: 'nowrap', background: 'transparent', border: 'none', textAlign: 'left', width: '100%' }}>
          <span style={{ flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}><CollapseIcon /></span>
          {!collapsed && <span style={{ fontSize: 12 }}>Collapse menu</span>}
        </button>
        <button type="button" onClick={() => { void logout(); }} className="sidebar-item" style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '9px 11px', borderRadius: 9, cursor: 'pointer', whiteSpace: 'nowrap', background: 'transparent', border: 'none', textAlign: 'left', width: '100%' }}>
          <span style={{ width: 28, height: 28, borderRadius: '50%', background: '#00A1E0', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, fontWeight: 700, color: '#fff', flexShrink: 0 }}>{initials}</span>
          {!collapsed && (
            <span>
              <span style={{ display: 'block', fontSize: 12, fontWeight: 600, color: 'rgba(255,255,255,.85)' }}>{user?.firstName} {user?.lastName}</span>
              <span style={{ display: 'block', fontSize: 11, color: 'rgba(255,255,255,.4)' }}>Sign out</span>
            </span>
          )}
        </button>
      </div>
    </aside>
  );
}
