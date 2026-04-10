import { useEffect, useState, useCallback, useRef } from "react";
import axios from "axios";

const API = `${import.meta.env.VITE_API_URL || 'http://localhost:5000/api'}/enquiries`;
const getHeaders = () => ({
  Authorization: `Bearer ${localStorage.getItem("token")}`
});

// Global 401 interceptor — clears token and redirects to login automatically
const interceptorId = axios.interceptors.response.use(
  res => res,
  err => {
    if (err.response?.status === 401) {
      localStorage.removeItem("token");
      // Use replace so the back-button doesn't loop
      window.location.replace("/login");
    }
    return Promise.reject(err);
  }
);

const STATUS = {
  unread:  { color: '#fb923c', bg: 'rgba(251,146,60,0.15)',  border: 'rgba(251,146,60,0.4)',  dot: '#fb923c', label: 'Unread' },
  read:    { color: '#fde047', bg: 'rgba(253,224,71,0.15)',  border: 'rgba(253,224,71,0.4)',  dot: '#fde047', label: 'Read' },
  replied: { color: '#4ade80', bg: 'rgba(74,222,128,0.15)', border: 'rgba(74,222,128,0.4)',  dot: '#4ade80', label: 'Replied' },
};

const CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;600;700;800&family=DM+Sans:wght@300;400;500;600&display=swap');
  @keyframes fadeIn { from{opacity:0;transform:translateY(8px)} to{opacity:1;transform:translateY(0)} }
  @keyframes slideIn { from{opacity:0;transform:translateX(20px)} to{opacity:1;transform:translateX(0)} }
  @keyframes pulse { 0%,100%{opacity:1} 50%{opacity:0.4} }
  @keyframes spin { from{transform:rotate(0deg)} to{transform:rotate(360deg)} }
  * { box-sizing: border-box; }
  .enq-row { transition: all 0.2s ease; }
  .enq-row:hover { background: rgba(251,146,60,0.06) !important; }
  .enq-row.selected { background: rgba(251,146,60,0.1) !important; border-left: 3px solid #fb923c !important; }
  .status-select { transition: all 0.2s; }
  .status-select:hover { transform: scale(1.02); }
  .action-btn { transition: all 0.15s; }
  .action-btn:hover { transform: translateY(-1px); filter: brightness(1.1); }
  .detail-panel { animation: slideIn 0.25s ease; }
  .enq-row { animation: fadeIn 0.3s ease both; }
  .stat-card { transition: all 0.2s; cursor: pointer; }
  .stat-card:hover { transform: translateY(-2px); }
  ::-webkit-scrollbar { width: 4px; height: 4px; }
  ::-webkit-scrollbar-track { background: transparent; }
  ::-webkit-scrollbar-thumb { background: #444; border-radius: 4px; }
`;

const formatDate = (d) => new Date(d).toLocaleDateString('en-IN', { day:'2-digit', month:'short', year:'numeric' });
const formatTime = (d) => new Date(d).toLocaleTimeString('en-IN', { hour:'2-digit', minute:'2-digit' });

export default function Enquiries() {
  const [enquiries, setEnquiries] = useState([]);
  const [loading, setLoading]     = useState(true);
  const [selected, setSelected]   = useState(null);
  const [error, setError]         = useState("");
  const [filter, setFilter]       = useState("all");
  const [search, setSearch]       = useState("");
  const [updating, setUpdating]   = useState(null);

  const fetchEnquiries = useCallback(async () => {
    try {
      setLoading(true);
      setError("");
      const res = await axios.get(API, { headers: getHeaders() });
      setEnquiries(res.data.enquiries || []);
    } catch (err) {
      if (err.response?.status !== 401) {
        setError("Failed to load enquiries.");
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchEnquiries(); }, [fetchEnquiries]);

  const updateStatus = async (id, status, e) => {
    if (e) e.stopPropagation();

    // Optimistic update
    const prev = enquiries.find(enq => enq.id === id);
    setUpdating(id);
    setEnquiries(prevList => prevList.map(enq => enq.id === id ? { ...enq, status } : enq));
    if (selected?.id === id) setSelected(p => ({ ...p, status }));

    try {
      await axios.patch(
        `${API}/${id}/status`,
        { status },
        { headers: getHeaders() }   // token re-read fresh here
      );
    } catch (err) {
      // Roll back optimistic update
      if (prev) {
        setEnquiries(prevList => prevList.map(enq => enq.id === id ? { ...enq, status: prev.status } : enq));
        if (selected?.id === id) setSelected(p => ({ ...p, status: prev.status }));
      }
      if (err.response?.status !== 401) {
        setError("Status update failed. Please try again.");
      }
      // 401 is handled by global interceptor → redirects to /login
    } finally {
      setUpdating(null);
    }
  };

  const deleteEnquiry = async (id, e) => {
    if (e) e.stopPropagation();
    if (!confirm("Delete this enquiry?")) return;
    setEnquiries(prev => prev.filter(enq => enq.id !== id));
    if (selected?.id === id) setSelected(null);
    try {
      await axios.delete(`${API}/${id}`, { headers: getHeaders() });
    } catch (err) {
      if (err.response?.status !== 401) fetchEnquiries();
    }
  };

  const handleRowClick = (enq) => {
    setSelected(enq);
    if (enq.status === "unread") updateStatus(enq.id, "read");
  };

  const filtered = enquiries
    .filter(e => filter === "all" || e.status === filter)
    .filter(e =>
      !search ||
      e.name?.toLowerCase().includes(search.toLowerCase()) ||
      e.email?.toLowerCase().includes(search.toLowerCase()) ||
      e.productName?.toLowerCase().includes(search.toLowerCase())
    );

  const counts = {
    all:     enquiries.length,
    unread:  enquiries.filter(e => e.status === "unread").length,
    read:    enquiries.filter(e => e.status === "read").length,
    replied: enquiries.filter(e => e.status === "replied").length,
  };

  return (
    <div style={{ minHeight:'100vh', background:'#0a0a0f', color:'#f1f5f9', fontFamily:"'DM Sans', sans-serif", padding:'28px 24px' }}>
      <style>{CSS}</style>

      {/* ── HEADER ── */}
      <div style={{ marginBottom:28, display:'flex', justifyContent:'space-between', alignItems:'flex-start' }}>
        <div>
          <div style={{ display:'flex', alignItems:'center', gap:10, marginBottom:4 }}>
            <div style={{ width:36, height:36, background:'linear-gradient(135deg,#fb923c,#ea580c)', borderRadius:10, display:'flex', alignItems:'center', justifyContent:'center', fontSize:18 }}>📧</div>
            <h1 style={{ margin:0, fontSize:26, fontWeight:800, fontFamily:"'Syne', sans-serif", background:'linear-gradient(135deg,#fff,#cbd5e1)', WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent' }}>
              Enquiries
            </h1>
          </div>
          <p style={{ margin:0, color:'#e2e8f0', fontSize:13 }}>
            {counts.all} total &nbsp;·&nbsp; <span style={{ color:'#fb923c' }}>{counts.unread} unread</span>
          </p>
        </div>
        <button onClick={fetchEnquiries}
          style={{ background:'rgba(255,255,255,0.07)', border:'1px solid rgba(255,255,255,0.15)', color:'#f1f5f9', padding:'8px 16px', borderRadius:8, cursor:'pointer', fontSize:12, fontWeight:600 }}>
          ↻ Refresh
        </button>
      </div>

      {/* ── STAT CARDS ── */}
      <div style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:12, marginBottom:24 }}>
        {[
          { key:'all',     label:'Total',   icon:'📨', color:'#e2e8f0' },
          { key:'unread',  label:'Unread',  icon:'🔴', color:'#fb923c' },
          { key:'read',    label:'Read',    icon:'👁',  color:'#fde047' },
          { key:'replied', label:'Replied', icon:'✅', color:'#4ade80' },
        ].map(s => (
          <div key={s.key} className="stat-card" onClick={() => setFilter(s.key)}
            style={{ background: filter===s.key ? 'rgba(251,146,60,0.12)' : 'rgba(255,255,255,0.04)', border: filter===s.key ? '1px solid rgba(251,146,60,0.5)' : '1px solid rgba(255,255,255,0.09)', borderRadius:12, padding:'14px 16px' }}>
            <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start' }}>
              <div>
                <div style={{ fontSize:22, fontWeight:800, fontFamily:"'Syne',sans-serif", color: filter===s.key ? '#fb923c' : s.color }}>{counts[s.key]}</div>
                <div style={{ fontSize:11, color:'#cbd5e1', marginTop:2, fontWeight:600 }}>{s.label}</div>
              </div>
              <span style={{ fontSize:20 }}>{s.icon}</span>
            </div>
          </div>
        ))}
      </div>

      {/* ── SEARCH ── */}
      <div style={{ marginBottom:16, position:'relative' }}>
        <span style={{ position:'absolute', left:14, top:'50%', transform:'translateY(-50%)', color:'#94a3b8', fontSize:14 }}>🔍</span>
        <input value={search} onChange={e => setSearch(e.target.value)}
          placeholder="Search by name, email or product..."
          style={{ width:'100%', background:'rgba(255,255,255,0.06)', border:'1px solid rgba(255,255,255,0.12)', borderRadius:10, padding:'10px 14px 10px 38px', color:'#f1f5f9', fontSize:13, outline:'none', boxSizing:'border-box' }}
          onFocus={e => e.target.style.borderColor='rgba(251,146,60,0.6)'}
          onBlur={e => e.target.style.borderColor='rgba(255,255,255,0.12)'}
        />
        {search && <button onClick={() => setSearch('')} style={{ position:'absolute', right:12, top:'50%', transform:'translateY(-50%)', background:'none', border:'none', color:'#94a3b8', cursor:'pointer', fontSize:16 }}>✕</button>}
      </div>

      {error && (
        <div style={{ color:'#fca5a5', marginBottom:16, fontSize:13, background:'rgba(239,68,68,0.1)', border:'1px solid rgba(239,68,68,0.25)', borderRadius:8, padding:'10px 14px', display:'flex', justifyContent:'space-between', alignItems:'center' }}>
          {error}
          <button onClick={() => setError('')} style={{ background:'none', border:'none', color:'#fca5a5', cursor:'pointer', fontSize:16 }}>✕</button>
        </div>
      )}

      {loading ? (
        <div style={{ textAlign:'center', padding:60, color:'#e2e8f0' }}>
          <div style={{ width:36, height:36, border:'3px solid #fb923c', borderTopColor:'transparent', borderRadius:'50%', animation:'spin 0.8s linear infinite', margin:'0 auto 12px' }}/>
          Loading enquiries...
        </div>
      ) : (
        <div style={{ display:'flex', gap:20, alignItems:'flex-start' }}>

          {/* ── TABLE ── */}
          <div style={{ flex:1, background:'rgba(255,255,255,0.03)', border:'1px solid rgba(255,255,255,0.09)', borderRadius:14, overflow:'hidden' }}>
            {filtered.length === 0 ? (
              <div style={{ textAlign:'center', padding:60, color:'#e2e8f0' }}>
                <div style={{ fontSize:40, marginBottom:12 }}>📭</div>
                <p style={{ margin:0, fontWeight:600 }}>No enquiries found</p>
              </div>
            ) : (
              <table style={{ width:'100%', borderCollapse:'collapse', fontSize:13 }}>
                <thead>
                  <tr style={{ borderBottom:'1px solid rgba(255,255,255,0.1)' }}>
                    {['Name','Email','Product','Status','Date','Actions'].map(h => (
                      <th key={h} style={{ padding:'12px 16px', textAlign:'left', color:'#94a3b8', fontWeight:700, fontSize:11, textTransform:'uppercase', letterSpacing:'0.5px' }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((enq, idx) => {
                    const s = STATUS[enq.status];
                    const isSelected = selected?.id === enq.id;
                    return (
                      <tr key={enq.id} className={`enq-row ${isSelected ? 'selected' : ''}`}
                        onClick={() => handleRowClick(enq)}
                        style={{ borderBottom:'1px solid rgba(255,255,255,0.06)', cursor:'pointer', borderLeft: isSelected ? '3px solid #fb923c' : '3px solid transparent', animationDelay:`${idx*0.03}s` }}>

                        {/* Name */}
                        <td style={{ padding:'14px 16px' }}>
                          <div style={{ display:'flex', alignItems:'center', gap:8 }}>
                            <div style={{ width:32, height:32, borderRadius:'50%', background:`linear-gradient(135deg,${s.color}44,${s.color}18)`, border:`1px solid ${s.border}`, display:'flex', alignItems:'center', justifyContent:'center', fontSize:12, fontWeight:700, color:s.color, flexShrink:0 }}>
                              {enq.name?.charAt(0)?.toUpperCase()}
                            </div>
                            {/* Unread = bright white bold, others = light white */}
                            <span style={{ fontWeight: enq.status==='unread' ? 700 : 500, color: enq.status==='unread' ? '#ffffff' : '#f1f5f9' }}>
                              {enq.name}
                            </span>
                          </div>
                        </td>

                        {/* Email — was too dim, now clearly visible */}
                        <td style={{ padding:'14px 16px', color:'#e2e8f0', fontSize:12 }}>{enq.email}</td>

                        {/* Product */}
                        <td style={{ padding:'14px 16px', color:'#cbd5e1', maxWidth:160, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap', fontSize:12 }}>
                          {enq.productName || '—'}
                        </td>

                        {/* Status */}
                        <td style={{ padding:'14px 16px' }}>
                          <span style={{ background:s.bg, color:s.color, border:`1px solid ${s.border}`, padding:'3px 10px', borderRadius:20, fontSize:11, fontWeight:700, display:'inline-flex', alignItems:'center', gap:5 }}>
                            <span style={{ width:5, height:5, borderRadius:'50%', background:s.dot, display:'inline-block', animation: enq.status==='unread' ? 'pulse 1.5s infinite' : 'none' }}/>
                            {s.label}
                          </span>
                        </td>

                        {/* Date */}
                        <td style={{ padding:'14px 16px' }}>
                          <div style={{ color:'#e2e8f0', fontSize:12, fontWeight:500 }}>{formatDate(enq.createdAt)}</div>
                          <div style={{ color:'#94a3b8', fontSize:11, marginTop:1 }}>{formatTime(enq.createdAt)}</div>
                        </td>

                        {/* Actions */}
                        <td style={{ padding:'14px 16px' }} onClick={e => e.stopPropagation()}>
                          <div style={{ display:'flex', alignItems:'center', gap:6 }}>
                            <select value={enq.status}
                              onChange={e => updateStatus(enq.id, e.target.value, e)}
                              disabled={updating === enq.id}
                              className="status-select"
                              style={{ background:'rgba(255,255,255,0.1)', color:'#f1f5f9', border:'1px solid rgba(255,255,255,0.2)', borderRadius:7, padding:'5px 8px', fontSize:11, cursor:'pointer', outline:'none', opacity: updating===enq.id ? 0.5 : 1 }}>
                              <option value="unread" style={{ background:'#1e1e2e', color:'#f1f5f9' }}>Unread</option>
                              <option value="read"   style={{ background:'#1e1e2e', color:'#f1f5f9' }}>Read</option>
                              <option value="replied" style={{ background:'#1e1e2e', color:'#f1f5f9' }}>Replied</option>
                            </select>
                            {updating === enq.id && (
                              <div style={{ width:14, height:14, border:'2px solid #fb923c', borderTopColor:'transparent', borderRadius:'50%', animation:'spin 0.6s linear infinite', flexShrink:0 }}/>
                            )}
                            <button onClick={e => deleteEnquiry(enq.id, e)} className="action-btn"
                              style={{ background:'rgba(239,68,68,0.12)', border:'1px solid rgba(239,68,68,0.3)', color:'#fca5a5', borderRadius:7, width:28, height:28, display:'flex', alignItems:'center', justifyContent:'center', cursor:'pointer', fontSize:13 }}>
                              🗑
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>

          {/* ── DETAIL PANEL ── */}
          {selected && (
            <div className="detail-panel" style={{ width:320, background:'rgba(255,255,255,0.04)', border:'1px solid rgba(255,255,255,0.12)', borderRadius:14, padding:20, flexShrink:0, position:'sticky', top:24 }}>
              <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:20 }}>
                <h3 style={{ margin:0, fontSize:15, fontWeight:700, fontFamily:"'Syne',sans-serif", color:'#ffffff' }}>Detail</h3>
                <button onClick={() => setSelected(null)}
                  style={{ background:'rgba(255,255,255,0.08)', border:'1px solid rgba(255,255,255,0.15)', color:'#e2e8f0', cursor:'pointer', borderRadius:7, width:28, height:28, display:'flex', alignItems:'center', justifyContent:'center', fontSize:14 }}>✕</button>
              </div>

              {/* Avatar */}
              <div style={{ textAlign:'center', marginBottom:20 }}>
                <div style={{ width:56, height:56, borderRadius:'50%', background:'linear-gradient(135deg,#fb923c,#ea580c)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:22, fontWeight:800, color:'white', margin:'0 auto 8px', fontFamily:"'Syne',sans-serif" }}>
                  {selected.name?.charAt(0)?.toUpperCase()}
                </div>
                <p style={{ margin:0, fontWeight:700, fontSize:15, color:'#ffffff' }}>{selected.name}</p>
                <p style={{ margin:'2px 0 0', color:'#e2e8f0', fontSize:12 }}>{selected.email}</p>
              </div>

              {/* Status buttons */}
              <div style={{ marginBottom:16, background:'rgba(255,255,255,0.04)', borderRadius:10, padding:'10px 14px', border:'1px solid rgba(255,255,255,0.1)' }}>
                <div style={{ fontSize:10, color:'#94a3b8', textTransform:'uppercase', letterSpacing:'0.5px', marginBottom:6, fontWeight:700 }}>Update Status</div>
                <div style={{ display:'flex', gap:6 }}>
                  {['unread','read','replied'].map(st => {
                    const s = STATUS[st];
                    const isActive = selected.status === st;
                    return (
                      <button key={st} onClick={() => updateStatus(selected.id, st)}
                        disabled={updating === selected.id}
                        style={{ flex:1, padding:'6px 4px', borderRadius:7, border:`1px solid ${isActive ? s.border : 'rgba(255,255,255,0.15)'}`, background: isActive ? s.bg : 'rgba(255,255,255,0.05)', color: isActive ? s.color : '#e2e8f0', fontSize:10, fontWeight:700, cursor:'pointer', transition:'all 0.15s' }}>
                        {s.label}
                      </button>
                    );
                  })}
                </div>
                {updating === selected.id && (
                  <div style={{ textAlign:'center', marginTop:6, fontSize:11, color:'#94a3b8' }}>Updating…</div>
                )}
              </div>

              {/* Fields */}
              {[
                { label:'Phone',   value: selected.phone },
                { label:'Company', value: selected.company || '—' },
              ].map(({ label, value }) => (
                <div key={label} style={{ marginBottom:12 }}>
                  <div style={{ fontSize:10, color:'#94a3b8', textTransform:'uppercase', letterSpacing:'0.5px', marginBottom:3, fontWeight:700 }}>{label}</div>
                  <div style={{ color:'#f1f5f9', fontSize:13 }}>{value}</div>
                </div>
              ))}

              {/* Product */}
              {selected.productName && (
                <div style={{ marginBottom:12, background:'rgba(251,146,60,0.08)', border:'1px solid rgba(251,146,60,0.25)', borderRadius:10, padding:'10px 12px' }}>
                  <div style={{ fontSize:10, color:'#94a3b8', textTransform:'uppercase', letterSpacing:'0.5px', marginBottom:4, fontWeight:700 }}>Product</div>
                  <div style={{ color:'#fdba74', fontSize:13, fontWeight:600 }}>{selected.productName}</div>
                  {selected.productModel && <div style={{ color:'#e2e8f0', fontSize:11, marginTop:2 }}>Model: {selected.productModel}</div>}
                </div>
              )}

              {/* Message */}
              {selected.message && (
                <div style={{ marginBottom:16 }}>
                  <div style={{ fontSize:10, color:'#94a3b8', textTransform:'uppercase', letterSpacing:'0.5px', marginBottom:4, fontWeight:700 }}>Message</div>
                  <div style={{ color:'#f1f5f9', fontSize:13, lineHeight:1.7, whiteSpace:'pre-wrap', background:'rgba(255,255,255,0.04)', borderRadius:8, padding:'10px 12px', border:'1px solid rgba(255,255,255,0.09)' }}>{selected.message}</div>
                </div>
              )}

              {/* Date */}
              <div style={{ marginBottom:20, color:'#e2e8f0', fontSize:12 }}>
                📅 {formatDate(selected.createdAt)} at {formatTime(selected.createdAt)}
              </div>

              {/* Actions */}
              <div style={{ display:'flex', gap:8 }}>
                <a href={`mailto:${selected.email}`} className="action-btn"
                  style={{ flex:1, background:'linear-gradient(135deg,#fb923c,#ea580c)', color:'white', padding:'10px 0', borderRadius:9, textAlign:'center', textDecoration:'none', fontWeight:700, fontSize:13, display:'flex', alignItems:'center', justifyContent:'center', gap:6, boxShadow:'0 4px 14px rgba(251,146,60,0.4)' }}>
                  ✉ Reply
                </a>
                <button onClick={e => deleteEnquiry(selected.id, e)} className="action-btn"
                  style={{ background:'rgba(239,68,68,0.12)', color:'#fca5a5', border:'1px solid rgba(239,68,68,0.3)', padding:'10px 14px', borderRadius:9, cursor:'pointer', fontSize:13, fontWeight:700 }}>
                  🗑
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}