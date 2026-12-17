import { useEffect, useState } from 'react';

function requireAdminToken() {
  return localStorage.getItem('adminToken');
}

export default function AdminUsersPage() {
  const [users, setUsers] = useState([]);
  const [logs, setLogs] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  async function loadData(signal) {
    const token = requireAdminToken();
    if (!token) {
      window.location.href = '/admin/login';
      return;
    }
    try {
      const res = await fetch(`/api/admin/users`, {
        headers: { Authorization: `Bearer ${token}` },
        signal
      });
      if (!res.ok) throw new Error('Failed to fetch users');
      const data = await res.json();
      setUsers(data.users || []);
      const res2 = await fetch(`/api/admin/logins?limit=100`, {
        headers: { Authorization: `Bearer ${token}` },
        signal
      });
      if (res2.ok) {
        const data2 = await res2.json();
        setLogs(data2.logs || []);
      }
    } catch (e) {
      if (e.name !== 'AbortError') setError(e.message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }

  useEffect(() => {
    const controller = new AbortController();
    loadData(controller.signal);
    const id = setInterval(() => {
      setRefreshing(true);
      loadData(controller.signal);
    }, 10000);
    return () => {
      controller.abort();
      clearInterval(id);
    };
  }, []);

  return (
    <div style={{ maxWidth: 900, margin: '30px auto' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h2 style={{ color: 'white' }}>Users</h2>
        <button onClick={() => { localStorage.removeItem('adminToken'); window.location.href = '/admin/login'; }}>Logout</button>
      </div>
      {loading && <div style={{ color: 'white' }}>Loading…</div>}
      {error && <div style={{ color: 'red' }}>{error}</div>}
      {!loading && !error && (
        <table border="1" cellPadding="8" cellSpacing="0" style={{ width: '100%' }}>
          <thead>
            <tr>
              <th style={{ color: 'white' }}>Email</th>
              <th style={{ color: 'white' }}>Role</th>
              <th style={{ color: 'white' }}>Created</th>
              <th style={{ color: 'white' }}>Last Login</th>
              <th style={{ color: 'white' }}>Last Site</th>
              <th style={{ color: 'white' }}>Last IP</th>
            </tr>
          </thead>
          <tbody>
            {users.map(u => (
              <tr key={u._id || u.email}>
                <td style={{ color: 'white' }}>{u.email}</td>
                <td style={{ color: 'white' }}>{u.role}</td>
                <td style={{ color: 'white' }}>{u.createdAt ? new Date(u.createdAt).toLocaleString() : '-'}</td>
                <td style={{ color: 'white' }}>{u.lastLoginAt ? new Date(u.lastLoginAt).toLocaleString() : '-'}</td>
                <td style={{ color: 'white' }}>{u.lastSite || '-'}</td>
                <td style={{ color: 'white' }}>{u.lastIp || '-'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      {!loading && !error && (
        <div style={{ marginTop: 24 }}>
          <h3 style={{ color: 'white' }}>Recent Login Activity</h3>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
            <div style={{ fontSize: 12, color: 'white' }}>{refreshing ? 'Refreshing…' : 'Auto-refresh every 10s'}</div>
            <button onClick={() => { setRefreshing(true); loadData(); }}>Refresh</button>
          </div>
          {logs.length === 0 ? (
            <div style={{ padding: 12, border: '1px solid #ddd', color: 'white' }}>
              No recent login activity yet. Ask a user to sign in to generate entries.
            </div>
          ) : (
          <table border="1" cellPadding="8" cellSpacing="0" style={{ width: '100%' }}>
            <thead>
              <tr>
                <th style={{ color: 'white' }}>Time</th>
                <th style={{ color: 'white' }}>Email</th>
                <th style={{ color: 'white' }}>Site</th>
                <th style={{ color: 'white' }}>IP</th>
                <th style={{ color: 'white' }}>User Agent</th>
              </tr>
            </thead>
            <tbody>
              {logs.map((l, idx) => (
                <tr key={l._id || idx}>
                  <td style={{ color: 'white' }}>{l.createdAt ? new Date(l.createdAt).toLocaleString() : '-'}</td>
                  <td style={{ color: 'white' }}>{l.email}</td>
                  <td style={{ color: 'white' }}>{l.site || '-'}</td>
                  <td style={{ color: 'white' }}>{l.ip || '-'}</td>
                  <td style={{ maxWidth: 400, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', color: 'white' }}>{l.userAgent || '-'}</td>
                </tr>
              ))}
            </tbody>
          </table>
          )}
        </div>
      )}
    </div>
  );
}


