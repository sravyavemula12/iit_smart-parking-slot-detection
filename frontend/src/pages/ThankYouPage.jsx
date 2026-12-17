import { Link } from 'react-router-dom';

export default function ThankYouPage() {
  return (
    <div className="container" style={{ 
      display: 'flex', 
      flexDirection: 'column', 
      alignItems: 'center', 
      justifyContent: 'center', 
      minHeight: '100vh',
      textAlign: 'center'
    }}>
      <div className="card" style={{ 
        textAlign: 'center', 
        maxWidth: 480,
        margin: '0 auto'
      }}>
        <h2>Thank you, visit again</h2>
        <p>You have been logged out successfully.</p>
        <Link className="big-button" to="/login">Back to Login</Link>
      </div>
    </div>
  );
}


