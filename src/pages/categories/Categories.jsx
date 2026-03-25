import React, { useState, useEffect, useRef } from 'react';
import ReactDOM from 'react-dom';
import {
  Plus, Trash2, ChevronDown, ChevronRight,
  Tag, Layers, Search, Check,
  Wind, Droplet, Zap, LayoutGrid, FlaskConical, Shield,
  Star, Package, RefreshCw, Upload,
  FolderOpen, Grid3X3, CheckCircle2, XCircle
} from 'lucide-react';

// ── ENV VARIABLES ─────────────────────────────────────────────────────────────
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
const BASE_URL = import.meta.env.VITE_BASE_URL || 'http://localhost:3000';

// ── BADGE PRESETS ─────────────────────────────────────────────────────────────
const BADGE_PRESETS = [
  // Product Type
  { label: 'BESTSELLER',   color: 'bg-amber-500',   group: 'Product Type' },
  { label: 'PREMIUM',      color: 'bg-amber-500',   group: 'Product Type' },
  { label: 'DELUXE',       color: 'bg-amber-500',   group: 'Product Type' },
  { label: 'ECONOMY',      color: 'bg-green-500',   group: 'Product Type' },
  { label: 'COMPACT',      color: 'bg-indigo-500',  group: 'Product Type' },
  { label: 'STANDARD',     color: 'bg-gray-800',    group: 'Product Type' },
  // Finish / Material
  { label: 'CHROME',       color: 'bg-purple-500',  group: 'Finish' },
  { label: 'ROSE GOLD',    color: 'bg-pink-500',    group: 'Finish' },
  { label: 'MATTE BLACK',  color: 'bg-gray-800',    group: 'Finish' },
  { label: 'BRUSHED STEEL',color: 'bg-gray-800',    group: 'Finish' },
  { label: 'WHITE',        color: 'bg-gray-800',    group: 'Finish' },
  { label: 'SATIN',        color: 'bg-purple-500',  group: 'Finish' },
  // Technology
  { label: 'LED',          color: 'bg-blue-500',    group: 'Technology' },
  { label: 'SENSOR',       color: 'bg-blue-500',    group: 'Technology' },
  { label: 'TOUCHLESS',    color: 'bg-blue-500',    group: 'Technology' },
  { label: 'SMART',        color: 'bg-blue-500',    group: 'Technology' },
  { label: 'AUTO',         color: 'bg-blue-500',    group: 'Technology' },
  { label: 'TIMER',        color: 'bg-blue-500',    group: 'Technology' },
  { label: 'DIGITAL',      color: 'bg-blue-500',    group: 'Technology' },
  // Mount Type
  { label: 'CONCEALED',    color: 'bg-green-500',   group: 'Mount Type' },
  { label: 'SURFACE',      color: 'bg-green-500',   group: 'Mount Type' },
  { label: 'WALL MOUNT',   color: 'bg-green-500',   group: 'Mount Type' },
  { label: 'RECESSED',     color: 'bg-green-500',   group: 'Mount Type' },
  { label: 'EXPOSED',      color: 'bg-green-500',   group: 'Mount Type' },
  // Flush Type
  { label: 'DUAL FLUSH',   color: 'bg-indigo-500',  group: 'Flush Type' },
  { label: 'SINGLE FLUSH', color: 'bg-indigo-500',  group: 'Flush Type' },
  { label: 'OVERRIDE',     color: 'bg-indigo-500',  group: 'Flush Type' },
  // Special Tags
  { label: 'NEW',          color: 'bg-red-500',     group: 'Special' },
  { label: 'LIMITED',      color: 'bg-red-500',     group: 'Special' },
  { label: 'ISI CERTIFIED',color: 'bg-red-500',     group: 'Special' },
  { label: 'LONG LIFE',    color: 'bg-amber-500',   group: 'Special' },
  { label: 'HEAVY DUTY',   color: 'bg-red-500',     group: 'Special' },
  { label: 'WATERPROOF',   color: 'bg-blue-500',    group: 'Special' },
  // Sector
  { label: 'AIRPORT',      color: 'bg-gray-800',    group: 'Sector' },
  { label: 'HOTEL',        color: 'bg-purple-500',  group: 'Sector' },
  { label: 'HOSPITAL',     color: 'bg-green-500',   group: 'Sector' },
  { label: 'MARINE',       color: 'bg-blue-500',    group: 'Sector' },
  { label: 'FACTORY',      color: 'bg-gray-800',    group: 'Sector' },
  { label: 'MINING',       color: 'bg-amber-500',   group: 'Sector' },
  { label: 'OFFICE',       color: 'bg-indigo-500',  group: 'Sector' },
  { label: 'MALL',         color: 'bg-pink-500',    group: 'Sector' },
];

const BADGE_GROUPS = [...new Set(BADGE_PRESETS.map(b => b.group))];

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

// ── Helper: resolve image src safely using BASE_URL ───────────────────────────
const resolveImage = (src) => {
  if (!src) return '';
  if (src.startsWith('http://') || src.startsWith('https://')) return src;
  return `${BASE_URL}${src}`;
};

const CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@400;500;600;700;800;900&display=swap');
  @keyframes spin    { from{transform:rotate(0deg)} to{transform:rotate(360deg)} }
  @keyframes slideUp { from{opacity:0;transform:translateY(12px)} to{opacity:1;transform:translateY(0)} }
  @keyframes toastIn { from{opacity:0;transform:translateX(-50%) translateY(-16px)} to{opacity:1;transform:translateX(-50%) translateY(0)} }
  .ci:focus { border-color:#f59e0b!important; box-shadow:0 0 0 3px rgba(245,158,11,0.15)!important; outline:none!important; }
  .ci { transition:border-color 0.15s,box-shadow 0.15s; }
  .sub-row:hover { background:rgba(245,158,11,0.05)!important; }
  .cat-card { transition:all 0.15s; }
  .cat-card:hover { box-shadow:0 4px 20px rgba(0,0,0,0.3)!important; }
  .act-btn { transition:all 0.1s; }
  .act-btn:hover { transform:scale(1.05); }
  .badge-pill { transition:all 0.12s; cursor:pointer; }
  .badge-pill:hover { transform:scale(1.06); opacity:1!important; }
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

// ── BADGE PICKER COMPONENT ────────────────────────────────────────────────────
const BadgePicker = ({ badge, badgeColor, onChange }) => {
  const [customMode, setCustomMode] = useState(false);
  const [activeGroup, setActiveGroup] = useState('All');

  const selectPreset = (preset) => {
    onChange({ badge: preset.label, badgeColor: preset.color });
    setCustomMode(false);
  };

  const filtered = activeGroup === 'All'
    ? BADGE_PRESETS
    : BADGE_PRESETS.filter(b => b.group === activeGroup);

  const isSelected = (preset) => preset.label === badge && preset.color === badgeColor;

  return (
    <div>
      {/* Current Preview */}
      <div style={{ marginBottom:14, padding:'12px 14px', background:'rgba(255,255,255,0.03)', borderRadius:10, border:'1px solid rgba(255,255,255,0.08)', display:'flex', alignItems:'center', gap:12 }}>
        <span style={{ fontSize:11, color:'#3d4f6b', fontWeight:700, textTransform:'uppercase', letterSpacing:'0.7px' }}>Current:</span>
        {badge
          ? <span style={{ background:getBadgeColor(badgeColor), color:'white', fontSize:11, fontWeight:700, padding:'4px 12px', borderRadius:20 }}>{badge}</span>
          : <span style={{ fontSize:12, color:'#3d4f6b' }}>No badge selected</span>
        }
        {badge && (
          <button onClick={() => onChange({ badge:'', badgeColor:'bg-amber-500' })}
            style={{ marginLeft:'auto', background:'rgba(239,68,68,0.15)', border:'1px solid rgba(239,68,68,0.3)', borderRadius:6, padding:'3px 8px', cursor:'pointer', fontSize:11, color:'#ef4444', fontWeight:700 }}>
            Clear
          </button>
        )}
      </div>

      {/* Mode Toggle */}
      <div style={{ display:'flex', gap:6, marginBottom:12 }}>
        <button onClick={() => setCustomMode(false)}
          style={{ flex:1, padding:'7px', borderRadius:7, border:'none', cursor:'pointer', fontWeight:700, fontSize:12, background:!customMode?'#f59e0b':'rgba(255,255,255,0.06)', color:!customMode?'#000':'#8899bb' }}>
          Pick from List
        </button>
        <button onClick={() => setCustomMode(true)}
          style={{ flex:1, padding:'7px', borderRadius:7, border:'none', cursor:'pointer', fontWeight:700, fontSize:12, background:customMode?'#f59e0b':'rgba(255,255,255,0.06)', color:customMode?'#000':'#8899bb' }}>
          Type Custom
        </button>
      </div>

      {!customMode ? (
        <>
          {/* Group Filter */}
          <div style={{ display:'flex', gap:4, flexWrap:'wrap', marginBottom:12 }}>
            {['All', ...BADGE_GROUPS].map(g => (
              <button key={g} onClick={() => setActiveGroup(g)}
                style={{ padding:'3px 10px', borderRadius:20, border:'none', cursor:'pointer', fontSize:11, fontWeight:700, background:activeGroup===g?'#f59e0b':'rgba(255,255,255,0.07)', color:activeGroup===g?'#000':'#8899bb' }}>
                {g}
              </button>
            ))}
          </div>

          {/* Badge Grid */}
          <div style={{ display:'flex', flexWrap:'wrap', gap:7, maxHeight:220, overflowY:'auto', paddingRight:4 }}>
            {filtered.map((preset) => {
              const selected = isSelected(preset);
              return (
                <button key={preset.label} className="badge-pill"
                  onClick={() => selectPreset(preset)}
                  style={{
                    background: selected ? getBadgeColor(preset.color) : `${getBadgeColor(preset.color)}22`,
                    color: selected ? 'white' : getBadgeColor(preset.color),
                    border: `1.5px solid ${getBadgeColor(preset.color)}${selected?'':'55'}`,
                    borderRadius: 20, padding:'4px 12px', fontSize:11, fontWeight:700,
                    cursor:'pointer', display:'flex', alignItems:'center', gap:5,
                    boxShadow: selected ? `0 2px 10px ${getBadgeColor(preset.color)}55` : 'none',
                  }}>
                  {selected && <Check size={10}/>}
                  {preset.label}
                </button>
              );
            })}
          </div>
        </>
      ) : (
        /* Custom Input */
        <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:10 }}>
          <div>
            <label style={lb}>Badge Text</label>
            <input className="ci" value={badge} onChange={e => onChange({ badge: e.target.value.toUpperCase(), badgeColor })}
              placeholder="e.g. SPECIAL" style={ip}/>
          </div>
          <div>
            <label style={lb}>Badge Color</label>
            <select className="ci" value={badgeColor} onChange={e => onChange({ badge, badgeColor: e.target.value })} style={ip}>
              <option value="bg-amber-500">🟡 Amber</option>
              <option value="bg-purple-500">🟣 Purple</option>
              <option value="bg-blue-500">🔵 Blue</option>
              <option value="bg-green-500">🟢 Green</option>
              <option value="bg-red-500">🔴 Red</option>
              <option value="bg-gray-800">⚫ Black</option>
              <option value="bg-pink-500">🌸 Pink</option>
              <option value="bg-indigo-500">💙 Indigo</option>
            </select>
          </div>
          {badge && (
            <div style={{ gridColumn:'1/-1' }}>
              <label style={lb}>Preview</label>
              <div style={{ padding:'9px 12px', background:'rgba(255,255,255,0.05)', borderRadius:8, border:'1px solid rgba(255,255,255,0.08)' }}>
                <span style={{ background:getBadgeColor(badgeColor), color:'white', fontSize:11, fontWeight:700, padding:'4px 12px', borderRadius:20 }}>{badge}</span>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

// ── PRODUCT EDIT MODAL ────────────────────────────────────────────────────────
const ProductEditModal = ({ product, onClose, onSave, saving }) => {
  const [form, setForm] = useState({
    desc:product?.desc||'', model:product?.model||'', series:product?.series||'', image:product?.image||'',
    badge:product?.badge||'', badgeColor:product?.badgeColor||'bg-amber-500',
    rating:product?.rating||4.5, reviews:product?.reviews||0,
    specs:product?.specs||[{label:'Speed',value:''}],
    fullSpecs:product?.fullSpecs||{}, features:product?.features||[''],
    isActive:product?.isActive!==false,
  });
  const [tab, setTab] = useState('basic');
  const [imageTab, setImageTab] = useState('url');
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef();
  const set = (k,v) => setForm(p=>({...p,[k]:v}));
  const addSpec = () => set('specs',[...form.specs,{label:'',value:''}]);
  const removeSpec = (i) => set('specs',form.specs.filter((_,idx)=>idx!==i));
  const updateSpec = (i,f,v) => { const u=[...form.specs]; u[i]={...u[i],[f]:v}; set('specs',u); };
  const addFullSpec = () => { const k=`Spec ${Object.keys(form.fullSpecs).length+1}`; set('fullSpecs',{...form.fullSpecs,[k]:''}); };
  const removeFullSpec = (k) => { const u={...form.fullSpecs}; delete u[k]; set('fullSpecs',u); };
  const updateFSKey = (ok,nk) => { const u={}; Object.entries(form.fullSpecs).forEach(([k,v])=>{u[k===ok?nk:k]=v;}); set('fullSpecs',u); };
  const updateFSVal = (k,v) => set('fullSpecs',{...form.fullSpecs,[k]:v});
  const addFeature = () => set('features',[...form.features,'']);
  const removeFeature = (i) => set('features',form.features.filter((_,idx)=>idx!==i));
  const updateFeature = (i,v) => { const u=[...form.features]; u[i]=v; set('features',u); };
  const handleUpload = async (e) => {
    const file=e.target.files[0]; if(!file) return; setUploading(true);
    try { const fd=new FormData(); fd.append('file',file); const r=await fetch(`${API_URL}/upload/image`,{method:'POST',body:fd}); const d=await r.json(); if(d.url) set('image',d.url); }
    catch{ alert('Upload failed'); } finally{ setUploading(false); }
  };
  const tabs = ['basic','badge','image','specs','features'];
  const tabLabel = {basic:'Basic',badge:'Badge',image:'Image',specs:'Specs',features:'Features'};
  return (
    <Portal>
      <div style={OVERLAY}>
        <div style={{background:'#0e1628',border:'1px solid rgba(255,255,255,0.1)',borderRadius:16,width:'100%',maxWidth:620,boxShadow:'0 40px 80px rgba(0,0,0,0.6)',animation:'slideUp 0.3s ease',overflow:'hidden',display:'flex',flexDirection:'column',maxHeight:'92vh'}}>
          <div style={{padding:'16px 20px',background:'linear-gradient(135deg,#f59e0b,#d97706)',display:'flex',justifyContent:'space-between',alignItems:'center',flexShrink:0}}>
            <div style={{display:'flex',alignItems:'center',gap:8}}><Package size={18} color="#000"/><h2 style={{margin:0,fontSize:15,fontWeight:800,color:'#000'}}>{product?.id?'Edit Product':'Add New Product'}</h2></div>
            <button onClick={onClose} style={{background:'rgba(0,0,0,0.2)',border:'none',borderRadius:7,width:28,height:28,display:'flex',alignItems:'center',justifyContent:'center',cursor:'pointer',color:'#000',fontWeight:700,fontSize:16}}>✕</button>
          </div>
          <div style={{display:'flex',borderBottom:'1px solid rgba(255,255,255,0.06)',background:'rgba(255,255,255,0.02)',flexShrink:0,overflowX:'auto'}}>
            {tabs.map(t=>(
              <button key={t} onClick={()=>setTab(t)} style={{padding:'8px 14px',border:'none',cursor:'pointer',fontSize:12,fontWeight:700,background:'none',color:tab===t?'#f59e0b':'#3d4f6b',borderBottom:tab===t?'2px solid #f59e0b':'2px solid transparent',whiteSpace:'nowrap'}}>
                {tabLabel[t]}
                {t==='badge'&&form.badge&&<span style={{marginLeft:5,background:getBadgeColor(form.badgeColor),color:'white',fontSize:9,fontWeight:700,padding:'1px 6px',borderRadius:10}}>{form.badge}</span>}
              </button>
            ))}
          </div>
          <div style={{padding:20,overflowY:'auto',flex:1}}>
            {tab==='basic'&&(
              <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:12}}>
                <div style={{gridColumn:'1/-1'}}><label style={lb}>Description *</label><input className="ci" value={form.desc} onChange={e=>set('desc',e.target.value)} placeholder="Product description" style={ip}/></div>
                <div><label style={lb}>Model *</label><input className="ci" value={form.model} onChange={e=>set('model',e.target.value)} placeholder="Model number" style={ip}/></div>
                <div><label style={lb}>Series</label><input className="ci" value={form.series} onChange={e=>set('series',e.target.value)} placeholder="Series name" style={ip}/></div>
                <div><label style={lb}>Status</label><select className="ci" value={form.isActive?'active':'inactive'} onChange={e=>set('isActive',e.target.value==='active')} style={ip}><option value="active">Active</option><option value="inactive">Inactive</option></select></div>
              </div>
            )}
            {tab==='badge'&&(
              <BadgePicker
                badge={form.badge}
                badgeColor={form.badgeColor}
                onChange={({badge, badgeColor}) => { set('badge', badge); set('badgeColor', badgeColor); }}
              />
            )}
            {tab==='image'&&(
              <div>
                <div style={{display:'flex',gap:8,marginBottom:12}}>
                  {['upload','url'].map(t=><button key={t} onClick={()=>setImageTab(t)} style={{flex:1,padding:'8px',borderRadius:7,border:'none',cursor:'pointer',fontWeight:700,fontSize:12,background:imageTab===t?'#f59e0b':'rgba(255,255,255,0.06)',color:imageTab===t?'#000':'#8899bb'}}>{t==='upload'?'Upload File':'URL / Path'}</button>)}
                </div>
                {imageTab==='upload'?(
                  <div><input ref={fileRef} type="file" accept="image/*" onChange={handleUpload} style={{display:'none'}}/>
                  <button onClick={()=>fileRef.current?.click()} style={{width:'100%',padding:'20px',border:'2px dashed rgba(255,255,255,0.15)',borderRadius:10,background:'rgba(255,255,255,0.03)',cursor:'pointer',fontWeight:600,fontSize:13,color:'#8899bb',display:'flex',flexDirection:'column',alignItems:'center',gap:6}}>
                    <Upload size={22} color="#3d4f6b"/>{uploading?'Uploading...':'Click to upload'}
                  </button></div>
                ):(
                  <div><label style={lb}>Image Path or URL</label><input className="ci" value={form.image} onChange={e=>set('image',e.target.value)} placeholder="/handdryer/1.webp or https://..." style={ip}/></div>
                )}
                {/* ✅ FIXED: uses resolveImage() instead of hardcoded localhost:3000 */}
                {form.image&&<div style={{marginTop:12,textAlign:'center',background:'rgba(255,255,255,0.03)',borderRadius:10,padding:12,border:'1px solid rgba(255,255,255,0.08)',position:'relative'}}>
                  <button onClick={()=>set('image','')} style={{position:'absolute',top:6,right:6,background:'rgba(239,68,68,0.2)',border:'none',borderRadius:'50%',width:22,height:22,display:'flex',alignItems:'center',justifyContent:'center',cursor:'pointer',color:'#ef4444',fontWeight:700}}>✕</button>
                  <img src={resolveImage(form.image)} style={{maxHeight:120,maxWidth:'100%',objectFit:'contain'}} onError={e=>{e.target.style.display='none';}}/>
                </div>}
              </div>
            )}
            {tab==='specs'&&(
              <div>
                <div style={{marginBottom:16}}>
                  <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:10}}>
                    <p style={{margin:0,fontWeight:700,fontSize:12,color:'#8899bb'}}>⚡ Specs Pills</p>
                    <button onClick={addSpec} style={{background:'#f59e0b',color:'#000',border:'none',borderRadius:7,padding:'4px 10px',cursor:'pointer',fontSize:12,fontWeight:700}}>+ Add</button>
                  </div>
                  {form.specs.map((spec,i)=>(
                    <div key={i} style={{display:'flex',gap:8,marginBottom:8,alignItems:'center'}}>
                      <input className="ci" value={spec.label} onChange={e=>updateSpec(i,'label',e.target.value)} placeholder="Label" style={{...ip,flex:1}}/>
                      <input className="ci" value={spec.value} onChange={e=>updateSpec(i,'value',e.target.value)} placeholder="Value" style={{...ip,flex:1}}/>
                      <button onClick={()=>removeSpec(i)} style={{background:'rgba(239,68,68,0.15)',color:'#ef4444',border:'1px solid rgba(239,68,68,0.3)',borderRadius:7,width:32,height:36,display:'flex',alignItems:'center',justifyContent:'center',cursor:'pointer',flexShrink:0}}>✕</button>
                    </div>
                  ))}
                </div>
                <div style={{borderTop:'1px solid rgba(255,255,255,0.06)',paddingTop:14}}>
                  <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:10}}>
                    <p style={{margin:0,fontWeight:700,fontSize:12,color:'#8899bb'}}>📊 Technical Specs</p>
                    <button onClick={addFullSpec} style={{background:'#f59e0b',color:'#000',border:'none',borderRadius:7,padding:'4px 10px',cursor:'pointer',fontSize:12,fontWeight:700}}>+ Add</button>
                  </div>
                  {Object.entries(form.fullSpecs).map(([key,value])=>(
                    <div key={key} style={{display:'flex',gap:8,marginBottom:8,alignItems:'center'}}>
                      <input className="ci" value={key} onChange={e=>updateFSKey(key,e.target.value)} placeholder="e.g. Motor Type" style={{...ip,flex:1}}/>
                      <input className="ci" value={value} onChange={e=>updateFSVal(key,e.target.value)} placeholder="e.g. Brushless DC" style={{...ip,flex:1}}/>
                      <button onClick={()=>removeFullSpec(key)} style={{background:'rgba(239,68,68,0.15)',color:'#ef4444',border:'1px solid rgba(239,68,68,0.3)',borderRadius:7,width:32,height:36,display:'flex',alignItems:'center',justifyContent:'center',cursor:'pointer',flexShrink:0}}>✕</button>
                    </div>
                  ))}
                  {Object.keys(form.fullSpecs).length===0&&<p style={{fontSize:12,color:'#3d4f6b',textAlign:'center',padding:'8px 0'}}>No technical specs yet.</p>}
                </div>
              </div>
            )}
            {tab==='features'&&(
              <div>
                <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:10}}>
                  <p style={{margin:0,fontWeight:700,fontSize:12,color:'#8899bb'}}>✅ Key Features</p>
                  <button onClick={addFeature} style={{background:'#f59e0b',color:'#000',border:'none',borderRadius:7,padding:'4px 10px',cursor:'pointer',fontSize:12,fontWeight:700}}>+ Add</button>
                </div>
                {form.features.map((feature,i)=>(
                  <div key={i} style={{display:'flex',gap:8,marginBottom:8,alignItems:'center'}}>
                    <input className="ci" value={feature} onChange={e=>updateFeature(i,e.target.value)} placeholder="e.g. High-speed brushless motor" style={{...ip,flex:1}}/>
                    <button onClick={()=>removeFeature(i)} style={{background:'rgba(239,68,68,0.15)',color:'#ef4444',border:'1px solid rgba(239,68,68,0.3)',borderRadius:7,width:32,height:36,display:'flex',alignItems:'center',justifyContent:'center',cursor:'pointer',flexShrink:0}}>✕</button>
                  </div>
                ))}
              </div>
            )}
          </div>
          <div style={{padding:'12px 20px 18px',display:'flex',justifyContent:'space-between',alignItems:'center',borderTop:'1px solid rgba(255,255,255,0.06)',background:'rgba(255,255,255,0.02)',flexShrink:0}}>
            <div style={{display:'flex',gap:4}}>
              {tabs.map(t=><div key={t} style={{width:7,height:7,borderRadius:'50%',background:tab===t?'#f59e0b':'rgba(255,255,255,0.1)'}}/>)}
            </div>
            <div style={{display:'flex',gap:8}}>
              <button onClick={onClose} style={{background:'rgba(255,255,255,0.05)',border:'1px solid rgba(255,255,255,0.1)',padding:'8px 16px',borderRadius:8,cursor:'pointer',fontWeight:600,fontSize:13,color:'#8899bb'}}>Cancel</button>
              <button onClick={()=>onSave(form)} disabled={saving} style={{background:saving?'rgba(245,158,11,0.5)':'linear-gradient(135deg,#f59e0b,#d97706)',color:'#000',border:'none',padding:'8px 20px',borderRadius:8,cursor:saving?'not-allowed':'pointer',fontWeight:700,fontSize:13}}>
                {saving?'Saving...':'Save Product'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </Portal>
  );
};

// ── PRODUCT CARD ──────────────────────────────────────────────────────────────
const ProductCard = ({product,onEdit,onDelete}) => (
  <div style={{background:'#0e1628',borderRadius:12,border:'1px solid rgba(255,255,255,0.07)',overflow:'hidden',transition:'all 0.2s'}}
    onMouseEnter={e=>{e.currentTarget.style.boxShadow='0 8px 24px rgba(0,0,0,0.3)';e.currentTarget.style.transform='translateY(-2px)';}}
    onMouseLeave={e=>{e.currentTarget.style.boxShadow='none';e.currentTarget.style.transform='translateY(0)';}}>
    <div style={{position:'relative',paddingBottom:'100%',background:'rgba(255,255,255,0.03)'}}>
      <div style={{position:'absolute',inset:0,padding:12,display:'flex',alignItems:'center',justifyContent:'center'}}>
        {/* ✅ FIXED: uses resolveImage() instead of hardcoded localhost:3000 */}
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

// ── PRODUCTS VIEW ─────────────────────────────────────────────────────────────
const FIXED_SLUGS = ['hand-dryers','urinal-sensors','sensor-taps','washroom-panels','soap-dispensers','sanitizer-dispensers'];
const ProductsView = ({subcategory,onBack}) => {
  const [products,setProducts] = useState([]);
  const [loading,setLoading] = useState(true);
  const [search,setSearch] = useState('');
  const [editProduct,setEditProduct] = useState(null);
  const [addingNew,setAddingNew] = useState(false);
  const [deleteProduct,setDeleteProduct] = useState(null);
  const [saving,setSaving] = useState(false);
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
  const handleSave = async (form) => {
    setSaving(true);
    try { const r=await fetch(`${API_URL}/${apiBase}/${apiSlug}/${editProduct.id}`,{method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify(form)}); if(!r.ok) throw new Error(); showToast('✅ Product updated!'); setEditProduct(null); fetchProducts(); }
    catch{ showToast('Failed to update','error'); } finally{ setSaving(false); }
  };
  const handleCreate = async (form) => {
    setSaving(true);
    try { const r=await fetch(`${API_URL}/${apiBase}/${apiSlug}`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...form,series:subcategory.name,categoryId:subcategory.id})}); if(!r.ok) throw new Error(); showToast('✅ Product created!'); setAddingNew(false); fetchProducts(); }
    catch{ showToast('Failed to create','error'); } finally{ setSaving(false); }
  };
  const handleConfirmDelete = async () => {
    setSaving(true);
    try { const r=await fetch(`${API_URL}/${apiBase}/${apiSlug}/${deleteProduct.id}`,{method:'DELETE'}); if(!r.ok) throw new Error(); showToast('✅ Deleted!'); setDeleteProduct(null); fetchProducts(); }
    catch{ showToast('Failed to delete','error'); } finally{ setSaving(false); }
  };
  return (
    <div style={{fontFamily:"'Outfit',sans-serif"}}>
      <style>{CSS}</style>
      <div style={{display:'flex',alignItems:'center',gap:12,marginBottom:16}}>
        <button onClick={onBack} style={{background:'rgba(255,255,255,0.05)',border:'1px solid rgba(255,255,255,0.1)',borderRadius:9,width:36,height:36,display:'flex',alignItems:'center',justifyContent:'center',cursor:'pointer',flexShrink:0,fontSize:18,color:'#8899bb'}}>←</button>
        <div style={{flex:1,minWidth:0}}>
          <h2 style={{margin:0,fontSize:18,fontWeight:800,color:'#eef2ff'}}>{subcategory.title||subcategory.name}</h2>
          <p style={{margin:'1px 0 0',color:'#3d4f6b',fontSize:12}}>{products.length} products</p>
        </div>
        <button onClick={fetchProducts} style={{background:'rgba(255,255,255,0.05)',border:'1px solid rgba(255,255,255,0.1)',borderRadius:9,width:34,height:34,display:'flex',alignItems:'center',justifyContent:'center',cursor:'pointer',flexShrink:0,fontSize:16,color:'#8899bb'}}>↻</button>
        <button onClick={()=>setAddingNew(true)} style={{background:'linear-gradient(135deg,#f59e0b,#d97706)',color:'#000',border:'none',padding:'8px 16px',borderRadius:9,cursor:'pointer',fontWeight:700,fontSize:13,display:'flex',alignItems:'center',gap:6,flexShrink:0}}>
          + Add Product
        </button>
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
          <h3 style={{margin:'0 0 6px',color:'#8899bb',fontWeight:700,fontSize:15}}>No products yet</h3>
          <button onClick={()=>setAddingNew(true)} style={{background:'linear-gradient(135deg,#f59e0b,#d97706)',color:'#000',border:'none',padding:'9px 18px',borderRadius:9,cursor:'pointer',fontWeight:700,fontSize:13,marginTop:10}}>+ Add First Product</button>
        </div>
      ):(
        <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fill,minmax(180px,1fr))',gap:14}}>
          {filtered.map(p=><ProductCard key={p.id} product={p} onEdit={()=>setEditProduct(p)} onDelete={()=>setDeleteProduct(p)}/>)}
        </div>
      )}
      {editProduct&&<ProductEditModal product={editProduct} onClose={()=>setEditProduct(null)} onSave={handleSave} saving={saving}/>}
      {addingNew&&<ProductEditModal product={{series:subcategory.name,specs:[{label:'Type',value:''}],fullSpecs:{},features:[''],badge:'',badgeColor:'bg-amber-500',rating:4.5,reviews:0}} onClose={()=>setAddingNew(false)} onSave={handleCreate} saving={saving}/>}
      {deleteProduct&&<DeleteConfirm name={deleteProduct.desc} onCancel={()=>setDeleteProduct(null)} onConfirm={handleConfirmDelete} saving={saving}/>}
      {toast&&<Toast message={toast.message} type={toast.type} onClose={()=>setToast(null)}/>}
    </div>
  );
};

// ── MAIN CATEGORIES ───────────────────────────────────────────────────────────
const Categories = () => {
  const [categories,setCategories] = useState([]);
  const [loading,setLoading] = useState(true);
  const [search,setSearch] = useState('');
  const [expandedIds,setExpandedIds] = useState({});
  const [toast,setToast] = useState(null);
  const [modal,setModal] = useState(null);
  const [selectedCat,setSelectedCat] = useState(null);
  const [saving,setSaving] = useState(false);
  const [form,setForm] = useState({});
  const [activeSubcategory,setActiveSubcategory] = useState(null);
  const [hoveredId,setHoveredId] = useState(null);
  const [hoveredSubId,setHoveredSubId] = useState(null);
  const [draggedId,setDraggedId] = useState(null);
  const [dragOverId,setDragOverId] = useState(null);

  const showToast = (m,t='success') => { setToast({message:m,type:t}); setTimeout(()=>setToast(null),4000); };

  const fetchCategories = async () => {
    try {
      setLoading(true);
      const r = await fetch(`${API_URL}/categories`);
      const data = await r.json();
      setCategories(data);
      const exp = {};
      data.forEach(c=>{exp[c.id]=true;});
      setExpandedIds(exp);
    } catch{ showToast('Failed to load','error'); }
    finally{ setLoading(false); }
  };
  useEffect(()=>{fetchCategories();},[]);

  const reorderMain = async (dragId,overId,arr) => {
    if(!dragId||!overId||dragId===overId) return;
    arr=[...arr];
    const fromIdx=arr.findIndex(c=>c.id===dragId);
    const toIdx=arr.findIndex(c=>c.id===overId);
    if(fromIdx===-1||toIdx===-1) return;
    arr.splice(toIdx,0,arr.splice(fromIdx,1)[0]);
    const orders=arr.map((item,idx)=>({id:item.id,sortOrder:idx}));
    try { await fetch(`${API_URL}/categories/reorder`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({orders})}); fetchCategories(); }
    catch{ showToast('Failed to save order','error'); }
  };

  const toggleExpand = (id) => setExpandedIds(p=>({...p,[id]:!p[id]}));
  const openAddParent = () => { setForm({name:'',slug:'',title:'',description:'',parentId:null,sortOrder:-1}); setSelectedCat(null); setModal('add-parent'); };
  const openAddSub = (parent) => { setForm({name:'',slug:'',title:'',description:'',parentId:parent.id}); setSelectedCat(parent); setModal('add-sub'); };
  const openEdit = (cat) => { setForm({name:cat.name,slug:cat.slug,title:cat.title||cat.name||'',description:cat.description||'',parentId:cat.parentId||null}); setSelectedCat(cat); setModal('edit'); };
  const openDelete = (cat) => { setSelectedCat(cat); setModal('delete'); };

  const handleSave = async () => {
    if(!form.title?.trim()&&!form.name?.trim()) { showToast('Title is required','error'); return; }
    setSaving(true);
    try {
      const isEdit=modal==='edit';
      const isMainCat=!selectedCat?.parentId;
      const payload=isMainCat
        ?{...form,name:form.name,title:form.title||null,description:form.description}
        :{...form,title:form.title||form.name,name:selectedCat?.name||form.name};
      const r=await fetch(
        isEdit?`${API_URL}/categories/${selectedCat.id}`:`${API_URL}/categories`,
        {method:isEdit?'PUT':'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)}
      );
      const data=await r.json();
      if(!r.ok) throw new Error(data.error||'Failed');
      showToast(isEdit?'✅ Updated!':'✅ Created!');
      setModal(null); fetchCategories();
    } catch(err){ showToast(err.message,'error'); } finally{ setSaving(false); }
  };

  const handleDelete = async () => {
    setSaving(true);
    try {
      const r=await fetch(`${API_URL}/categories/${selectedCat.id}`,{method:'DELETE'});
      const data=await r.json();
      if(!r.ok) throw new Error(data.error||'Failed');
      showToast('✅ Deleted!'); setModal(null); fetchCategories();
    } catch(err){ showToast(err.message,'error'); } finally{ setSaving(false); }
  };

  const totalSubs = categories.reduce((acc,c)=>acc+(c.subcategories?.length||0),0);
  const filtered = categories.filter(c=>
    (c.title||c.name).toLowerCase().includes(search.toLowerCase())||
    (c.subcategories||[]).some(s=>(s.title||s.name).toLowerCase().includes(search.toLowerCase()))
  );

  if(activeSubcategory) return (
    <div style={{fontFamily:"'Outfit',sans-serif"}}>
      <style>{CSS}</style>
      <ProductsView subcategory={activeSubcategory} onBack={()=>setActiveSubcategory(null)}/>
    </div>
  );

  return (
    <div style={{fontFamily:"'Outfit',sans-serif", color:'#eef2ff'}}>
      <style>{CSS}</style>
      <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:16}}>
        <div>
          <h1 style={{fontSize:20,fontWeight:900,color:'#eef2ff',margin:0,letterSpacing:'-0.02em'}}>Categories</h1>
          <p style={{color:'#3d4f6b',margin:'2px 0 0',fontSize:12}}>Drag to reorder · Click subcategory to manage products</p>
        </div>
        <button onClick={openAddParent} style={{background:'linear-gradient(135deg,#f59e0b,#d97706)',color:'#000',border:'none',padding:'9px 16px',borderRadius:10,cursor:'pointer',fontWeight:700,fontSize:13,display:'flex',alignItems:'center',gap:6,boxShadow:'0 4px 14px rgba(245,158,11,0.3)'}}>
          + Add Category
        </button>
      </div>
      <div style={{display:'grid',gridTemplateColumns:'repeat(3,1fr)',gap:10,marginBottom:14}}>
        {[
          {label:'Main',  value:categories.length,            color:'#f59e0b', bg:'rgba(245,158,11,0.1)', border:'rgba(245,158,11,0.2)', Icon:FolderOpen},
          {label:'Sub',   value:totalSubs,                    color:'#3b82f6', bg:'rgba(59,130,246,0.1)', border:'rgba(59,130,246,0.2)', Icon:Layers},
          {label:'Total', value:categories.length+totalSubs,  color:'#10b981', bg:'rgba(16,185,129,0.1)', border:'rgba(16,185,129,0.2)', Icon:Grid3X3},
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
      <div style={{background:'rgba(255,255,255,0.04)',borderRadius:10,padding:'9px 14px',marginBottom:12,display:'flex',alignItems:'center',gap:10,border:'1px solid rgba(255,255,255,0.08)'}}>
        <Search size={15} color="#3d4f6b"/>
        <input type="text" placeholder="Search categories..." value={search} onChange={e=>setSearch(e.target.value)} style={{border:'none',outline:'none',fontSize:13,flex:1,background:'transparent',color:'#eef2ff'}}/>
        {search&&<button onClick={()=>setSearch('')} style={{background:'rgba(255,255,255,0.08)',border:'none',cursor:'pointer',borderRadius:5,padding:'2px 7px',color:'#8899bb',fontSize:11}}>✕ Clear</button>}
      </div>
      {loading?(
        <div style={{textAlign:'center',padding:60}}><div style={{width:32,height:32,border:'3px solid #f59e0b',borderTopColor:'transparent',borderRadius:'50%',animation:'spin 0.8s linear infinite',margin:'0 auto 12px'}}/><p style={{color:'#3d4f6b',fontSize:13}}>Loading...</p></div>
      ):(
        <div style={{display:'flex',flexDirection:'column',gap:6}}>
          {filtered.map((parent)=>{
            const iconData=getIconData(parent.slug);
            const IconComp=iconData.icon;
            const {color,bg,border}=iconData;
            const isExpanded=expandedIds[parent.id];
            const subs=parent.subcategories||[];
            const isHovered=hoveredId===parent.id;
            const isDragging=draggedId===parent.id;
            const isDragOver=dragOverId===parent.id;
            return (
              <div key={parent.id}
                draggable
                onDragStart={e=>{e.dataTransfer.effectAllowed='move';setDraggedId(parent.id);}}
                onDragEnd={()=>{reorderMain(draggedId,dragOverId,categories);setDraggedId(null);setDragOverId(null);}}
                onDragOver={e=>{e.preventDefault();e.dataTransfer.dropEffect='move';setDragOverId(parent.id);}}
                onDragLeave={()=>setDragOverId(null)}
                className='cat-card'
                style={{background:isDragOver?'rgba(245,158,11,0.08)':'rgba(255,255,255,0.03)',borderRadius:10,border:isDragOver?'1.5px dashed #f59e0b':isDragging?'1px solid rgba(245,158,11,0.4)':'1px solid rgba(255,255,255,0.07)',overflow:'hidden',transition:'all 0.15s',opacity:isDragging?0.45:1,transform:isDragging?'scale(0.98)':'scale(1)'}}>
                <div onMouseEnter={()=>setHoveredId(parent.id)} onMouseLeave={()=>setHoveredId(null)}
                  style={{display:'flex',alignItems:'center',gap:8,padding:'10px 12px',borderBottom:isExpanded&&subs.length>0?'1px solid rgba(255,255,255,0.05)':'none'}}>
                  <div title="Drag to reorder" style={{cursor:'grab',flexShrink:0,display:'flex',flexDirection:'column',gap:2.5,padding:'3px 2px',opacity:isHovered?0.8:0.2,transition:'opacity 0.15s'}}>
                    {[0,1,2].map(i=>(<div key={i} style={{display:'flex',gap:2.5}}>{[0,1].map(j=><div key={j} style={{width:3,height:3,borderRadius:'50%',background:isDragging?'#f59e0b':'#8899bb'}}/>)}</div>))}
                  </div>
                  <button onClick={()=>toggleExpand(parent.id)} style={{background:'none',border:'none',cursor:subs.length>0?'pointer':'default',width:18,height:18,display:'flex',alignItems:'center',justifyContent:'center',flexShrink:0,color:'#3d4f6b',padding:0}}>
                    {subs.length>0?(isExpanded?<ChevronDown size={13}/>:<ChevronRight size={13}/>):<span style={{width:13}}/>}
                  </button>
                  <div style={{width:32,height:32,borderRadius:8,background:bg,border:`1px solid ${border}`,display:'flex',alignItems:'center',justifyContent:'center',flexShrink:0}}>
                    <IconComp size={15} color={color}/>
                  </div>
                  <div style={{flex:1,minWidth:0}}>
                    <p style={{margin:0,fontWeight:700,fontSize:13,color:'#eef2ff',overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap'}}>{parent.name}</p>
                    <p style={{margin:'1px 0 0',fontSize:11,color:'#3d4f6b',overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap'}}>{parent.title||parent.description}</p>
                  </div>
                  <span style={{background:`${color}15`,color,fontSize:10,fontWeight:700,padding:'2px 8px',borderRadius:20,border:`1px solid ${color}25`,flexShrink:0,whiteSpace:'nowrap'}}>{subs.length} subs</span>
                  {isHovered&&(
                    <div style={{display:'flex',gap:4,flexShrink:0}}>
                      <button className='act-btn' onClick={()=>openAddSub(parent)} style={btn('rgba(245,158,11,0.12)','#f59e0b','rgba(245,158,11,0.3)')}>+ Sub</button>
                      <button className='act-btn' onClick={()=>openEdit(parent)} style={btn('rgba(59,130,246,0.12)','#60a5fa','rgba(59,130,246,0.3)')}>Edit</button>
                      <button className='act-btn' onClick={()=>openDelete(parent)} style={btn('rgba(239,68,68,0.12)','#f87171','rgba(239,68,68,0.3)')}>Delete</button>
                    </div>
                  )}
                </div>
                {isExpanded&&subs.length>0&&(
                  <div style={{background:'rgba(255,255,255,0.02)'}}>
                    {subs.map((sub,sidx)=>{
                      const isSubHovered=hoveredSubId===sub.id;
                      return (
                        <div key={sub.id}
                          onMouseEnter={()=>setHoveredSubId(sub.id)}
                          onMouseLeave={()=>setHoveredSubId(null)}
                          onClick={()=>setActiveSubcategory({...sub,parentSlug:parent.slug})}
                          className="sub-row"
                          style={{display:'flex',alignItems:'center',gap:8,padding:'8px 12px 8px 56px',borderBottom:sidx<subs.length-1?'1px solid rgba(255,255,255,0.04)':'none',cursor:'pointer',transition:'background 0.15s'}}>
                          <div style={{width:5,height:5,borderRadius:'50%',background:color,flexShrink:0}}/>
                          <div style={{flex:1,minWidth:0}}>
                            <p style={{margin:0,fontWeight:600,fontSize:12,color:'#8899bb',overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap'}}>{sub.title||sub.name}</p>
                            {sub.description&&<p style={{margin:'1px 0 0',fontSize:10,color:'#3d4f6b',overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap'}}>{sub.description}</p>}
                          </div>
                          <span style={{fontSize:10,color,fontWeight:700,background:`${color}10`,padding:'2px 8px',borderRadius:20,border:`1px solid ${color}20`,whiteSpace:'nowrap',flexShrink:0}}>View →</span>
                          {isSubHovered&&(
                            <div style={{display:'flex',gap:4,flexShrink:0}} onClick={e=>e.stopPropagation()}>
                              <button onClick={()=>openEdit(sub)} style={btn('rgba(59,130,246,0.12)','#60a5fa','rgba(59,130,246,0.3)')}>Edit</button>
                              <button onClick={()=>openDelete(sub)} style={btn('rgba(239,68,68,0.12)','#f87171','rgba(239,68,68,0.3)')}>Delete</button>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
          {filtered.length===0&&!loading&&(
            <div style={{textAlign:'center',padding:50,background:'rgba(255,255,255,0.02)',borderRadius:14,border:'2px dashed rgba(255,255,255,0.08)'}}>
              <Tag size={38} color="#3d4f6b" style={{marginBottom:12}}/>
              <h3 style={{margin:'0 0 4px',color:'#8899bb',fontWeight:700,fontSize:14}}>No categories found</h3>
              <button onClick={openAddParent} style={{background:'linear-gradient(135deg,#f59e0b,#d97706)',color:'#000',border:'none',padding:'8px 18px',borderRadius:9,cursor:'pointer',fontWeight:700,fontSize:13,marginTop:10}}>+ Add Category</button>
            </div>
          )}
        </div>
      )}
      {(modal==='add-parent'||modal==='add-sub'||modal==='edit')&&(
        <Modal
          title={modal==='edit'?`Edit: ${selectedCat?.title||selectedCat?.name}`:modal==='add-sub'?'Add Subcategory':'Add New Category'}
          subtitle={modal==='add-sub'?`Under: ${selectedCat?.title||selectedCat?.name}`:undefined}
          onClose={()=>setModal(null)} onSave={handleSave} saving={saving}
        >
          {modal==='add-sub'&&(
            <div style={{background:'rgba(245,158,11,0.08)',border:'1px solid rgba(245,158,11,0.2)',borderRadius:8,padding:'8px 12px',marginBottom:14,display:'flex',alignItems:'center',gap:8}}>
              <Layers size={13} color="#f59e0b"/>
              <p style={{margin:0,fontSize:12,color:'#f59e0b',fontWeight:600}}>Under: <strong>{selectedCat?.title||selectedCat?.name}</strong></p>
            </div>
          )}
          {modal==='edit'&&!selectedCat?.parentId&&(
            <>
              <div style={{background:'rgba(34,197,94,0.08)',border:'1px solid rgba(34,197,94,0.2)',borderRadius:8,padding:'8px 12px',marginBottom:14}}>
                <p style={{margin:0,fontSize:12,color:'#22c55e',fontWeight:600}}>✅ Products are safe! Only the category name will change.</p>
              </div>
              <div style={{marginBottom:14}}><label style={lb}>Category Name *</label><input className="ci" value={form.name||''} onChange={e=>setForm(p=>({...p,name:e.target.value}))} placeholder="e.g. Hand Dryers" style={ip} autoFocus/><p style={{fontSize:11,color:'#3d4f6b',margin:'4px 0 0'}}>Shown in website navigation bar</p></div>
              <div style={{marginBottom:14}}><label style={lb}>Website Heading</label><input className="ci" value={form.title||''} onChange={e=>setForm(p=>({...p,title:e.target.value}))} placeholder="e.g. ISI Certified Hand Dryers" style={ip}/></div>
              <div><label style={lb}>Description</label><textarea className="ci" value={form.description} onChange={e=>setForm(p=>({...p,description:e.target.value}))} rows={2} placeholder="e.g. ISI Certified high-speed hand dryers" style={{...ip,resize:'vertical',lineHeight:1.5}}/></div>
            </>
          )}
          {modal==='edit'&&selectedCat?.parentId&&(
            <>
              <div style={{background:'rgba(34,197,94,0.08)',border:'1px solid rgba(34,197,94,0.2)',borderRadius:8,padding:'8px 12px',marginBottom:14}}>
                <p style={{margin:0,fontSize:12,color:'#22c55e',fontWeight:600}}>✅ Products are safe! Only heading & description will change.</p>
              </div>
              <div style={{marginBottom:14}}><label style={lb}>Website Heading</label><input className="ci" value={form.title||''} onChange={e=>setForm(p=>({...p,title:e.target.value}))} placeholder="e.g. Automatic Urinal Sensors" style={ip} autoFocus/></div>
              <div><label style={lb}>Description</label><textarea className="ci" value={form.description} onChange={e=>setForm(p=>({...p,description:e.target.value}))} rows={2} placeholder="e.g. Battery & Hardwired Options Available" style={{...ip,resize:'vertical',lineHeight:1.5}}/></div>
            </>
          )}
          {modal==='add-parent'&&(
            <>
              <div style={{marginBottom:14}}><label style={lb}>Category Name *</label><input className="ci" value={form.name||''} onChange={e=>setForm(p=>({...p,name:e.target.value,slug:e.target.value.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/(^-|-$)/g,'')}))} placeholder="e.g. Hand Dryers" style={ip} autoFocus/></div>
              <div style={{marginBottom:14}}><label style={lb}>Website Heading</label><input className="ci" value={form.title||''} onChange={e=>setForm(p=>({...p,title:e.target.value}))} placeholder="e.g. ISI Certified Hand Dryers" style={ip}/></div>
              <div><label style={lb}>Description</label><textarea className="ci" value={form.description} onChange={e=>setForm(p=>({...p,description:e.target.value}))} rows={2} placeholder="e.g. ISI Certified high-speed hand dryers" style={{...ip,resize:'vertical',lineHeight:1.5}}/></div>
            </>
          )}
          {modal==='add-sub'&&(
            <>
              <div style={{marginBottom:14}}><label style={lb}>Subcategory Name *</label><input className="ci" value={form.name||''} onChange={e=>setForm(p=>({...p,name:e.target.value,slug:e.target.value.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/(^-|-$)/g,'')}))} placeholder="e.g. Automatic" style={ip} autoFocus/><p style={{fontSize:11,color:'#3d4f6b',margin:'4px 0 0'}}>Internal name — links products to this subcategory</p></div>
              <div style={{marginBottom:14}}><label style={lb}>Website Heading</label><input className="ci" value={form.title||''} onChange={e=>setForm(p=>({...p,title:e.target.value}))} placeholder="e.g. Automatic Urinal Sensors" style={ip}/></div>
              <div><label style={lb}>Description</label><textarea className="ci" value={form.description} onChange={e=>setForm(p=>({...p,description:e.target.value}))} rows={2} placeholder="e.g. Battery & Hardwired Options Available" style={{...ip,resize:'vertical',lineHeight:1.5}}/></div>
            </>
          )}
        </Modal>
      )}
      {modal==='delete'&&<DeleteConfirm name={selectedCat?.title||selectedCat?.name} onCancel={()=>setModal(null)} onConfirm={handleDelete} saving={saving}/>}
      {toast&&<Toast message={toast.message} type={toast.type} onClose={()=>setToast(null)}/>}
    </div>
  );
};

export default Categories;