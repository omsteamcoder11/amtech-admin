import React, { useState, useEffect, useRef } from 'react';
import ReactDOM from 'react-dom';
import {
  Trash2, Tag, Layers, Search, Check,
  Wind, Droplet, Zap, LayoutGrid, FlaskConical, Shield,
  Star, Package, RefreshCw, Upload,
  Grid3X3, CheckCircle2, XCircle
} from 'lucide-react';

// ── ENV VARIABLES ─────────────────────────────────────────────────────────────
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
const BASE_URL = import.meta.env.VITE_BASE_URL || 'http://localhost:3000';

// ── CATEGORY ICONS (same as Categories.jsx) ───────────────────────────────────
const CATEGORY_ICONS = {
  'hand-dryers':          { icon: Wind,         color: '#f59e0b', bg: 'rgba(245,158,11,0.15)', border: 'rgba(245,158,11,0.3)' },
  'urinal-sensors':       { icon: Droplet,      color: '#3b82f6', bg: 'rgba(59,130,246,0.15)', border: 'rgba(59,130,246,0.3)' },
  'sensor-taps':          { icon: Zap,          color: '#10b981', bg: 'rgba(16,185,129,0.15)', border: 'rgba(16,185,129,0.3)' },
  'washroom-panels':      { icon: LayoutGrid,   color: '#8b5cf6', bg: 'rgba(139,92,246,0.15)', border: 'rgba(139,92,246,0.3)' },
  'soap-dispensers':      { icon: FlaskConical, color: '#ec4899', bg: 'rgba(236,72,153,0.15)', border: 'rgba(236,72,153,0.3)' },
  'sanitizer-dispensers': { icon: Shield,       color: '#ef4444', bg: 'rgba(239,68,68,0.15)',  border: 'rgba(239,68,68,0.3)'  },
};
const RANDOM_COLORS = [
  { color: '#8b5cf6', bg: 'rgba(139,92,246,0.15)', border: 'rgba(139,92,246,0.3)' },
  { color: '#06b6d4', bg: 'rgba(6,182,212,0.15)',  border: 'rgba(6,182,212,0.3)'  },
  { color: '#f97316', bg: 'rgba(249,115,22,0.15)', border: 'rgba(249,115,22,0.3)' },
  { color: '#14b8a6', bg: 'rgba(20,184,166,0.15)', border: 'rgba(20,184,166,0.3)' },
];
const getIconData = (slug) => {
  if (CATEGORY_ICONS[slug]) return CATEGORY_ICONS[slug];
  const idx = slug ? slug.split('').reduce((a,c)=>a+c.charCodeAt(0),0) % RANDOM_COLORS.length : 0;
  return { icon: Tag, ...RANDOM_COLORS[idx] };
};

const resolveImage = (src) => {
  if (!src) return '';
  if (src.startsWith('http://') || src.startsWith('https://')) return src;
  return `${BASE_URL}${src}`;
};

// ── SHARED STYLES ─────────────────────────────────────────────────────────────
const CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@400;500;600;700;800;900&display=swap');
  @keyframes spin    { from{transform:rotate(0deg)} to{transform:rotate(360deg)} }
  @keyframes slideUp { from{opacity:0;transform:translateY(12px)} to{opacity:1;transform:translateY(0)} }
  @keyframes toastIn { from{opacity:0;transform:translateX(-50%) translateY(-16px)} to{opacity:1;transform:translateX(-50%) translateY(0)} }
  .ci:focus { border-color:#f59e0b!important; box-shadow:0 0 0 3px rgba(245,158,11,0.15)!important; outline:none!important; }
  .ci { transition:border-color 0.15s,box-shadow 0.15s; }
  .sub-row:hover { background:rgba(245,158,11,0.05)!important; }
  .act-btn { transition:all 0.1s; }
  .act-btn:hover { transform:scale(1.05); }
  ::-webkit-scrollbar { width:3px; }
  ::-webkit-scrollbar-track { background:transparent; }
  ::-webkit-scrollbar-thumb { background:#1a2540; border-radius:4px; }
`;

const ip = {
  width:'100%', padding:'9px 12px',
  border:'1.5px solid rgba(255,255,255,0.1)',
  borderRadius:8, fontSize:13, color:'#eef2ff',
  background:'rgba(255,255,255,0.05)',
  fontFamily:'inherit', boxSizing:'border-box',
};
const lb = {
  display:'block', fontSize:11, fontWeight:700,
  color:'#3d4f6b', marginBottom:5,
  textTransform:'uppercase', letterSpacing:'0.7px',
};
const btn = (bg, color, border) => ({
  padding:'5px 10px', borderRadius:7, cursor:'pointer',
  fontSize:11, fontWeight:700,
  background:bg, color, border:`1px solid ${border}`,
  whiteSpace:'nowrap',
});

const Portal = ({ children }) => ReactDOM.createPortal(children, document.body);

const OVERLAY = {
  position:'fixed', inset:0,
  background:'rgba(0,0,0,0.82)',
  display:'flex', alignItems:'center', justifyContent:'center',
  zIndex:999999,
  backdropFilter:'blur(8px)',
  padding:16,
};

// ── TOAST ─────────────────────────────────────────────────────────────────────
const Toast = ({ message, type, onClose }) => (
  <Portal>
    <div style={{ position:'fixed', top:16, left:'50%', transform:'translateX(-50%)', zIndex:9999999, display:'flex', alignItems:'center', gap:10, background:'#0e1628', color:'white', padding:'12px 18px', borderRadius:12, boxShadow:'0 20px 60px rgba(0,0,0,0.6)', border:`1.5px solid ${type==='error'?'#ef444440':'#22c55e40'}`, animation:'toastIn 0.3s ease', minWidth:260 }}>
      <div style={{ width:28, height:28, borderRadius:'50%', background:type==='error'?'rgba(239,68,68,0.15)':'rgba(34,197,94,0.15)', display:'flex', alignItems:'center', justifyContent:'center' }}>
        {type==='error'?<XCircle size={15} color="#ef4444"/>:<CheckCircle2 size={15} color="#22c55e"/>}
      </div>
      <p style={{ margin:0, fontWeight:600, fontSize:13, flex:1 }}>{message}</p>
      <button onClick={onClose} style={{ background:'rgba(255,255,255,0.08)', border:'none', cursor:'pointer', borderRadius:5, width:22, height:22, display:'flex', alignItems:'center', justifyContent:'center', color:'#8899bb' }}>✕</button>
    </div>
  </Portal>
);

// ── MODAL ─────────────────────────────────────────────────────────────────────
const Modal = ({ title, subtitle, onClose, onSave, saving, children }) => (
  <Portal>
    <div style={OVERLAY}>
      <div style={{ background:'#0e1628', border:'1px solid rgba(255,255,255,0.1)', borderRadius:16, width:'100%', maxWidth:480, boxShadow:'0 40px 80px rgba(0,0,0,0.5)', animation:'slideUp 0.3s ease', overflow:'hidden' }}>
        <div style={{ padding:'18px 20px', background:'linear-gradient(135deg,rgba(245,158,11,0.15),rgba(245,158,11,0.05))', borderBottom:'1px solid rgba(245,158,11,0.2)', display:'flex', alignItems:'center', justifyContent:'space-between' }}>
          <div>
            <h2 style={{ margin:0, fontSize:15, fontWeight:800, color:'#eef2ff' }}>{title}</h2>
            {subtitle && <p style={{ margin:'2px 0 0', fontSize:11, color:'#f59e0b' }}>{subtitle}</p>}
          </div>
          <button onClick={onClose} style={{ background:'rgba(255,255,255,0.08)', border:'none', borderRadius:7, width:28, height:28, display:'flex', alignItems:'center', justifyContent:'center', cursor:'pointer', color:'#8899bb', fontSize:16 }}>✕</button>
        </div>
        <div style={{ padding:'18px 20px', maxHeight:'60vh', overflowY:'auto' }}>{children}</div>
        <div style={{ padding:'12px 20px 18px', display:'flex', justifyContent:'flex-end', gap:8, borderTop:'1px solid rgba(255,255,255,0.06)', background:'rgba(255,255,255,0.02)' }}>
          <button onClick={onClose} style={{ background:'rgba(255,255,255,0.05)', border:'1px solid rgba(255,255,255,0.1)', padding:'8px 18px', borderRadius:8, cursor:'pointer', fontWeight:600, fontSize:13, color:'#8899bb' }}>Cancel</button>
          <button onClick={onSave} disabled={saving} style={{ background:saving?'rgba(245,158,11,0.5)':'linear-gradient(135deg,#f59e0b,#d97706)', color:'#000', border:'none', padding:'8px 20px', borderRadius:8, cursor:saving?'not-allowed':'pointer', fontWeight:700, fontSize:13, display:'flex', alignItems:'center', gap:6, boxShadow:'0 4px 12px rgba(245,158,11,0.3)' }}>
            {saving?<><RefreshCw size={13} style={{animation:'spin 0.8s linear infinite'}}/> Saving...</>:<><Check size={13}/> Save</>}
          </button>
        </div>
      </div>
    </div>
  </Portal>
);

// ── DELETE CONFIRM ────────────────────────────────────────────────────────────
const DeleteConfirm = ({ name, onCancel, onConfirm, saving }) => (
  <Portal>
    <div style={OVERLAY}>
      <div style={{ background:'#0e1628', border:'1px solid rgba(255,255,255,0.1)', borderRadius:16, width:'100%', maxWidth:360, overflow:'hidden', boxShadow:'0 40px 80px rgba(0,0,0,0.6)', animation:'slideUp 0.3s ease' }}>
        <div style={{ padding:'28px 22px 18px', textAlign:'center' }}>
          <div style={{ width:56, height:56, background:'rgba(239,68,68,0.15)', borderRadius:'50%', display:'flex', alignItems:'center', justifyContent:'center', margin:'0 auto 14px', border:'1px solid rgba(239,68,68,0.3)' }}><Trash2 size={24} color="#ef4444"/></div>
          <h2 style={{ margin:'0 0 8px', fontSize:18, fontWeight:800, color:'#eef2ff' }}>Delete?</h2>
          <p style={{ color:'#8899bb', margin:0, fontSize:13 }}>Delete <strong style={{color:'#eef2ff'}}>"{name}"</strong>?<br/><span style={{color:'#ef4444',fontSize:11}}>This cannot be undone.</span></p>
        </div>
        <div style={{ padding:'0 22px 22px', display:'flex', gap:8 }}>
          <button onClick={onCancel} style={{ flex:1, background:'rgba(255,255,255,0.05)', border:'1px solid rgba(255,255,255,0.1)', padding:10, borderRadius:8, cursor:'pointer', fontWeight:600, fontSize:13, color:'#8899bb' }}>Cancel</button>
          <button onClick={onConfirm} disabled={saving} style={{ flex:1, background:'linear-gradient(135deg,#ef4444,#dc2626)', color:'white', border:'none', padding:10, borderRadius:8, cursor:'pointer', fontWeight:700, fontSize:13 }}>
            {saving?'Deleting...':'Yes, Delete'}
          </button>
        </div>
      </div>
    </div>
  </Portal>
);

// ── BADGE PRESETS & HELPERS (same as Categories.jsx) ─────────────────────────
const BADGE_PRESETS = [
  { label: 'BESTSELLER', color: 'bg-amber-500', group: 'Product Type' },
  { label: 'PREMIUM',    color: 'bg-amber-500', group: 'Product Type' },
  { label: 'NEW',        color: 'bg-red-500',   group: 'Special' },
  { label: 'LIMITED',    color: 'bg-red-500',   group: 'Special' },
];
const getBadgeColor = (b='') => {
  if (b.includes('amber'))  return '#f59e0b';
  if (b.includes('purple')) return '#8b5cf6';
  if (b.includes('blue'))   return '#3b82f6';
  if (b.includes('green'))  return '#10b981';
  if (b.includes('red'))    return '#ef4444';
  if (b.includes('gray-8')||b.includes('grey-8')) return '#1f2937';
  if (b.includes('pink'))   return '#ec4899';
  if (b.includes('indigo')) return '#6366f1';
  return '#f59e0b';
};

// ── PRODUCTS VIEW (reused from Categories.jsx) ────────────────────────────────
const FIXED_SLUGS = ['hand-dryers','urinal-sensors','sensor-taps','washroom-panels','soap-dispensers','sanitizer-dispensers'];

const ProductCard = ({product,onEdit,onDelete}) => (
  <div style={{background:'#0e1628',borderRadius:12,border:'1px solid rgba(255,255,255,0.07)',overflow:'hidden',transition:'all 0.2s'}}
    onMouseEnter={e=>{e.currentTarget.style.boxShadow='0 8px 24px rgba(0,0,0,0.3)';e.currentTarget.style.transform='translateY(-2px)';}}
    onMouseLeave={e=>{e.currentTarget.style.boxShadow='none';e.currentTarget.style.transform='translateY(0)';}}>
    <div style={{position:'relative',paddingBottom:'100%',background:'rgba(255,255,255,0.03)'}}>
      <div style={{position:'absolute',inset:0,padding:12,display:'flex',alignItems:'center',justifyContent:'center'}}>
        <img src={resolveImage(product.image)} alt={product.desc}
          style={{width:'80%',height:'80%',objectFit:'contain'}}
          onError={e=>{e.target.src='https://placehold.co/300x300/0e1628/3d4f6b?text=No+Image';}}/>
      </div>
      {product.badge&&<span style={{position:'absolute',top:6,left:6,background:getBadgeColor(product.badgeColor),color:'white',fontSize:8,fontWeight:700,padding:'2px 7px',borderRadius:20}}>{product.badge}</span>}
      <div style={{position:'absolute',top:6,right:6,background:'rgba(14,22,40,0.9)',borderRadius:20,padding:'2px 6px',display:'flex',alignItems:'center',gap:2,border:'1px solid rgba(255,255,255,0.1)'}}>
        <Star size={9} color="#f59e0b" fill="#f59e0b"/><span style={{fontSize:9,fontWeight:700,color:'#eef2ff'}}>{product.rating}</span>
      </div>
    </div>
    <div style={{padding:'10px 10px 8px'}}>
      <p style={{fontSize:10,color:'#f59e0b',fontWeight:600,margin:'0 0 2px'}}>{product.model}</p>
      <p style={{fontSize:11,fontWeight:600,color:'#eef2ff',margin:'0 0 8px',lineHeight:1.4,display:'-webkit-box',WebkitLineClamp:2,WebkitBoxOrient:'vertical',overflow:'hidden',minHeight:30}}>{product.desc}</p>
      <div style={{display:'flex',gap:7,borderTop:'1px solid rgba(255,255,255,0.06)',paddingTop:8}}>
        <button onClick={()=>onEdit(product)} style={{flex:1,padding:'6px',borderRadius:7,cursor:'pointer',fontSize:11,fontWeight:700,background:'rgba(59,130,246,0.15)',color:'#60a5fa',border:'1px solid rgba(59,130,246,0.3)'}}>Edit</button>
        <button onClick={()=>onDelete(product)} style={{flex:1,padding:'6px',borderRadius:7,cursor:'pointer',fontSize:11,fontWeight:700,background:'rgba(239,68,68,0.15)',color:'#f87171',border:'1px solid rgba(239,68,68,0.3)'}}>Delete</button>
      </div>
    </div>
  </div>
);

const ProductsView = ({subcategory, onBack}) => {
  const [products,setProducts] = useState([]);
  const [loading,setLoading] = useState(true);
  const [search,setSearch] = useState('');
  const [toast,setToast] = useState(null);
  const isFixed = FIXED_SLUGS.includes(subcategory.parentSlug);
  const apiBase = isFixed?'products':'cat-products';
  const apiSlug = subcategory.parentSlug||'hand-dryers';
  const showToast = (m,t='success') => { setToast({message:m,type:t}); setTimeout(()=>setToast(null),3500); };
  const fetchProducts = async () => {
    setLoading(true);
    try { const r=await fetch(`${API_URL}/${apiBase}/${apiSlug}?series=${encodeURIComponent(subcategory.name)}`); const d=await r.json(); setProducts(Array.isArray(d)?d:[]); }
    catch{ showToast('Failed to load','error'); } finally{ setLoading(false); }
  };
  useEffect(()=>{fetchProducts();},[subcategory]);
  const filtered = products.filter(p=>p.desc?.toLowerCase().includes(search.toLowerCase())||p.model?.toLowerCase().includes(search.toLowerCase()));
  return (
    <div style={{fontFamily:"'Outfit',sans-serif"}}>
      <style>{CSS}</style>
      <div style={{display:'flex',alignItems:'center',gap:12,marginBottom:16}}>
        <button onClick={onBack} style={{background:'rgba(255,255,255,0.05)',border:'1px solid rgba(255,255,255,0.1)',borderRadius:9,width:36,height:36,display:'flex',alignItems:'center',justifyContent:'center',cursor:'pointer',flexShrink:0,fontSize:18,color:'#8899bb'}}>←</button>
        <div style={{flex:1,minWidth:0}}>
          {/* ✅ Shows title (website name), not slug */}
          <h2 style={{margin:0,fontSize:18,fontWeight:800,color:'#eef2ff'}}>{subcategory.title||subcategory.name}</h2>
          <p style={{margin:'1px 0 0',color:'#3d4f6b',fontSize:12}}>{subcategory.parentName} · {products.length} products</p>
        </div>
        <button onClick={fetchProducts} style={{background:'rgba(255,255,255,0.05)',border:'1px solid rgba(255,255,255,0.1)',borderRadius:9,width:34,height:34,display:'flex',alignItems:'center',justifyContent:'center',cursor:'pointer',flexShrink:0,fontSize:16,color:'#8899bb'}}>↻</button>
      </div>
      <div style={{background:'rgba(255,255,255,0.04)',borderRadius:10,padding:'10px 14px',marginBottom:14,display:'flex',alignItems:'center',gap:10,border:'1px solid rgba(255,255,255,0.08)'}}>
        <Search size={15} color="#3d4f6b"/>
        <input type="text" placeholder="Search products..." value={search} onChange={e=>setSearch(e.target.value)} style={{border:'none',outline:'none',fontSize:13,flex:1,background:'transparent',color:'#eef2ff'}}/>
        {search&&<button onClick={()=>setSearch('')} style={{background:'rgba(255,255,255,0.08)',border:'none',cursor:'pointer',color:'#8899bb',borderRadius:5,padding:'2px 7px',fontSize:11}}>✕</button>}
      </div>
      {loading?(
        <div style={{textAlign:'center',padding:60}}><div style={{width:32,height:32,border:'3px solid #f59e0b',borderTopColor:'transparent',borderRadius:'50%',animation:'spin 0.8s linear infinite',margin:'0 auto 12px'}}/><p style={{color:'#3d4f6b',fontSize:13}}>Loading...</p></div>
      ):filtered.length===0?(
        <div style={{textAlign:'center',padding:50,background:'rgba(255,255,255,0.02)',borderRadius:14,border:'2px dashed rgba(255,255,255,0.08)'}}>
          <Package size={38} color="#3d4f6b" style={{marginBottom:12}}/>
          <h3 style={{margin:'0 0 6px',color:'#8899bb',fontWeight:700,fontSize:15}}>No products in this subcategory</h3>
        </div>
      ):(
        <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fill,minmax(180px,1fr))',gap:14}}>
          {filtered.map(p=><ProductCard key={p.id} product={p} onEdit={()=>{}} onDelete={()=>{}}/>)}
        </div>
      )}
      {toast&&<Toast message={toast.message} type={toast.type} onClose={()=>setToast(null)}/>}
    </div>
  );
};

// ── MAIN SUBCATEGORIES PAGE ───────────────────────────────────────────────────
const Subcategories = () => {
  const [categories, setCategories]       = useState([]);
  const [loading, setLoading]             = useState(true);
  const [search, setSearch]               = useState('');
  const [toast, setToast]                 = useState(null);
  const [modal, setModal]                 = useState(null); // 'add' | 'edit' | 'delete'
  const [selectedSub, setSelectedSub]     = useState(null);
  const [selectedParent, setSelectedParent] = useState(null);
  const [saving, setSaving]               = useState(false);
  const [form, setForm]                   = useState({});
  const [activeSubcategory, setActiveSubcategory] = useState(null);
  const [hoveredId, setHoveredId]         = useState(null);

  const showToast = (m, t='success') => { setToast({message:m, type:t}); setTimeout(()=>setToast(null), 4000); };

  // Fetch all categories with their subcategories
  const fetchCategories = async () => {
    try {
      setLoading(true);
      const r = await fetch(`${API_URL}/categories`);
      const data = await r.json();
      setCategories(data);
    } catch { showToast('Failed to load', 'error'); }
    finally { setLoading(false); }
  };
  useEffect(()=>{ fetchCategories(); }, []);

  // Flatten all subcategories into one list with parent info
  const allSubcategories = categories.flatMap(cat =>
    (cat.subcategories || []).map(sub => ({
      ...sub,
      parentName: cat.title || cat.name,  // ✅ website name, not slug
      parentSlug: cat.slug,
      parentId: cat.id,
      parentIconData: getIconData(cat.slug),
    }))
  );

  // Search filters by website heading (title) or parent name
  const filtered = allSubcategories.filter(sub =>
    (sub.title || sub.name).toLowerCase().includes(search.toLowerCase()) ||
    sub.parentName.toLowerCase().includes(search.toLowerCase())
  );

  // ── Add subcategory ──────────────────────────────────────────────────────
  const openAdd = () => {
    setForm({ name:'', title:'', description:'', parentId: categories[0]?.id || '' });
    setSelectedSub(null);
    setModal('add');
  };

  // ── Edit subcategory ─────────────────────────────────────────────────────
  const openEdit = (sub) => {
    setForm({ name: sub.name, title: sub.title || '', description: sub.description || '', parentId: sub.parentId });
    setSelectedSub(sub);
    setModal('edit');
  };

  // ── Delete subcategory ───────────────────────────────────────────────────
  const openDelete = (sub) => { setSelectedSub(sub); setModal('delete'); };

  // ── Save (add or edit) ───────────────────────────────────────────────────
  const handleSave = async () => {
    if (!form.title?.trim() && !form.name?.trim()) { showToast('Name is required', 'error'); return; }
    setSaving(true);
    try {
      const isEdit = modal === 'edit';
      // Auto-generate slug from name (hidden from user)
      const slug = form.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
      const payload = {
        name: form.name,
        slug,
        title: form.title || form.name,
        description: form.description || '',
        parentId: form.parentId,
      };
      const r = await fetch(
        isEdit ? `${API_URL}/categories/${selectedSub.id}` : `${API_URL}/categories`,
        { method: isEdit ? 'PUT' : 'POST', headers: {'Content-Type':'application/json'}, body: JSON.stringify(payload) }
      );
      const data = await r.json();
      if (!r.ok) throw new Error(data.error || 'Failed');
      showToast(isEdit ? '✅ Updated!' : '✅ Created!');
      setModal(null);
      fetchCategories();
    } catch(err) { showToast(err.message, 'error'); }
    finally { setSaving(false); }
  };

  // ── Delete ───────────────────────────────────────────────────────────────
  const handleDelete = async () => {
    setSaving(true);
    try {
      const r = await fetch(`${API_URL}/categories/${selectedSub.id}`, { method:'DELETE' });
      const data = await r.json();
      if (!r.ok) throw new Error(data.error || 'Failed');
      showToast('✅ Deleted!');
      setModal(null);
      fetchCategories();
    } catch(err) { showToast(err.message, 'error'); }
    finally { setSaving(false); }
  };

  // ── If viewing products of a subcategory ─────────────────────────────────
  if (activeSubcategory) return (
    <div style={{fontFamily:"'Outfit',sans-serif"}}>
      <style>{CSS}</style>
      <ProductsView subcategory={activeSubcategory} onBack={()=>setActiveSubcategory(null)}/>
    </div>
  );

  return (
    <div style={{fontFamily:"'Outfit',sans-serif", color:'#eef2ff'}}>
      <style>{CSS}</style>

      {/* ── Header ── */}
      <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:16}}>
        <div>
          <h1 style={{fontSize:20,fontWeight:900,color:'#eef2ff',margin:0,letterSpacing:'-0.02em'}}>Subcategories</h1>
          <p style={{color:'#3d4f6b',margin:'2px 0 0',fontSize:12}}>All subcategories · Click to manage products</p>
        </div>
        <button onClick={openAdd} style={{background:'linear-gradient(135deg,#f59e0b,#d97706)',color:'#000',border:'none',padding:'9px 16px',borderRadius:10,cursor:'pointer',fontWeight:700,fontSize:13,display:'flex',alignItems:'center',gap:6,boxShadow:'0 4px 14px rgba(245,158,11,0.3)'}}>
          + Add Subcategory
        </button>
      </div>

      {/* ── Stats ── */}
      <div style={{display:'grid',gridTemplateColumns:'repeat(3,1fr)',gap:10,marginBottom:14}}>
        {[
          { label:'Categories', value:categories.length,       color:'#f59e0b', bg:'rgba(245,158,11,0.1)', border:'rgba(245,158,11,0.2)', Icon:Tag },
          { label:'Sub Total',  value:allSubcategories.length, color:'#3b82f6', bg:'rgba(59,130,246,0.1)', border:'rgba(59,130,246,0.2)', Icon:Layers },
          { label:'Showing',    value:filtered.length,         color:'#10b981', bg:'rgba(16,185,129,0.1)', border:'rgba(16,185,129,0.2)', Icon:Grid3X3 },
        ].map(s=>(
          <div key={s.label} style={{background:s.bg,borderRadius:10,padding:'10px 14px',border:`1px solid ${s.border}`,display:'flex',alignItems:'center',gap:10}}>
            <div style={{width:34,height:34,background:'rgba(255,255,255,0.05)',borderRadius:8,display:'flex',alignItems:'center',justifyContent:'center',flexShrink:0}}><s.Icon size={16} color={s.color}/></div>
            <div>
              <div style={{fontSize:22,fontWeight:900,color:s.color,lineHeight:1}}>{s.value}</div>
              <div style={{fontSize:11,color:'#3d4f6b',fontWeight:500,marginTop:1}}>{s.label}</div>
            </div>
          </div>
        ))}
      </div>

      {/* ── Search ── */}
      <div style={{background:'rgba(255,255,255,0.04)',borderRadius:10,padding:'9px 14px',marginBottom:12,display:'flex',alignItems:'center',gap:10,border:'1px solid rgba(255,255,255,0.08)'}}>
        <Search size={15} color="#3d4f6b"/>
        <input type="text" placeholder="Search by name or category..." value={search} onChange={e=>setSearch(e.target.value)} style={{border:'none',outline:'none',fontSize:13,flex:1,background:'transparent',color:'#eef2ff'}}/>
        {search&&<button onClick={()=>setSearch('')} style={{background:'rgba(255,255,255,0.08)',border:'none',cursor:'pointer',borderRadius:5,padding:'2px 7px',color:'#8899bb',fontSize:11}}>✕ Clear</button>}
      </div>

      {/* ── List ── */}
      {loading ? (
        <div style={{textAlign:'center',padding:60}}>
          <div style={{width:32,height:32,border:'3px solid #f59e0b',borderTopColor:'transparent',borderRadius:'50%',animation:'spin 0.8s linear infinite',margin:'0 auto 12px'}}/>
          <p style={{color:'#3d4f6b',fontSize:13}}>Loading...</p>
        </div>
      ) : filtered.length === 0 ? (
        <div style={{textAlign:'center',padding:50,background:'rgba(255,255,255,0.02)',borderRadius:14,border:'2px dashed rgba(255,255,255,0.08)'}}>
          <Layers size={38} color="#3d4f6b" style={{marginBottom:12}}/>
          <h3 style={{margin:'0 0 4px',color:'#8899bb',fontWeight:700,fontSize:14}}>No subcategories found</h3>
          <button onClick={openAdd} style={{background:'linear-gradient(135deg,#f59e0b,#d97706)',color:'#000',border:'none',padding:'8px 18px',borderRadius:9,cursor:'pointer',fontWeight:700,fontSize:13,marginTop:10}}>+ Add Subcategory</button>
        </div>
      ) : (
        <div style={{display:'flex',flexDirection:'column',gap:5}}>
          {filtered.map((sub) => {
            const { color, bg, border } = sub.parentIconData;
            const IconComp = sub.parentIconData.icon;
            const isHovered = hoveredId === sub.id;
            return (
              <div
                key={sub.id}
                onMouseEnter={()=>setHoveredId(sub.id)}
                onMouseLeave={()=>setHoveredId(null)}
                onClick={()=>setActiveSubcategory(sub)}
                className="sub-row"
                style={{
                  display:'flex', alignItems:'center', gap:10,
                  padding:'10px 14px',
                  background:'rgba(255,255,255,0.03)',
                  borderRadius:10,
                  border:'1px solid rgba(255,255,255,0.07)',
                  cursor:'pointer',
                  transition:'all 0.15s',
                }}
              >
                {/* Parent category icon */}
                <div style={{width:34,height:34,borderRadius:8,background:bg,border:`1px solid ${border}`,display:'flex',alignItems:'center',justifyContent:'center',flexShrink:0}}>
                  <IconComp size={15} color={color}/>
                </div>

                {/* Names */}
                <div style={{flex:1,minWidth:0}}>
                  {/* ✅ Shows website heading (title), not internal name or slug */}
                  <p style={{margin:0,fontWeight:700,fontSize:13,color:'#eef2ff',overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap'}}>
                    {sub.title || sub.name}
                  </p>
                  <p style={{margin:'2px 0 0',fontSize:11,color:'#3d4f6b',overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap'}}>
                    Under: <span style={{color,fontWeight:600}}>{sub.parentName}</span>
                    {sub.description && <span style={{color:'#3d4f6b'}}> · {sub.description}</span>}
                  </p>
                </div>

                {/* View products badge */}
                <span style={{fontSize:10,color,fontWeight:700,background:`${color}10`,padding:'3px 10px',borderRadius:20,border:`1px solid ${color}20`,whiteSpace:'nowrap',flexShrink:0}}>
                  View Products →
                </span>

                {/* Action buttons (show on hover) */}
                {isHovered && (
                  <div style={{display:'flex',gap:4,flexShrink:0}} onClick={e=>e.stopPropagation()}>
                    <button className="act-btn" onClick={()=>openEdit(sub)} style={btn('rgba(59,130,246,0.12)','#60a5fa','rgba(59,130,246,0.3)')}>Edit</button>
                    <button className="act-btn" onClick={()=>openDelete(sub)} style={btn('rgba(239,68,68,0.12)','#f87171','rgba(239,68,68,0.3)')}>Delete</button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* ── Add / Edit Modal ── */}
      {(modal === 'add' || modal === 'edit') && (
        <Modal
          title={modal === 'edit' ? `Edit: ${selectedSub?.title || selectedSub?.name}` : 'Add Subcategory'}
          subtitle={modal === 'edit' ? `Under: ${selectedSub?.parentName}` : undefined}
          onClose={()=>setModal(null)}
          onSave={handleSave}
          saving={saving}
        >
          {modal === 'edit' && (
            <div style={{background:'rgba(34,197,94,0.08)',border:'1px solid rgba(34,197,94,0.2)',borderRadius:8,padding:'8px 12px',marginBottom:14}}>
              <p style={{margin:0,fontSize:12,color:'#22c55e',fontWeight:600}}>✅ Products are safe! Only heading & description will change.</p>
            </div>
          )}

          {/* Parent Category dropdown */}
          <div style={{marginBottom:14}}>
            <label style={lb}>Parent Category *</label>
            <select className="ci" value={form.parentId||''} onChange={e=>setForm(p=>({...p,parentId:e.target.value}))} style={ip}>
              {categories.map(cat=>(
                <option key={cat.id} value={cat.id}>{cat.title || cat.name}</option>
              ))}
            </select>
          </div>

          {/* Subcategory name — shown on website */}
          <div style={{marginBottom:14}}>
            <label style={lb}>Website Heading *</label>
            <input
              className="ci"
              value={form.title||''}
              onChange={e=>setForm(p=>({...p,title:e.target.value}))}
              placeholder="e.g. Automatic Urinal Sensors"
              style={ip}
              autoFocus
            />
            <p style={{fontSize:11,color:'#3d4f6b',margin:'4px 0 0'}}>This is what customers see on the website</p>
          </div>

          {/* Internal name — used to link products (hidden complexity from user) */}
          <div style={{marginBottom:14}}>
            <label style={lb}>Internal Name *</label>
            <input
              className="ci"
              value={form.name||''}
              onChange={e=>setForm(p=>({...p,name:e.target.value}))}
              placeholder="e.g. Automatic"
              style={ip}
            />
            <p style={{fontSize:11,color:'#3d4f6b',margin:'4px 0 0'}}>Short internal label — used to group products (not shown to customers)</p>
          </div>

          {/* Description */}
          <div>
            <label style={lb}>Description</label>
            <textarea
              className="ci"
              value={form.description||''}
              onChange={e=>setForm(p=>({...p,description:e.target.value}))}
              rows={2}
              placeholder="e.g. Battery & Hardwired Options Available"
              style={{...ip,resize:'vertical',lineHeight:1.5}}
            />
          </div>
        </Modal>
      )}

      {/* ── Delete Confirm ── */}
      {modal === 'delete' && (
        <DeleteConfirm
          name={selectedSub?.title || selectedSub?.name}
          onCancel={()=>setModal(null)}
          onConfirm={handleDelete}
          saving={saving}
        />
      )}

      {toast && <Toast message={toast.message} type={toast.type} onClose={()=>setToast(null)}/>}
    </div>
  );
};

export default Subcategories;