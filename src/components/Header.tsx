import { SearchIcon, BellIcon, PlusIcon, SunIcon, MoonIcon } from './Icons';

interface Props {
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  searchQ: string;
  onSearch: (q: string) => void;
  onNewRecord: () => void;
  onBell: () => void;
  readOnly: boolean;
}

export default function Header({ theme, onToggleTheme, searchQ, onSearch, onNewRecord, onBell, readOnly }: Props) {
  return (
    <header style={{ height: 54, background: 'var(--header)', borderBottom: '1px solid var(--header-border)', display: 'flex', alignItems: 'center', gap: 12, padding: '0 20px', flexShrink: 0 }}>
      <label style={{ flex: 1, maxWidth: 380, position: 'relative' }}>
        <span className="sr-only">Search records</span>
        <span style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: 'var(--text3)', pointerEvents: 'none' }}><SearchIcon /></span>
        <input
          type="search"
          placeholder="Search records, tasks, quotes..."
          aria-label="Search CRM data"
          value={searchQ}
          onChange={(event) => onSearch(event.target.value)}
          style={{ width: '100%', padding: '7px 12px 7px 34px', border: '1.5px solid var(--input-border)', borderRadius: 9, background: 'var(--input-bg)', color: 'var(--text)', fontSize: 13, fontFamily: 'inherit', outline: 'none' }}
        />
      </label>
      <div style={{ flex: 1 }} />
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <button type="button" onClick={onToggleTheme} aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'} className="header-btn" style={{ width: 34, height: 34, background: 'transparent', border: '1.5px solid var(--input-border)', borderRadius: 9, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text2)' }}>
          {theme === 'dark' ? <SunIcon /> : <MoonIcon />}
        </button>
        <button type="button" onClick={onBell} aria-label="Open notifications" className="header-btn" style={{ position: 'relative', width: 34, height: 34, background: 'transparent', border: '1.5px solid var(--input-border)', borderRadius: 9, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text2)' }}>
          <BellIcon />
          <span aria-hidden="true" style={{ position: 'absolute', top: 7, right: 7, width: 7, height: 7, background: '#f45b53', borderRadius: '50%', border: '2px solid var(--header)' }} />
        </button>
        {!readOnly && (
          <button type="button" onClick={onNewRecord} className="primary-btn" style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '7px 14px', background: '#00A1E0', color: '#fff', border: 'none', borderRadius: 9, fontSize: 13, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit' }}>
            <PlusIcon />
            New
          </button>
        )}
        {readOnly && (
          <span style={{ fontSize: 11, fontWeight: 600, padding: '4px 10px', borderRadius: 20, background: 'var(--tag-no)', color: 'var(--tag-no-c)' }}>Read only</span>
        )}
      </div>
    </header>
  );
}
