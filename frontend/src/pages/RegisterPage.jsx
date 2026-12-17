import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';

export default function RegisterPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [securityQuestion, setSecurityQuestion] = useState('Your Security Key?');
  const [securityAnswer, setSecurityAnswer] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const navigate = useNavigate();

  function isGmail(value) {
    return String(value).toLowerCase().endsWith('@gmail.com');
  }
  function isStrongPassword(value) {
    const s = String(value);
    return s.length >= 8 && /[A-Za-z]/.test(s) && /\d/.test(s);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSuccess('');
    if (!isGmail(email)) {
      setError('Only @gmail.com emails are allowed');
      return;
    }
    if (!isStrongPassword(password)) {
      setError('Password must be 8+ chars, include letters and numbers');
      return;
    }
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password, securityQuestion, securityAnswer })
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setError(data.message || 'Registration failed');
        return;
      }
      setSuccess('Account created. You can now log in.');
      setTimeout(() => navigate('/login'), 800);
    } catch (err) {
      setError('Network error');
    }
  }

  return (
    <div className="container">
      <h1>Create Account</h1>
      <form className="card" onSubmit={handleSubmit}>
        <label>
          Email (@gmail.com)
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        </label>
        <label>
          Password
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
        </label>
        <label>
          Security Question
          <select value={securityQuestion} onChange={(e) => setSecurityQuestion(e.target.value)}>
            <option>Your Security Key?</option>
            <option>Your Aadhar Card last 4 digit?</option>
          </select>
        </label>
        <label>
          Security Answer
          <input value={securityAnswer} onChange={(e) => setSecurityAnswer(e.target.value)} required />
        </label>
        {error && <div className="error">{error}</div>}
        {success && <div className="success">{success}</div>}
        <button type="submit">Register</button>
        <div style={{ marginTop: 12 }}>
          <Link to="/login">Back to Login</Link>
        </div>
      </form>
    </div>
  );
}


