import React, { useState, useEffect, useCallback } from 'react';
import {
    BookOpen, Plus, Trash2, ExternalLink, Video,
    FileText, Loader2, AlertCircle, Save, X
} from 'lucide-react';
import { cn } from '@/lib/utils';

const API = import.meta.env.VITE_API_URL;
const CATEGORIES = ['React', 'JavaScript', 'Python', 'UI/UX', 'Backend', 'AI/ML', 'Other'];
const token = () => localStorage.getItem('token');

const emptyForm = { title: '', url: '', type: 'video', category: 'Other', description: '' };

const SuperAdminResources = () => {
    const [resources, setResources] = useState([]);
    const [loading, setLoading] = useState(true);
    const [form, setForm] = useState(emptyForm);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');
    const [deletingId, setDeletingId] = useState(null);
    const [showForm, setShowForm] = useState(false);

    const fetchResources = useCallback(async () => {
        setLoading(true);
        try {
            const res = await fetch(`${API}/api/admin/resources`, {
                headers: { Authorization: `Bearer ${token()}` }
            });
            if (res.ok) setResources(await res.json());
        } catch (e) { console.error(e); }
        finally { setLoading(false); }
    }, []);

    useEffect(() => { fetchResources(); }, [fetchResources]);

    const handleSave = async (e) => {
        e.preventDefault();
        setError('');
        if (!form.title.trim() || !form.url.trim()) return setError('Title and URL are required.');
        setSaving(true);
        try {
            const res = await fetch(`${API}/api/admin/resources`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token()}` },
                body: JSON.stringify(form),
            });
            if (!res.ok) { const d = await res.json(); return setError(d.message || 'Failed to save.'); }
            setForm(emptyForm);
            setShowForm(false);
            fetchResources();
        } catch (e) { setError('Network error.'); }
        finally { setSaving(false); }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Delete this resource?')) return;
        setDeletingId(id);
        try {
            await fetch(`${API}/api/admin/resources/${id}`, {
                method: 'DELETE',
                headers: { Authorization: `Bearer ${token()}` }
            });
            setResources(prev => prev.filter(r => r._id !== id));
        } finally { setDeletingId(null); }
    };

    const TYPE_META = {
        video: { icon: Video, bg: 'bg-red-50', text: 'text-red-600', badge: 'bg-red-100 text-red-700' },
        book: { icon: FileText, bg: 'bg-blue-50', text: 'text-blue-600', badge: 'bg-blue-100 text-blue-700' },
    };

    return (
        <div className="max-w-5xl mx-auto space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-3">
                        <BookOpen size={26} className="text-rose-500" /> Resources
                    </h1>
                    <p className="text-gray-500 mt-1">Manage free learning resources visible to all students.</p>
                </div>
                <button
                    onClick={() => setShowForm(p => !p)}
                    className="flex items-center gap-2 bg-rose-500 hover:bg-rose-600 text-white font-bold px-4 py-2.5 rounded-xl transition-colors shadow-md shadow-rose-200"
                >
                    {showForm ? <X size={16} /> : <Plus size={16} />}
                    {showForm ? 'Cancel' : 'Add Resource'}
                </button>
            </div>

            {/* Add Form */}
            {showForm && (
                <form onSubmit={handleSave} className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm space-y-4">
                    <h2 className="font-bold text-gray-800">New Resource</h2>
                    {error && (
                        <div className="flex items-center gap-2 bg-red-50 text-red-700 text-sm px-4 py-2 rounded-lg border border-red-100">
                            <AlertCircle size={15} /> {error}
                        </div>
                    )}
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5">Title *</label>
                            <input value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
                                placeholder="Resource title" className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-rose-400 outline-none" />
                        </div>
                        <div>
                            <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5">URL *</label>
                            <input value={form.url} onChange={e => setForm(f => ({ ...f, url: e.target.value }))}
                                placeholder="https://..." className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-rose-400 outline-none" />
                        </div>
                        <div>
                            <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5">Type</label>
                            <select value={form.type} onChange={e => setForm(f => ({ ...f, type: e.target.value }))}
                                className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-rose-400 outline-none bg-white">
                                <option value="video">Video</option>
                                <option value="book">Book / Docs</option>
                            </select>
                        </div>
                        <div>
                            <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5">Category</label>
                            <select value={form.category} onChange={e => setForm(f => ({ ...f, category: e.target.value }))}
                                className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-rose-400 outline-none bg-white">
                                {CATEGORIES.map(c => <option key={c}>{c}</option>)}
                            </select>
                        </div>
                    </div>
                    <div>
                        <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5">Description</label>
                        <textarea value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
                            placeholder="Short description (optional)" rows={2}
                            className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-rose-400 outline-none resize-none" />
                    </div>
                    <div className="flex justify-end">
                        <button type="submit" disabled={saving}
                            className="flex items-center gap-2 bg-rose-500 hover:bg-rose-600 text-white font-bold px-6 py-2.5 rounded-xl transition-colors disabled:opacity-60">
                            {saving ? <Loader2 size={15} className="animate-spin" /> : <Save size={15} />}
                            {saving ? 'Saving…' : 'Save Resource'}
                        </button>
                    </div>
                </form>
            )}

            {/* Resource List */}
            {loading ? (
                <div className="flex items-center justify-center py-16 text-gray-400 gap-2">
                    <Loader2 size={20} className="animate-spin" /> Loading resources…
                </div>
            ) : resources.length === 0 ? (
                <div className="text-center py-16 border-2 border-dashed border-gray-200 rounded-2xl text-gray-400">
                    <BookOpen size={36} className="mx-auto mb-3 opacity-20" />
                    <p className="font-semibold">No resources yet.</p>
                    <p className="text-sm mt-1">Click "Add Resource" to get started.</p>
                </div>
            ) : (
                <div className="space-y-3">
                    {resources.map(r => {
                        const meta = TYPE_META[r.type] || TYPE_META.book;
                        return (
                            <div key={r._id} className="bg-white border border-gray-200 rounded-xl p-4 flex items-center gap-4 hover:border-rose-200 transition-colors shadow-sm">
                                <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center shrink-0", meta.bg)}>
                                    <meta.icon size={18} className={meta.text} />
                                </div>
                                <div className="flex-1 min-w-0">
                                    <div className="flex items-center gap-2 flex-wrap">
                                        <p className="font-bold text-gray-800 text-sm truncate">{r.title}</p>
                                        <span className={cn("text-[10px] font-bold px-2 py-0.5 rounded-full uppercase", meta.badge)}>{r.type}</span>
                                        <span className="text-[10px] bg-gray-100 text-gray-600 font-bold px-2 py-0.5 rounded-full">{r.category}</span>
                                    </div>
                                    {r.description && <p className="text-xs text-gray-400 mt-0.5 truncate">{r.description}</p>}
                                    <p className="text-xs text-gray-300 mt-0.5 truncate">{r.url}</p>
                                </div>
                                <div className="flex items-center gap-2 shrink-0">
                                    <a href={r.url} target="_blank" rel="noreferrer"
                                        className="p-2 text-gray-400 hover:text-rose-500 hover:bg-rose-50 rounded-lg transition-colors">
                                        <ExternalLink size={15} />
                                    </a>
                                    <button onClick={() => handleDelete(r._id)} disabled={deletingId === r._id}
                                        className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors">
                                        {deletingId === r._id ? <Loader2 size={15} className="animate-spin" /> : <Trash2 size={15} />}
                                    </button>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
};

export default SuperAdminResources;
