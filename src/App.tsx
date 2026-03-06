import React, { useState, useMemo, useEffect, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { TableVirtuoso } from 'react-virtuoso';
import {
  BarChart2,
  Database,
  Search,
  Filter,
  Download,
  Activity,
  CheckCircle,
  Box,
  Leaf,
  Users,
  Plus,
  Edit2,
  Trash2,
  X,
  Layers,
  TrendingUp,
  Award,
  MapPin,
  Factory,
  LogOut
} from 'lucide-react';
import { supabase } from './lib/supabase';
import { type Attribute } from './data';
import { Login } from './Login';

const GROUP_META: Record<string, { color: string; icon: React.ReactNode }> = {
  'Company & Governance Information': { color: '#6366f1', icon: <Activity className="w-3.5 h-3.5" /> },
  'Product & Manufacturing Attributes': { color: '#f59e0b', icon: <Box className="w-3.5 h-3.5" /> },
  'Environmental Attributes': { color: '#10b981', icon: <Leaf className="w-3.5 h-3.5" /> },
  'Social & Labour Attributes': { color: '#ec4899', icon: <Users className="w-3.5 h-3.5" /> },
  'Innovation & Technology': { color: '#8b5cf6', icon: <TrendingUp className="w-3.5 h-3.5" /> },
  'Financial & Traceability': { color: '#14b8a6', icon: <BarChart2 className="w-3.5 h-3.5" /> },
  'Certification & Assurance': { color: '#f97316', icon: <Award className="w-3.5 h-3.5" /> },
  'Site & Operational Profile': { color: '#06b6d4', icon: <MapPin className="w-3.5 h-3.5" /> },
  'Production Infrastructure': { color: '#64748b', icon: <Factory className="w-3.5 h-3.5" /> },
};

function App() {
  const [session, setSession] = useState<{ user: { email?: string } } | null>(null);
  const [authLoading, setAuthLoading] = useState(true);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setAuthLoading(false);
    });
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
    });
    return () => subscription.unsubscribe();
  }, []);

  if (authLoading) {
    return (
      <div style={{
        position: 'fixed', inset: 0, background: 'var(--bg-primary)',
        display: 'flex', flexDirection: 'column', alignItems: 'center',
        justifyContent: 'center', gap: '1.5rem', zIndex: 999
      }}>
        <div style={{
          width: 48, height: 48, borderRadius: '50%',
          border: '3px solid var(--border-color)',
          borderTopColor: 'var(--tata-accent)',
          animation: 'spin-slow 0.8s linear infinite'
        }} />
        <div style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Loading…</div>
      </div>
    );
  }

  if (!session) {
    return <Login />;
  }

  return <Dashboard user={session.user} />;
}

function Dashboard({ user }: { user: { email?: string } }) {
  const [activeView, setActiveView] = useState<'attributes' | 'differences'>('attributes');
  const [typeFilter, setTypeFilter] = useState<'All' | 'Static' | 'Dynamic'>('All');
  const [activeTab, setActiveTab] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [attributes, setAttributes] = useState<Attribute[]>([]);
  const [auditLogs, setAuditLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchAttributes = async () => {
    const timeout = setTimeout(() => setLoading(false), 10000);
    try {
      const { data: attrData, error: attrError } = await supabase.from('attributes').select('*').order('id', { ascending: true });
      if (attrError) console.error('Error fetching attributes:', attrError);
      if (attrData) {
        setAttributes(attrData.map(d => ({
          ...d,
          group: d.group_name,
          valueType: d.valuetype,
          sourceSection: d.sourcesection
        })));
      }

      const { data: logData, error: logError } = await supabase.from('audit_logs').select('*').order('created_at', { ascending: false });
      if (logError) console.error('Error fetching logs:', logError);
      if (logData) setAuditLogs(logData);
    } finally {
      clearTimeout(timeout);
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAttributes();
  }, []);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingAttr, setEditingAttr] = useState<Attribute | null>(null);
  const [formData, setFormData] = useState<Partial<Attribute>>({});

  const cycleTypeFilter = () => {
    setTypeFilter(prev => prev === 'All' ? 'Static' : prev === 'Static' ? 'Dynamic' : 'All');
  };

  const differences = useMemo(() => {
    const added = auditLogs.filter(log => log.action === 'ADD').map(log => log.new_value as Attribute);
    const removed = auditLogs.filter(log => log.action === 'DELETE').map(log => log.old_value as Attribute);
    const modified = auditLogs.filter(log => log.action === 'UPDATE').map(log => ({
      old: log.old_value as Attribute,
      new: log.new_value as Attribute
    }));

    return { added, removed, modified, total: auditLogs.length };
  }, [auditLogs]);

  const groups = useMemo(() => {
    return ['All', ...Array.from(new Set(attributes.map(a => a.group)))];
  }, [attributes]);

  const groupCounts = useMemo(() => {
    const counts: Record<string, number> = { All: attributes.length };
    for (const a of attributes) {
      counts[a.group] = (counts[a.group] || 0) + 1;
    }
    return counts;
  }, [attributes]);

  const filteredAttributes = useMemo(() => {
    return attributes.filter(attr => {
      const q = searchQuery.toLowerCase();
      const matchesSearch =
        attr.name.toLowerCase().includes(q) ||
        attr.category.toLowerCase().includes(q) ||
        attr.group.toLowerCase().includes(q) ||
        String(attr.value).toLowerCase().includes(q);
      const matchesGroup = activeTab === 'All' || attr.group === activeTab;
      const matchesType = typeFilter === 'All' || attr.type === typeFilter;
      return matchesSearch && matchesGroup && matchesType;
    });
  }, [searchQuery, activeTab, attributes, typeFilter]);

  const exportToExcel = async () => {
    const XLSX = await import('xlsx');
    const ws = XLSX.utils.json_to_sheet(
      filteredAttributes.map(a => ({
        'S.No': a.id,
        'Type': a.type,
        'Category': a.group,
        'Attribute Name': a.name,
        'Value': a.value,
        'Source': a.sourceSection || '-',
      }))
    );

    // Premium Excel formatting: Set explicit column widths for readability
    ws['!cols'] = [
      { wch: 8 },   // S.No
      { wch: 15 },  // Type
      { wch: 35 },  // Category
      { wch: 50 },  // Attribute Name
      { wch: 45 },  // Value
      { wch: 25 },  // Source
    ];

    // Add auto-filter dropdowns to the header row
    ws['!autofilter'] = { ref: `A1:F${filteredAttributes.length + 1}` };

    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Filtered Attributes');

    // Dynamic generated filename with date
    const dateStr = new Date().toISOString().split('T')[0];
    XLSX.writeFile(wb, `Tata_Steel_DPP_Export_${dateStr}.xlsx`);
  };

  const stats = useMemo(() => ({
    total: attributes.length,
    static: attributes.filter(a => a.type === 'Static').length,
    dynamic: attributes.filter(a => a.type === 'Dynamic').length,
  }), [attributes]);

  const handleAddAttribute = () => {
    setEditingAttr(null);
    const newId = attributes.length > 0 ? Math.max(...attributes.map(a => a.id)) + 1 : 1;
    setFormData({ id: newId, type: 'Static', group: groups[1] || '', category: '', name: '', value: '', sourceSection: '', valueType: 'Text' });
    setIsModalOpen(true);
  };

  const handleEditAttribute = useCallback((attr: Attribute) => {
    setEditingAttr(attr);
    setFormData(attr);
    setIsModalOpen(true);
  }, []);

  const handleDeleteAttribute = useCallback(async (id: number) => {
    if (window.confirm('Delete this attribute from the Digital Product Passport?')) {
      const attrToDelete = attributes.find(a => a.id === id);
      const { error } = await supabase.from('attributes').delete().eq('id', id);
      if (!error) {
        setAttributes(prev => prev.filter(a => a.id !== id));
        if (attrToDelete) {
          await supabase.from('audit_logs').insert([{ action: 'DELETE', attribute_id: id, attribute_name: attrToDelete.name, old_value: attrToDelete }]);
        }
      } else {
        alert('Failed to delete from database');
      }
    }
  }, [attributes]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      id: formData.id,
      type: formData.type,
      group_name: formData.group,
      category: formData.category,
      name: formData.name,
      value: String(formData.value),
      valuetype: formData.valueType,
      sourcesection: formData.sourceSection
    };

    if (editingAttr) {
      const { error } = await supabase.from('attributes').update(payload).eq('id', editingAttr.id);
      if (!error) {
        setAttributes(prev => prev.map(a => a.id === editingAttr.id ? formData as Attribute : a));
        await supabase.from('audit_logs').insert([{ action: 'UPDATE', attribute_id: editingAttr.id, attribute_name: payload.name, old_value: editingAttr, new_value: formData }]);
      } else {
        alert('Update failed');
      }
    } else {
      const { error } = await supabase.from('attributes').insert([payload]);
      if (!error) {
        setAttributes(prev => [...prev, formData as Attribute]);
        await supabase.from('audit_logs').insert([{ action: 'ADD', attribute_id: payload.id, attribute_name: payload.name, new_value: formData }]);
      } else {
        alert('Insert failed');
      }
    }
    setIsModalOpen(false);
  };
  const handleClearLogs = async () => {
    if (!window.confirm("Are you sure you want to clear the changes history? This will make the current attributes the new baseline.")) return;
    const { error } = await supabase.from('audit_logs').delete().neq('action', 'NONE');
    if (!error) {
      setAuditLogs([]);
    } else {
      alert("Failed to clear logs.");
    }
  };


  const handleFormChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  // Body scroll lock and Escape key when modal is open
  useEffect(() => {
    if (!isModalOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsModalOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isModalOpen]);

  // Memoized Virtuoso helpers to prevent row remounting on scroll
  const tableComponents = useMemo(() => ({
    Table: (props: React.HTMLAttributes<HTMLTableElement>) => (
      <table {...props} style={{ width: '100%', minWidth: 900, borderCollapse: 'collapse', textAlign: 'left' }} />
    ),
    TableHead: React.forwardRef<HTMLTableSectionElement, React.HTMLAttributes<HTMLTableSectionElement>>((props, ref) => (
      <thead {...props} ref={ref} style={{ zIndex: 20, position: 'sticky', top: 0 }} />
    )),
  }), []);

  const renderHeader = useCallback(() => (
    <tr>
      <th style={{ width: 56, minWidth: 56 }}>S.No</th>
      <th style={{ width: 100, minWidth: 100 }}>Type</th>
      <th style={{ width: 150, minWidth: 150 }}>Category</th>
      <th style={{ minWidth: 180 }}>Attribute Name</th>
      <th style={{ minWidth: 200 }}>Value (FY2024-25)</th>
      <th style={{ width: 150, minWidth: 150 }}>Source</th>
      <th style={{ width: 100, minWidth: 100, textAlign: 'right' }}>Actions</th>
    </tr>
  ), []);

  const renderRow = useCallback((_index: number, attr: Attribute) => (
    <>
      <td style={{ color: 'var(--text-tertiary)', fontWeight: 600, fontSize: '0.78rem' }}>
        {attr.id}
      </td>
      <td>
        <span className={`badge ${attr.type === 'Static' ? 'badge-static' : 'badge-dynamic'}`}>
          <span className="badge-dot" />
          {attr.type}
        </span>
      </td>
      <td>
        <span className="category-pill">{attr.category}</span>
      </td>
      <td style={{ fontWeight: 500, color: 'var(--text-primary)' }}>
        {attr.name}
      </td>
      <td style={{ color: 'var(--text-secondary)', maxWidth: '260px' }}>
        <span style={{
          display: 'inline-block',
          maxWidth: '240px',
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          whiteSpace: 'nowrap'
        }}>
          {attr.value || <span style={{ color: 'var(--text-tertiary)' }}>—</span>}
        </span>
      </td>
      <td>
        {attr.sourceSection ? (
          <span className="source-tag">{attr.sourceSection}</span>
        ) : (
          <span style={{ color: 'var(--text-tertiary)' }}>—</span>
        )}
      </td>
      <td style={{ textAlign: 'right' }}>
        <div className="action-menu" style={{ justifyContent: 'flex-end' }}>
          <button className="action-btn" title="Edit" onClick={() => handleEditAttribute(attr)}>
            <Edit2 className="w-3.5 h-3.5" />
          </button>
          <button className="action-btn danger" title="Delete" onClick={() => handleDeleteAttribute(attr.id)}>
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </td>
    </>
  ), [handleEditAttribute, handleDeleteAttribute]);

  return (
    <div className="app-container">
      {loading && createPortal(
        <div className="loading-overlay" role="status" aria-live="polite">
          <div className="loading-overlay-spinner" />
          <div className="loading-overlay-text">Loading attributes from database…</div>
        </div>,
        document.body
      )}
      {/* ── High Contrast Layout ── */}
      <motion.aside
        className="sidebar-ref"
        initial={{ x: -40, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
      >
        <div className="sidebar-logo-ref">
          <h2>Tata Steel</h2>
        </div>

        <div className="nav-container-ref">
          <div className="nav-section-title">Main Menu</div>
          <div
            className={`nav-item-ref ${activeView === 'attributes' ? 'active' : ''}`}
            onClick={() => setActiveView('attributes')}
          >
            <Database className="w-4 h-4" /><span>Data Attributes</span>
          </div>
          <div
            className={`nav-item-ref ${activeView === 'differences' ? 'active' : ''}`}
            onClick={() => setActiveView('differences')}
          >
            <Layers className="w-4 h-4" /><span>View Differences</span>
            {differences.total > 0 && <span className="nav-badge-ref">{differences.total}</span>}
          </div>
        </div>

        <div className="sidebar-footer-ref">
          <div className="nav-item-ref logout-item" onClick={() => supabase.auth.signOut()}>
            <LogOut className="w-4 h-4" /><span>Logout</span>
          </div>
        </div>
      </motion.aside>

      <div className="main-content-ref">
        <header className="top-header-ref">
          <div className="header-left-ref">
            <h1 className="header-page-title">Digital Product Passport</h1>
          </div>

          <div className="header-right-ref">
            <div className="search-box-ref">
              <Search className="w-4 h-4 search-icon" />
              <input
                type="text"
                placeholder="Search attributes…"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
              />
            </div>

            <motion.button className="btn-primary-ref" onClick={handleAddAttribute} whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
              <Plus className="w-4 h-4" /> Add Attribute
            </motion.button>

            <div className="avatar-ref">
              {user.email ? user.email.slice(0, 2).toUpperCase() : 'TS'}
            </div>
          </div>
        </header>

        <main className="dashboard-area-ref">
          {activeView === 'attributes' ? (
            <>
              {/* Page header row */}
              <motion.div
                style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.5, ease: 'easeOut', delay: 0.2 }}
              >
                <div>
                  <h2 className="section-title">
                    Tata Steel Consolidated Attributes
                  </h2>
                </div>
                <div style={{ display: 'flex', gap: '10px', alignItems: 'center', marginTop: '4px' }}>
                  <motion.button
                    onClick={cycleTypeFilter}
                    className={`btn ${typeFilter !== 'All' ? 'btn-primary' : 'btn-ghost'}`}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    <Filter className="w-4 h-4" /> Filter: {typeFilter}
                  </motion.button>
                  <motion.button
                    onClick={exportToExcel}
                    className="btn btn-primary"
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    <Download className="w-4 h-4" /> Export
                  </motion.button>
                </div>
              </motion.div>

              {/* ── KPI Cards ── */}
              <div className="stats-grid">
                <motion.div
                  className="stat-card stat-card-total"
                  initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }}
                >
                  <div className="stat-card-bg-glow" style={{ background: '#0ea5e9' }} />
                  <div className="stat-content-wrapper">
                    <div className="stat-icon">
                      <Database className="w-5 h-5" />
                    </div>
                    <div className="stat-text-group">
                      <div className="stat-value">{stats.total}</div>
                      <div className="stat-label">Total Attributes</div>
                      <div className="stat-sub">{stats.static} Static · {stats.dynamic} Dynamic</div>
                    </div>
                  </div>
                </motion.div>

                <motion.div
                  className="stat-card stat-card-static"
                  initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.12 }}
                >
                  <div className="stat-card-bg-glow" style={{ background: '#818cf8' }} />
                  <div className="stat-content-wrapper">
                    <div className="stat-icon">
                      <CheckCircle className="w-5 h-5" />
                    </div>
                    <div className="stat-text-group">
                      <div className="stat-value">{stats.static}</div>
                      <div className="stat-label">Static Attributes</div>
                      <div className="stat-sub">Verified master data</div>
                    </div>
                  </div>
                </motion.div>

                <motion.div
                  className="stat-card stat-card-dynamic"
                  initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.19 }}
                >
                  <div className="stat-card-bg-glow" style={{ background: '#10b981' }} />
                  <div className="stat-content-wrapper">
                    <div className="stat-icon">
                      <Activity className="w-5 h-5" />
                    </div>
                    <div className="stat-text-group">
                      <div className="stat-value">{stats.dynamic}</div>
                      <div className="stat-label">Dynamic Attributes</div>
                      <div className="stat-sub">Live sync · real-time</div>
                    </div>
                  </div>
                </motion.div>
              </div>

              {/* ── Attribute Table ── */}
              <motion.div
                className="table-panel"
                style={{ flex: 1, minHeight: 0 }}
                initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }}
              >
                {/* Toolbar */}
                <div className="table-toolbar">
                  <div className="table-title">
                    <Database className="w-4 h-4" style={{ color: 'var(--tata-accent)' }} />
                    Attribute Registry
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)', fontWeight: 400, marginLeft: '4px' }}>
                      · {filteredAttributes.length} of {stats.total}
                    </span>
                  </div>
                </div>

                {/* Tabs */}
                <div className="tab-buttons">
                  <AnimatePresence>
                    {groups.map((group, idx) => {
                      const meta = GROUP_META[group];
                      const label = group === 'All' ? 'All' : group.replace(' Attributes', '').replace(' Information', '').replace('Certification & Assurance', 'Cert.').replace(' & ', ' & ');
                      return (
                        <motion.button
                          key={idx}
                          className={`tab-btn ${activeTab === group ? 'active' : ''}`}
                          onClick={() => setActiveTab(group)}
                          style={{ position: 'relative' }}
                          whileHover={{ y: -2 }}
                          whileTap={{ scale: 0.95 }}
                        >
                          {activeTab === group && (
                            <motion.div
                              layoutId="activeTabIndicator"
                              className="active-tab-indicator"
                              initial={false}
                              transition={{ type: "spring", stiffness: 400, damping: 30 }}
                            />
                          )}
                          <span style={{ position: 'relative', zIndex: 1, display: 'flex', alignItems: 'center', gap: '8px' }}>
                            {meta ? (
                              <span className="tab-dot" style={{ background: meta.color }} />
                            ) : (
                              <span className="tab-dot tab-dot-all" />
                            )}
                            <span className="tab-label">{label}</span>
                            <span className="tab-count">{groupCounts[group] || 0}</span>
                          </span>
                        </motion.button>
                      );
                    })}
                  </AnimatePresence>
                </div>

                {/* Table */}
                <div className="attributes-table-wrapper">
                  <div className="attributes-table-container">
                    {filteredAttributes.length === 0 ? (
                      <div style={{ padding: '3rem 0' }}>
                        <div className="empty-state">
                          <div className="empty-state-icon">
                            <Search className="w-5 h-5" style={{ color: 'var(--text-tertiary)' }} />
                          </div>
                          <p style={{ fontWeight: 600, color: 'var(--text-secondary)' }}>No attributes found</p>
                          <p style={{ fontSize: '0.8rem' }}>Try adjusting your search or filter</p>
                        </div>
                      </div>
                    ) : (
                      <TableVirtuoso
                        data={filteredAttributes}
                        style={{ height: 'calc(100vh - 420px)', minHeight: 400 }}
                        components={tableComponents}
                        fixedHeaderContent={renderHeader}
                        itemContent={renderRow}
                      />
                    )}
                  </div>
                </div>
              </motion.div>
            </>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', flex: 1 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <h2 className="section-title">Attribute Differences</h2>
                  <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', marginTop: '4px' }}>
                    Review changes, additions, and deletions made to the master Digital Product Passport schema
                  </p>
                </div>
                {differences.total > 0 && (
                  <motion.button
                    onClick={handleClearLogs}
                    className="btn btn-ghost"
                    style={{ border: '1px solid var(--border-color)' }}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    Clear All Changes
                  </motion.button>
                )}
              </div>

              {differences.total === 0 ? (
                <div style={{ background: '#ffffff', boxShadow: 'var(--shadow-md)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-lg)', padding: '5rem 2rem', textAlign: 'center' }}>
                  <CheckCircle className="w-12 h-12" style={{ color: '#0ea5e9', margin: '0 auto 1rem', opacity: 0.9 }} />
                  <h3 style={{ color: 'var(--text-primary)', fontSize: '1.2rem', marginBottom: '0.5rem', fontWeight: 700 }}>No Differences Detected</h3>
                  <p style={{ color: 'var(--text-secondary)' }}>The current attribute list matches the master dataset perfectly.</p>
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                  {differences.added.length > 0 && (
                    <div style={{ background: 'rgba(16, 185, 129, 0.05)', border: '1px solid rgba(16, 185, 129, 0.2)', borderRadius: 'var(--radius-lg)', padding: '1.5rem' }}>
                      <h3 style={{ color: '#34d399', fontSize: '1.1rem', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <Plus className="w-4 h-4" /> Added Attributes ({differences.added.length})
                      </h3>
                      {differences.added.map(a => (
                        <div key={a.id} style={{ padding: '1rem', background: '#ffffff', borderRadius: '8px', marginBottom: '0.75rem', border: '1px solid rgba(16, 185, 129, 0.2)', boxShadow: 'var(--shadow-sm)' }}>
                          <span style={{ color: 'var(--text-primary)', fontWeight: 600 }}>{a.name}</span> <span style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>in {a.group}</span>
                        </div>
                      ))}
                    </div>
                  )}

                  {differences.removed.length > 0 && (
                    <div style={{ background: 'rgba(239, 68, 68, 0.05)', border: '1px solid rgba(239, 68, 68, 0.2)', borderRadius: 'var(--radius-lg)', padding: '1.5rem' }}>
                      <h3 style={{ color: '#f87171', fontSize: '1.1rem', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <Trash2 className="w-4 h-4" /> Removed Attributes ({differences.removed.length})
                      </h3>
                      {differences.removed.map(a => (
                        <div key={a.id} style={{ padding: '1rem', background: '#ffffff', borderRadius: '8px', marginBottom: '0.75rem', border: '1px solid rgba(239, 68, 68, 0.2)', boxShadow: 'var(--shadow-sm)' }}>
                          <span style={{ color: 'var(--text-primary)', fontWeight: 600 }}>{a.name}</span> <span style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>from {a.group}</span>
                        </div>
                      ))}
                    </div>
                  )}

                  {differences.modified.length > 0 && (
                    <div style={{ background: 'rgba(245, 158, 11, 0.05)', border: '1px solid rgba(245, 158, 11, 0.2)', borderRadius: 'var(--radius-lg)', padding: '1.5rem' }}>
                      <h3 style={{ color: '#fbbf24', fontSize: '1.1rem', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <Edit2 className="w-4 h-4" /> Modified Attributes ({differences.modified.length})
                      </h3>
                      {differences.modified.map(m => (
                        <div key={m.new.id} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', padding: '1.25rem', background: '#ffffff', borderRadius: '8px', marginBottom: '0.75rem', border: '1px solid rgba(245, 158, 11, 0.2)', boxShadow: 'var(--shadow-sm)' }}>
                          <div>
                            <div style={{ color: '#ef4444', fontSize: '0.75rem', textTransform: 'uppercase', marginBottom: '6px', fontWeight: 700, letterSpacing: '0.05em' }}>Original</div>
                            <div style={{ color: 'var(--text-tertiary)', fontSize: '0.95rem', textDecoration: 'line-through' }}>{m.old.name} <span style={{ opacity: 0.7 }}>({m.old.type})</span></div>
                          </div>
                          <div>
                            <div style={{ color: '#10b981', fontSize: '0.75rem', textTransform: 'uppercase', marginBottom: '6px', fontWeight: 700, letterSpacing: '0.05em' }}>New</div>
                            <div style={{ color: 'var(--text-primary)', fontSize: '0.95rem', fontWeight: 600 }}>{m.new.name} <span style={{ color: m.new.type === 'Static' ? '#0ea5e9' : '#10b981', fontWeight: 600 }}>({m.new.type})</span></div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </main>
      </div>

      {/* ── Modal (rendered via portal to avoid overlay stacking issues) ── */}
      {createPortal(
        <AnimatePresence>
          {isModalOpen && (
            <motion.div
              className="modal-overlay"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsModalOpen(false)}
              role="dialog"
              aria-modal="true"
              aria-labelledby="modal-title"
            >
              <motion.div
                className="modal-content"
                initial={{ opacity: 0, y: 24, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 24, scale: 0.96 }}
                transition={{ type: 'spring', damping: 28, stiffness: 380 }}
                onClick={(e) => e.stopPropagation()}
              >
                <div className="modal-header">
                  <h3 id="modal-title" className="modal-title">{editingAttr ? 'Edit Attribute' : 'Add New Attribute'}</h3>
                  <button type="button" className="icon-btn" onClick={() => setIsModalOpen(false)} aria-label="Close">
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <form onSubmit={handleSave}>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
                    <div className="form-group">
                      <label>S.No (ID)</label>
                      <input type="number" className="form-control" name="id"
                        value={formData.id || ''} onChange={handleFormChange}
                        disabled={!!editingAttr} required />
                    </div>
                    <div className="form-group">
                      <label>Type</label>
                      <select className="form-control" name="type"
                        value={formData.type || 'Static'} onChange={handleFormChange}>
                        <option value="Static">Static</option>
                        <option value="Dynamic">Dynamic</option>
                      </select>
                    </div>
                    <div className="form-group">
                      <label>Group</label>
                      <input type="text" className="form-control" name="group"
                        value={formData.group || ''} onChange={handleFormChange} required />
                    </div>
                    <div className="form-group">
                      <label>Category</label>
                      <input type="text" className="form-control" name="category"
                        value={formData.category || ''} onChange={handleFormChange} required />
                    </div>
                    <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                      <label>Attribute Name</label>
                      <input type="text" className="form-control" name="name"
                        value={formData.name || ''} onChange={handleFormChange} required />
                    </div>
                    <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                      <label>Description / Value</label>
                      <input type="text" className="form-control" name="value"
                        value={formData.value || ''} onChange={handleFormChange} required />
                    </div>
                    <div className="form-group">
                      <label>Source Section</label>
                      <input type="text" className="form-control" name="sourceSection"
                        value={formData.sourceSection || ''} onChange={handleFormChange} />
                    </div>
                    <div className="form-group">
                      <label>Value Type</label>
                      <input type="text" className="form-control" name="valueType"
                        value={formData.valueType || ''} onChange={handleFormChange} />
                    </div>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '20px' }}>
                    <button type="button" className="btn btn-secondary" onClick={() => setIsModalOpen(false)}>Cancel</button>
                    <button type="submit" className="btn btn-primary">
                      {editingAttr ? 'Save Changes' : 'Add Attribute'}
                    </button>
                  </div>
                </form>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>,
        document.body
      )}
    </div>
  );
}

export default App;
