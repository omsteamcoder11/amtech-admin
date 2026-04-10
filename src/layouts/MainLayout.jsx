import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { useState, useEffect } from 'react'

const getLinks = (unreadCount) => [
  { to: '/', label: 'Dashboard', icon: '⬡', exact: true },
  { to: '/category', label: 'Category', icon: '🗂' },
  { to: '/products', label: 'Products', icon: '⬛' },
  { to: '/enquiries', label: 'Enquiries', icon: '✦', badge: unreadCount || null },
]

export default function MainLayout() {
  const location = useLocation()
  const navigate = useNavigate()
  const [collapsed, setCollapsed] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [unreadCount, setUnreadCount] = useState(0)
  const user = JSON.parse(localStorage.getItem('user') || '{}')

  const links = getLinks(unreadCount)

  const isActive = (link) =>
    link.exact ? location.pathname === link.to : location.pathname.startsWith(link.to)

  const currentPage = links.find(l => isActive(l))

  useEffect(() => {
    const fetchUnread = async () => {
      try {
        const res = await fetch('http://localhost:5000/api/enquiries', {
          headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
        });
        const data = await res.json();
        const unread = (data.enquiries || []).filter(e => e.status === 'unread').length;
        setUnreadCount(unread);
      } catch {}
    };
    fetchUnread();
    const interval = setInterval(fetchUnread, 30000);
    return () => clearInterval(interval);
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    navigate('/login')
  }

  const toggleSidebar = () => {
    if (window.innerWidth <= 768) setMobileOpen(o => !o)
    else setCollapsed(c => !c)
  }

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800;900&family=JetBrains+Mono:wght@400;500&display=swap');

        *, *::before, *::after { margin:0; padding:0; box-sizing:border-box; }

        :root {
          --gold:#f59e0b; --gold2:#fbbf24; --gold3:#d97706;
          --gold-glow:rgba(245,158,11,0.2);
          --bg:#05080f; --bg2:#08101f;
          --side:#060b16;
          --card:#0e1628;
          --border:rgba(255,255,255,0.055);
          --border2:rgba(255,255,255,0.09);
          --text:#eef2ff; --text2:#8899bb; --text3:#3d4f6b;
          --green:#22d3a5; --red:#f43f5e; --blue:#818cf8;
          --sw:256px; --sc:68px; --th:62px;
          --ease:cubic-bezier(.4,0,.2,1);
        }

        html,body,#root { height:100%; background:var(--bg); overflow:hidden; }

        .L { display:flex; height:100vh; width:100vw; overflow:hidden; background:var(--bg); font-family:'Outfit',sans-serif; color:var(--text); }

        /* ══ SIDEBAR ══ */
        .S {
          width:var(--sw); min-width:var(--sw); flex-shrink:0;
          height:100vh; background:var(--side);
          border-right:1px solid var(--border);
          display:flex; flex-direction:column;
          transition:width .32s var(--ease), min-width .32s var(--ease);
          position:relative; overflow:hidden; z-index:100;
        }
        .S.col { width:var(--sc); min-width:var(--sc); }

        .S::before {
          content:''; position:absolute; inset:0; pointer-events:none;
          background:
            radial-gradient(ellipse at 30% 15%, rgba(245,158,11,.07) 0%, transparent 55%),
            radial-gradient(ellipse at 70% 85%, rgba(99,102,241,.04) 0%, transparent 55%);
        }
        .S::after {
          content:''; position:absolute; top:0; left:0; right:0; height:180px;
          background-image: linear-gradient(rgba(245,158,11,.025) 1px, transparent 1px),
            linear-gradient(90deg, rgba(245,158,11,.025) 1px, transparent 1px);
          background-size:20px 20px;
          mask-image:linear-gradient(to bottom,black,transparent);
          pointer-events:none;
        }

        /* Brand */
        .SB {
          padding:18px 14px; border-bottom:1px solid var(--border);
          display:flex; align-items:center; gap:11px; min-height:70px; position:relative;
        }
        .SB-logo {
          width:38px; height:38px; min-width:38px; border-radius:11px;
          background:linear-gradient(135deg,var(--gold),var(--gold3));
          display:flex; align-items:center; justify-content:center;
          font-size:19px; flex-shrink:0;
          box-shadow:0 0 20px rgba(245,158,11,.3), inset 0 1px 0 rgba(255,255,255,.2);
          transition:transform .2s;
        }
        .SB-logo:hover { transform:rotate(-6deg) scale(1.08); }
        .SB-info { overflow:hidden; white-space:nowrap; transition:opacity .28s var(--ease); }
        .S.col .SB-info { opacity:0; pointer-events:none; }
        .SB-name { font-size:15px; font-weight:800; color:var(--text); letter-spacing:.06em; text-transform:uppercase; }
        .SB-tag { font-size:9px; color:var(--gold); letter-spacing:.18em; text-transform:uppercase; font-weight:600; opacity:.75; margin-top:1px; }

        /* Nav */
        .SN { flex:1; padding:14px 8px; display:flex; flex-direction:column; gap:2px; overflow-y:auto; scrollbar-width:none; }
        .SN::-webkit-scrollbar { display:none; }
        .SN-lbl {
          font-size:9px; font-weight:700; color:var(--text3); letter-spacing:.2em;
          text-transform:uppercase; padding:0 12px; margin:6px 0 4px;
          transition:opacity .28s var(--ease);
        }
        .S.col .SN-lbl { opacity:0; }

        /* ✅ FIX: color changed from var(--text2) to var(--text), weight 500→600 */
        .NI {
          display:flex; align-items:center; gap:12px;
          padding:10px 13px; border-radius:10px;
          text-decoration:none; color:var(--text);
          font-size:13.5px; font-weight:600;
          transition:all .18s ease;
          position:relative; overflow:hidden; white-space:nowrap;
        }
        .NI::before {
          content:''; position:absolute; inset:0; border-radius:10px;
          background:linear-gradient(90deg, rgba(245,158,11,.1), transparent);
          opacity:0; transition:opacity .18s;
        }
        .NI:hover { color:var(--text); transform:translateX(2px); }
        .NI:hover::before { opacity:.6; }
        .NI.on { color:var(--gold); background:rgba(245,158,11,.1); }
        .NI.on::before { opacity:1; }
        .NI.on::after {
          content:''; position:absolute; left:0; top:22%; bottom:22%;
          width:3px; background:linear-gradient(var(--gold2),var(--gold3));
          border-radius:0 3px 3px 0; box-shadow:0 0 8px var(--gold);
        }
        .NI-ico { font-size:17px; width:20px; min-width:20px; text-align:center; transition:transform .18s; }
        .NI:hover .NI-ico { transform:scale(1.18); }
        .NI.on .NI-ico { filter:drop-shadow(0 0 5px var(--gold)); }
        .NI-txt { flex:1; transition:opacity .28s var(--ease); }
        .S.col .NI-txt { opacity:0; }
        .NI-bdg {
          background:var(--gold); color:#000; font-size:9.5px; font-weight:800;
          padding:2px 7px; border-radius:20px; flex-shrink:0;
          transition:opacity .28s var(--ease);
          animation:bdgPulse 2s ease-in-out infinite;
        }
        @keyframes bdgPulse { 0%,100%{box-shadow:0 0 0 0 rgba(245,158,11,0.4)} 50%{box-shadow:0 0 0 4px rgba(245,158,11,0)} }
        .S.col .NI-bdg { opacity:0; }

        /* Footer */
        .SF { padding:10px 8px; border-top:1px solid var(--border); }
        .UC {
          display:flex; align-items:center; gap:9px;
          padding:9px 11px; border-radius:11px;
          background:rgba(255,255,255,.03); border:1px solid var(--border2);
          margin-bottom:7px; cursor:default; overflow:hidden;
          transition:all .2s;
        }
        .UC:hover { background:rgba(255,255,255,.05); border-color:rgba(245,158,11,.2); }
        .UC-av {
          width:32px; height:32px; min-width:32px; border-radius:9px;
          background:linear-gradient(135deg,var(--gold),var(--gold3));
          display:flex; align-items:center; justify-content:center;
          font-size:13px; font-weight:800; color:#000;
          box-shadow:0 0 16px rgba(245,158,11,.25);
        }
        .UC-inf { overflow:hidden; white-space:nowrap; flex:1; transition:opacity .28s var(--ease); }
        .S.col .UC-inf { opacity:0; width:0; }
        .UC-name { font-size:12.5px; font-weight:600; color:var(--text); }
        .UC-role { font-size:9.5px; color:var(--gold); text-transform:uppercase; letter-spacing:.1em; font-weight:600; }
        .UC-dot {
          width:7px; height:7px; border-radius:50%; min-width:7px;
          background:var(--green); box-shadow:0 0 6px var(--green);
          animation:brt 2.4s infinite;
        }
        @keyframes brt { 0%,100%{opacity:1;transform:scale(1)} 50%{opacity:.6;transform:scale(1.4)} }

        .LO-btn {
          width:100%; padding:8px 12px;
          background:rgba(244,63,94,.07); border:1px solid rgba(244,63,94,.14);
          border-radius:9px; color:#fb7185; font-size:12px; font-weight:600;
          cursor:pointer; transition:all .2s; display:flex;
          align-items:center; justify-content:center; gap:6px;
          font-family:'Outfit',sans-serif; white-space:nowrap; overflow:hidden;
        }
        .S.col .LO-btn .lo-txt { display:none; }
        .LO-btn:hover { background:rgba(244,63,94,.14); transform:translateY(-1px); box-shadow:0 4px 16px rgba(244,63,94,.15); }

        /* ══ MAIN ══ */
        .M { flex:1; min-width:0; display:flex; flex-direction:column; overflow:hidden; background:var(--bg); }

        /* Topbar */
        .TB {
          height:var(--th); min-height:var(--th);
          background:rgba(5,8,15,.92); border-bottom:1px solid var(--border);
          display:flex; align-items:center; padding:0 20px; gap:14px;
          backdrop-filter:blur(24px); z-index:50; position:relative;
        }
        .TB::after {
          content:''; position:absolute; bottom:-1px; left:0; right:0; height:1px;
          background:linear-gradient(90deg, transparent, rgba(245,158,11,.15), transparent);
        }

        /* Hamburger */
        .HB {
          width:36px; height:36px; border-radius:9px;
          border:1px solid var(--border2); background:rgba(255,255,255,.04);
          display:flex; flex-direction:column; align-items:center; justify-content:center;
          gap:4.5px; cursor:pointer; transition:all .2s; flex-shrink:0;
        }
        .HB:hover { background:rgba(245,158,11,.1); border-color:rgba(245,158,11,.3); }
        .HL { width:15px; height:1.5px; background:var(--text2); border-radius:2px; transition:all .3s; }
        .HB:hover .HL { background:var(--gold); }
        .HB.x .HL:nth-child(1) { transform:translateY(6px) rotate(45deg); }
        .HB.x .HL:nth-child(2) { opacity:0; transform:scaleX(0); }
        .HB.x .HL:nth-child(3) { transform:translateY(-6px) rotate(-45deg); }

        .TB-div { width:1px; height:24px; background:var(--border2); }

        /* Breadcrumb */
        .BC { display:flex; align-items:center; gap:7px; }
        .BC-h { font-size:12px; color:var(--text3); text-decoration:none; transition:color .2s; }
        .BC-h:hover { color:var(--text2); }
        .BC-s { font-size:11px; color:var(--text3); }
        .BC-c { font-size:13.5px; font-weight:600; color:var(--text); }

        .TB-sp { flex:1; }

        /* Search */
        .TB-srch {
          display:flex; align-items:center; gap:8px;
          background:rgba(255,255,255,.04); border:1px solid var(--border2);
          border-radius:9px; padding:7px 13px;
          transition:all .25s; width:200px;
        }
        .TB-srch:focus-within { border-color:rgba(245,158,11,.3); background:rgba(245,158,11,.03); width:260px; }
        .TB-srch input { background:none; border:none; outline:none; color:var(--text); font-size:12.5px; width:100%; font-family:'Outfit',sans-serif; }
        .TB-srch input::placeholder { color:var(--text3); }

        /* View Website button */
        .VW-btn {
          display:flex; align-items:center; gap:6px;
          padding:7px 14px; border-radius:9px;
          background:linear-gradient(135deg,#f59e0b,#d97706);
          color:#000; font-weight:700; font-size:12px;
          text-decoration:none; white-space:nowrap;
          box-shadow:0 4px 14px rgba(245,158,11,0.3);
          transition:all .2s; border:none; cursor:pointer;
          font-family:'Outfit',sans-serif;
        }
        .VW-btn:hover { transform:translateY(-1px); box-shadow:0 6px 20px rgba(245,158,11,0.4); }

        /* Action buttons */
        .TB-acts { display:flex; align-items:center; gap:7px; }
        .IB {
          width:36px; height:36px; border-radius:9px;
          border:1px solid var(--border2); background:rgba(255,255,255,.04);
          display:flex; align-items:center; justify-content:center;
          cursor:pointer; font-size:15px; transition:all .2s;
          color:var(--text2); position:relative;
        }
        .IB:hover { background:rgba(245,158,11,.1); border-color:rgba(245,158,11,.25); color:var(--gold); transform:scale(1.05); }
        .IB-dot {
          position:absolute; top:7px; right:7px;
          width:6px; height:6px; border-radius:50%;
          background:var(--red); border:1.5px solid var(--bg);
          box-shadow:0 0 5px var(--red);
        }

        .ST-chip {
          display:flex; align-items:center; gap:5px;
          padding:4px 10px; border-radius:20px;
          background:rgba(34,211,165,.08); border:1px solid rgba(34,211,165,.15);
          font-size:10.5px; font-weight:600; color:var(--green); letter-spacing:.04em;
        }
        .ST-dot {
          width:6px; height:6px; border-radius:50%;
          background:var(--green); box-shadow:0 0 5px var(--green);
          animation:brt 2.4s infinite;
        }

        .DT-chip {
          font-size:11.5px; color:var(--text3); padding:4px 10px;
          background:rgba(255,255,255,.03); border:1px solid var(--border);
          border-radius:20px; font-family:'JetBrains Mono',monospace;
        }

        .TB-av {
          width:36px; height:36px; border-radius:9px;
          background:linear-gradient(135deg,var(--gold),var(--gold3));
          display:flex; align-items:center; justify-content:center;
          font-size:13px; font-weight:800; color:#000; cursor:pointer;
          border:2px solid transparent; transition:all .2s;
          box-shadow:0 0 16px rgba(245,158,11,.2);
        }
        .TB-av:hover { border-color:var(--gold); transform:scale(1.06); }

        /* Content */
        .PC {
          flex:1; overflow-y:auto; padding:26px 30px;
          scrollbar-width:thin; scrollbar-color:#1a2540 transparent;
          position:relative;
        }
        .PC::-webkit-scrollbar { width:4px; }
        .PC::-webkit-scrollbar-thumb { background:#1a2540; border-radius:3px; }
        .PC::before {
          content:''; position:fixed;
          width:500px; height:500px; pointer-events:none; z-index:0;
          top:62px; right:-100px;
          background:radial-gradient(ellipse,rgba(245,158,11,.03) 0%,transparent 65%);
        }

        .fade-in { animation:fadeUp .3s var(--ease) both; }
        @keyframes fadeUp {
          from { opacity:0; transform:translateY(10px); }
          to { opacity:1; transform:translateY(0); }
        }

        /* Mobile overlay */
        .MOV {
          display:none; position:fixed; inset:0;
          background:rgba(0,0,0,.75); z-index:99; backdrop-filter:blur(5px);
        }
        @media(max-width:768px){
          .MOV { display:block; }
          .S {
            position:fixed; left:0; top:0; bottom:0;
            transform:translateX(-100%); z-index:200;
            transition:transform .32s var(--ease);
            width:var(--sw)!important; min-width:var(--sw)!important;
          }
          .S.mob { transform:translateX(0); }
          .TB-srch { display:none; }
          .DT-chip { display:none; }
          .VW-btn .vw-txt { display:none; }
          .VW-btn { padding:7px 10px; }
        }
      `}</style>

      <div className="L">
        {mobileOpen && <div className="MOV" onClick={() => setMobileOpen(false)} />}

        {/* ── SIDEBAR ── */}
        <aside className={`S${collapsed ? ' col' : ''}${mobileOpen ? ' mob' : ''}`}>
          <div className="SB">
            <div className="SB-logo">🔧</div>
            <div className="SB-info">
              <div className="SB-name">Amtech</div>
              <div className="SB-tag">Admin Panel</div>
            </div>
          </div>

          {/* View Website Button */}
          <div style={{ padding:'10px 10px', borderBottom:'1px solid var(--border)' }}>
            <a
              href={import.meta.env.VITE_BASE_URL || 'http://localhost:3000'}
              target="_blank"
              rel="noopener noreferrer"
              style={{
                display:'flex', alignItems:'center', justifyContent:'center', gap:8,
                padding:'11px 14px', borderRadius:11,
                background:'linear-gradient(135deg,#f59e0b,#d97706)',
                color:'#000', fontWeight:800, fontSize:13,
                textDecoration:'none', width:'100%', boxSizing:'border-box',
                boxShadow:'0 4px 18px rgba(245,158,11,0.35)',
                transition:'all .2s',
              }}
              onMouseEnter={e => { e.currentTarget.style.boxShadow='0 6px 24px rgba(245,158,11,0.5)'; e.currentTarget.style.transform='translateY(-1px)'; }}
              onMouseLeave={e => { e.currentTarget.style.boxShadow='0 4px 18px rgba(245,158,11,0.35)'; e.currentTarget.style.transform='translateY(0)'; }}
            >
              <span style={{ fontSize:16, flexShrink:0 }}>🌐</span>
              <span style={{ transition:'opacity .28s', whiteSpace:'nowrap', overflow:'hidden' }}>View Website</span>
            </a>
          </div>

          <nav className="SN">
            <div className="SN-lbl">Main Menu</div>
            {links.map(link => (
              <Link
                key={link.to}
                to={link.to}
                className={`NI${isActive(link) ? ' on' : ''}`}
                onClick={() => setMobileOpen(false)}
              >
                <span className="NI-ico">{link.icon}</span>
                <span className="NI-txt">{link.label}</span>
                {link.badge ? <span className="NI-bdg">{link.badge}</span> : null}
              </Link>
            ))}
          </nav>

          <div className="SF">
            <div className="UC">
              <div className="UC-av">{(user.name || 'A')[0].toUpperCase()}</div>
              <div className="UC-inf">
                <div className="UC-name">{user.name || 'Admin'}</div>
                <div className="UC-role">{user.role || 'Admin'}</div>
              </div>
              <div className="UC-dot" />
            </div>
            <button className="LO-btn" onClick={handleLogout}>
              <span>⇠</span><span className="lo-txt">Sign Out</span>
            </button>
          </div>
        </aside>

        {/* ── MAIN ── */}
        <div className="M">
          <header className="TB">
            <button className={`HB${collapsed ? ' x' : ''}`} onClick={toggleSidebar}>
              <div className="HL" /><div className="HL" /><div className="HL" />
            </button>

            <div className="TB-div" />

            <div className="BC">
              <Link to="/" className="BC-h">Home</Link>
              {currentPage && currentPage.to !== '/' && (
                <><span className="BC-s">›</span><span className="BC-c">{currentPage.label}</span></>
              )}
            </div>

            <div className="TB-sp" />

            <div className="TB-srch">
              <span style={{color:'var(--text3)',fontSize:'14px'}}>⌕</span>
              <input placeholder="Quick search..." />
            </div>

            <div className="TB-acts">
              <div className="IB" title="Notifications">
                🔔{unreadCount > 0 && <div className="IB-dot" />}
              </div>
              <div className="IB" title="Settings">⚙</div>
              <div className="TB-div" />
              <div className="ST-chip"><div className="ST-dot" />Live</div>
              <div className="DT-chip">
                {new Date().toLocaleDateString('en-IN',{day:'2-digit',month:'short',year:'numeric'})}
              </div>
              <div className="TB-av" title={user.name}>
                {(user.name || 'A')[0].toUpperCase()}
              </div>
            </div>
          </header>

          <main className="PC">
            <div className="fade-in" key={location.pathname}>
              <Outlet />
            </div>
          </main>
        </div>
      </div>
    </>
  )
}