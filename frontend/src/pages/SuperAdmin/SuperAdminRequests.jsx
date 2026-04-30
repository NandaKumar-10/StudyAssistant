import React, { useState, useEffect } from 'react';
import { Inbox, CheckCircle2, XCircle, Clock, Loader2, MessageSquare } from 'lucide-react';
import { cn } from '@/lib/utils';

const API = import.meta.env.VITE_API_URL;
const token = () => localStorage.getItem('token');

const STATUS_META = {
    pending: { label: 'Pending', color: 'bg-amber-100 text-amber-700', icon: Clock },
    approved: { label: 'Approved', color: 'bg-green-100 text-green-700', icon: CheckCircle2 },
    rejected: { label: 'Rejected', color: 'bg-red-100 text-red-700', icon: XCircle },
};

const SuperAdminRequests = () => {
    const [requests, setRequests] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('all');
    const [processing, setProcessing] = useState(null);
    const [noteInputs, setNoteInputs] = useState({});

    useEffect(() => {
        (async () => {
            try {
                const res = await fetch(`${API}/api/admin/requests`, {
                    headers: { Authorization: `Bearer ${token()}` }
                });
                if (res.ok) setRequests(await res.json());
            } catch (e) { console.error(e); }
            finally { setLoading(false); }
        })();
    }, []);

    const handleAction = async (id, status) => {
        setProcessing(id + status);
        try {
            const res = await fetch(`${API}/api/admin/requests/${id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token()}` },
                body: JSON.stringify({ status, adminNote: noteInputs[id] || '' }),
            });
            if (res.ok) {
                const updated = await res.json();
                setRequests(prev => prev.map(r => r._id === id ? updated : r));
            }
        } finally { setProcessing(null); }
    };

    const filtered = requests.filter(r => filter === 'all' || r.status === filter);

    return (
        <div className="max-w-5xl mx-auto space-y-6">
            <div>
                <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-3">
                    <Inbox size={26} className="text-rose-500" /> Resource Requests
                </h1>
                <p className="text-gray-500 mt-1">Review and manage student requests for new learning resources.</p>
            </div>

            {/* Filter tabs */}
            <div className="flex gap-2">
                {['all', 'pending', 'approved', 'rejected'].map(f => (
                    <button key={f} onClick={() => setFilter(f)}
                        className={cn(
                            'px-4 py-1.5 rounded-lg text-xs font-bold capitalize transition-colors',
                            filter === f ? 'bg-rose-500 text-white' : 'bg-gray-100 text-gray-500 hover:bg-gray-200'
                        )}>
                        {f}
                        {f !== 'all' && <span className="ml-1.5 bg-white/30 px-1.5 py-0.5 rounded-full text-[10px]">
                            {requests.filter(r => r.status === f).length}
                        </span>}
                    </button>
                ))}
            </div>

            {/* List */}
            {loading ? (
                <div className="flex items-center justify-center py-16 text-gray-400 gap-2">
                    <Loader2 size={20} className="animate-spin" /> Loading requests…
                </div>
            ) : filtered.length === 0 ? (
                <div className="text-center py-16 border-2 border-dashed border-gray-200 rounded-2xl text-gray-400">
                    <Inbox size={36} className="mx-auto mb-3 opacity-20" />
                    <p className="font-semibold">No {filter !== 'all' ? filter : ''} requests.</p>
                </div>
            ) : (
                <div className="space-y-4">
                    {filtered.map(rr => {
                        const sm = STATUS_META[rr.status];
                        const isPending = rr.status === 'pending';
                        return (
                            <div key={rr._id} className="bg-white border border-gray-200 rounded-2xl p-5 shadow-sm space-y-3">
                                <div className="flex items-start justify-between gap-3">
                                    <div>
                                        <h3 className="font-bold text-gray-800">{rr.title}</h3>
                                        <p className="text-sm text-gray-400 mt-0.5">
                                            By{' '}
                                            <span className="font-semibold text-gray-600">{rr.userId?.name}</span>
                                            {' · '}{rr.userId?.email}
                                        </p>
                                        {rr.description && (
                                            <p className="text-sm text-gray-500 mt-1">{rr.description}</p>
                                        )}
                                    </div>
                                    <div className="flex items-center gap-2 shrink-0">
                                        <span className="text-xs bg-gray-100 text-gray-600 font-bold px-2 py-0.5 rounded-full">{rr.category}</span>
                                        <span className={cn('text-xs font-bold px-2.5 py-1 rounded-full flex items-center gap-1', sm.color)}>
                                            <sm.icon size={12} /> {sm.label}
                                        </span>
                                    </div>
                                </div>

                                {rr.adminNote && (
                                    <div className="bg-gray-50 rounded-lg px-3 py-2 text-sm text-gray-600 border border-gray-100 flex items-start gap-2">
                                        <MessageSquare size={14} className="text-gray-400 shrink-0 mt-0.5" />
                                        <span>{rr.adminNote}</span>
                                    </div>
                                )}

                                {isPending && (
                                    <div className="border-t border-gray-100 pt-3 space-y-2">
                                        <input
                                            type="text"
                                            placeholder="Optional note to student…"
                                            value={noteInputs[rr._id] || ''}
                                            onChange={e => setNoteInputs(p => ({ ...p, [rr._id]: e.target.value }))}
                                            className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-rose-400 outline-none"
                                        />
                                        <div className="flex gap-2 justify-end">
                                            <button
                                                onClick={() => handleAction(rr._id, 'rejected')}
                                                disabled={!!processing}
                                                className="flex items-center gap-1.5 px-4 py-2 border border-red-200 text-red-600 text-sm font-bold rounded-lg hover:bg-red-50 transition-colors disabled:opacity-50"
                                            >
                                                {processing === rr._id + 'rejected' ? <Loader2 size={14} className="animate-spin" /> : <XCircle size={14} />}
                                                Reject
                                            </button>
                                            <button
                                                onClick={() => handleAction(rr._id, 'approved')}
                                                disabled={!!processing}
                                                className="flex items-center gap-1.5 px-4 py-2 bg-green-500 hover:bg-green-600 text-white text-sm font-bold rounded-lg transition-colors disabled:opacity-50"
                                            >
                                                {processing === rr._id + 'approved' ? <Loader2 size={14} className="animate-spin" /> : <CheckCircle2 size={14} />}
                                                Approve
                                            </button>
                                        </div>
                                    </div>
                                )}

                                <p className="text-xs text-gray-300">
                                    {new Date(rr.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                                </p>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
};

export default SuperAdminRequests;
