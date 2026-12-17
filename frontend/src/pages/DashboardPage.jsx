import { Link, useNavigate } from 'react-router-dom';

export default function DashboardPage() {
  const navigate = useNavigate();
  const username = localStorage.getItem('username');

  function logout() {
    localStorage.removeItem('authToken');
    localStorage.removeItem('username');
    navigate('/login');
  }

  return (
    <div className="container">
      <div className="header">
        <h2>Welcome{username ? `, ${username}` : ''}</h2>
        <button onClick={logout}>Logout</button>
      </div>
      <div className="panel" style={{ marginTop: 16 }}>
        <h1 style={{ marginBottom: 4 }}>Overview</h1>
        <div className="subtitle">Choose a location to view live slot availability</div>
        <div className="grid-buttons">
          <Link className="big-button" to="/slots/mall">Shopping Mall</Link>
          <Link className="big-button" to="/slots/apartment">Apartment</Link>
          <Link className="big-button" to="/slots/retail">Retail Parking</Link>
        </div>
      </div>
    </div>
  );
}


