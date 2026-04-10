import React, { useState, useEffect, useRef } from 'react';
import ReactDOM from 'react-dom';
import {
  Plus, Trash2, Edit2, RefreshCw, Search,
  CheckCircle2, XCircle, Check, ChevronRight,
  FolderOpen, Layers, GripVertical,
} from 'lucide-react';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

// ── CATEGORY ICONS ────────────────────────────────────────────────────────────
const CATEGORY_ICONS = {
  'hand-dryers':          { emoji: '💨', color: '#f59e0b' },
  'urinal-sensors':       { emoji: '💧', color: '#3b82f6' },
  'sensor-taps':          { emoji: '⚡', color: '#10b981' },
  'washroom-panels':      { emoji: '🟦', color: '#8b5cf6' },
  'soap-dispensers':      { emoji: '🧴', color: '#ec4899' },
  'sanitizer-dispensers': { emoji: '🛡️', color: '#ef4444' },
};
const FALLBACK_COLORS = ['#f59e0b','#3b82f6','#10b981','#8b5cf6','#ec4899','#ef4444'];
const FALLBACK_EMOJIS = ['📦','🗂️','📋','🔧','⚙️','🏷️'];
const getIcon = (slug) => {
  if (slug && CATEGORY_ICONS[slug]) return CATEGORY_ICONS[slug];
  const idx = slug ? slug.split('').reduce((a, c) => a + c.charCodeAt(0), 0) % FALLBACK_COLORS.length : 0;
  return { emoji: FALLBACK_EMOJIS[idx], color: FALLBACK_COLORS[idx] };
};

// ── STYLES ────────────────────────────────────────────────────────────────────
const CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@400;500;600;700;800;900&display=swap');
  @keyframes spin    { from{transform:rotate(0deg)} to{transform:rotate(360deg)} }
  @keyframes slideUp { from{opacity:0;transform:translateY(12px)} to{opacity:1;transform:translateY(0)} }
  @keyframes toastIn { from{opacity:0;transform:translateX(-50%) translateY(-16px)} to{opacity:1;transform:translateX(-50%) translateY(0)} }
  @keyframes fadeIn  { from{opacity:0} to{opacity:1} }
  .ci:focus { border-color:#f59e0b!important; box-shadow:0 0 0 3px rgba(245,158,11,0.15)!important; outline:none!important; }
  .ci { transition:border-color 0.15s,box-shadow 0.15s; }
  .cat-card:hover { border-color:rgba(255,255,255,0.12)!important; }
  .cat-card.drag-over { border-color:#f59e0b!important; background:rgba(245,158,11,0.05)!important; }
  .sub-row:hover { background:rgba(245,158,11,0.05)!important; }
  .act-btn:hover { opacity:0.85; transform:scale(1.04); }
  .act-btn { transition:all 0.1s; }
  .drag-handle { cursor:grab; opacity:0.4; transition:opacity 0.15s; }
  .drag-handle:hover { opacity:1; }
  .drag-handle:active { cursor:grabbing; }
  ::-webkit-scrollbar { width:4px; }
  ::-webkit-scrollbar-track { background:transparent; }
  ::-webkit-scrollbar-thumb { background:#1a2540; border-radius:4px; }
`;

const ip = {
  width: '100%', padding: '9px 12px',
  border: '1.5px solid rgba(255,255,255,0.1)',
  borderRadius: 8, fontSize: 13, color: '#ffffff',
  background: 'rgba(255,255,255,0.05)',
  fontFamily: 'inherit', boxSizing: 'border-box',
};
const lb = {
  display: 'block', fontSize: 11, fontWeight: 700,
  color: '#8899bb', marginBottom: 5,
  textTransform: 'uppercase', letterSpacing: '0.7px',
};

const Portal = ({ children }) => ReactDOM.createPortal(children, document.body);
const OVERLAY = {
  position: 'fixed', inset: 0,
  background: 'rgba(0,0,0,0.82)',
  display: 'flex', alignItems: 'center', justifyContent: 'center',
  zIndex: 999999, backdropFilter: 'blur(8px)', padding: 16,
};

// ── TOAST ─────────────────────────────────────────────────────────────────────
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

// ── DELETE CONFIRM ────────────────────────────────────────────────────────────
const DeleteConfirm = ({ name, isMain, onCancel, onConfirm, saving }) => (
  <Portal>
    <div style={OVERLAY}>
      <div style={{ background: '#0e1628', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 16, width: '100%', maxWidth: 360, overflow: 'hidden', boxShadow: '0 40px 80px rgba(0,0,0,0.6)', animation: 'slideUp 0.3s ease' }}>
        <div style={{ padding: '28px 22px 18px', textAlign: 'center' }}>
          <div style={{ width: 56, height: 56, background: 'rgba(239,68,68,0.15)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 14px', border: '1px solid rgba(239,68,68,0.3)' }}>
            <Trash2 size={24} color="#ef4444" />
          </div>
          <h2 style={{ margin: '0 0 8px', fontSize: 18, fontWeight: 800, color: '#ffffff' }}>Delete?</h2>
          <p style={{ color: '#aab8d4', margin: 0, fontSize: 13 }}>
            Delete <strong style={{ color: '#ffffff' }}>"{name}"</strong>?<br />
            {isMain
              ? <span style={{ color: '#ef4444', fontSize: 11 }}>This will also delete all its subcategories. Cannot be undone.</span>
              : <span style={{ color: '#ef4444', fontSize: 11 }}>Cannot be undone.</span>
            }
          </p>
        </div>
        <div style={{ padding: '0 22px 22px', display: 'flex', gap: 8 }}>
          <button onClick={onCancel} style={{ flex: 1, background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', padding: 10, borderRadius: 8, cursor: 'pointer', fontWeight: 600, fontSize: 13, color: '#aab8d4' }}>Cancel</button>
          <button onClick={onConfirm} disabled={saving} style={{ flex: 1, background: 'linear-gradient(135deg,#ef4444,#dc2626)', color: 'white', border: 'none', padding: 10, borderRadius: 8, cursor: 'pointer', fontWeight: 700, fontSize: 13 }}>
            {saving ? 'Deleting...' : 'Yes, Delete'}
          </button>
        </div>
      </div>
    </div>
  </Portal>
);

// ── MAIN CATEGORY MODAL ───────────────────────────────────────────────────────
const MainCategoryModal = ({ category, onClose, onSave, saving }) => {
  const isEdit = !!category?.id;
  const [form, setForm] = useState({
    name: category?.name || '',
    title: category?.title || '',
    description: category?.description || '',
    slug: category?.slug || '',
  });
  const set = (k, v) => setForm(p => ({ ...p, [k]: v }));

  const handleNameChange = (val) => {
    set('name', val);
    if (!isEdit) set('slug', val.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, ''));
  };

  return (
    <Portal>
      <div style={OVERLAY}>
        <div style={{ background: '#0e1628', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 16, width: '100%', maxWidth: 480, boxShadow: '0 40px 80px rgba(0,0,0,0.6)', animation: 'slideUp 0.3s ease', overflow: 'hidden' }}>
          <div style={{ padding: '16px 20px', background: 'linear-gradient(135deg,#f59e0b,#d97706)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h2 style={{ margin: 0, fontSize: 15, fontWeight: 800, color: '#000' }}>
              {isEdit ? 'Edit Main Category' : 'Add Main Category'}
            </h2>
            <button onClick={onClose} style={{ background: 'rgba(0,0,0,0.2)', border: 'none', borderRadius: 7, width: 28, height: 28, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: '#000', fontWeight: 700 }}>✕</button>
          </div>

          <div style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 14 }}>
            {isEdit && (
              <div style={{ background: 'rgba(34,197,94,0.08)', border: '1px solid rgba(34,197,94,0.2)', borderRadius: 8, padding: '8px 14px', display: 'flex', alignItems: 'center', gap: 8 }}>
                <CheckCircle2 size={14} color="#22c55e" />
                <p style={{ margin: 0, fontSize: 12, color: '#22c55e', fontWeight: 600 }}>Products are safe — only category info will change.</p>
              </div>
            )}
            <div>
              <label style={lb}>Category Name *</label>
              <input className="ci" value={form.name} onChange={e => handleNameChange(e.target.value)} placeholder="e.g. Hand Dryers" style={ip} autoFocus />
              <p style={{ fontSize: 11, color: '#8899bb', margin: '4px 0 0' }}>Shown in website navigation</p>
            </div>
            <div>
              <label style={lb}>Website Heading</label>
              <input className="ci" value={form.title} onChange={e => set('title', e.target.value)} placeholder="e.g. ISI Certified Hand Dryers" style={ip} />
              <p style={{ fontSize: 11, color: '#8899bb', margin: '4px 0 0' }}>Large heading shown on category page</p>
            </div>
            <div>
              <label style={lb}>Description</label>
              <textarea className="ci" value={form.description} onChange={e => set('description', e.target.value)} rows={3} placeholder="e.g. High-speed ISI certified hand dryers for modern washrooms" style={{ ...ip, resize: 'vertical', lineHeight: 1.5 }} />
            </div>
            {!isEdit && (
              <div>
                <label style={lb}>URL Slug (auto-generated)</label>
                <input className="ci" value={form.slug} onChange={e => set('slug', e.target.value)} placeholder="e.g. hand-dryers" style={{ ...ip, opacity: 0.7 }} />
                <p style={{ fontSize: 11, color: '#8899bb', margin: '4px 0 0' }}>Website URL: /products/{form.slug || 'your-slug'}</p>
              </div>
            )}
          </div>

          <div style={{ padding: '12px 20px 18px', display: 'flex', justifyContent: 'flex-end', gap: 8, borderTop: '1px solid rgba(255,255,255,0.06)', background: 'rgba(255,255,255,0.02)' }}>
            <button onClick={onClose} style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', padding: '8px 18px', borderRadius: 8, cursor: 'pointer', fontWeight: 600, fontSize: 13, color: '#aab8d4' }}>Cancel</button>
            <button onClick={() => { if (!form.name.trim()) { alert('Category name is required!'); return; } onSave(form); }} disabled={saving}
              style={{ background: saving ? 'rgba(245,158,11,0.5)' : 'linear-gradient(135deg,#f59e0b,#d97706)', color: '#000', border: 'none', padding: '8px 20px', borderRadius: 8, cursor: saving ? 'not-allowed' : 'pointer', fontWeight: 700, fontSize: 13, display: 'flex', alignItems: 'center', gap: 6 }}>
              {saving ? <><RefreshCw size={13} style={{ animation: 'spin 0.8s linear infinite' }} /> Saving...</> : <><Check size={13} /> {isEdit ? 'Save Changes' : 'Add Category'}</>}
            </button>
          </div>
        </div>
      </div>
    </Portal>
  );
};

// ── SUBCATEGORY MODAL ─────────────────────────────────────────────────────────
const SubcategoryModal = ({ sub, categories, preselectedParentId, onClose, onSave, saving }) => {
  const isEdit = !!sub?.id;
  const [form, setForm] = useState({
    title: sub?.title || sub?.name || '',
    description: sub?.description || '',
    parentId: sub?.parentId || preselectedParentId || categories[0]?.id || '',
  });
  const set = (k, v) => setForm(p => ({ ...p, [k]: v }));

  return (
    <Portal>
      <div style={OVERLAY}>
        <div style={{ background: '#0e1628', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 16, width: '100%', maxWidth: 480, boxShadow: '0 40px 80px rgba(0,0,0,0.6)', animation: 'slideUp 0.3s ease', overflow: 'hidden' }}>
          <div style={{ padding: '16px 20px', background: 'linear-gradient(135deg,rgba(245,158,11,0.18),rgba(245,158,11,0.06))', borderBottom: '1px solid rgba(245,158,11,0.2)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h2 style={{ margin: 0, fontSize: 15, fontWeight: 800, color: '#ffffff' }}>
              {isEdit ? 'Edit Subcategory' : 'Add Subcategory'}
            </h2>
            <button onClick={onClose} style={{ background: 'rgba(255,255,255,0.08)', border: 'none', borderRadius: 7, width: 28, height: 28, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: '#8899bb', fontWeight: 700 }}>✕</button>
          </div>

          <div style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 14 }}>
            {isEdit && (
              <div style={{ background: 'rgba(34,197,94,0.08)', border: '1px solid rgba(34,197,94,0.2)', borderRadius: 8, padding: '8px 14px', display: 'flex', alignItems: 'center', gap: 8 }}>
                <CheckCircle2 size={14} color="#22c55e" />
                <p style={{ margin: 0, fontSize: 12, color: '#22c55e', fontWeight: 600 }}>Products are safe — only subcategory info will change.</p>
              </div>
            )}
            <div>
              <label style={lb}>Parent Category *</label>
              <select className="ci" value={form.parentId} onChange={e => set('parentId', e.target.value)} style={{ ...ip, cursor: 'pointer' }}>
                {categories.map(cat => (
                  <option key={cat.id} value={cat.id}>{cat.name || cat.title}</option>
                ))}
              </select>
            </div>
            <div>
              <label style={lb}>Website Heading *</label>
              <input className="ci" value={form.title} onChange={e => set('title', e.target.value)} placeholder="e.g. Automatic Urinal Sensors" style={ip} autoFocus />
              <p style={{ fontSize: 11, color: '#8899bb', margin: '4px 0 0' }}>What customers see on the website</p>
            </div>
            <div>
              <label style={lb}>Description</label>
              <textarea className="ci" value={form.description} onChange={e => set('description', e.target.value)} rows={2} placeholder="e.g. Battery & Hardwired Options Available" style={{ ...ip, resize: 'vertical', lineHeight: 1.5 }} />
            </div>
          </div>

          <div style={{ padding: '12px 20px 18px', display: 'flex', justifyContent: 'flex-end', gap: 8, borderTop: '1px solid rgba(255,255,255,0.06)', background: 'rgba(255,255,255,0.02)' }}>
            <button onClick={onClose} style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', padding: '8px 18px', borderRadius: 8, cursor: 'pointer', fontWeight: 600, fontSize: 13, color: '#aab8d4' }}>Cancel</button>
            <button
              onClick={() => {
                if (!form.title.trim()) { alert('Website heading is required!'); return; }
                if (!form.parentId) { alert('Please select a parent category!'); return; }
                onSave(form);
              }}
              disabled={saving}
              style={{ background: saving ? 'rgba(245,158,11,0.5)' : 'linear-gradient(135deg,#f59e0b,#d97706)', color: '#000', border: 'none', padding: '8px 20px', borderRadius: 8, cursor: saving ? 'not-allowed' : 'pointer', fontWeight: 700, fontSize: 13, display: 'flex', alignItems: 'center', gap: 6 }}>
              {saving ? <><RefreshCw size={13} style={{ animation: 'spin 0.8s linear infinite' }} /> Saving...</> : <><Check size={13} /> {isEdit ? 'Save Changes' : 'Add Subcategory'}</>}
            </button>
          </div>
        </div>
      </div>
    </Portal>
  );
};

// ── MAIN PAGE ─────────────────────────────────────────────────────────────────
const Categories = () => {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [expanded, setExpanded] = useState({});
  const [toast, setToast] = useState(null);
  const [saving, setSaving] = useState(false);
  const [reorderSaving, setReorderSaving] = useState(false);
  const dragItem = useRef(null);
  const dragOverItem = useRef(null);

  const [modal, setModal] = useState(null);
  const [selectedCat, setSelectedCat] = useState(null);
  const [selectedSub, setSelectedSub] = useState(null);
  const [preselectedParent, setPreselectedParent] = useState(null);

  const showToast = (m, t = 'success') => { setToast({ message: m, type: t }); setTimeout(() => setToast(null), 3500); };

  const fetchCategories = async () => {
    setLoading(true);
    try {
      const r = await fetch(`${API_URL}/categories`);
      const data = await r.json();
      setCategories(Array.isArray(data) ? data : []);
    } catch { showToast('Failed to load categories', 'error'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchCategories(); }, []);

  // ── Drag to reorder ──────────────────────────────────────────────────────
  const handleDragEnd = async () => {
    if (dragItem.current === null || dragOverItem.current === null || dragItem.current === dragOverItem.current) {
      dragItem.current = null;
      dragOverItem.current = null;
      return;
    }
    const newOrder = [...mainCategories];
    const dragged = newOrder.splice(dragItem.current, 1)[0];
    newOrder.splice(dragOverItem.current, 0, dragged);
    dragItem.current = null;
    dragOverItem.current = null;

    setReorderSaving(true);
    try {
      const r = await fetch(`${API_URL}/categories/reorder`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ids: newOrder.map(c => c.id) }),
      });
      if (!r.ok) throw new Error();
      showToast('✅ Order saved!');
      fetchCategories();
    } catch { showToast('Failed to save order', 'error'); }
    finally { setReorderSaving(false); }
  };

  const mainCategories = categories.filter(c => !c.parentId);

  const filteredMain = search
    ? mainCategories.filter(cat => {
        const mainMatch =
          cat.name?.toLowerCase().includes(search.toLowerCase()) ||
          cat.title?.toLowerCase().includes(search.toLowerCase());
        const subMatch = (cat.subcategories || []).some(s =>
          s.name?.toLowerCase().includes(search.toLowerCase()) ||
          s.title?.toLowerCase().includes(search.toLowerCase())
        );
        return mainMatch || subMatch;
      })
    : mainCategories;

  const totalSubs = mainCategories.reduce((acc, c) => acc + (c.subcategories?.length || 0), 0);

  const toggleExpand = (id) => setExpanded(p => ({ ...p, [id]: !p[id] }));

  // ── Save main category ───────────────────────────────────────────────────
  const handleSaveMain = async (form) => {
    setSaving(true);
    try {
      const isEdit = !!selectedCat?.id;
      const url = isEdit ? `${API_URL}/categories/${selectedCat.id}` : `${API_URL}/categories`;
      const r = await fetch(url, { method: isEdit ? 'PUT' : 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) });
      if (!r.ok) throw new Error();
      showToast(isEdit ? '✅ Category updated!' : '✅ Category added!');
      setModal(null); setSelectedCat(null);
      fetchCategories();
    } catch { showToast('Failed to save category', 'error'); }
    finally { setSaving(false); }
  };

  // ── Save subcategory ─────────────────────────────────────────────────────
  const handleSaveSub = async (form) => {
    setSaving(true);
    try {
      const isEdit = !!selectedSub?.id;
      const slug = form.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
      const payload = {
        name: form.title,
        slug,
        title: form.title || form.name,
        description: form.description || '',
        parentId: form.parentId,
      };
      const url = isEdit ? `${API_URL}/categories/${selectedSub.id}` : `${API_URL}/categories`;
      const r = await fetch(url, { method: isEdit ? 'PUT' : 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
      if (!r.ok) throw new Error();
      showToast(isEdit ? '✅ Subcategory updated!' : '✅ Subcategory added!');
      setModal(null); setSelectedSub(null); setPreselectedParent(null);
      fetchCategories();
    } catch { showToast('Failed to save subcategory', 'error'); }
    finally { setSaving(false); }
  };

  // ── Delete main category ─────────────────────────────────────────────────
  const handleDeleteMain = async () => {
    setSaving(true);
    try {
      const r = await fetch(`${API_URL}/categories/${selectedCat.id}`, { method: 'DELETE' });
      if (!r.ok) throw new Error();
      showToast('✅ Category deleted!');
      setModal(null); setSelectedCat(null);
      fetchCategories();
    } catch { showToast('Failed to delete category', 'error'); }
    finally { setSaving(false); }
  };

  // ── Delete subcategory ───────────────────────────────────────────────────
  const handleDeleteSub = async () => {
    setSaving(true);
    try {
      const r = await fetch(`${API_URL}/categories/${selectedSub.id}`, { method: 'DELETE' });
      if (!r.ok) throw new Error();
      showToast('✅ Subcategory deleted!');
      setModal(null); setSelectedSub(null);
      fetchCategories();
    } catch { showToast('Failed to delete subcategory', 'error'); }
    finally { setSaving(false); }
  };

  const closeModal = () => {
    setModal(null);
    setSelectedCat(null);
    setSelectedSub(null);
    setPreselectedParent(null);
  };

  return (
    <div style={{ fontFamily: "'Outfit',sans-serif", color: '#ffffff', animation: 'fadeIn 0.3s ease' }}>
      <style>{CSS}</style>

      {/* ── Header ── */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
        <div>
          <h1 style={{ fontSize: 22, fontWeight: 900, color: '#ffffff', margin: 0, letterSpacing: '-0.02em' }}>Categories</h1>
          <p style={{ color: '#8899bb', margin: '2px 0 0', fontSize: 12 }}>
            All changes reflect on the website instantly
            {reorderSaving && <span style={{ marginLeft: 8, color: '#f59e0b' }}>· Saving order...</span>}
          </p>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button
            onClick={() => { setSelectedCat(null); setModal('add-main'); }}
            style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.15)', color: '#aab8d4', padding: '9px 16px', borderRadius: 10, cursor: 'pointer', fontWeight: 700, fontSize: 13, display: 'flex', alignItems: 'center', gap: 6 }}>
            <Plus size={14} /> Main Category
          </button>
          <button
            onClick={() => { setSelectedSub(null); setPreselectedParent(null); setModal('add-sub'); }}
            style={{ background: 'linear-gradient(135deg,#f59e0b,#d97706)', color: '#000', border: 'none', padding: '9px 16px', borderRadius: 10, cursor: 'pointer', fontWeight: 700, fontSize: 13, display: 'flex', alignItems: 'center', gap: 6, boxShadow: '0 4px 14px rgba(245,158,11,0.3)' }}>
            <Plus size={14} /> Subcategory
          </button>
        </div>
      </div>

      {/* ── Stats ── */}
      <div style={{ display: 'flex', gap: 10, marginBottom: 16 }}>
        <div style={{ background: 'rgba(245,158,11,0.08)', borderRadius: 10, padding: '11px 16px', border: '1px solid rgba(245,158,11,0.2)', display: 'flex', alignItems: 'center', gap: 10, flex: 1 }}>
          <FolderOpen size={17} color="#f59e0b" />
          <span style={{ fontSize: 15, fontWeight: 800, color: '#f59e0b' }}>{mainCategories.length}</span>
          <span style={{ fontSize: 12, color: '#aab8d4' }}>Main Categories</span>
        </div>
        <div style={{ background: 'rgba(59,130,246,0.08)', borderRadius: 10, padding: '11px 16px', border: '1px solid rgba(59,130,246,0.2)', display: 'flex', alignItems: 'center', gap: 10, flex: 1 }}>
          <Layers size={17} color="#3b82f6" />
          <span style={{ fontSize: 15, fontWeight: 800, color: '#3b82f6' }}>{totalSubs}</span>
          <span style={{ fontSize: 12, color: '#aab8d4' }}>Subcategories</span>
        </div>
      </div>

      {/* ── Search + Refresh ── */}
      <div style={{ display: 'flex', gap: 10, marginBottom: 14 }}>
        <div style={{ flex: 1, background: 'rgba(255,255,255,0.04)', borderRadius: 9, padding: '9px 14px', display: 'flex', alignItems: 'center', gap: 10, border: '1px solid rgba(255,255,255,0.08)' }}>
          <Search size={14} color="#8899bb" />
          <input type="text" placeholder="Search categories..." value={search} onChange={e => setSearch(e.target.value)}
            style={{ border: 'none', outline: 'none', fontSize: 13, flex: 1, background: 'transparent', color: '#ffffff' }} />
          {search && <button onClick={() => setSearch('')} style={{ background: 'rgba(255,255,255,0.08)', border: 'none', cursor: 'pointer', color: '#aab8d4', borderRadius: 5, padding: '2px 7px', fontSize: 11 }}>✕</button>}
        </div>
        <button onClick={fetchCategories} style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 9, width: 38, height: 38, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: '#aab8d4', flexShrink: 0 }}>
          <RefreshCw size={15} />
        </button>
      </div>

      {/* ── List ── */}
      {loading ? (
        <div style={{ textAlign: 'center', padding: 60 }}>
          <div style={{ width: 32, height: 32, border: '3px solid #f59e0b', borderTopColor: 'transparent', borderRadius: '50%', animation: 'spin 0.8s linear infinite', margin: '0 auto 12px' }} />
          <p style={{ color: '#8899bb', fontSize: 13 }}>Loading categories...</p>
        </div>
      ) : filteredMain.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '50px 20px', background: 'rgba(255,255,255,0.02)', borderRadius: 14, border: '2px dashed rgba(255,255,255,0.08)' }}>
          <FolderOpen size={42} color="#8899bb" style={{ marginBottom: 14 }} />
          <h3 style={{ margin: '0 0 6px', color: '#aab8d4', fontWeight: 700, fontSize: 16 }}>
            {search ? 'No categories match your search' : 'No categories yet'}
          </h3>
          {!search && (
            <button onClick={() => { setSelectedCat(null); setModal('add-main'); }} style={{ background: 'linear-gradient(135deg,#f59e0b,#d97706)', color: '#000', border: 'none', padding: '9px 18px', borderRadius: 9, cursor: 'pointer', fontWeight: 700, fontSize: 13, marginTop: 10 }}>+ Add First Category</button>
          )}
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {!search && (
            <p style={{ fontSize: 11, color: '#3d4f6b', margin: '0 0 4px', display: 'flex', alignItems: 'center', gap: 6 }}>
              <GripVertical size={11} /> Drag the grip icon to reorder categories
            </p>
          )}
          {filteredMain.map((cat, idx) => {
            const { emoji, color } = getIcon(cat.slug);
            const isOpen = !!expanded[cat.id] || !!search;
            const subs = cat.subcategories || [];

            const visibleSubs = search
              ? subs.filter(s =>
                  s.name?.toLowerCase().includes(search.toLowerCase()) ||
                  s.title?.toLowerCase().includes(search.toLowerCase()) ||
                  cat.name?.toLowerCase().includes(search.toLowerCase()) ||
                  cat.title?.toLowerCase().includes(search.toLowerCase())
                )
              : subs;

            return (
              <div
                key={cat.id}
                className="cat-card"
                onDragOver={e => { e.preventDefault(); dragOverItem.current = idx; }}
                style={{ background: 'rgba(255,255,255,0.02)', borderRadius: 12, border: '1px solid rgba(255,255,255,0.08)', overflow: 'hidden', transition: 'border-color 0.15s' }}
              >
                {/* ── Main Category Row ── */}
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '12px 14px', cursor: 'pointer' }}
                  onClick={() => toggleExpand(cat.id)}>

                  {/* Drag handle */}
                  <div
                    className="drag-handle"
                    draggable
                    onDragStart={() => { dragItem.current = idx; }}
                    onDragEnd={handleDragEnd}
                    onClick={e => e.stopPropagation()}
                    title="Drag to reorder"
                    style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, color: '#8899bb' }}
                  >
                    <GripVertical size={15} />
                  </div>

                  {/* Expand arrow */}
                  <div style={{ width: 22, height: 22, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, transition: 'transform 0.2s', transform: isOpen ? 'rotate(90deg)' : 'rotate(0deg)', color: '#8899bb' }}>
                    <ChevronRight size={15} />
                  </div>

                  {/* Icon */}
                  <div style={{ width: 36, height: 36, background: `${color}20`, borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', border: `1px solid ${color}40`, fontSize: 18, flexShrink: 0 }}>
                    {emoji}
                  </div>

                  {/* Name + slug */}
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <p style={{ margin: 0, fontWeight: 800, fontSize: 14.5, color: '#ffffff', letterSpacing: '-0.01em' }}>{cat.name || cat.title}</p>
                    <p style={{ margin: '2px 0 0', fontSize: 11, color: '#8899bb' }}>/{cat.slug} · {subs.length} subcategories</p>
                  </div>

                  {/* Sub count chip */}
                  <span style={{ fontSize: 10, fontWeight: 700, padding: '3px 9px', borderRadius: 20, background: `${color}15`, color, border: `1px solid ${color}25`, whiteSpace: 'nowrap', flexShrink: 0 }}>
                    {subs.length} subs
                  </span>

                  {/* Actions */}
                  <div style={{ display: 'flex', gap: 6, flexShrink: 0 }} onClick={e => e.stopPropagation()}>
                    <button className="act-btn"
                      onClick={() => { setSelectedCat(cat); setModal('edit-main'); }}
                      style={{ background: 'rgba(59,130,246,0.15)', color: '#93c5fd', border: '1px solid rgba(59,130,246,0.3)', borderRadius: 7, padding: '5px 10px', cursor: 'pointer', fontSize: 11, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 4 }}>
                      <Edit2 size={10} /> Edit
                    </button>
                    <button className="act-btn"
                      onClick={() => { setSelectedCat(cat); setModal('delete-main'); }}
                      style={{ background: 'rgba(239,68,68,0.15)', color: '#fca5a5', border: '1px solid rgba(239,68,68,0.3)', borderRadius: 7, padding: '5px 8px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <Trash2 size={10} />
                    </button>
                  </div>
                </div>

                {/* ── Subcategories ── */}
                {isOpen && (
                  <div style={{ borderTop: '1px solid rgba(255,255,255,0.06)', padding: '8px 14px 10px 14px' }}>
                    {visibleSubs.length === 0 ? (
                      <p style={{ fontSize: 12, color: '#3d4f6b', margin: '4px 0 8px 32px', fontStyle: 'italic' }}>No subcategories yet</p>
                    ) : (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 4, marginBottom: 8 }}>
                        {visibleSubs.map(sub => (
                          <div key={sub.id} className="sub-row"
                            style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '8px 12px', marginLeft: 32, borderLeft: `2px solid ${color}30`, borderRadius: '0 8px 8px 0', background: 'rgba(255,255,255,0.02)', transition: 'background 0.12s' }}>
                            <div style={{ width: 6, height: 6, borderRadius: '50%', background: color, flexShrink: 0 }} />
                            <div style={{ flex: 1, minWidth: 0 }}>
                              <p style={{ margin: 0, fontWeight: 600, fontSize: 12.5, color: '#eef2ff', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                {sub.title || sub.name}
                              </p>
                            </div>
                            <div style={{ display: 'flex', gap: 5, flexShrink: 0 }}>
                              <button className="act-btn"
                                onClick={() => { setSelectedSub({ ...sub, parentId: cat.id }); setModal('edit-sub'); }}
                                style={{ background: 'rgba(59,130,246,0.12)', color: '#60a5fa', border: '1px solid rgba(59,130,246,0.3)', borderRadius: 6, padding: '4px 9px', cursor: 'pointer', fontSize: 11, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 3 }}>
                                <Edit2 size={9} /> Edit
                              </button>
                              <button className="act-btn"
                                onClick={() => { setSelectedSub(sub); setModal('delete-sub'); }}
                                style={{ background: 'rgba(239,68,68,0.12)', color: '#f87171', border: '1px solid rgba(239,68,68,0.3)', borderRadius: 6, padding: '4px 7px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                <Trash2 size={9} />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}

                    <button
                      onClick={() => { setSelectedSub(null); setPreselectedParent(cat.id); setModal('add-sub'); }}
                      style={{ marginLeft: 32, padding: '6px 12px', borderRadius: 7, border: `1px dashed ${color}40`, background: `${color}08`, color, fontSize: 11, fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 5 }}>
                      <Plus size={11} /> Add subcategory to {cat.name || cat.title}
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* ── Modals ── */}
      {(modal === 'add-main' || modal === 'edit-main') && (
        <MainCategoryModal
          category={modal === 'edit-main' ? selectedCat : null}
          onClose={closeModal}
          onSave={handleSaveMain}
          saving={saving}
        />
      )}

      {(modal === 'add-sub' || modal === 'edit-sub') && (
        <SubcategoryModal
          sub={modal === 'edit-sub' ? selectedSub : null}
          categories={mainCategories}
          preselectedParentId={preselectedParent}
          onClose={closeModal}
          onSave={handleSaveSub}
          saving={saving}
        />
      )}

      {modal === 'delete-main' && (
        <DeleteConfirm
          name={selectedCat?.name || selectedCat?.title}
          isMain={true}
          onCancel={closeModal}
          onConfirm={handleDeleteMain}
          saving={saving}
        />
      )}

      {modal === 'delete-sub' && (
        <DeleteConfirm
          name={selectedSub?.title || selectedSub?.name}
          isMain={false}
          onCancel={closeModal}
          onConfirm={handleDeleteSub}
          saving={saving}
        />
      )}

      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
    </div>
  );
};

export default Categories;