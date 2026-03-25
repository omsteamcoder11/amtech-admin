import { useEffect, useState, useCallback } from "react";
import axios from "axios";

// ✅
const API = `${import.meta.env.VITE_API_URL || 'http://localhost:5000/api'}/enquiries`;
// ── FIX: get token fresh every time ──────────────────────────────────────────
const getHeaders = () => ({
  Authorization: `Bearer ${localStorage.getItem("token")}`
});

const STATUS = {
  unread:  { color: '#f97316', bg: 'rgba(249,115,22,0.12)', border: 'rgba(249,115,22,0.3)', dot: '#f97316', label: 'Unread' },
  read:    { color: '#eab308', bg: 'rgba(234,179,8,0.12)',  border: 'rgba(234,179,8,0.3)',  dot: '#eab308', label: 'Read' },
  replied: { color: '#22c55e', bg: 'rgba(34,197,94,0.12)', border: 'rgba(34,197,94,0.3)',  dot: '#22c55e', label: 'Replied' },
};

const CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;600;700;800&family=DM+Sans:wght@300;400;500;600&display=swap');
  @keyframes fadeIn { from{opacity:0;transform:translateY(8px)} to{opacity:1;transform:translateY(0)} }
  @keyframes slideIn { from{opacity:0;transform:translateX(20px)} to{opacity:1;transform:translateX(0)} }
  @keyframes pulse { 0%,100%{opacity:1} 50%{opacity:0.4} }
  @keyframes spin { from{transform:rotate(0deg)} to{transform:rotate(360deg)} }
  * { box-sizing: border-box; }
  .enq-row { transition: all 0.2s ease; }
  .enq-row:hover { background: rgba(249,115,22,0.04) !important; }
  .enq-row.selected { background: rgba(249,115,22,0.08) !important; border-left: 3px solid #f97316 !important; }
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
  ::-webkit-scrollbar-thumb { background: #333; border-radius: 4px; }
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
      const res = await axios.get(API, { headers: getHeaders() });
      setEnquiries(res.data.enquiries || []);
    } catch {
      setError("Failed to load enquiries.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchEnquiries(); }, [fetchEnquiries]);

  // ── STATUS UPDATE — optimistic UI + fresh token ───────────────────────────
  const updateStatus = async (id, status, e) => {
    if (e) e.stopPropagation();
    setUpdating(id);

    // Update UI immediately
    setEnquiries(prev => prev.map(enq => enq.id === id ? { ...enq, status } : enq));
    if (selected?.id === id) setSelected(prev => ({ ...prev, status }));

    try {
      await axios.patch(`${API}/${id}/status`, { status }, { headers: getHeaders() });
    } catch (err) {
      console.error('Status update failed:', err.response?.status, err.response?.data);
      // Revert on failure
      fetchEnquiries();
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
    } catch {
      fetchEnquiries();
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
    <div style={{ minHeight:'100vh', background:'#0a0a0f', color:'#e2e8f0', fontFamily:"'DM Sans', sans-serif", padding:'28px 24px' }}>
      <style>{CSS}</style>

      {/* ── HEADER ── */}
      <div style={{ marginBottom:28, display:'flex', justifyContent:'space-between', alignItems:'flex-start' }}>
        <div>
          <div style={{ display:'flex', alignItems:'center', gap:10, marginBottom:4 }}>
            <div style={{ width:36, height:36, background:'linear-gradient(135deg,#f97316,#ea580c)', borderRadius:10, display:'flex', alignItems:'center', justifyContent:'center', fontSize:18 }}>📧</div>
            <h1 style={{ margin:0, fontSize:26, fontWeight:800, fontFamily:"'Syne', sans-serif", background:'linear-gradient(135deg,#fff,#94a3b8)', WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent' }}>
              Enquiries
            </h1>
          </div>
          <p style={{ margin:0, color:'#475569', fontSize:13 }}>
            {counts.all} total &nbsp;·&nbsp; <span style={{ color:'#f97316' }}>{counts.unread} unread</span>
          </p>
        </div>
        <button onClick={fetchEnquiries}
          style={{ background:'rgba(255,255,255,0.05)', border:'1px solid rgba(255,255,255,0.1)', color:'#94a3b8', padding:'8px 16px', borderRadius:8, cursor:'pointer', fontSize:12, fontWeight:600 }}>
          ↻ Refresh
        </button>
      </div>

      {/* ── STAT CARDS ── */}
      <div style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:12, marginBottom:24 }}>
        {[
          { key:'all',     label:'Total',   icon:'📨', color:'#94a3b8' },
          { key:'unread',  label:'Unread',  icon:'🔴', color:'#f97316' },
          { key:'read',    label:'Read',    icon:'👁',  color:'#eab308' },
          { key:'replied', label:'Replied', icon:'✅', color:'#22c55e' },
        ].map(s => (
          <div key={s.key} className="stat-card" onClick={() => setFilter(s.key)}
            style={{ background: filter===s.key ? 'rgba(249,115,22,0.1)' : 'rgba(255,255,255,0.03)', border: filter===s.key ? '1px solid rgba(249,115,22,0.4)' : '1px solid rgba(255,255,255,0.06)', borderRadius:12, padding:'14px 16px' }}>
            <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start' }}>
              <div>
                <div style={{ fontSize:22, fontWeight:800, fontFamily:"'Syne',sans-serif", color: filter===s.key ? '#f97316' : s.color }}>{counts[s.key]}</div>
                <div style={{ fontSize:11, color:'#475569', marginTop:2, fontWeight:500 }}>{s.label}</div>
              </div>
              <span style={{ fontSize:20 }}>{s.icon}</span>
            </div>
          </div>
        ))}
      </div>

      {/* ── SEARCH ── */}
      <div style={{ marginBottom:16, position:'relative' }}>
        <span style={{ position:'absolute', left:14, top:'50%', transform:'translateY(-50%)', color:'#475569', fontSize:14 }}>🔍</span>
        <input value={search} onChange={e => setSearch(e.target.value)}
          placeholder="Search by name, email or product..."
          style={{ width:'100%', background:'rgba(255,255,255,0.04)', border:'1px solid rgba(255,255,255,0.08)', borderRadius:10, padding:'10px 14px 10px 38px', color:'#e2e8f0', fontSize:13, outline:'none', boxSizing:'border-box' }}
          onFocus={e => e.target.style.borderColor='rgba(249,115,22,0.5)'}
          onBlur={e => e.target.style.borderColor='rgba(255,255,255,0.08)'}
        />
        {search && <button onClick={() => setSearch('')} style={{ position:'absolute', right:12, top:'50%', transform:'translateY(-50%)', background:'none', border:'none', color:'#475569', cursor:'pointer', fontSize:16 }}>✕</button>}
      </div>

      {error && <div style={{ color:'#f87171', marginBottom:16, fontSize:13 }}>{error}</div>}

      {loading ? (
        <div style={{ textAlign:'center', padding:60, color:'#475569' }}>
          <div style={{ width:36, height:36, border:'3px solid #f97316', borderTopColor:'transparent', borderRadius:'50%', animation:'spin 0.8s linear infinite', margin:'0 auto 12px' }}/>
          Loading enquiries...
        </div>
      ) : (
        <div style={{ display:'flex', gap:20, alignItems:'flex-start' }}>

          {/* ── TABLE ── */}
          <div style={{ flex:1, background:'rgba(255,255,255,0.02)', border:'1px solid rgba(255,255,255,0.06)', borderRadius:14, overflow:'hidden' }}>
            {filtered.length === 0 ? (
              <div style={{ textAlign:'center', padding:60, color:'#475569' }}>
                <div style={{ fontSize:40, marginBottom:12 }}>📭</div>
                <p style={{ margin:0, fontWeight:600 }}>No enquiries found</p>
              </div>
            ) : (
              <table style={{ width:'100%', borderCollapse:'collapse', fontSize:13 }}>
                <thead>
                  <tr style={{ borderBottom:'1px solid rgba(255,255,255,0.06)' }}>
                    {['Name','Email','Product','Status','Date','Actions'].map(h => (
                      <th key={h} style={{ padding:'12px 16px', textAlign:'left', color:'#475569', fontWeight:600, fontSize:11, textTransform:'uppercase', letterSpacing:'0.5px' }}>{h}</th>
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
                        style={{ borderBottom:'1px solid rgba(255,255,255,0.04)', cursor:'pointer', borderLeft: isSelected ? '3px solid #f97316' : '3px solid transparent', animationDelay:`${idx*0.03}s` }}>
                        <td style={{ padding:'14px 16px' }}>
                          <div style={{ display:'flex', alignItems:'center', gap:8 }}>
                            <div style={{ width:32, height:32, borderRadius:'50%', background:`linear-gradient(135deg,${s.color}33,${s.color}11)`, border:`1px solid ${s.border}`, display:'flex', alignItems:'center', justifyContent:'center', fontSize:12, fontWeight:700, color:s.color, flexShrink:0 }}>
                              {enq.name?.charAt(0)?.toUpperCase()}
                            </div>
                            <span style={{ fontWeight: enq.status==='unread' ? 700 : 400, color: enq.status==='unread' ? '#fff' : '#94a3b8' }}>{enq.name}</span>
                          </div>
                        </td>
                        <td style={{ padding:'14px 16px', color:'#64748b', fontSize:12 }}>{enq.email}</td>
                        <td style={{ padding:'14px 16px', color:'#94a3b8', maxWidth:160, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap', fontSize:12 }}>{enq.productName || '—'}</td>
                        <td style={{ padding:'14px 16px' }}>
                          <span style={{ background:s.bg, color:s.color, border:`1px solid ${s.border}`, padding:'3px 10px', borderRadius:20, fontSize:11, fontWeight:600, display:'inline-flex', alignItems:'center', gap:5 }}>
                            <span style={{ width:5, height:5, borderRadius:'50%', background:s.dot, display:'inline-block', animation: enq.status==='unread' ? 'pulse 1.5s infinite' : 'none' }}/>
                            {s.label}
                          </span>
                        </td>
                        <td style={{ padding:'14px 16px', color:'#475569', fontSize:11 }}>
                          <div>{formatDate(enq.createdAt)}</div>
                          <div style={{ color:'#334155', marginTop:1 }}>{formatTime(enq.createdAt)}</div>
                        </td>
                        <td style={{ padding:'14px 16px' }} onClick={e => e.stopPropagation()}>
                          <div style={{ display:'flex', alignItems:'center', gap:6 }}>
                            <select value={enq.status}
                              onChange={e => updateStatus(enq.id, e.target.value, e)}
                              disabled={updating === enq.id}
                              className="status-select"
                              style={{ background:'rgba(255,255,255,0.06)', color:'#e2e8f0', border:'1px solid rgba(255,255,255,0.1)', borderRadius:7, padding:'5px 8px', fontSize:11, cursor:'pointer', outline:'none', opacity: updating===enq.id ? 0.5 : 1 }}>
                              <option value="unread">Unread</option>
                              <option value="read">Read</option>
                              <option value="replied">Replied</option>
                            </select>
                            <button onClick={e => deleteEnquiry(enq.id, e)} className="action-btn"
                              style={{ background:'rgba(239,68,68,0.1)', border:'1px solid rgba(239,68,68,0.2)', color:'#f87171', borderRadius:7, width:28, height:28, display:'flex', alignItems:'center', justifyContent:'center', cursor:'pointer', fontSize:13 }}>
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
            <div className="detail-panel" style={{ width:320, background:'rgba(255,255,255,0.03)', border:'1px solid rgba(255,255,255,0.08)', borderRadius:14, padding:20, flexShrink:0, position:'sticky', top:24 }}>
              <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:20 }}>
                <h3 style={{ margin:0, fontSize:15, fontWeight:700, fontFamily:"'Syne',sans-serif" }}>Detail</h3>
                <button onClick={() => setSelected(null)}
                  style={{ background:'rgba(255,255,255,0.06)', border:'1px solid rgba(255,255,255,0.1)', color:'#94a3b8', cursor:'pointer', borderRadius:7, width:28, height:28, display:'flex', alignItems:'center', justifyContent:'center', fontSize:14 }}>✕</button>
              </div>

              {/* Avatar */}
              <div style={{ textAlign:'center', marginBottom:20 }}>
                <div style={{ width:56, height:56, borderRadius:'50%', background:'linear-gradient(135deg,#f97316,#ea580c)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:22, fontWeight:800, color:'white', margin:'0 auto 8px', fontFamily:"'Syne',sans-serif" }}>
                  {selected.name?.charAt(0)?.toUpperCase()}
                </div>
                <p style={{ margin:0, fontWeight:700, fontSize:15 }}>{selected.name}</p>
                <p style={{ margin:'2px 0 0', color:'#475569', fontSize:12 }}>{selected.email}</p>
              </div>

              {/* Status buttons */}
              <div style={{ marginBottom:16, background:'rgba(255,255,255,0.03)', borderRadius:10, padding:'10px 14px', border:'1px solid rgba(255,255,255,0.06)' }}>
                <div style={{ fontSize:10, color:'#475569', textTransform:'uppercase', letterSpacing:'0.5px', marginBottom:6, fontWeight:600 }}>Update Status</div>
                <div style={{ display:'flex', gap:6 }}>
                  {['unread','read','replied'].map(st => {
                    const s = STATUS[st];
                    return (
                      <button key={st} onClick={() => updateStatus(selected.id, st)}
                        disabled={updating === selected.id}
                        style={{ flex:1, padding:'6px 4px', borderRadius:7, border:`1px solid ${selected.status===st ? s.border : 'rgba(255,255,255,0.08)'}`, background: selected.status===st ? s.bg : 'transparent', color: selected.status===st ? s.color : '#475569', fontSize:10, fontWeight:700, cursor:'pointer', transition:'all 0.15s' }}>
                        {s.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Fields */}
              {[
                { label:'Phone',   value: selected.phone },
                { label:'Company', value: selected.company || '—' },
              ].map(({ label, value }) => (
                <div key={label} style={{ marginBottom:12 }}>
                  <div style={{ fontSize:10, color:'#334155', textTransform:'uppercase', letterSpacing:'0.5px', marginBottom:3, fontWeight:600 }}>{label}</div>
                  <div style={{ color:'#94a3b8', fontSize:13 }}>{value}</div>
                </div>
              ))}

              {/* Product */}
              {selected.productName && (
                <div style={{ marginBottom:12, background:'rgba(249,115,22,0.06)', border:'1px solid rgba(249,115,22,0.15)', borderRadius:10, padding:'10px 12px' }}>
                  <div style={{ fontSize:10, color:'#475569', textTransform:'uppercase', letterSpacing:'0.5px', marginBottom:4, fontWeight:600 }}>Product</div>
                  <div style={{ color:'#fdba74', fontSize:13, fontWeight:600 }}>{selected.productName}</div>
                  {selected.productModel && <div style={{ color:'#64748b', fontSize:11, marginTop:2 }}>Model: {selected.productModel}</div>}
                </div>
              )}

              {/* Message */}
              {selected.message && (
                <div style={{ marginBottom:16 }}>
                  <div style={{ fontSize:10, color:'#334155', textTransform:'uppercase', letterSpacing:'0.5px', marginBottom:4, fontWeight:600 }}>Message</div>
                  <div style={{ color:'#94a3b8', fontSize:13, lineHeight:1.7, whiteSpace:'pre-wrap', background:'rgba(255,255,255,0.02)', borderRadius:8, padding:'10px 12px', border:'1px solid rgba(255,255,255,0.05)' }}>{selected.message}</div>
                </div>
              )}

              {/* Date */}
              <div style={{ marginBottom:20, color:'#334155', fontSize:12 }}>
                📅 {formatDate(selected.createdAt)} at {formatTime(selected.createdAt)}
              </div>

              {/* Actions */}
              <div style={{ display:'flex', gap:8 }}>
                <a href={`mailto:${selected.email}`} className="action-btn"
                  style={{ flex:1, background:'linear-gradient(135deg,#f97316,#ea580c)', color:'white', padding:'10px 0', borderRadius:9, textAlign:'center', textDecoration:'none', fontWeight:700, fontSize:13, display:'flex', alignItems:'center', justifyContent:'center', gap:6, boxShadow:'0 4px 14px rgba(249,115,22,0.35)' }}>
                  ✉ Reply
                </a>
                <button onClick={e => deleteEnquiry(selected.id, e)} className="action-btn"
                  style={{ background:'rgba(239,68,68,0.1)', color:'#f87171', border:'1px solid rgba(239,68,68,0.2)', padding:'10px 14px', borderRadius:9, cursor:'pointer', fontSize:13, fontWeight:700 }}>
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