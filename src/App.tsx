import { useState, useCallback } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import LoginPage from './pages/LoginPage';
import Sidebar, { type Page } from './components/Sidebar';
import Header from './components/Header';
import NewRecordModal from './components/NewRecordModal';
import DashboardPage from './pages/DashboardPage';
import LeadsPage from './pages/LeadsPage';
import ContactsPage from './pages/ContactsPage';
import AccountsPage from './pages/AccountsPage';
import OpportunitiesPage from './pages/OpportunitiesPage';
import ActivitiesPage from './pages/ActivitiesPage';
import QuotesPage from './pages/QuotesPage';
import SequencesPage from './pages/SequencesPage';
import ForecastsPage from './pages/ForecastsPage';
import ReportsPage from './pages/ReportsPage';
import SettingsPage from './pages/SettingsPage';
import './App.css';

function CRMApp() {
  const { isAuthenticated, isReadOnly } = useAuth();
  const [page, setPage] = useState<Page>('dashboard');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  const [searchQ, setSearchQ] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [toastMsg, setToastMsg] = useState('');
  const [toastVisible, setToastVisible] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);

  const toast = useCallback((message: string) => {
    setToastMsg(message);
    setToastVisible(true);
    window.setTimeout(() => setToastVisible(false), 3000);
  }, []);

  if (!isAuthenticated) {
    return <LoginPage />;
  }

  const openModal = () => setModalOpen(true);
  const handleSaved = () => {
    toast('Record created successfully');
    setRefreshKey((current) => current + 1);
  };

  return (
    <div data-theme={theme} style={{ height: '100vh', fontFamily: "'Inter',system-ui,sans-serif", fontSize: 14, background: 'var(--bg)', color: 'var(--text)', overflow: 'hidden', lineHeight: 1.5 }}>
      <div style={{ display: 'flex', height: '100vh', overflow: 'hidden' }}>
        <Sidebar page={page} onNavigate={setPage} collapsed={sidebarCollapsed} onToggle={() => setSidebarCollapsed((current) => !current)} />
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden', minWidth: 0 }}>
          <Header
            theme={theme}
            onToggleTheme={() => setTheme((current) => current === 'light' ? 'dark' : 'light')}
            searchQ={searchQ}
            onSearch={setSearchQ}
            onNewRecord={openModal}
            onBell={() => toast('No new notifications')}
            readOnly={isReadOnly}
          />
          <main key={refreshKey} style={{ flex: 1, overflowY: 'auto', background: 'var(--bg)' }}>
            {page === 'dashboard' && <DashboardPage />}
            {page === 'leads' && <LeadsPage onNew={openModal} searchQ={searchQ} toast={toast} />}
            {page === 'contacts' && <ContactsPage onNew={openModal} searchQ={searchQ} toast={toast} />}
            {page === 'accounts' && <AccountsPage onNew={openModal} searchQ={searchQ} toast={toast} />}
            {page === 'opportunities' && <OpportunitiesPage onNew={openModal} searchQ={searchQ} toast={toast} />}
            {page === 'activities' && <ActivitiesPage searchQ={searchQ} toast={toast} />}
            {page === 'quotes' && <QuotesPage searchQ={searchQ} toast={toast} />}
            {page === 'sequences' && <SequencesPage searchQ={searchQ} toast={toast} />}
            {page === 'forecasts' && <ForecastsPage searchQ={searchQ} />}
            {page === 'reports' && <ReportsPage />}
            {page === 'settings' && <SettingsPage />}
          </main>
        </div>
      </div>

      <NewRecordModal open={modalOpen} onClose={() => setModalOpen(false)} onSaved={handleSaved} />

      {toastVisible && (
        <div role="status" aria-live="polite" style={{ position: 'fixed', bottom: 24, right: 24, zIndex: 2000, background: '#1a1a1a', color: '#fff', borderRadius: 12, padding: '12px 18px', fontSize: 13, fontWeight: 500, boxShadow: '0 8px 28px rgba(0,0,0,0.25)', animation: 'toastIn .3s ease', display: 'flex', alignItems: 'center', gap: 10, maxWidth: 320 }}>
          <span style={{ width: 7, height: 7, borderRadius: '50%', background: '#4ade80', flexShrink: 0 }} />
          {toastMsg}
        </div>
      )}
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <CRMApp />
    </AuthProvider>
  );
}
