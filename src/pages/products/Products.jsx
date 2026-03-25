import React, { useState, useEffect } from 'react';
import {
  Wind, Droplet, Zap, LayoutGrid, FlaskConical, Shield,
  ArrowLeft, Search, Package, RefreshCw, Star
} from 'lucide-react';

// Next.js frontend URL
const NEXT_URL = 'http://localhost:3000';

const CATEGORIES = [
  { id: 'hand-dryers',          name: 'Hand Dryers',          icon: Wind,         color: '#f59e0b', bg: '#fef3c7', border: '#fcd34d', image: '/handdryer/1.webp' },
  { id: 'sanitizer-dispensers', name: 'Sanitizer Dispensers', icon: Shield,       color: '#ef4444', bg: '#fee2e2', border: '#fca5a5', image: '/sanitizer/1.webp' },
  { id: 'sensor-taps',          name: 'Sensor Taps',          icon: Zap,          color: '#10b981', bg: '#d1fae5', border: '#6ee7b7', image: '/Sensortaps/1.webp' },
  { id: 'soap-dispensers',      name: 'Soap Dispensers',      icon: FlaskConical, color: '#ec4899', bg: '#fce7f3', border: '#f9a8d4', image: '/soapdispenser/1.webp' },
  { id: 'urinal-sensors',       name: 'Urinal Sensors',       icon: Droplet,      color: '#3b82f6', bg: '#dbeafe', border: '#93c5fd', image: '/urinalsensor/1.webp' },
  { id: 'washroom-panels',      name: 'Washroom Panels',      icon: LayoutGrid,   color: '#8b5cf6', bg: '#ede9fe', border: '#c4b5fd', image: '/washroom/1.webp' },
];

const CSS = `
  @keyframes spin{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}
  .card{transition:box-shadow 0.2s,transform 0.2s}
  .card:hover{box-shadow:0 8px 24px rgba(0,0,0,0.1)!important;transform:translateY(-2px)}
`;

// ── PRODUCT CARD (read only) ───────────────────────────────────────────────────
const ProductCard = ({ product, categoryColor }) => (
  <div className="card" style={{ background:'white', borderRadius:12, border:'1px solid #e5e7eb', overflow:'hidden' }}>
    <div style={{ position:'relative', paddingBottom:'100%', background:'#f8fafc' }}>
      <div style={{ position:'absolute', inset:0, padding:10, display:'flex', alignItems:'center', justifyContent:'center' }}>
        <img
          src={`${NEXT_URL}${product.images?.[0] || ''}`}
          alt={product.name}
          style={{ width:'80%', height:'80%', objectFit:'contain' }}
          onError={e => { e.target.src = 'https://placehold.co/300x300/f3f4f6/9ca3af?text=No+Image'; }}
        />
      </div>
      <div style={{ position:'absolute', top:6, right:6, background:'rgba(255,255,255,0.95)', borderRadius:20, padding:'2px 6px', display:'flex', alignItems:'center', gap:2 }}>
        <Star size={9} color="#f59e0b" fill="#f59e0b"/>
        <span style={{ fontSize:9, fontWeight:700 }}>{product.rating}</span>
      </div>
    </div>
    <div style={{ padding:'10px 10px 8px' }}>
      <p style={{ fontSize:10, color:'#d97706', fontWeight:600, margin:'0 0 2px' }}>{product.modelCode}</p>
      <p style={{ fontSize:11, fontWeight:600, color:'#111827', margin:0, lineHeight:1.4, display:'-webkit-box', WebkitLineClamp:2, WebkitBoxOrient:'vertical', overflow:'hidden', minHeight:30 }}>{product.name}</p>
    </div>
  </div>
);

// ── PRODUCTS VIEW ─────────────────────────────────────────────────────────────
const ProductsView = ({ category, onBack }) => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [error, setError] = useState(false);

  const fetchProducts = async () => {
    setLoading(true);
    setError(false);
    try {
      const r = await fetch(`${NEXT_URL}/api/products?category=${category.id}`);
      if (!r.ok) throw new Error();
      const d = await r.json();
      setProducts(Array.isArray(d) ? d : []);
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchProducts(); }, [category]);

  const filtered = products.filter(p =>
    p.name?.toLowerCase().includes(search.toLowerCase()) ||
    p.modelCode?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div>
      {/* Header */}
      <div style={{ display:'flex', alignItems:'center', gap:12, marginBottom:20 }}>
        <button onClick={onBack} style={{ background:'white', border:'1.5px solid #e5e7eb', borderRadius:9, width:36, height:36, display:'flex', alignItems:'center', justifyContent:'center', cursor:'pointer', flexShrink:0 }}>
          <ArrowLeft size={15} color="#64748b"/>
        </button>
        <div style={{ flex:1 }}>
          <h2 style={{ margin:0, fontSize:18, fontWeight:800, color:'#0f172a' }}>{category.name}</h2>
          <p style={{ margin:'1px 0 0', color:'#94a3b8', fontSize:12 }}>{products.length} products</p>
        </div>
        <button onClick={fetchProducts} style={{ background:'white', border:'1.5px solid #e5e7eb', borderRadius:9, width:34, height:34, display:'flex', alignItems:'center', justifyContent:'center', cursor:'pointer' }}>
          <RefreshCw size={14} color="#64748b"/>
        </button>
      </div>

      {/* Search */}
      <div style={{ background:'white', borderRadius:10, padding:'10px 14px', marginBottom:16, display:'flex', alignItems:'center', gap:10, border:'1.5px solid #e5e7eb' }}>
        <Search size={15} color="#94a3b8"/>
        <input type="text" placeholder="Search products..." value={search} onChange={e => setSearch(e.target.value)}
          style={{ border:'none', outline:'none', fontSize:13, flex:1, background:'transparent', color:'#0f172a' }}/>
        {search && <button onClick={() => setSearch('')} style={{ background:'#f1f5f9', border:'none', cursor:'pointer', color:'#94a3b8', borderRadius:5, padding:'2px 7px', fontSize:11 }}>✕</button>}
      </div>

      {/* Products */}
      {loading ? (
        <div style={{ textAlign:'center', padding:60 }}>
          <div style={{ width:32, height:32, border:'3px solid #f59e0b', borderTopColor:'transparent', borderRadius:'50%', animation:'spin 0.8s linear infinite', margin:'0 auto 12px' }}/>
          <p style={{ color:'#94a3b8', fontSize:13 }}>Loading products...</p>
        </div>
      ) : error ? (
        <div style={{ textAlign:'center', padding:50, background:'white', borderRadius:14, border:'2px dashed #fecaca' }}>
          <p style={{ color:'#ef4444', fontWeight:600 }}>Failed to load products.</p>
          <p style={{ color:'#94a3b8', fontSize:12 }}>Make sure Next.js is running at {NEXT_URL}</p>
          <button onClick={fetchProducts} style={{ background:'#f59e0b', color:'white', border:'none', padding:'8px 16px', borderRadius:8, cursor:'pointer', fontWeight:700, fontSize:13, marginTop:10 }}>Retry</button>
        </div>
      ) : filtered.length === 0 ? (
        <div style={{ textAlign:'center', padding:50, background:'white', borderRadius:14, border:'2px dashed #e5e7eb' }}>
          <Package size={38} color="#d1d5db" style={{ marginBottom:12 }}/>
          <p style={{ color:'#374151', fontWeight:700 }}>No products found</p>
        </div>
      ) : (
        <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(160px,1fr))', gap:14 }}>
          {filtered.map(p => (
            <ProductCard key={p.id} product={p} categoryColor={category.color} />
          ))}
        </div>
      )}
    </div>
  );
};

// ── MAIN ──────────────────────────────────────────────────────────────────────
const Products = () => {
  const [selectedCategory, setSelectedCategory] = useState(null);

  if (selectedCategory) {
    return (
      <div style={{ padding:'20px 24px', background:'#f8fafc', minHeight:'100vh', fontFamily:'system-ui,-apple-system,sans-serif' }}>
        <style>{CSS}</style>
        <ProductsView category={selectedCategory} onBack={() => setSelectedCategory(null)} />
      </div>
    );
  }

  return (
    <div style={{ padding:'20px 24px', background:'#f8fafc', minHeight:'100vh', fontFamily:'system-ui,-apple-system,sans-serif' }}>
      <style>{CSS}</style>

      {/* Header */}
      <div style={{ marginBottom:20 }}>
        <h1 style={{ fontSize:20, fontWeight:900, color:'#0f172a', margin:0 }}>Products</h1>
        <p style={{ color:'#94a3b8', margin:'2px 0 0', fontSize:12 }}>Select a category to view its products</p>
      </div>

      {/* Category Grid */}
      <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(240px,1fr))', gap:16 }}>
        {CATEGORIES.map(cat => {
          const IconComp = cat.icon;
          return (
            <div key={cat.id} className="card" onClick={() => setSelectedCategory(cat)}
              style={{ background:'white', borderRadius:14, border:'1.5px solid #eef0f4', overflow:'hidden', cursor:'pointer', boxShadow:'0 1px 4px rgba(0,0,0,0.04)' }}>
              {/* Image */}
              <div style={{ height:160, background:'#f8fafc', overflow:'hidden', position:'relative' }}>
                <img src={`${NEXT_URL}${cat.image}`} alt={cat.name}
                  style={{ width:'100%', height:'100%', objectFit:'cover' }}
                  onError={e => { e.target.style.display='none'; }} />
                <div style={{ position:'absolute', inset:0, background:'linear-gradient(to top, rgba(0,0,0,0.5), transparent)' }} />
                <div style={{ position:'absolute', bottom:8, left:10, background:'white', borderRadius:20, padding:'2px 8px', fontSize:10, fontWeight:700, color:'#374151' }}>
                  60 products
                </div>
              </div>
              {/* Info */}
              <div style={{ padding:'14px 16px', display:'flex', alignItems:'center', gap:10 }}>
                <div style={{ width:36, height:36, borderRadius:9, background:cat.bg, border:`1.5px solid ${cat.border}`, display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0 }}>
                  <IconComp size={16} color={cat.color} />
                </div>
                <div style={{ flex:1 }}>
                  <p style={{ margin:0, fontWeight:700, fontSize:14, color:'#0f172a' }}>{cat.name}</p>
                  <p style={{ margin:'2px 0 0', fontSize:11, color:'#94a3b8' }}>Click to view products</p>
                </div>
                <div style={{ background:cat.bg, border:`1px solid ${cat.border}`, borderRadius:20, padding:'3px 10px', fontSize:11, fontWeight:700, color:cat.color }}>→</div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default Products;