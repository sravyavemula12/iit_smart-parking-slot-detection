import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [site, setSite] = useState('mall');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  function isGmail(value) {
    return String(value).toLowerCase().endsWith('@gmail.com');
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    if (!isGmail(email)) {
      setError('Only @gmail.com emails are allowed');
      return;
    }
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password, site })
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setError(data.message || 'Login failed');
        return;
      }
      localStorage.setItem('authToken', data.token);
      localStorage.setItem('email', data.user?.email || email);
      navigate(`/slots/${site}`);
    } catch (err) {
      setError('Network error');
    }
  }

  return (
    <div className="container">
      <h1>Parking Dashboard</h1>
      <form className="card" onSubmit={handleSubmit}>
        <label>
          Email (@gmail.com)
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        </label>
        <label>
          Password
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
        </label>
        <div>
          <div style={{ marginBottom: 6, fontSize: 14 }}>Choose Location</div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <input
                type="radio"
                name="site"
                value="mall"
                checked={site === 'mall'}
                onChange={(e) => setSite(e.target.value)}
              />
              Shopping Mall
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <input
                type="radio"
                name="site"
                value="apartment"
                checked={site === 'apartment'}
                onChange={(e) => setSite(e.target.value)}
              />
              Apartment
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <input
                type="radio"
                name="site"
                value="retail"
                checked={site === 'retail'}
                onChange={(e) => setSite(e.target.value)}
              />
              Retail Stores
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <input
                type="radio"
                name="site"
                value="restaurant"
                checked={site === 'restaurant'}
                onChange={(e) => setSite(e.target.value)}
              />
              Restaurant
            </label>
          </div>
        </div>
        {error && <div className="error">{error}</div>}
        <button type="submit">Login</button>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 12 }}>
          <Link to="/register">Create account</Link>
          <Link to="/forgot">Forgot password?</Link>
        </div>
        <div style={{ marginTop: 10, textAlign: 'right' }}>
          <Link to="/admin/login">Admin login</Link>
        </div>
      </form>
    </div>
  );
}


