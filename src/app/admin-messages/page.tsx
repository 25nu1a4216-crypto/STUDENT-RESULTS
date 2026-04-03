'use client';
import React, { useState, useEffect } from 'react';
import AdminLayout from '@/components/AdminLayout';
import { grievanceService, GrievanceDB } from '@/lib/studentService';
import { MessageSquare, Clock, CheckCircle, XCircle, RefreshCw, Search, ChevronDown } from 'lucide-react';
import { toast } from 'sonner';

const STATUS_COLOR: Record<string, string> = {
  Pending: 'bg-amber-100 text-amber-700 border-amber-200',
  Resolved: 'bg-emerald-100 text-emerald-700 border-emerald-200',
  Rejected: 'bg-red-100 text-red-700 border-red-200',
};

const STATUS_ICON: Record<string, React.ReactNode> = {
  Pending: <Clock size={12} />,
  Resolved: <CheckCircle size={12} />,
  Rejected: <XCircle size={12} />,
};

export default function AdminMessagesPage() {
  const [grievances, setGrievances] = useState<GrievanceDB[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [replyText, setReplyText] = useState<Record<string, string>>({});
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const loadGrievances = async () => {
    setLoading(true);
    const data = await grievanceService.getAll();
    setGrievances(data);
    setLoading(false);
  };

  useEffect(() => {
    loadGrievances();
  }, []);

  const filtered = grievances.filter((g) => {
    const q = search.toLowerCase();
    if (q && !g.student_name.toLowerCase().includes(q) && !g.student_code.toLowerCase().includes(q) && !g.subject.toLowerCase().includes(q)) return false;
    if (statusFilter !== 'all' && g.status !== statusFilter) return false;
    return true;
  });

  const handleUpdateStatus = async (id: string, status: string) => {
    setUpdatingId(id);
    const reply = replyText[id] ?? '';
    const ok = await grievanceService.updateStatus(id, status, reply || undefined);
    if (ok) {
      setGrievances((prev) => prev.map((g) => g.id === id ? { ...g, status, admin_reply: reply || g.admin_reply } : g));
      toast.success(`Grievance marked as ${status}`);
      setExpandedId(null);
    } else {
      toast.error('Failed to update grievance status');
    }
    setUpdatingId(null);
  };

  const pendingCount = grievances.filter((g) => g.status === 'Pending').length;
  const resolvedCount = grievances.filter((g) => g.status === 'Resolved').length;

  return (
    <AdminLayout>
      <div className="px-6 lg:px-8 xl:px-10 py-6 max-w-screen-2xl mx-auto space-y-5">
        {/* Header */}
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-orange-50 rounded-xl">
              <MessageSquare size={22} className="text-orange-600" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-slate-800">Student Messages & Grievances</h1>
              <p className="text-sm text-slate-500 mt-0.5">Review and respond to student complaints for marks re-verification</p>
            </div>
          </div>
          <button onClick={loadGrievances} className="btn-secondary text-xs gap-1.5">
            <RefreshCw size={13} />
            Refresh
          </button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            { label: 'Total Grievances', value: String(grievances.length), color: 'blue' },
            { label: 'Pending Review', value: String(pendingCount), color: 'amber' },
            { label: 'Resolved', value: String(resolvedCount), color: 'emerald' },
            { label: 'Rejected', value: String(grievances.filter((g) => g.status === 'Rejected').length), color: 'red' },
          ].map((s) => (
            <div key={`stat-${s.label}`} className={`card px-4 py-3 border-l-4 border-${s.color}-400`}>
              <p className={`text-xl font-bold text-${s.color}-600 tabular-nums`}>{s.value}</p>
              <p className="text-xs text-slate-500 mt-0.5">{s.label}</p>
            </div>
          ))}
        </div>

        {/* Filters */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-[200px]">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search by student name, ID or subject..."
              className="input-field pl-9 text-sm"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <select className="input-field py-1.5 text-xs w-auto" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
            <option value="all">All Statuses</option>
            <option value="Pending">Pending</option>
            <option value="Resolved">Resolved</option>
            <option value="Rejected">Rejected</option>
          </select>
        </div>

        {/* Grievances list */}
        {loading ? (
          <div className="card p-12 flex items-center justify-center">
            <div className="flex flex-col items-center gap-3">
              <svg className="animate-spin w-8 h-8 text-orange-600" viewBox="0 0 24 24" fill="none">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
              </svg>
              <p className="text-slate-500 text-sm">Loading grievances...</p>
            </div>
          </div>
        ) : filtered.length === 0 ? (
          <div className="card p-12 text-center">
            <MessageSquare size={40} className="text-slate-200 mx-auto mb-3" />
            <p className="text-slate-500 font-medium">No grievances found</p>
            <p className="text-slate-400 text-xs mt-1">
              {grievances.length === 0 ? 'No students have submitted any complaints yet.' : 'Try adjusting your search or filters.'}
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {filtered.map((g) => (
              <div key={g.id} className="card overflow-hidden">
                <div
                  className="flex items-start gap-4 px-5 py-4 cursor-pointer hover:bg-slate-50 transition-colors"
                  onClick={() => setExpandedId(expandedId === g.id ? null : g.id)}
                >
                  <div className="w-10 h-10 rounded-full bg-orange-100 flex items-center justify-center text-orange-700 text-sm font-bold shrink-0">
                    {g.student_name.split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase()}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 mb-1">
                      <p className="font-semibold text-slate-800">{g.student_name}</p>
                      <span className="font-mono text-xs text-slate-400 bg-slate-100 px-2 py-0.5 rounded">{g.student_code}</span>
                      <span className={`inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full border ${STATUS_COLOR[g.status] ?? 'bg-slate-100 text-slate-600 border-slate-200'}`}>
                        {STATUS_ICON[g.status]}
                        {g.status}
                      </span>
                    </div>
                    <p className="text-sm text-slate-600">
                      <span className="font-medium text-blue-600">{g.subject}</span> — {g.message.length > 100 ? g.message.slice(0, 100) + '...' : g.message}
                    </p>
                    <p className="text-xs text-slate-400 mt-1">
                      {g.created_at ? new Date(g.created_at).toLocaleString() : 'Just now'}
                    </p>
                  </div>
                  <ChevronDown size={16} className={`text-slate-400 shrink-0 transition-transform ${expandedId === g.id ? 'rotate-180' : ''}`} />
                </div>

                {expandedId === g.id && (
                  <div className="border-t border-slate-100 px-5 py-4 bg-slate-50 space-y-4">
                    {/* Full message */}
                    <div>
                      <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2">Full Complaint</p>
                      <div className="bg-white border border-slate-200 rounded-xl px-4 py-3">
                        <p className="text-sm text-slate-700 leading-relaxed">{g.message}</p>
                      </div>
                    </div>

                    {/* Admin reply */}
                    {g.admin_reply && (
                      <div>
                        <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2">Admin Reply</p>
                        <div className="bg-blue-50 border border-blue-100 rounded-xl px-4 py-3">
                          <p className="text-sm text-blue-700">{g.admin_reply}</p>
                        </div>
                      </div>
                    )}

                    {/* Reply input */}
                    {g.status === 'Pending' && (
                      <div>
                        <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2">Add Reply (Optional)</p>
                        <textarea
                          className="input-field resize-none text-sm"
                          rows={3}
                          placeholder="Write a reply to the student about the re-verification result..."
                          value={replyText[g.id] ?? ''}
                          onChange={(e) => setReplyText((prev) => ({ ...prev, [g.id]: e.target.value }))}
                        />
                      </div>
                    )}

                    {/* Actions */}
                    {g.status === 'Pending' && (
                      <div className="flex items-center gap-3">
                        <button
                          onClick={() => handleUpdateStatus(g.id, 'Resolved')}
                          disabled={updatingId === g.id}
                          className="btn-primary text-xs gap-1.5 bg-emerald-600 hover:bg-emerald-700"
                        >
                          {updatingId === g.id ? (
                            <svg className="animate-spin w-3 h-3" viewBox="0 0 24 24" fill="none"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" /><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" /></svg>
                          ) : <CheckCircle size={13} />}
                          Mark as Resolved
                        </button>
                        <button
                          onClick={() => handleUpdateStatus(g.id, 'Rejected')}
                          disabled={updatingId === g.id}
                          className="btn-secondary text-xs gap-1.5 text-red-600 hover:bg-red-50 border-red-200"
                        >
                          <XCircle size={13} />
                          Reject
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
