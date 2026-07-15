import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { listWorkspaceUsers } from '../lib/praxsuite';
import { ContactsIcon, LeadsIcon, BellIcon, LockIcon, ShieldIcon } from '../components/Icons';
type SettingsTab = 'profile' | 'users' | 'notifications' | 'security';

const stabDefs: { label: string; tab: SettingsTab; icon: React.ReactNode }[] = [
  { label: 'My Profile', tab: 'profile', icon: <ContactsIcon size={16} /> },
  { label: 'Users', tab: 'users', icon: <LeadsIcon size={16} /> },
  { label: 'Notifications', tab: 'notifications', icon: <BellIcon size={16} /> },
  { label: 'Security', tab: 'security', icon: <LockIcon size={16} /> },
];

const P = '#00A1E0';
const avColors = ['#00A1E0', '#9B59B6', '#22C55E', '#EF4444', '#F39C12', '#1ABC9C'];

interface WorkspaceUser { ID: string; Name: string; Email?: string; Role?: string; Active?: boolean; }

export default function SettingsPage() {
  const { user, isReadOnly } = useAuth();
  const [tab, setTab] = useState<SettingsTab>('profile');
  const [notifs, setNotifs] = useState([true, true, false, true]);
  const [profileSaved, setProfileSaved] = useState(false);
  const initials = user ? `${user.firstName[0]}${user.lastName[0]}`.toUpperCase() : 'U';

  // Real workspace end users via the gateway (falls back to the current user only
  // when the gateway is unreachable / unconfigured).
  const [wsUsers, setWsUsers] = useState<WorkspaceUser[]>([]);
  useEffect(() => {
    let active = true;
    listWorkspaceUsers().then(list => {
      if (!active) return;
      if (list.length > 0) {
        setWsUsers(list.map(u => ({
          ID: u.id,
          Name: `${u.firstName} ${u.lastName}`.trim() || u.username || u.email,
          Email: u.email,
          Role: u.roles?.[0],
          Active: u.isActive,
        })));
      } else if (user) {
        setWsUsers([{ ID: user.id, Name: `${user.firstName} ${user.lastName}`, Email: user.email, Role: user.roles[0], Active: true }]);
      }
    });
    return () => { active = false; };
  }, [user]);

  const notifDefs = [
    { label: 'New Leads', desc: 'Notify when a new lead is assigned' },
    { label: 'Opportunity updated', desc: 'Stage changes on opportunities' },
    { label: 'Overdue tasks', desc: 'Alerts for incomplete activities' },
    { label: 'Weekly report', desc: 'Activity summary every Monday' },
  ];

  function handleProfileSave() {
    setProfileSaved(true);
    setTimeout(() => setProfileSaved(false), 2000);
  }

  return (
    <div style={{ padding: 24, animation: 'fadeUp .3s ease' }}>
      <div style={{ marginBottom: 20 }}>
        <div style={{ fontSize: 20, fontWeight: 700, letterSpacing: -0.3 }}>Settings</div>
        <div style={{ color: 'var(--text2)', fontSize: 13, marginTop: 2 }}>Users, profile, and system preferences</div>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '210px 1fr', gap: 14 }}>
        <div style={{ background: 'var(--card)', border: '1px solid var(--card-border)', borderRadius: 14, padding: 8, boxShadow: 'var(--shadow)', height: 'fit-content' }}>
          {stabDefs.map(s => {
            const active = tab === s.tab;
            return (
              <div key={s.tab} onClick={() => setTab(s.tab)} style={{ display: 'flex', alignItems: 'center', gap: 9, padding: '9px 11px', borderRadius: 9, cursor: 'pointer', marginBottom: 2, background: active ? 'rgba(0,161,224,.12)' : 'transparent', color: active ? P : 'var(--text2)', fontSize: 13, fontWeight: active ? 600 : 400 }}>
                {s.icon} {s.label}
              </div>
            );
          })}
        </div>

        <div>
          {tab === 'profile' && (
            <div style={{ background: 'var(--card)', border: '1px solid var(--card-border)', borderRadius: 14, padding: 24, boxShadow: 'var(--shadow)' }}>
              <div style={{ fontSize: 14, fontWeight: 700, marginBottom: 20 }}>My Profile</div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 24, paddingBottom: 24, borderBottom: '1px solid var(--divider)' }}>
                <div style={{ width: 64, height: 64, borderRadius: '50%', background: '#00A1E0', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22, fontWeight: 700, color: '#fff' }}>{initials}</div>
                <div>
                  <div style={{ fontSize: 16, fontWeight: 700 }}>{user?.firstName} {user?.lastName}</div>
                  <div style={{ fontSize: 12, color: 'var(--text2)', marginTop: 2 }}>{user?.roles.join(', ') || 'User'}</div>
                  <div style={{ fontSize: 11, color: 'var(--text3)', marginTop: 1 }}>{user?.email}</div>
                </div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
                <div>
                  <label style={{ display: 'block', fontSize: 11, fontWeight: 600, color: 'var(--text2)', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '.5px' }}>First Name</label>
                  <input type="text" defaultValue={user?.firstName} readOnly={isReadOnly} style={{ width: '100%', padding: '9px 12px', border: '1.5px solid var(--input-border)', borderRadius: 9, background: 'var(--input-bg)', color: 'var(--text)', fontSize: 13, outline: 'none', fontFamily: 'inherit' }} />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: 11, fontWeight: 600, color: 'var(--text2)', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '.5px' }}>Last Name</label>
                  <input type="text" defaultValue={user?.lastName} readOnly={isReadOnly} style={{ width: '100%', padding: '9px 12px', border: '1.5px solid var(--input-border)', borderRadius: 9, background: 'var(--input-bg)', color: 'var(--text)', fontSize: 13, outline: 'none', fontFamily: 'inherit' }} />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: 11, fontWeight: 600, color: 'var(--text2)', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '.5px' }}>Email</label>
                  <input type="email" defaultValue={user?.email} readOnly style={{ width: '100%', padding: '9px 12px', border: '1.5px solid var(--input-border)', borderRadius: 9, background: 'var(--input-bg)', color: 'var(--text)', fontSize: 13, outline: 'none', fontFamily: 'inherit' }} />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: 11, fontWeight: 600, color: 'var(--text2)', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '.5px' }}>Role</label>
                  <input type="text" defaultValue={user?.roles.join(', ')} readOnly style={{ width: '100%', padding: '9px 12px', border: '1.5px solid var(--input-border)', borderRadius: 9, background: 'var(--input-bg)', color: 'var(--text)', fontSize: 13, outline: 'none', fontFamily: 'inherit' }} />
                </div>
              </div>
              {!isReadOnly && (
                <div style={{ marginTop: 18, display: 'flex', alignItems: 'center', gap: 12 }}>
                  <button onClick={handleProfileSave} className="primary-btn" style={{ padding: '9px 20px', background: '#00A1E0', color: '#fff', border: 'none', borderRadius: 9, fontSize: 13, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit' }}>Save Changes</button>
                  {profileSaved && <span style={{ fontSize: 12, color: 'var(--tag-ok-c)', fontWeight: 500 }}>✓ Saved</span>}
                </div>
              )}
            </div>
          )}

          {tab === 'users' && (
            <div style={{ background: 'var(--card)', border: '1px solid var(--card-border)', borderRadius: 14, padding: 24, boxShadow: 'var(--shadow)' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
                <div style={{ fontSize: 14, fontWeight: 700 }}>User Management</div>
              </div>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid var(--divider)' }}>
                    {['User', 'Role', 'Status', ''].map(h => (
                      <th key={h} style={{ padding: '9px 0', textAlign: 'left', fontSize: 11, fontWeight: 600, color: 'var(--text2)', textTransform: 'uppercase', letterSpacing: '.5px' }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {wsUsers.map((su, i) => {
                    const ini = su.Name.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase();
                    const isCurrent = su.Email === user?.email;
                    return (
                      <tr key={su.ID} style={{ borderBottom: '1px solid var(--divider)' }}>
                        <td style={{ padding: '11px 0' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                            <div style={{ width: 32, height: 32, borderRadius: '50%', background: avColors[i % avColors.length], display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, fontWeight: 700, color: '#fff' }}>{ini}</div>
                            <div>
                              <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text)' }}>{su.Name}{isCurrent ? ' (you)' : ''}</div>
                              <div style={{ fontSize: 11, color: 'var(--text3)' }}>{su.Email}</div>
                            </div>
                          </div>
                        </td>
                        <td style={{ padding: '11px 0' }}>{su.Role ? <span style={{ fontSize: 11, fontWeight: 600, padding: '2px 8px', borderRadius: 20, background: 'rgba(0,161,224,.12)', color: '#00A1E0' }}>{su.Role}</span> : <span style={{ fontSize: 11, color: 'var(--text3)' }}>—</span>}</td>
                        <td style={{ padding: '11px 0' }}><span style={{ fontSize: 11, fontWeight: 600, padding: '2px 8px', borderRadius: 20, background: su.Active === false ? 'var(--tag-no)' : 'var(--tag-ok)', color: su.Active === false ? 'var(--tag-no-c)' : 'var(--tag-ok-c)' }}>{su.Active === false ? 'Inactive' : 'Active'}</span></td>
                        <td />
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          {tab === 'notifications' && (
            <div style={{ background: 'var(--card)', border: '1px solid var(--card-border)', borderRadius: 14, padding: 24, boxShadow: 'var(--shadow)' }}>
              <div style={{ fontSize: 14, fontWeight: 700, marginBottom: 20 }}>Notification Preferences</div>
              {notifDefs.map((n, i) => {
                const on = notifs[i];
                return (
                  <div key={i} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 0', borderBottom: '1px solid var(--divider)' }}>
                    <div>
                      <div style={{ fontSize: 13, fontWeight: 500, color: 'var(--text)' }}>{n.label}</div>
                      <div style={{ fontSize: 11, color: 'var(--text3)', marginTop: 2 }}>{n.desc}</div>
                    </div>
                    <div onClick={() => { if (!isReadOnly) { const ns = [...notifs]; ns[i] = !ns[i]; setNotifs(ns); } }} style={{ width: 40, height: 22, borderRadius: 11, background: on ? P : 'var(--input-border)', cursor: isReadOnly ? 'default' : 'pointer', position: 'relative', transition: 'background .2s', flexShrink: 0 }}>
                      <div style={{ position: 'absolute', top: 3, left: on ? 21 : 3, width: 16, height: 16, borderRadius: '50%', background: '#fff', transition: 'left .2s', boxShadow: '0 1px 4px rgba(0,0,0,0.2)' }} />
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {tab === 'security' && (
            <div style={{ background: 'var(--card)', border: '1px solid var(--card-border)', borderRadius: 14, padding: 24, boxShadow: 'var(--shadow)' }}>
              <div style={{ fontSize: 14, fontWeight: 700, marginBottom: 20 }}>Account Security</div>
              <div style={{ marginBottom: 28, padding: 14, background: 'var(--thead)', borderRadius: 10 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <div style={{ width: 36, height: 36, borderRadius: 9, background: 'var(--tag-ok)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><ShieldIcon color="var(--tag-ok-c)" /></div>
                  <div>
                    <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text)' }}>Authentication</div>
                    <div style={{ fontSize: 11, color: 'var(--text3)' }}>Connected via Praxsuite Gateway end-user auth</div>
                  </div>
                </div>
              </div>
              <div style={{ fontSize: 12, color: 'var(--text2)', marginBottom: 8 }}>Current session</div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                <div style={{ padding: 12, background: 'var(--thead)', borderRadius: 8 }}>
                  <div style={{ fontSize: 11, color: 'var(--text3)' }}>User</div>
                  <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text)', marginTop: 2 }}>{user?.email}</div>
                </div>
                <div style={{ padding: 12, background: 'var(--thead)', borderRadius: 8 }}>
                  <div style={{ fontSize: 11, color: 'var(--text3)' }}>Role</div>
                  <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text)', marginTop: 2 }}>{user?.roles.join(', ')}</div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
