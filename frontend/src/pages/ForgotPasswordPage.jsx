import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

export default function ForgotPasswordPage() {
  const [step, setStep] = useState(1);
  const [email, setEmail] = useState('');
  const [question, setQuestion] = useState('');
  const [answer, setAnswer] = useState('');
  const [newPassword, setNewPassword] = useState('');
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

  async function start(e) {
    e.preventDefault();
    setError('');
    if (!isGmail(email)) {
      setError('Only @gmail.com emails are allowed');
      return;
    }
    try {
      const res = await fetch('/api/auth/forgot/start', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email })
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setError(data.message || 'User not found');
        return;
      }
      setQuestion(data.securityQuestion);
      setStep(2);
    } catch (err) {
      setError('Network error');
    }
  }

  async function verify(e) {
    e.preventDefault();
    setError('');
    if (!isStrongPassword(newPassword)) {
      setError('Password must be 8+ chars, include letters and numbers');
      return;
    }
    try {
      const res = await fetch('/api/auth/forgot/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, answer, newPassword })
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setError(data.message || 'Reset failed');
        return;
      }
      setSuccess('Password updated. You can now log in.');
      setTimeout(() => navigate('/login'), 800);
    } catch (err) {
      setError('Network error');
    }
  }

  return (
    <div className="container">
      <h1>Forgot Password</h1>
      {step === 1 && (
        <form className="card" onSubmit={start}>
          <label>
            Email (@gmail.com)
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
          </label>
          {error && <div className="error">{error}</div>}
          <button type="submit">Continue</button>
          <div style={{ marginTop: 12 }}>
            <Link to="/login">Back to Login</Link>
          </div>
        </form>
      )}
      {step === 2 && (
        <form className="card" onSubmit={verify}>
          <div style={{ marginBottom: 8 }}>Security Question</div>
          <div style={{ marginBottom: 12 }}><strong>{question}</strong></div>
          <label>
            Your Answer
            <input value={answer} onChange={(e) => setAnswer(e.target.value)} required />
          </label>
          <label>
            New Password
            <input type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} required />
          </label>
          {error && <div className="error">{error}</div>}
          {success && <div className="success">{success}</div>}
          <button type="submit">Reset Password</button>
          <div style={{ marginTop: 12 }}>
            <Link to="/login">Back to Login</Link>
          </div>
        </form>
      )}
    </div>
  );
}


