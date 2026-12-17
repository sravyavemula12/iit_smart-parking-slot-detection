import { useEffect, useState, useRef } from 'react';
import { useNavigate, useParams } from 'react-router-dom';

export default function SlotsPage() {
  const { site } = useParams();
  const navigate = useNavigate();
  const [overview, setOverview] = useState(null);
  const [grid, setGrid] = useState([]);
  const [error, setError] = useState('');
  const [videoCounts, setVideoCounts] = useState({ total_slots: 0, occupied: 0, empty: 0, slots: [] });
  const [showVideo, setShowVideo] = useState(false);

  useEffect(() => {
    async function load() {
      setError('');
      try {
        const [ovRes, gridRes] = await Promise.all([
          fetch(`/api/slots/${site}/overview`),
          fetch(`/api/slots/${site}/grid`)
        ]);
        const ov = await ovRes.json();
        const gr = await gridRes.json();
        if (!ovRes.ok || !gridRes.ok) {
          setError(ov?.error || gr?.error || 'Failed to load');
          return;
        }
        setOverview(ov);
        setGrid(gr.grid || []);
      } catch (e) {
        setError('Network error');
      }
    }
    load();
  }, [site]);

  // Fetch live video counts for mall specifically
  // For live slot data and overlay
  const canvasRef = useRef(null);
  const imgRef = useRef(null);
  useEffect(() => {
    if (site === 'mall') {
      const interval = setInterval(async () => {
        try {
          const response = await fetch('http://localhost:5000/get_counts');
          if (response.ok) {
            const counts = await response.json();
            setVideoCounts(counts);
          }
        } catch (e) {
          console.error('Failed to fetch video counts:', e);
        }
      }, 1000);
      return () => clearInterval(interval);
    }
  }, [site]);

  // Overlay slot boxes on video
  useEffect(() => {
    if (!showVideo || site !== 'mall') return;
    const draw = () => {
      const canvas = canvasRef.current;
      const img = imgRef.current;
      if (!canvas || !img) return;
      const ctx = canvas.getContext('2d');
      canvas.width = img.naturalWidth;
      canvas.height = img.naturalHeight;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      if (!videoCounts.slots) return;
      videoCounts.slots.forEach(slot => {
        const [x1, y1, x2, y2] = slot.box;
        // Only border, no fill
        ctx.globalAlpha = 1.0;
        ctx.strokeStyle = slot.status === 'occupied' ? '#e53935' : '#43a047';
        ctx.lineWidth = 2;
        ctx.strokeRect(x1, y1, x2 - x1, y2 - y1);
        // Clear area for number
        ctx.fillStyle = '#fff';
        ctx.fillRect(x1, y2 + 5, 40, 27);
        // Draw slot number in black below box
        ctx.font = 'bold 18px Arial';
        ctx.fillStyle = '#000';
        ctx.textAlign = 'left';
        ctx.fillText(`${slot.id}`, x1 + 8, y2 + 28);
      });
    };
    const img = imgRef.current;
    if (img && img.complete) draw();
    else if (img) img.onload = draw;
    draw();
  }, [videoCounts, showVideo, site]);

  const toggleVideo = () => {
    setShowVideo(!showVideo);
  };

  return (
    <div className="container">
      <div className="header">
        <button onClick={() => navigate(-1)}>Back</button>
        <h2 style={{ textTransform: 'capitalize' }}>{site} Parking</h2>
        <div style={{ flex: 1 }} />
        {site === 'mall' && (
          <button onClick={toggleVideo} style={{ marginRight: '10px' }}>
            {showVideo ? 'Hide Video' : 'Show Live Video'}
          </button>
        )}
        <button onClick={() => { localStorage.clear(); navigate('/thank-you'); }}>Logout</button>
      </div>

      {/* Live Video Detection for Mall */}
      {site === 'mall' && showVideo && (
        <div className="video-section">
          <div className="live-stats" style={{ marginBottom: 12 }}>
            <div className="stat">Total: <strong>{videoCounts.total_slots}</strong></div>
            <div className="stat">Occupied: <strong className="occupied">{videoCounts.occupied}</strong></div>
            <div className="stat">Empty: <strong className="free">{videoCounts.empty}</strong></div>
          </div>
          <div className="video-container" style={{ position: 'relative', display: 'inline-block' }}>
            <img
              ref={imgRef}
              src={`http://localhost:5000/video_feed?${Date.now()}`}
              alt="Live parking detection"
              style={{ width: '100%', maxWidth: '800px', height: 'auto', border: '2px solid #333', borderRadius: '8px', display: 'block' }}
            />
            <canvas
              ref={canvasRef}
              style={{ position: 'absolute', left: 0, top: 0, pointerEvents: 'none', width: '100%', maxWidth: '800px', height: 'auto', borderRadius: '8px' }}
            />
          </div>
          {/* Slot Board Below Video */}
          <div className="slot-analysis">
            <h4>Slot Board</h4>
            <div className="slots-list">
              {videoCounts.slots && videoCounts.slots.map(slot => (
                <div key={slot.id} className={`slot-item`} style={{background: slot.status === 'occupied' ? '#e53935' : '#43a047', color: '#fff', fontWeight: 'bold', fontSize: 18, width: 40, height: 40, display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: 8, margin: 4}}>
                  {slot.id}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

  {/* Only show error if not in live video mode */}
  {error && !showVideo && <div className="error">{error}</div>}
    </div>
  );
  
}


