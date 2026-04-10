import React, { useState, useEffect, useRef } from 'react';
import ReactDOM from 'react-dom';
import {
  Search, Plus, Edit2, Trash2, RefreshCw, ChevronDown,
  Package, Star, CheckCircle2, XCircle, Filter,
  Image as ImageIcon, Upload, Check, Eye, EyeOff
} from 'lucide-react';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
const BASE_URL = import.meta.env.VITE_BASE_URL || 'http://localhost:3000';

const CATEGORY_SLUGS = {
  'hand-dryers':          'hand-dryers',
  'urinal-sensors':       'urinal-sensors',
  'sensor-taps':          'sensor-taps',
  'washroom-panels':      'washroom-panels',
  'soap-dispensers':      'soap-dispensers',
  'sanitizer-dispensers': 'sanitizer-dispensers',
};

const CATEGORY_COLORS = {
  'hand-dryers':          '#f59e0b',
  'urinal-sensors':       '#3b82f6',
  'sensor-taps':          '#10b981',
  'washroom-panels':      '#8b5cf6',
  'soap-dispensers':      '#ec4899',
  'sanitizer-dispensers': '#ef4444',
};

const resolveImage = (src) => {
  if (!src) return '';
  if (src.startsWith('http://') || src.startsWith('https://')) return src;
  return `${BASE_URL}${src}`;
};

const getBadgeColor = (b = '') => {
  if (b.includes('amber'))  return '#f59e0b';
  if (b.includes('purple')) return '#8b5cf6';
  if (b.includes('blue'))   return '#3b82f6';
  if (b.includes('green'))  return '#10b981';
  if (b.includes('red'))    return '#ef4444';
  if (b.includes('gray-8') || b.includes('grey-8')) return '#1f2937';
  if (b.includes('pink'))   return '#ec4899';
  if (b.includes('indigo')) return '#6366f1';
  return '#f59e0b';
};

const CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@400;500;600;700;800;900&display=swap');
  @keyframes spin    { from{transform:rotate(0deg)} to{transform:rotate(360deg)} }
  @keyframes slideUp { from{opacity:0;transform:translateY(12px)} to{opacity:1;transform:translateY(0)} }
  @keyframes toastIn { from{opacity:0;transform:translateX(-50%) translateY(-16px)} to{opacity:1;transform:translateX(-50%) translateY(0)} }
  @keyframes fadeIn  { from{opacity:0} to{opacity:1} }
  .prod-row { transition: background 0.15s; }
  .prod-row:hover { background: rgba(255,255,255,0.04) !important; }
  .ci:focus { border-color:#f59e0b!important; box-shadow:0 0 0 3px rgba(245,158,11,0.15)!important; outline:none!important; }
  .ci { transition:border-color 0.15s,box-shadow 0.15s; }
  .filter-btn { transition: all 0.15s; }
  .filter-btn:hover { background: rgba(255,255,255,0.08) !important; }
  ::-webkit-scrollbar { width:4px; height:4px; }
  ::-webkit-scrollbar-track { background:transparent; }
  ::-webkit-scrollbar-thumb { background:#1a2540; border-radius:4px; }
`;

const ip = {
  width: '100%', padding: '9px 12px',
  border: '1.5px solid rgba(255,255,255,0.1)',
  borderRadius: 8, fontSize: 13, color: '#eef2ff',
  background: 'rgba(255,255,255,0.05)',
  fontFamily: 'inherit', boxSizing: 'border-box',
};
const lb = {
  display: 'block', fontSize: 11, fontWeight: 700,
  color: '#3d4f6b', marginBottom: 5,
  textTransform: 'uppercase', letterSpacing: '0.7px',
};

const Portal = ({ children }) => ReactDOM.createPortal(children, document.body);
const OVERLAY = {
  position: 'fixed', inset: 0,
  background: 'rgba(0,0,0,0.82)',
  display: 'flex', alignItems: 'center', justifyContent: 'center',
  zIndex: 999999, backdropFilter: 'blur(8px)', padding: 16,
};

// ── TOAST ──────────────────────────────────────────────────────────────────────
const Toast = ({ message, type, onClose }) => (
  <Portal>
    <div style={{ position: 'fixed', top: 16, left: '50%', transform: 'translateX(-50%)', zIndex: 9999999, display: 'flex', alignItems: 'center', gap: 10, background: '#0e1628', color: 'white', padding: '12px 18px', borderRadius: 12, boxShadow: '0 20px 60px rgba(0,0,0,0.6)', border: `1.5px solid ${type === 'error' ? '#ef444440' : '#22c55e40'}`, animation: 'toastIn 0.3s ease', minWidth: 260 }}>
      <div style={{ width: 28, height: 28, borderRadius: '50%', background: type === 'error' ? 'rgba(239,68,68,0.15)' : 'rgba(34,197,94,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        {type === 'error' ? <XCircle size={15} color="#ef4444" /> : <CheckCircle2 size={15} color="#22c55e" />}
      </div>
      <p style={{ margin: 0, fontWeight: 600, fontSize: 13, flex: 1 }}>{message}</p>
      <button onClick={onClose} style={{ background: 'rgba(255,255,255,0.08)', border: 'none', cursor: 'pointer', borderRadius: 5, width: 22, height: 22, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#8899bb' }}>✕</button>
    </div>
  </Portal>
);

// ── DELETE CONFIRM ─────────────────────────────────────────────────────────────
const DeleteConfirm = ({ name, onCancel, onConfirm, saving }) => (
  <Portal>
    <div style={OVERLAY}>
      <div style={{ background: '#0e1628', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 16, width: '100%', maxWidth: 360, overflow: 'hidden', boxShadow: '0 40px 80px rgba(0,0,0,0.6)', animation: 'slideUp 0.3s ease' }}>
        <div style={{ padding: '28px 22px 18px', textAlign: 'center' }}>
          <div style={{ width: 56, height: 56, background: 'rgba(239,68,68,0.15)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 14px', border: '1px solid rgba(239,68,68,0.3)' }}><Trash2 size={24} color="#ef4444" /></div>
          <h2 style={{ margin: '0 0 8px', fontSize: 18, fontWeight: 800, color: '#eef2ff' }}>Delete Product?</h2>
          <p style={{ color: '#8899bb', margin: 0, fontSize: 13 }}>Delete <strong style={{ color: '#eef2ff' }}>"{name}"</strong>?<br /><span style={{ color: '#ef4444', fontSize: 11 }}>This cannot be undone.</span></p>
        </div>
        <div style={{ padding: '0 22px 22px', display: 'flex', gap: 8 }}>
          <button onClick={onCancel} style={{ flex: 1, background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', padding: 10, borderRadius: 8, cursor: 'pointer', fontWeight: 600, fontSize: 13, color: '#8899bb' }}>Cancel</button>
          <button onClick={onConfirm} disabled={saving} style={{ flex: 1, background: 'linear-gradient(135deg,#ef4444,#dc2626)', color: 'white', border: 'none', padding: 10, borderRadius: 8, cursor: 'pointer', fontWeight: 700, fontSize: 13 }}>
            {saving ? 'Deleting...' : 'Yes, Delete'}
          </button>
        </div>
      </div>
    </div>
  </Portal>
);

// ── PRODUCT FORM MODAL ─────────────────────────────────────────────────────────
const ProductFormModal = ({ product, allCategories, onClose, onSave, saving }) => {
  const isEdit = !!product?.id;

  const [modalCat, setModalCat] = useState(null);
  const [modalSubs, setModalSubs] = useState([]);
  const [modalSub, setModalSub] = useState(null);

  const [form, setForm] = useState({
    series: product?.series || '',
    model: product?.model || '',
    desc: product?.desc || '',
    image: product?.image || '',
    badge: product?.badge || '',
    badgeColor: product?.badgeColor || 'bg-amber-500',
    rating: product?.rating || 4.5,
    reviews: product?.reviews || 0,
    specs: product?.specs || [{ label: '', value: '' }],
    features: product?.features || [''],
    fullSpecs: product?.fullSpecs || {},
    isActive: product?.isActive !== false,
    categoryId: product?.categoryId || null,
  });

  const [tab, setTab] = useState('basic');
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef();
  const set = (k, v) => setForm(p => ({ ...p, [k]: v }));

  // Load subcategories when modal category changes
  useEffect(() => {
    if (!modalCat) { setModalSubs([]); setModalSub(null); return; }
    fetch(`${API_URL}/categories/${modalCat.id}/subcategories`)
      .then(r => r.json())
      .then(data => {
        if (Array.isArray(data) && data.length > 0) {
          setModalSubs(data); setModalSub(null);
        } else {
          return fetch(`${API_URL}/categories`)
            .then(r => r.json())
            .then(all => {
              const subs = Array.isArray(all) ? all.filter(c => c.parentId === modalCat.id) : [];
              setModalSubs(subs); setModalSub(null);
            });
        }
      })
      .catch(() => {
        fetch(`${API_URL}/categories`)
          .then(r => r.json())
          .then(all => {
            const subs = Array.isArray(all) ? all.filter(c => c.parentId === modalCat.id) : [];
            setModalSubs(subs); setModalSub(null);
          })
          .catch(() => setModalSubs([]));
      });
  }, [modalCat]);

  // Auto-fill series and categoryId when subcategory selected
  useEffect(() => {
    if (modalSub) {
      set('series', modalSub.name);
      set('categoryId', modalSub.id);
    }
  }, [modalSub]);

  const handleUpload = async (e) => {
    const file = e.target.files[0]; if (!file) return; setUploading(true);
    try {
      const fd = new FormData(); fd.append('file', file);
      const r = await fetch(`${API_URL}/upload/image`, { method: 'POST', body: fd });
      const d = await r.json(); if (d.url) set('image', d.url);
    } catch { } finally { setUploading(false); }
  };

  const handleSave = () => {
    if (!isEdit && !modalCat) { alert('Please select a category!'); return; }
    if (!isEdit && !modalSub) { alert('Please select a subcategory!'); return; }
    if (!form.desc.trim()) { alert('Description is required!'); return; }
    if (!form.model.trim()) { alert('Model is required!'); return; }
    // ✅ FIX: pass both modalCat AND modalSub so handleSave can use the correct subcategory slug
    onSave(form, modalCat, modalSub);
  };

  const tabs = ['basic', 'image', 'specs', 'features'];

  return (
    <Portal>
      <div style={OVERLAY}>
        <div style={{ background: '#0e1628', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 16, width: '100%', maxWidth: 580, boxShadow: '0 40px 80px rgba(0,0,0,0.6)', animation: 'slideUp 0.3s ease', overflow: 'hidden', display: 'flex', flexDirection: 'column', maxHeight: '92vh' }}>

          {/* Header */}
          <div style={{ padding: '16px 20px', background: 'linear-gradient(135deg,#f59e0b,#d97706)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexShrink: 0 }}>
            <div>
              <h2 style={{ margin: 0, fontSize: 15, fontWeight: 800, color: '#000' }}>
                {isEdit ? 'Edit Product' : 'Add New Product'}
              </h2>
              {(modalCat || isEdit) && (
                <p style={{ margin: '2px 0 0', fontSize: 11, color: 'rgba(0,0,0,0.65)', fontWeight: 600 }}>
                  {isEdit ? `Editing #${product.id}` : `${modalCat?.name}${modalSub ? ` › ${modalSub.name}` : ''}`}
                </p>
              )}
            </div>
            <button onClick={onClose} style={{ background: 'rgba(0,0,0,0.2)', border: 'none', borderRadius: 7, width: 28, height: 28, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: '#000', fontWeight: 700 }}>✕</button>
          </div>

          {/* Tabs */}
          <div style={{ display: 'flex', borderBottom: '1px solid rgba(255,255,255,0.06)', background: 'rgba(255,255,255,0.02)', flexShrink: 0 }}>
            {tabs.map(t => (
              <button key={t} onClick={() => setTab(t)} style={{ padding: '9px 16px', border: 'none', cursor: 'pointer', fontSize: 12, fontWeight: 700, background: 'none', color: tab === t ? '#f59e0b' : '#3d4f6b', borderBottom: tab === t ? '2px solid #f59e0b' : '2px solid transparent', textTransform: 'capitalize' }}>
                {t}
              </button>
            ))}
          </div>

          {/* Body */}
          <div style={{ padding: 20, overflowY: 'auto', flex: 1 }}>
            {tab === 'basic' && (
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>

                {/* Category & Subcategory — only for new products */}
                {!isEdit && (
                  <>
                    <div>
                      <label style={lb}>Category *</label>
                      <select className="ci"
                        value={modalCat?.id || ''}
                        onChange={e => {
                          const cat = allCategories.find(c => c.id === parseInt(e.target.value));
                          setModalCat(cat || null);
                        }}
                        style={ip}>
                        <option value="">— Select Category —</option>
                        {allCategories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                      </select>
                    </div>

                    <div style={{ opacity: modalCat ? 1 : 0.5 }}>
                      <label style={lb}>Subcategory *</label>
                      <select className="ci"
                        value={modalSub?.id || ''}
                        onChange={e => {
                          const sub = modalSubs.find(s => s.id === parseInt(e.target.value));
                          setModalSub(sub || null);
                        }}
                        disabled={!modalCat}
                        style={ip}>
                        <option value="">— Select Subcategory —</option>
                        {modalSubs.map(s => <option key={s.id} value={s.id}>{s.title || s.name}</option>)}
                      </select>
                    </div>

                    {modalCat && modalSub && (
                      <div style={{ gridColumn: '1/-1', background: 'rgba(34,197,94,0.08)', border: '1px solid rgba(34,197,94,0.2)', borderRadius: 8, padding: '8px 14px', display: 'flex', alignItems: 'center', gap: 8 }}>
                        <CheckCircle2 size={14} color="#22c55e" />
                        <p style={{ margin: 0, fontSize: 12, color: '#22c55e', fontWeight: 600 }}>
                          Adding to: <strong>{modalCat.name}</strong> › <strong>{modalSub.name}</strong>
                        </p>
                      </div>
                    )}

                    <div style={{ gridColumn: '1/-1', height: 1, background: 'rgba(255,255,255,0.06)', margin: '4px 0' }} />
                  </>
                )}

                {/* Product Fields */}
                <div style={{ gridColumn: '1/-1' }}>
                  <label style={lb}>Description *</label>
                  <input className="ci" value={form.desc} onChange={e => set('desc', e.target.value)} placeholder="Product description" style={ip} />
                </div>
                <div>
                  <label style={lb}>Model *</label>
                  <input className="ci" value={form.model} onChange={e => set('model', e.target.value)} placeholder="e.g. HAND-101" style={ip} />
                </div>
                <div>
                  <label style={lb}>Series {!isEdit && modalSub ? '(auto-filled)' : ''}</label>
                  <input className="ci" value={form.series} onChange={e => set('series', e.target.value)} placeholder="e.g. InstaJet Pro"
                    style={{ ...ip, opacity: !isEdit && modalSub ? 0.7 : 1 }} readOnly={!isEdit && !!modalSub} />
                </div>
                <div>
                  <label style={lb}>Rating</label>
                  <input className="ci" type="number" min="0" max="5" step="0.1" value={form.rating} onChange={e => set('rating', parseFloat(e.target.value))} style={ip} />
                </div>
                <div>
                  <label style={lb}>Reviews</label>
                  <input className="ci" type="number" min="0" value={form.reviews} onChange={e => set('reviews', parseInt(e.target.value))} style={ip} />
                </div>
                <div>
                  <label style={lb}>Badge</label>
                  <input className="ci" value={form.badge} onChange={e => set('badge', e.target.value.toUpperCase())} placeholder="e.g. BESTSELLER" style={ip} />
                </div>
                <div>
                  <label style={lb}>Badge Color</label>
                  <select className="ci" value={form.badgeColor} onChange={e => set('badgeColor', e.target.value)} style={ip}>
                    <option value="bg-amber-500">🟡 Amber</option>
                    <option value="bg-blue-500">🔵 Blue</option>
                    <option value="bg-green-500">🟢 Green</option>
                    <option value="bg-red-500">🔴 Red</option>
                    <option value="bg-purple-500">🟣 Purple</option>
                    <option value="bg-pink-500">🌸 Pink</option>
                    <option value="bg-indigo-500">💙 Indigo</option>
                    <option value="bg-gray-800">⚫ Black</option>
                  </select>
                </div>
                <div>
                  <label style={lb}>Status</label>
                  <select className="ci" value={form.isActive ? 'active' : 'inactive'} onChange={e => set('isActive', e.target.value === 'active')} style={ip}>
                    <option value="active">✅ Active</option>
                    <option value="inactive">❌ Inactive</option>
                  </select>
                </div>
              </div>
            )}

            {tab === 'image' && (
              <div>
                <input ref={fileRef} type="file" accept="image/*" onChange={handleUpload} style={{ display: 'none' }} />
                <button onClick={() => fileRef.current?.click()} style={{ width: '100%', padding: '20px', border: '2px dashed rgba(255,255,255,0.15)', borderRadius: 10, background: 'rgba(255,255,255,0.03)', cursor: 'pointer', fontWeight: 600, fontSize: 13, color: '#8899bb', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, marginBottom: 12 }}>
                  <Upload size={22} color="#3d4f6b" />{uploading ? 'Uploading...' : 'Click to upload image'}
                </button>
                <label style={lb}>Or paste image path / URL</label>
                <input className="ci" value={form.image} onChange={e => set('image', e.target.value)} placeholder="/handdryer/1.webp or https://..." style={ip} />
                {form.image && (
                  <div style={{ marginTop: 12, textAlign: 'center', background: 'rgba(255,255,255,0.03)', borderRadius: 10, padding: 12, border: '1px solid rgba(255,255,255,0.08)', position: 'relative' }}>
                    <button onClick={() => set('image', '')} style={{ position: 'absolute', top: 6, right: 6, background: 'rgba(239,68,68,0.2)', border: 'none', borderRadius: '50%', width: 22, height: 22, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: '#ef4444', fontWeight: 700 }}>✕</button>
                    <img src={resolveImage(form.image)} style={{ maxHeight: 140, maxWidth: '100%', objectFit: 'contain' }} onError={e => { e.target.style.display = 'none'; }} />
                  </div>
                )}
              </div>
            )}

            {tab === 'specs' && (
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                  <p style={{ margin: 0, fontWeight: 700, fontSize: 12, color: '#8899bb' }}>⚡ Spec Pills</p>
                  <button onClick={() => set('specs', [...form.specs, { label: '', value: '' }])} style={{ background: '#f59e0b', color: '#000', border: 'none', borderRadius: 7, padding: '4px 10px', cursor: 'pointer', fontSize: 12, fontWeight: 700 }}>+ Add</button>
                </div>
                {form.specs.map((spec, i) => (
                  <div key={i} style={{ display: 'flex', gap: 8, marginBottom: 8, alignItems: 'center' }}>
                    <input className="ci" value={spec.label} onChange={e => { const u = [...form.specs]; u[i] = { ...u[i], label: e.target.value }; set('specs', u); }} placeholder="Label" style={{ ...ip, flex: 1 }} />
                    <input className="ci" value={spec.value} onChange={e => { const u = [...form.specs]; u[i] = { ...u[i], value: e.target.value }; set('specs', u); }} placeholder="Value" style={{ ...ip, flex: 1 }} />
                    <button onClick={() => set('specs', form.specs.filter((_, idx) => idx !== i))} style={{ background: 'rgba(239,68,68,0.15)', color: '#ef4444', border: '1px solid rgba(239,68,68,0.3)', borderRadius: 7, width: 32, height: 36, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', flexShrink: 0 }}>✕</button>
                  </div>
                ))}
              </div>
            )}

            {tab === 'features' && (
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                  <p style={{ margin: 0, fontWeight: 700, fontSize: 12, color: '#8899bb' }}>✅ Key Features</p>
                  <button onClick={() => set('features', [...form.features, ''])} style={{ background: '#f59e0b', color: '#000', border: 'none', borderRadius: 7, padding: '4px 10px', cursor: 'pointer', fontSize: 12, fontWeight: 700 }}>+ Add</button>
                </div>
                {form.features.map((feature, i) => (
                  <div key={i} style={{ display: 'flex', gap: 8, marginBottom: 8, alignItems: 'center' }}>
                    <input className="ci" value={feature} onChange={e => { const u = [...form.features]; u[i] = e.target.value; set('features', u); }} placeholder="e.g. High-speed brushless motor" style={{ ...ip, flex: 1 }} />
                    <button onClick={() => set('features', form.features.filter((_, idx) => idx !== i))} style={{ background: 'rgba(239,68,68,0.15)', color: '#ef4444', border: '1px solid rgba(239,68,68,0.3)', borderRadius: 7, width: 32, height: 36, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', flexShrink: 0 }}>✕</button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Footer */}
          <div style={{ padding: '12px 20px 18px', display: 'flex', justifyContent: 'flex-end', gap: 8, borderTop: '1px solid rgba(255,255,255,0.06)', background: 'rgba(255,255,255,0.02)', flexShrink: 0 }}>
            <button onClick={onClose} style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', padding: '8px 18px', borderRadius: 8, cursor: 'pointer', fontWeight: 600, fontSize: 13, color: '#8899bb' }}>Cancel</button>
            <button onClick={handleSave} disabled={saving} style={{ background: saving ? 'rgba(245,158,11,0.5)' : 'linear-gradient(135deg,#f59e0b,#d97706)', color: '#000', border: 'none', padding: '8px 20px', borderRadius: 8, cursor: saving ? 'not-allowed' : 'pointer', fontWeight: 700, fontSize: 13, display: 'flex', alignItems: 'center', gap: 6 }}>
              {saving ? <><RefreshCw size={13} style={{ animation: 'spin 0.8s linear infinite' }} /> Saving...</> : <><Check size={13} /> Save Product</>}
            </button>
          </div>
        </div>
      </div>
    </Portal>
  );
};

// ── MAIN PRODUCTS PAGE ─────────────────────────────────────────────────────────
const Products = () => {
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [toast, setToast] = useState(null);
  const [editProduct, setEditProduct] = useState(null);
  const [addingNew, setAddingNew] = useState(false);
  const [deleteProduct, setDeleteProduct] = useState(null);
  const [saving, setSaving] = useState(false);
  const [statusFilter, setStatusFilter] = useState('all');

  const showToast = (m, t = 'success') => { setToast({ message: m, type: t }); setTimeout(() => setToast(null), 3500); };

  // Load top-level categories on mount
  useEffect(() => {
    fetch(`${API_URL}/categories`)
      .then(r => r.json())
      .then(data => setCategories(data.filter(c => !c.parentId)))
      .catch(() => showToast('Failed to load categories', 'error'));
  }, []);

  // ✅ FIX: fetchProducts always re-fetches the full category list first,
  // so newly added subcategories are included in the product fetch sweep.
  const fetchProducts = async () => {
    setLoading(true);
    try {
      // Always re-fetch categories fresh (not from state) so new ones appear
      const catsRes = await fetch(`${API_URL}/categories`).then(r => r.json()).catch(() => []);
      const allCats = Array.isArray(catsRes) ? catsRes : [];

      // 1. Old fixed-slug routes
      const oldSlugs = Object.values(CATEGORY_SLUGS);
      const oldResults = await Promise.all(
        oldSlugs.map(slug =>
          fetch(`${API_URL}/products/${slug}?limit=500`)
            .then(r => r.json())
            .then(data => (Array.isArray(data) ? data.map(p => ({ ...p, _sourceSlug: slug, _routeType: 'old' })) : []))
            .catch(() => [])
        )
      );

      // 2. New generic route — ALL categories (both leaf and top-level)
      const newResults = await Promise.all(
        allCats.map(cat =>
          fetch(`${API_URL}/cat-products/${cat.slug}?limit=500`)
            .then(r => r.json())
            .then(data => (Array.isArray(data) ? data.map(p => ({ ...p, _sourceSlug: cat.slug, categorySlug: cat.slug, _routeType: 'new' })) : []))
            .catch(() => [])
        )
      );

      // Flatten and deduplicate by id + sourceSlug
      const allProducts = [...oldResults.flat(), ...newResults.flat()];
      const seen = new Set();
      const unique = allProducts.filter(p => {
        const key = `${p._sourceSlug}-${p.id}`;
        if (seen.has(key)) return false;
        seen.add(key);
        return true;
      });
      setProducts(unique);
    } catch {
      showToast('Failed to load products', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchProducts(); }, []);

  const filtered = products.filter(p => {
    const matchSearch = !search || p.desc?.toLowerCase().includes(search.toLowerCase()) || p.model?.toLowerCase().includes(search.toLowerCase()) || p.series?.toLowerCase().includes(search.toLowerCase());
    const matchStatus = statusFilter === 'all' || (statusFilter === 'active' && p.isActive) || (statusFilter === 'inactive' && !p.isActive);
    return matchSearch && matchStatus;
  });

  const getApiBase = (product) => {
    const slug = product?._sourceSlug || product?.categorySlug || '';
    const isOld = product?._routeType === 'old' || Object.values(CATEGORY_SLUGS).includes(slug);
    return isOld ? `${API_URL}/products/${slug}` : `${API_URL}/cat-products/${slug}`;
  };

  // ✅ FIX: handleSave now receives modalSub and uses subcategory slug for new products
  const handleSave = async (form, modalCat, modalSub) => {
    setSaving(true);

    // Edit existing product
    if (editProduct) {
      const base = getApiBase(editProduct);
      try {
        const r = await fetch(`${base}/${editProduct.id}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) });
        if (!r.ok) throw new Error();
        showToast('✅ Product updated!');
        setEditProduct(null);
        fetchProducts();
      } catch { showToast('Failed to save product', 'error'); }
      finally { setSaving(false); }
      return;
    }

    // Add new product
    if (!modalCat) { showToast('Category not found', 'error'); setSaving(false); return; }

    // ✅ KEY FIX: Use the SUBCATEGORY slug (modalSub.slug) for the API route,
    // not the parent category slug. This ensures the product is saved where
    // fetchProducts will find it on the next sweep.
    const subSlug = modalSub?.slug || modalCat.slug;
    const isOld = Object.values(CATEGORY_SLUGS).includes(subSlug);
    const url = isOld ? `${API_URL}/products/${subSlug}` : `${API_URL}/cat-products/${subSlug}`;

    try {
      const r = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) });
      if (!r.ok) throw new Error();
      showToast('✅ Product created!');
      setAddingNew(false);
      // ✅ Small delay so DB write completes before we re-fetch
      setTimeout(() => fetchProducts(), 300);
    } catch { showToast('Failed to save product', 'error'); }
    finally { setSaving(false); }
  };

  const handleDelete = async () => {
    if (!deleteProduct) return;
    setSaving(true);
    const base = getApiBase(deleteProduct);
    try {
      const r = await fetch(`${base}/${deleteProduct.id}`, { method: 'DELETE' });
      if (!r.ok) throw new Error();
      showToast('✅ Product deleted!'); setDeleteProduct(null); fetchProducts();
    } catch { showToast('Failed to delete', 'error'); }
    finally { setSaving(false); }
  };

  const activeCount = products.filter(p => p.isActive).length;
  const inactiveCount = products.filter(p => !p.isActive).length;

  return (
    <div style={{ fontFamily: "'Outfit',sans-serif", color: '#eef2ff', animation: 'fadeIn 0.3s ease' }}>
      <style>{CSS}</style>

      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
        <div>
          <h1 style={{ fontSize: 22, fontWeight: 900, color: '#eef2ff', margin: 0, letterSpacing: '-0.02em' }}>Products Management</h1>
          <p style={{ color: '#3d4f6b', margin: '2px 0 0', fontSize: 12 }}>All products across all categories</p>
        </div>
        <button onClick={() => setAddingNew(true)}
          style={{ background: 'linear-gradient(135deg,#f59e0b,#d97706)', color: '#000', border: 'none', padding: '10px 18px', borderRadius: 10, cursor: 'pointer', fontWeight: 700, fontSize: 13, display: 'flex', alignItems: 'center', gap: 6, boxShadow: '0 4px 14px rgba(245,158,11,0.3)' }}>
          <Plus size={15} /> Add Product
        </button>
      </div>

      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 10, marginBottom: 16 }}>
        {[
          { label: 'Total Products', value: products.length, color: '#f59e0b', icon: Package },
          { label: 'Active', value: activeCount, color: '#22c55e', icon: Eye },
          { label: 'Inactive', value: inactiveCount, color: '#ef4444', icon: EyeOff },
          { label: 'Filtered', value: filtered.length, color: '#8b5cf6', icon: Filter },
        ].map(s => (
          <div key={s.label} style={{ background: `${s.color}10`, borderRadius: 10, padding: '12px 14px', border: `1px solid ${s.color}25`, display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{ width: 36, height: 36, background: `${s.color}20`, borderRadius: 9, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              <s.icon size={16} color={s.color} />
            </div>
            <div>
              <div style={{ fontSize: 22, fontWeight: 900, color: s.color, lineHeight: 1 }}>{s.value}</div>
              <div style={{ fontSize: 11, color: '#3d4f6b', fontWeight: 500, marginTop: 1 }}>{s.label}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Filters Row */}
      <div style={{ display: 'flex', gap: 10, marginBottom: 14, flexWrap: 'wrap' }}>

        {/* Status Filter */}
        <div style={{ display: 'flex', gap: 6, background: 'rgba(255,255,255,0.04)', borderRadius: 9, padding: 4, border: '1px solid rgba(255,255,255,0.08)' }}>
          {[['all', 'All'], ['active', 'Active'], ['inactive', 'Inactive']].map(([val, label]) => (
            <button key={val} onClick={() => setStatusFilter(val)}
              style={{ padding: '5px 12px', borderRadius: 7, border: 'none', cursor: 'pointer', fontSize: 12, fontWeight: 700, background: statusFilter === val ? (val === 'active' ? '#22c55e' : val === 'inactive' ? '#ef4444' : '#f59e0b') : 'transparent', color: statusFilter === val ? (val === 'all' ? '#000' : 'white') : '#8899bb' }}>
              {label}
            </button>
          ))}
        </div>

        {/* Search */}
        <div style={{ flex: 1, minWidth: 200, background: 'rgba(255,255,255,0.04)', borderRadius: 9, padding: '9px 14px', display: 'flex', alignItems: 'center', gap: 10, border: '1px solid rgba(255,255,255,0.08)' }}>
          <Search size={14} color="#3d4f6b" />
          <input type="text" placeholder="Search by model, description, series..." value={search} onChange={e => setSearch(e.target.value)}
            style={{ border: 'none', outline: 'none', fontSize: 13, flex: 1, background: 'transparent', color: '#eef2ff' }} />
          {search && <button onClick={() => setSearch('')} style={{ background: 'rgba(255,255,255,0.08)', border: 'none', cursor: 'pointer', color: '#8899bb', borderRadius: 5, padding: '2px 7px', fontSize: 11 }}>✕</button>}
        </div>

        {/* Refresh */}
        <button onClick={fetchProducts} style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 9, width: 38, height: 38, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: '#8899bb', flexShrink: 0 }}>
          <RefreshCw size={15} />
        </button>
      </div>

      {/* Table */}
      {loading ? (
        <div style={{ textAlign: 'center', padding: 60 }}>
          <div style={{ width: 32, height: 32, border: '3px solid #f59e0b', borderTopColor: 'transparent', borderRadius: '50%', animation: 'spin 0.8s linear infinite', margin: '0 auto 12px' }} />
          <p style={{ color: '#3d4f6b', fontSize: 13 }}>Loading all products...</p>
        </div>
      ) : filtered.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '50px 20px', background: 'rgba(255,255,255,0.02)', borderRadius: 14, border: '2px dashed rgba(255,255,255,0.08)' }}>
          <Package size={42} color="#3d4f6b" style={{ marginBottom: 14 }} />
          <h3 style={{ margin: '0 0 6px', color: '#8899bb', fontWeight: 700, fontSize: 16 }}>No products found</h3>
          <button onClick={() => setAddingNew(true)} style={{ background: 'linear-gradient(135deg,#f59e0b,#d97706)', color: '#000', border: 'none', padding: '9px 18px', borderRadius: 9, cursor: 'pointer', fontWeight: 700, fontSize: 13, marginTop: 10 }}>+ Add First Product</button>
        </div>
      ) : (
        <div style={{ background: 'rgba(255,255,255,0.02)', borderRadius: 12, border: '1px solid rgba(255,255,255,0.07)', overflow: 'hidden' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '60px 1fr 140px 110px 100px 80px 100px', gap: 0, padding: '10px 16px', background: 'rgba(255,255,255,0.03)', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
            {['Image', 'Product', 'Model', 'Series', 'Badge', 'Rating', 'Actions'].map(h => (
              <div key={h} style={{ fontSize: 10, fontWeight: 700, color: '#3d4f6b', textTransform: 'uppercase', letterSpacing: '0.7px' }}>{h}</div>
            ))}
          </div>

          <div style={{ maxHeight: '60vh', overflowY: 'auto' }}>
            {filtered.map((p, idx) => (
              <div key={`${p._sourceSlug}-${p.id}`} className="prod-row"
                style={{ display: 'grid', gridTemplateColumns: '60px 1fr 140px 110px 100px 80px 100px', gap: 0, padding: '10px 16px', borderBottom: idx < filtered.length - 1 ? '1px solid rgba(255,255,255,0.04)' : 'none', alignItems: 'center', background: 'transparent' }}>

                <div style={{ width: 44, height: 44, background: 'rgba(255,255,255,0.04)', borderRadius: 8, overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '1px solid rgba(255,255,255,0.07)', flexShrink: 0 }}>
                  {p.image ? <img src={resolveImage(p.image)} alt={p.model} style={{ width: '100%', height: '100%', objectFit: 'contain' }} onError={e => { e.target.style.display = 'none'; }} /> : <ImageIcon size={16} color="#3d4f6b" />}
                </div>

                <div style={{ paddingRight: 12, minWidth: 0 }}>
                  <p style={{ margin: 0, fontWeight: 600, fontSize: 12, color: p.isActive ? '#eef2ff' : '#8899bb', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{p.desc}</p>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 3 }}>
                    <span style={{ fontSize: 10, color: p.isActive ? '#22c55e' : '#ef4444', fontWeight: 700, background: p.isActive ? 'rgba(34,197,94,0.1)' : 'rgba(239,68,68,0.1)', padding: '1px 6px', borderRadius: 10 }}>
                      {p.isActive ? 'Active' : 'Inactive'}
                    </span>
                    <span style={{ fontSize: 10, color: '#3d4f6b' }}>#{p.id}</span>
                    {/* ✅ Show which category slug the product lives under */}
                    <span style={{ fontSize: 10, color: '#3d4f6b', background: 'rgba(255,255,255,0.05)', padding: '1px 5px', borderRadius: 4 }}>{p._sourceSlug}</span>
                  </div>
                </div>

                <div style={{ fontSize: 12, color: '#f59e0b', fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{p.model || '—'}</div>
                <div style={{ fontSize: 11, color: '#8899bb', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{p.series || '—'}</div>

                <div>
                  {p.badge ? <span style={{ background: getBadgeColor(p.badgeColor), color: 'white', fontSize: 9, fontWeight: 700, padding: '2px 8px', borderRadius: 20 }}>{p.badge}</span>
                    : <span style={{ fontSize: 11, color: '#3d4f6b' }}>—</span>}
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: 3 }}>
                  <Star size={11} color="#f59e0b" fill="#f59e0b" />
                  <span style={{ fontSize: 12, fontWeight: 700, color: '#eef2ff' }}>{p.rating}</span>
                </div>

                <div style={{ display: 'flex', gap: 5 }}>
                  <button onClick={() => setEditProduct(p)} style={{ background: 'rgba(59,130,246,0.15)', color: '#60a5fa', border: '1px solid rgba(59,130,246,0.3)', borderRadius: 7, padding: '5px 8px', cursor: 'pointer', fontSize: 11, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 4 }}>
                    <Edit2 size={10} /> Edit
                  </button>
                  <button onClick={() => setDeleteProduct(p)} style={{ background: 'rgba(239,68,68,0.15)', color: '#f87171', border: '1px solid rgba(239,68,68,0.3)', borderRadius: 7, padding: '5px 8px', cursor: 'pointer', fontSize: 11, fontWeight: 700 }}>
                    <Trash2 size={10} />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div style={{ padding: '10px 16px', borderTop: '1px solid rgba(255,255,255,0.06)', background: 'rgba(255,255,255,0.02)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: 12, color: '#3d4f6b' }}>Showing <strong style={{ color: '#eef2ff' }}>{filtered.length}</strong> of <strong style={{ color: '#eef2ff' }}>{products.length}</strong> products</span>
            <span style={{ fontSize: 12, color: '#3d4f6b' }}>All Categories</span>
          </div>
        </div>
      )}

      {(editProduct || addingNew) && (
        <ProductFormModal
          product={editProduct}
          allCategories={categories}
          onClose={() => { setEditProduct(null); setAddingNew(false); }}
          onSave={handleSave}
          saving={saving}
        />
      )}
      {deleteProduct && <DeleteConfirm name={deleteProduct.desc} onCancel={() => setDeleteProduct(null)} onConfirm={handleDelete} saving={saving} />}
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
    </div>
  );
};

export default Products;