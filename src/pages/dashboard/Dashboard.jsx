import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

const API = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
const getHeaders = () => ({ Authorization: `Bearer ${localStorage.getItem("token")}` });

const CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;600;700;800&family=DM+Sans:ital,wght@0,300;0,400;0,500;0,600;1,400&display=swap');
  @keyframes fadeUp   { from{opacity:0;transform:translateY(16px)} to{opacity:1;transform:translateY(0)} }
  @keyframes fadeIn   { from{opacity:0} to{opacity:1} }
  @keyframes pulse    { 0%,100%{opacity:1;transform:scale(1)} 50%{opacity:0.6;transform:scale(0.95)} }
  @keyframes spin     { from{transform:rotate(0deg)} to{transform:rotate(360deg)} }
  @keyframes countUp  { from{opacity:0;transform:translateY(10px)} to{opacity:1;transform:translateY(0)} }
  * { box-sizing:border-box; }
  .stat-card  { transition:all 0.25s cubic-bezier(0.4,0,0.2,1); }
  .stat-card:hover { transform:translateY(-4px); }
  .enq-row   { transition:all 0.15s; cursor:pointer; }
  .enq-row:hover { background:rgba(249,115,22,0.06) !important; }
  .nav-btn   { transition:all 0.15s; }
  .nav-btn:hover { transform:translateX(3px); }
  .glow-dot  { animation:pulse 2s ease-in-out infinite; }
  ::-webkit-scrollbar { width:3px; }
  ::-webkit-scrollbar-track { background:transparent; }
  ::-webkit-scrollbar-thumb { background:#2a2a3a; border-radius:4px; }
`;

const formatDate = (d) => new Date(d).toLocaleDateString('en-IN', { day:'2-digit', month:'short' });
const formatTime = (d) => new Date(d).toLocaleTimeString('en-IN', { hour:'2-digit', minute:'2-digit' });

const STATUS_COLORS = {
  unread:  { color:'#fb923c', bg:'rgba(251,146,60,0.12)',  border:'rgba(251,146,60,0.3)' },
  read:    { color:'#fde047', bg:'rgba(253,224,71,0.12)',  border:'rgba(253,224,71,0.3)' },
  replied: { color:'#4ade80', bg:'rgba(74,222,128,0.12)', border:'rgba(74,222,128,0.3)' },
};

const AnimatedNumber = ({ value }) => {
  const [display, setDisplay] = useState(0);
  useEffect(() => {
    const duration = 800, steps = 30, increment = value / steps;
    let current = 0;
    const timer = setInterval(() => {
      current += increment;
      if (current >= value) { setDisplay(value); clearInterval(timer); }
      else setDisplay(Math.floor(current));
    }, duration / steps);
    return () => clearInterval(timer);
  }, [value]);
  return <span>{display}</span>;
};

export default function Dashboard() {
  const navigate = useNavigate();
  const [enquiries,   setEnquiries]   = useState([]);
  const [categories,  setCategories]  = useState([]);
  const [loading,     setLoading]     = useState(true);
  const [currentTime, setCurrentTime] = useState(new Date());

  const user = JSON.parse(localStorage.getItem("user") || "{}");

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [enqRes, catRes] = await Promise.all([
          axios.get(`${API}/enquiries`, { headers: getHeaders() }),
          axios.get(`${API}/categories`),
        ]);
        setEnquiries(enqRes.data.enquiries || []);
        setCategories(catRes.data || []);
      } catch (err) {
        console.error("Dashboard fetch error:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const stats = {
    totalEnquiries:  enquiries.length,
    unread:          enquiries.filter(e => e.status === "unread").length,
    read:            enquiries.filter(e => e.status === "read").length,
    replied:         enquiries.filter(e => e.status === "replied").length,
    totalCategories: categories.filter(c => !c.parentId).length,
    totalSubs:       categories.filter(c => c.parentId).length,
  };

  const recentEnquiries = [...enquiries]
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, 6);

  const todayEnquiries = enquiries.filter(e => {
    const today = new Date(), d = new Date(e.createdAt);
    return d.getDate() === today.getDate() && d.getMonth() === today.getMonth() && d.getFullYear() === today.getFullYear();
  }).length;

  const greeting = () => {
    const h = new Date().getHours();
    if (h < 12) return "Good Morning";
    if (h < 17) return "Good Afternoon";
    return "Good Evening";
  };

  if (loading) return (
    <div style={{ minHeight:'100vh', background:'#080810', display:'flex', alignItems:'center', justifyContent:'center', fontFamily:"'DM Sans',sans-serif" }}>
      <style>{CSS}</style>
      <div style={{ textAlign:'center' }}>
        <div style={{ width:40, height:40, border:'3px solid #fb923c', borderTopColor:'transparent', borderRadius:'50%', animation:'spin 0.8s linear infinite', margin:'0 auto 16px' }}/>
        <p style={{ color:'#94a3b8', fontSize:14 }}>Loading dashboard...</p>
      </div>
    </div>
  );

  return (
    <div style={{ minHeight:'100vh', background:'#080810', color:'#f1f5f9', fontFamily:"'DM Sans',sans-serif", padding:'28px 24px' }}>
      <style>{CSS}</style>

      {/* ── HEADER ── */}
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:32, animation:'fadeUp 0.4s ease' }}>
        <div>
          <p style={{ margin:'0 0 4px', fontSize:12, color:'#94a3b8', fontWeight:600, textTransform:'uppercase', letterSpacing:'0.1em' }}>
            {greeting()}, 👋
          </p>
          <h1 style={{ margin:0, fontSize:28, fontWeight:800, fontFamily:"'Syne',sans-serif", background:'linear-gradient(135deg,#ffffff,#cbd5e1)', WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent' }}>
            {user.name || 'Admin'}
          </h1>
          {/* Date — was #334155 (nearly invisible), now clearly visible */}
          <p style={{ margin:'4px 0 0', fontSize:13, color:'#cbd5e1', fontWeight:500 }}>
            {currentTime.toLocaleDateString('en-IN', { weekday:'long', day:'numeric', month:'long', year:'numeric' })}
            &nbsp;·&nbsp;
            <span style={{ color:'#fb923c', fontWeight:700 }}>{currentTime.toLocaleTimeString('en-IN', { hour:'2-digit', minute:'2-digit', second:'2-digit' })}</span>
          </p>
        </div>

        {/* Today badge */}
        <div style={{ background:'rgba(251,146,60,0.1)', border:'1px solid rgba(251,146,60,0.3)', borderRadius:12, padding:'12px 20px', textAlign:'center' }}>
          <div style={{ fontSize:24, fontWeight:800, fontFamily:"'Syne',sans-serif", color:'#fb923c' }}>{todayEnquiries}</div>
          <div style={{ fontSize:11, color:'#94a3b8', marginTop:2, fontWeight:600 }}>Today's Enquiries</div>
        </div>
      </div>

      {/* ── STAT CARDS ROW 1 ── */}
      <div style={{ display:'grid', gridTemplateColumns:'repeat(3,1fr)', gap:14, marginBottom:14 }}>
        {[
          { label:'Total Enquiries', value:stats.totalEnquiries, icon:'📨', color:'#e2e8f0', bg:'rgba(226,232,240,0.07)', border:'rgba(226,232,240,0.15)', delay:'0s' },
          { label:'Unread',          value:stats.unread,         icon:'🔴', color:'#fb923c', bg:'rgba(251,146,60,0.08)',  border:'rgba(251,146,60,0.2)',  delay:'0.05s' },
          { label:'Replied',         value:stats.replied,        icon:'✅', color:'#4ade80', bg:'rgba(74,222,128,0.08)', border:'rgba(74,222,128,0.2)',  delay:'0.1s' },
        ].map((s) => (
          <div key={s.label} className="stat-card" onClick={() => navigate('/enquiries')}
            style={{ background:s.bg, border:`1px solid ${s.border}`, borderRadius:14, padding:'20px 22px', cursor:'pointer', animation:`fadeUp 0.4s ease ${s.delay} both` }}>
            <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:12 }}>
              <span style={{ fontSize:24 }}>{s.icon}</span>
              {s.label === 'Unread' && stats.unread > 0 && (
                <span className="glow-dot" style={{ width:8, height:8, borderRadius:'50%', background:'#fb923c', display:'block' }}/>
              )}
            </div>
            <div style={{ fontSize:32, fontWeight:800, fontFamily:"'Syne',sans-serif", color:s.color, lineHeight:1 }}>
              <AnimatedNumber value={s.value} />
            </div>
            {/* Label was #475569 (very dark), now #94a3b8 */}
            <div style={{ fontSize:12, color:'#94a3b8', marginTop:6, fontWeight:600 }}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* ── STAT CARDS ROW 2 ── */}
      <div style={{ display:'grid', gridTemplateColumns:'repeat(3,1fr)', gap:14, marginBottom:28 }}>
        {[
          { label:'Categories',    value:stats.totalCategories, icon:'🗂',  color:'#c4b5fd', bg:'rgba(196,181,253,0.08)', border:'rgba(196,181,253,0.2)', delay:'0.15s' },
          { label:'Subcategories', value:stats.totalSubs,       icon:'📁',  color:'#7dd3fc', bg:'rgba(125,211,252,0.08)', border:'rgba(125,211,252,0.2)', delay:'0.2s' },
          { label:'Read',          value:stats.read,            icon:'👁',   color:'#fde047', bg:'rgba(253,224,71,0.08)',  border:'rgba(253,224,71,0.2)',  delay:'0.25s' },
        ].map((s) => (
          <div key={s.label} className="stat-card"
            style={{ background:s.bg, border:`1px solid ${s.border}`, borderRadius:14, padding:'20px 22px', animation:`fadeUp 0.4s ease ${s.delay} both` }}>
            <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:12 }}>
              <span style={{ fontSize:24 }}>{s.icon}</span>
            </div>
            <div style={{ fontSize:32, fontWeight:800, fontFamily:"'Syne',sans-serif", color:s.color, lineHeight:1 }}>
              <AnimatedNumber value={s.value} />
            </div>
            <div style={{ fontSize:12, color:'#94a3b8', marginTop:6, fontWeight:600 }}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* ── MAIN CONTENT ── */}
      <div style={{ display:'grid', gridTemplateColumns:'1fr 280px', gap:20, animation:'fadeUp 0.4s ease 0.3s both' }}>

        {/* Recent Enquiries */}
        <div style={{ background:'rgba(255,255,255,0.02)', border:'1px solid rgba(255,255,255,0.08)', borderRadius:14, overflow:'hidden' }}>
          <div style={{ padding:'16px 20px', borderBottom:'1px solid rgba(255,255,255,0.07)', display:'flex', justifyContent:'space-between', alignItems:'center' }}>
            <h3 style={{ margin:0, fontSize:15, fontWeight:700, fontFamily:"'Syne',sans-serif", color:'#ffffff' }}>Recent Enquiries</h3>
            <button onClick={() => navigate('/enquiries')}
              style={{ background:'rgba(251,146,60,0.1)', border:'1px solid rgba(251,146,60,0.3)', color:'#fb923c', padding:'5px 12px', borderRadius:7, cursor:'pointer', fontSize:11, fontWeight:700 }}>
              View All →
            </button>
          </div>

          {recentEnquiries.length === 0 ? (
            <div style={{ textAlign:'center', padding:40, color:'#94a3b8' }}>
              <div style={{ fontSize:32, marginBottom:8 }}>📭</div>
              <p style={{ margin:0, fontSize:13 }}>No enquiries yet</p>
            </div>
          ) : (
            <table style={{ width:'100%', borderCollapse:'collapse', fontSize:13 }}>
              <thead>
                <tr style={{ borderBottom:'1px solid rgba(255,255,255,0.06)' }}>
                  {['Customer','Product','Status','Date'].map(h => (
                    <th key={h} style={{ padding:'10px 16px', textAlign:'left', color:'#94a3b8', fontSize:10, fontWeight:700, textTransform:'uppercase', letterSpacing:'0.5px' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {recentEnquiries.map((enq, idx) => {
                  const s = STATUS_COLORS[enq.status] || STATUS_COLORS.unread;
                  return (
                    <tr key={enq.id} className="enq-row" onClick={() => navigate('/enquiries')}
                      style={{ borderBottom:'1px solid rgba(255,255,255,0.04)', animationDelay:`${idx*0.05}s` }}>
                      <td style={{ padding:'12px 16px' }}>
                        <div style={{ display:'flex', alignItems:'center', gap:8 }}>
                          <div style={{ width:28, height:28, borderRadius:'50%', background:`linear-gradient(135deg,${s.color}44,${s.color}18)`, border:`1px solid ${s.border}`, display:'flex', alignItems:'center', justifyContent:'center', fontSize:11, fontWeight:700, color:s.color, flexShrink:0 }}>
                            {enq.name?.charAt(0)?.toUpperCase()}
                          </div>
                          <div>
                            {/* Name — unread=white bold, others=light not dark */}
                            <div style={{ fontWeight: enq.status==='unread' ? 700 : 500, color: enq.status==='unread' ? '#ffffff' : '#e2e8f0', fontSize:12 }}>{enq.name}</div>
                            {/* Email — was #334155 (nearly black on dark bg), now visible */}
                            <div style={{ fontSize:10, color:'#94a3b8' }}>{enq.email}</div>
                          </div>
                        </div>
                      </td>
                      {/* Product — was #64748b, now brighter */}
                      <td style={{ padding:'12px 16px', color:'#cbd5e1', fontSize:11, maxWidth:140, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>
                        {enq.productName || '—'}
                      </td>
                      <td style={{ padding:'12px 16px' }}>
                        <span style={{ background:s.bg, color:s.color, border:`1px solid ${s.border}`, padding:'2px 8px', borderRadius:20, fontSize:10, fontWeight:700 }}>
                          {enq.status}
                        </span>
                      </td>
                      <td style={{ padding:'12px 16px' }}>
                        {/* Date — was #334155 and #1e293b (almost invisible), now readable */}
                        <div style={{ color:'#e2e8f0', fontSize:11, fontWeight:500 }}>{formatDate(enq.createdAt)}</div>
                        <div style={{ color:'#94a3b8', fontSize:10, marginTop:1 }}>{formatTime(enq.createdAt)}</div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>

        {/* Right Panel */}
        <div style={{ display:'flex', flexDirection:'column', gap:16 }}>

          {/* Quick Actions */}
          <div style={{ background:'rgba(255,255,255,0.02)', border:'1px solid rgba(255,255,255,0.08)', borderRadius:14, padding:16 }}>
            <h3 style={{ margin:'0 0 14px', fontSize:13, fontWeight:700, fontFamily:"'Syne',sans-serif", color:'#e2e8f0', textTransform:'uppercase', letterSpacing:'0.05em' }}>Quick Actions</h3>
            <div style={{ display:'flex', flexDirection:'column', gap:8 }}>
              {[
                { label:'View Enquiries',    icon:'📧', path:'/enquiries',  color:'#fb923c' },
                { label:'Manage Categories', icon:'🗂',  path:'/categories', color:'#c4b5fd' },
              ].map(a => (
                <button key={a.path} className="nav-btn" onClick={() => navigate(a.path)}
                  style={{ display:'flex', alignItems:'center', gap:10, padding:'10px 12px', background:'rgba(255,255,255,0.04)', border:'1px solid rgba(255,255,255,0.09)', borderRadius:9, cursor:'pointer', textAlign:'left', width:'100%' }}>
                  <span style={{ fontSize:16 }}>{a.icon}</span>
                  {/* Button label — was #94a3b8, now brighter white */}
                  <span style={{ fontSize:12, fontWeight:600, color:'#e2e8f0', flex:1 }}>{a.label}</span>
                  <span style={{ fontSize:12, color:a.color }}>→</span>
                </button>
              ))}
            </div>
          </div>

          {/* Status Breakdown */}
          <div style={{ background:'rgba(255,255,255,0.02)', border:'1px solid rgba(255,255,255,0.08)', borderRadius:14, padding:16 }}>
            <h3 style={{ margin:'0 0 14px', fontSize:13, fontWeight:700, fontFamily:"'Syne',sans-serif", color:'#e2e8f0', textTransform:'uppercase', letterSpacing:'0.05em' }}>Status Breakdown</h3>
            {[
              { label:'Unread',  value:stats.unread,   total:stats.totalEnquiries, color:'#fb923c' },
              { label:'Read',    value:stats.read,     total:stats.totalEnquiries, color:'#fde047' },
              { label:'Replied', value:stats.replied,  total:stats.totalEnquiries, color:'#4ade80' },
            ].map(s => {
              const pct = stats.totalEnquiries ? Math.round((s.value / stats.totalEnquiries) * 100) : 0;
              return (
                <div key={s.label} style={{ marginBottom:12 }}>
                  <div style={{ display:'flex', justifyContent:'space-between', marginBottom:5 }}>
                    {/* Label — was #64748b, now clearly visible */}
                    <span style={{ fontSize:11, color:'#cbd5e1', fontWeight:600 }}>{s.label}</span>
                    <span style={{ fontSize:11, color:s.color, fontWeight:700 }}>{s.value} ({pct}%)</span>
                  </div>
                  <div style={{ height:4, background:'rgba(255,255,255,0.07)', borderRadius:4, overflow:'hidden' }}>
                    <div style={{ height:'100%', width:`${pct}%`, background:s.color, borderRadius:4, transition:'width 1s ease' }}/>
                  </div>
                </div>
              );
            })}
          </div>

          {/* System Status */}
          <div style={{ background:'rgba(255,255,255,0.02)', border:'1px solid rgba(255,255,255,0.08)', borderRadius:14, padding:16 }}>
            <h3 style={{ margin:'0 0 14px', fontSize:13, fontWeight:700, fontFamily:"'Syne',sans-serif", color:'#e2e8f0', textTransform:'uppercase', letterSpacing:'0.05em' }}>System Status</h3>
            {[
              { label:'Backend API',   status:'Online', color:'#4ade80' },
              { label:'Database',      status:'Online', color:'#4ade80' },
              { label:'Email Service', status:'Active', color:'#4ade80' },
            ].map(s => (
              <div key={s.label} style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:10 }}>
                {/* Label — was #64748b, now #cbd5e1 */}
                <span style={{ fontSize:12, color:'#cbd5e1', fontWeight:500 }}>{s.label}</span>
                <span style={{ display:'flex', alignItems:'center', gap:5, fontSize:11, color:s.color, fontWeight:700 }}>
                  <span className="glow-dot" style={{ width:6, height:6, borderRadius:'50%', background:s.color, display:'inline-block' }}/>
                  {s.status}
                </span>
              </div>
            ))}
          </div>

        </div>
      </div>
    </div>
  );
}