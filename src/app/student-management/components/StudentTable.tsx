'use client';
import React, { useState, useMemo, useEffect, useRef } from 'react';
import { toast } from 'sonner';
import { Search, Filter, Plus, Edit2, Trash2, ChevronUp, ChevronDown, ChevronLeft, ChevronRight, Download, Users, LayoutGrid, List } from 'lucide-react';
import { studentService, StudentDB } from '@/lib/studentService';
import StudentModal from './StudentModal';
import DeleteConfirmModal from './DeleteConfirmModal';

// Color-coded grade badges: A=green, B=blue, C=yellow, F=red
const GRADE_BADGE: Record<string, string> = {
  'A+': 'inline-flex items-center px-2 py-0.5 rounded-full text-xs font-bold bg-emerald-100 text-emerald-700 border border-emerald-200',
  'A':  'inline-flex items-center px-2 py-0.5 rounded-full text-xs font-bold bg-green-100 text-green-700 border border-green-200',
  'B+': 'inline-flex items-center px-2 py-0.5 rounded-full text-xs font-bold bg-blue-100 text-blue-700 border border-blue-200',
  'B':  'inline-flex items-center px-2 py-0.5 rounded-full text-xs font-bold bg-blue-100 text-blue-700 border border-blue-200',
  'C':  'inline-flex items-center px-2 py-0.5 rounded-full text-xs font-bold bg-yellow-100 text-yellow-700 border border-yellow-200',
  'D':  'inline-flex items-center px-2 py-0.5 rounded-full text-xs font-bold bg-orange-100 text-orange-700 border border-orange-200',
  'F':  'inline-flex items-center px-2 py-0.5 rounded-full text-xs font-bold bg-red-100 text-red-700 border border-red-200',
};

const MARKS_STATUS_COLOR: Record<string, string> = {
  Complete: 'badge-success',
  Partial: 'badge-warning',
  Pending: 'badge-neutral',
};

type SortKey = 'name' | 'student_id' | 'class' | 'overall_percentage' | 'enrollment_date';
type ViewMode = 'table' | 'card';

// Shimmer skeleton component
function ShimmerRow() {
  return (
    <tr>
      {Array.from({ length: 11 }).map((_, j) => (
        <td key={j} className="px-4 py-3">
          <div
            className="h-4 rounded"
            style={{
              width: j === 2 ? '120px' : '60px',
              background: 'linear-gradient(90deg, #f1f5f9 25%, #e2e8f0 50%, #f1f5f9 75%)',
              backgroundSize: '200% 100%',
              animation: 'shimmer 1.5s infinite',
            }}
          />
        </td>
      ))}
    </tr>
  );
}

function TableSkeleton() {
  return (
    <div className="card overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 border-b border-slate-200">
            <tr>
              {['', 'Student ID', 'Name', 'Class', 'Section', 'Gender', 'Enrolled', 'Contact', 'Marks Status', 'Grade / %', 'Actions'].map((h) => (
                <th key={h} className="px-4 py-3 text-left">
                  <div className="h-3 bg-slate-200 rounded w-16" style={{ animation: 'shimmer 1.5s infinite', background: 'linear-gradient(90deg, #f1f5f9 25%, #e2e8f0 50%, #f1f5f9 75%)', backgroundSize: '200% 100%' }} />
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {Array.from({ length: 6 }).map((_, i) => <ShimmerRow key={i} />)}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function CardSkeleton() {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
      {Array.from({ length: 8 }).map((_, i) => (
        <div key={i} className="card p-4 space-y-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full" style={{ background: 'linear-gradient(90deg, #f1f5f9 25%, #e2e8f0 50%, #f1f5f9 75%)', backgroundSize: '200% 100%', animation: 'shimmer 1.5s infinite' }} />
            <div className="space-y-1.5 flex-1">
              <div className="h-4 rounded w-3/4" style={{ background: 'linear-gradient(90deg, #f1f5f9 25%, #e2e8f0 50%, #f1f5f9 75%)', backgroundSize: '200% 100%', animation: 'shimmer 1.5s infinite' }} />
              <div className="h-3 rounded w-1/2" style={{ background: 'linear-gradient(90deg, #f1f5f9 25%, #e2e8f0 50%, #f1f5f9 75%)', backgroundSize: '200% 100%', animation: 'shimmer 1.5s infinite' }} />
            </div>
          </div>
          <div className="space-y-2">
            <div className="h-3 rounded" style={{ background: 'linear-gradient(90deg, #f1f5f9 25%, #e2e8f0 50%, #f1f5f9 75%)', backgroundSize: '200% 100%', animation: 'shimmer 1.5s infinite' }} />
            <div className="h-3 rounded w-4/5" style={{ background: 'linear-gradient(90deg, #f1f5f9 25%, #e2e8f0 50%, #f1f5f9 75%)', backgroundSize: '200% 100%', animation: 'shimmer 1.5s infinite' }} />
          </div>
          <div className="flex gap-2">
            <div className="h-6 rounded-full w-12" style={{ background: 'linear-gradient(90deg, #f1f5f9 25%, #e2e8f0 50%, #f1f5f9 75%)', backgroundSize: '200% 100%', animation: 'shimmer 1.5s infinite' }} />
            <div className="h-6 rounded-full w-16" style={{ background: 'linear-gradient(90deg, #f1f5f9 25%, #e2e8f0 50%, #f1f5f9 75%)', backgroundSize: '200% 100%', animation: 'shimmer 1.5s infinite' }} />
          </div>
        </div>
      ))}
    </div>
  );
}

export default function StudentTable() {
  const [students, setStudents] = useState<StudentDB[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [classFilter, setClassFilter] = useState('all');
  const [sectionFilter, setSectionFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [sortKey, setSortKey] = useState<SortKey>('student_id');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc');
  const [page, setPage] = useState(1);
  const [perPage] = useState(8);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [editStudent, setEditStudent] = useState<StudentDB | null>(null);
  const [addOpen, setAddOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<StudentDB | null>(null);
  const [viewMode, setViewMode] = useState<ViewMode>('table');
  // Track newly added student IDs for slide-in animation
  const [newStudentIds, setNewStudentIds] = useState<Set<string>>(new Set());
  const prevStudentCount = useRef(0);

  const loadStudents = async () => {
    setLoading(true);
    const data = await studentService.getAll();
    setStudents(data);
    prevStudentCount.current = data.length;
    setLoading(false);
  };

  useEffect(() => {
    loadStudents();
  }, []);

  const filtered = useMemo(() => {
    let list = students.filter((s) => {
      const q = search.toLowerCase();
      if (q && !s.name.toLowerCase().includes(q) && !s.student_id.toLowerCase().includes(q)) return false;
      if (classFilter !== 'all' && s.class !== classFilter) return false;
      if (sectionFilter !== 'all' && s.section !== sectionFilter) return false;
      if (statusFilter !== 'all' && s.marks_status !== statusFilter) return false;
      return true;
    });

    list = list.sort((a, b) => {
      let aVal: string | number = (a as any)[sortKey] ?? '';
      let bVal: string | number = (b as any)[sortKey] ?? '';
      if (sortKey === 'overall_percentage') {
        aVal = a.overall_percentage ?? -1;
        bVal = b.overall_percentage ?? -1;
      }
      if (aVal < bVal) return sortDir === 'asc' ? -1 : 1;
      if (aVal > bVal) return sortDir === 'asc' ? 1 : -1;
      return 0;
    });

    return list;
  }, [students, search, classFilter, sectionFilter, statusFilter, sortKey, sortDir]);

  const totalPages = Math.ceil(filtered.length / perPage);
  const paginated = filtered.slice((page - 1) * perPage, page * perPage);

  const handleSort = (key: SortKey) => {
    if (sortKey === key) setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    else { setSortKey(key); setSortDir('asc'); }
  };

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  const toggleAll = () => {
    if (selectedIds.size === paginated.length) setSelectedIds(new Set());
    else setSelectedIds(new Set(paginated.map((s) => s.id)));
  };

  const handleDelete = async (student: StudentDB) => {
    const ok = await studentService.delete(student.id);
    if (ok) {
      setStudents((prev) => prev.filter((s) => s.id !== student.id));
      toast.success(`${student.name} removed from the system`);
    } else {
      toast.error('Failed to delete student');
    }
    setDeleteTarget(null);
  };

  const handleSave = async (data: Partial<StudentDB>) => {
    if (editStudent) {
      const updated = await studentService.update(editStudent.id, data);
      if (updated) {
        setStudents((prev) => prev.map((s) => s.id === editStudent.id ? { ...s, ...updated } : s));
        toast.success('Student record updated successfully');
      } else {
        toast.error('Failed to update student');
      }
    } else {
      const newStudentId = `STU-2024-${String(students.length + 1).padStart(3, '0')}`;
      const nameInitials = (data.name ?? 'ST').split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2);
      const firstName = (data.name ?? 'student').split(' ')[0].toLowerCase();
      const newStudent: Omit<StudentDB, 'id' | 'created_at'> = {
        student_id: newStudentId,
        name: data.name ?? '',
        class: data.class ?? '11',
        section: data.section ?? 'A',
        gender: data.gender ?? 'Male',
        email: data.email ?? '',
        phone: data.phone ?? '',
        enrollment_date: new Date().toISOString().split('T')[0],
        marks_status: 'Pending',
        overall_grade: null,
        overall_percentage: null,
        status: 'Active',
        avatar: nameInitials,
        password: `${firstName}@2024`,
      };
      const created = await studentService.create(newStudent);
      if (created) {
        setStudents((prev) => [...prev, created]);
        // Mark as new for slide-in animation
        setNewStudentIds((prev) => new Set([...prev, created.id]));
        setTimeout(() => {
          setNewStudentIds((prev) => {
            const next = new Set(prev);
            next.delete(created.id);
            return next;
          });
        }, 1000);
        toast.success(`${created.name} added to the system`);
      } else {
        toast.error('Failed to add student');
      }
    }
    setEditStudent(null);
    setAddOpen(false);
  };

  const SortIcon = ({ col }: { col: SortKey }) => (
    <span className="inline-flex flex-col ml-1">
      <ChevronUp size={10} className={sortKey === col && sortDir === 'asc' ? 'text-blue-600' : 'text-slate-300'} />
      <ChevronDown size={10} className={sortKey === col && sortDir === 'desc' ? 'text-blue-600' : 'text-slate-300'} />
    </span>
  );

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="flex flex-wrap items-center gap-3">
          <div className="h-9 rounded-lg flex-1 min-w-[200px]" style={{ background: 'linear-gradient(90deg, #f1f5f9 25%, #e2e8f0 50%, #f1f5f9 75%)', backgroundSize: '200% 100%', animation: 'shimmer 1.5s infinite' }} />
          <div className="h-9 rounded-lg w-28" style={{ background: 'linear-gradient(90deg, #f1f5f9 25%, #e2e8f0 50%, #f1f5f9 75%)', backgroundSize: '200% 100%', animation: 'shimmer 1.5s infinite' }} />
          <div className="h-9 rounded-lg w-28" style={{ background: 'linear-gradient(90deg, #f1f5f9 25%, #e2e8f0 50%, #f1f5f9 75%)', backgroundSize: '200% 100%', animation: 'shimmer 1.5s infinite' }} />
          <div className="h-9 rounded-lg w-28 ml-auto" style={{ background: 'linear-gradient(90deg, #f1f5f9 25%, #e2e8f0 50%, #f1f5f9 75%)', backgroundSize: '200% 100%', animation: 'shimmer 1.5s infinite' }} />
        </div>
        {viewMode === 'card' ? <CardSkeleton /> : <TableSkeleton />}
        <style jsx>{`
          @keyframes fadeSlideUp {
            from { opacity: 0; transform: translateY(16px); }
            to { opacity: 1; transform: translateY(0); }
          }
          @keyframes rowSlideIn {
            from { opacity: 0; transform: translateX(-20px); }
            to { opacity: 1; transform: translateX(0); }
          }
          @keyframes shimmer {
            0% { background-position: -200% 0; }
            100% { background-position: 200% 0; }
          }
        `}</style>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[200px]">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search by name or Student ID..."
            className="input-field pl-9 text-sm"
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
          />
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <div className="flex items-center gap-1.5">
            <Filter size={13} className="text-slate-400" />
            <select className="input-field py-1.5 text-xs w-auto" value={classFilter} onChange={(e) => { setClassFilter(e.target.value); setPage(1); }}>
              <option value="all">All Classes</option>
              <option value="11">Class 11</option>
              <option value="12">Class 12</option>
            </select>
          </div>
          <select className="input-field py-1.5 text-xs w-auto" value={sectionFilter} onChange={(e) => { setSectionFilter(e.target.value); setPage(1); }}>
            <option value="all">All Sections</option>
            <option value="A">Section A</option>
            <option value="B">Section B</option>
          </select>
          <select className="input-field py-1.5 text-xs w-auto" value={statusFilter} onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}>
            <option value="all">All Statuses</option>
            <option value="Complete">Complete</option>
            <option value="Partial">Partial</option>
            <option value="Pending">Pending</option>
          </select>
        </div>

        <div className="flex items-center gap-2 ml-auto">
          {/* View mode toggle */}
          <div className="flex items-center border border-slate-200 rounded-lg overflow-hidden">
            <button
              onClick={() => setViewMode('table')}
              className={`p-2 transition-colors ${viewMode === 'table' ? 'bg-blue-600 text-white' : 'text-slate-500 hover:bg-slate-50'}`}
              title="Table view"
            >
              <List size={14} />
            </button>
            <button
              onClick={() => setViewMode('card')}
              className={`p-2 transition-colors ${viewMode === 'card' ? 'bg-blue-600 text-white' : 'text-slate-500 hover:bg-slate-50'}`}
              title="Card view"
            >
              <LayoutGrid size={14} />
            </button>
          </div>
          <button className="btn-secondary text-xs gap-1.5">
            <Download size={13} />
            Export
          </button>
          <button onClick={() => setAddOpen(true)} className="btn-primary text-xs gap-1.5">
            <Plus size={14} />
            Add Student
          </button>
        </div>
      </div>

      {/* Bulk action bar */}
      {selectedIds.size > 0 && (
        <div className="flex items-center gap-3 bg-blue-50 border border-blue-200 rounded-xl px-4 py-2.5 animate-in slide-in-from-bottom-2 duration-200">
          <span className="text-sm font-semibold text-blue-700">{selectedIds.size} student{selectedIds.size > 1 ? 's' : ''} selected</span>
          <button className="text-xs text-red-600 hover:text-red-700 font-medium" onClick={async () => {
            const ids = Array.from(selectedIds);
            await Promise.all(ids.map((id) => studentService.delete(id)));
            setStudents((prev) => prev.filter((s) => !selectedIds.has(s.id)));
            toast.success(`${selectedIds.size} students removed`);
            setSelectedIds(new Set());
          }}>
            Delete Selected
          </button>
          <button className="text-xs text-slate-500 hover:text-slate-700 ml-auto" onClick={() => setSelectedIds(new Set())}>
            Clear selection
          </button>
        </div>
      )}

      {/* Card View */}
      {viewMode === 'card' && (
        <>
          {paginated.length === 0 ? (
            <div className="card p-16 flex flex-col items-center gap-3">
              <Users size={36} className="text-slate-200" />
              <p className="text-slate-500 font-medium">No students found</p>
              <p className="text-slate-400 text-xs">Try adjusting your search or filters, or add a new student.</p>
              <button onClick={() => setAddOpen(true)} className="btn-primary text-xs mt-1">+ Add Student</button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {paginated.map((student, i) => (
                <div
                  key={student.id}
                  className={`card p-4 hover:shadow-md transition-all duration-200 cursor-pointer border-2 ${selectedIds.has(student.id) ? 'border-blue-400 bg-blue-50/30' : 'border-transparent'}`}
                  style={{
                    opacity: 0,
                    animation: `${newStudentIds.has(student.id) ? 'rowSlideIn' : 'fadeSlideUp'} 0.4s ease-out ${i * 60}ms forwards`,
                  }}
                  onClick={() => toggleSelect(student.id)}
                >
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-2.5">
                      <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-blue-700 flex items-center justify-center text-white text-sm font-bold shrink-0">
                        {student.avatar}
                      </div>
                      <div>
                        <p className="font-semibold text-slate-800 text-sm leading-tight">{student.name}</p>
                        <p className="text-[10px] text-slate-400 font-mono">{student.student_id}</p>
                      </div>
                    </div>
                    <input
                      type="checkbox"
                      className="w-4 h-4 rounded accent-blue-600 mt-0.5"
                      checked={selectedIds.has(student.id)}
                      onChange={() => toggleSelect(student.id)}
                      onClick={(e) => e.stopPropagation()}
                    />
                  </div>

                  <div className="space-y-1.5 mb-3">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-slate-400">Class</span>
                      <span className="text-slate-600 font-medium">{student.class} – {student.section}</span>
                    </div>
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-slate-400">Gender</span>
                      <span className="text-slate-600">{student.gender}</span>
                    </div>
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-slate-400">Enrolled</span>
                      <span className="text-slate-600">{student.enrollment_date}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 flex-wrap mb-3">
                    <span className={MARKS_STATUS_COLOR[student.marks_status] ?? 'badge-neutral'}>{student.marks_status}</span>
                    {student.overall_grade && (
                      <span className={GRADE_BADGE[student.overall_grade] ?? 'inline-flex items-center px-2 py-0.5 rounded-full text-xs font-bold bg-slate-100 text-slate-600'}>
                        {student.overall_grade}
                      </span>
                    )}
                    {student.overall_percentage !== null && student.overall_percentage !== undefined && (
                      <span className="text-xs text-slate-500 tabular-nums">{student.overall_percentage.toFixed(1)}%</span>
                    )}
                  </div>

                  {/* Animated progress bar */}
                  {student.overall_percentage !== null && student.overall_percentage !== undefined && (
                    <div className="mb-3">
                      <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all duration-1000 ease-out ${
                            student.overall_percentage >= 80 ? 'bg-emerald-500' :
                            student.overall_percentage >= 60 ? 'bg-blue-500' :
                            student.overall_percentage >= 33 ? 'bg-yellow-500' : 'bg-red-500'
                          }`}
                          style={{ width: `${student.overall_percentage}%` }}
                        />
                      </div>
                    </div>
                  )}

                  <div className="flex items-center gap-1 pt-2 border-t border-slate-100" onClick={(e) => e.stopPropagation()}>
                    <button
                      onClick={() => setEditStudent(student)}
                      className="flex-1 flex items-center justify-center gap-1 py-1.5 rounded-lg text-xs text-slate-500 hover:text-blue-600 hover:bg-blue-50 transition-colors"
                    >
                      <Edit2 size={12} /> Edit
                    </button>
                    <button
                      onClick={() => setDeleteTarget(student)}
                      className="flex-1 flex items-center justify-center gap-1 py-1.5 rounded-lg text-xs text-slate-500 hover:text-red-600 hover:bg-red-50 transition-colors"
                    >
                      <Trash2 size={12} /> Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}

      {/* Table View */}
      {viewMode === 'table' && (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto scrollbar-thin" style={{ maxHeight: '520px', overflowY: 'auto' }}>
            <table className="w-full text-sm">
              <thead className="bg-slate-50 border-b border-slate-200 sticky top-0 z-10">
                <tr>
                  <th className="px-4 py-3 w-10 bg-slate-50">
                    <input type="checkbox" className="w-4 h-4 rounded accent-blue-600" checked={selectedIds.size === paginated.length && paginated.length > 0} onChange={toggleAll} />
                  </th>
                  <th className="px-4 py-3 text-left text-[11px] font-semibold uppercase tracking-wider text-slate-400 cursor-pointer hover:text-slate-600 whitespace-nowrap bg-slate-50" onClick={() => handleSort('student_id')}>
                    Student ID <SortIcon col="student_id" />
                  </th>
                  <th className="px-4 py-3 text-left text-[11px] font-semibold uppercase tracking-wider text-slate-400 cursor-pointer hover:text-slate-600 whitespace-nowrap bg-slate-50" onClick={() => handleSort('name')}>
                    Name <SortIcon col="name" />
                  </th>
                  <th className="px-4 py-3 text-left text-[11px] font-semibold uppercase tracking-wider text-slate-400 cursor-pointer hover:text-slate-600 whitespace-nowrap bg-slate-50" onClick={() => handleSort('class')}>
                    Class <SortIcon col="class" />
                  </th>
                  <th className="px-4 py-3 text-left text-[11px] font-semibold uppercase tracking-wider text-slate-400 whitespace-nowrap bg-slate-50">Section</th>
                  <th className="px-4 py-3 text-left text-[11px] font-semibold uppercase tracking-wider text-slate-400 whitespace-nowrap bg-slate-50">Gender</th>
                  <th className="px-4 py-3 text-left text-[11px] font-semibold uppercase tracking-wider text-slate-400 cursor-pointer hover:text-slate-600 whitespace-nowrap bg-slate-50" onClick={() => handleSort('enrollment_date')}>
                    Enrolled <SortIcon col="enrollment_date" />
                  </th>
                  <th className="px-4 py-3 text-left text-[11px] font-semibold uppercase tracking-wider text-slate-400 whitespace-nowrap bg-slate-50">Contact</th>
                  <th className="px-4 py-3 text-left text-[11px] font-semibold uppercase tracking-wider text-slate-400 whitespace-nowrap bg-slate-50">Marks Status</th>
                  <th className="px-4 py-3 text-left text-[11px] font-semibold uppercase tracking-wider text-slate-400 cursor-pointer hover:text-slate-600 whitespace-nowrap bg-slate-50" onClick={() => handleSort('overall_percentage')}>
                    Grade / % <SortIcon col="overall_percentage" />
                  </th>
                  <th className="px-4 py-3 text-left text-[11px] font-semibold uppercase tracking-wider text-slate-400 whitespace-nowrap bg-slate-50">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {paginated.length === 0 ? (
                  <tr>
                    <td colSpan={11} className="px-4 py-16 text-center">
                      <div className="flex flex-col items-center gap-3">
                        <Users size={36} className="text-slate-200" />
                        <p className="text-slate-500 font-medium">No students found</p>
                        <p className="text-slate-400 text-xs">Try adjusting your search or filters, or add a new student.</p>
                        <button onClick={() => setAddOpen(true)} className="btn-primary text-xs mt-1">+ Add Student</button>
                      </div>
                    </td>
                  </tr>
                ) : (
                  paginated.map((student, i) => (
                    <tr
                      key={student.id}
                      className={`hover:bg-slate-50 transition-colors ${selectedIds.has(student.id) ? 'bg-blue-50/50' : ''}`}
                      style={{
                        opacity: 0,
                        animation: `${newStudentIds.has(student.id) ? 'rowSlideIn' : 'fadeSlideUp'} 0.35s ease-out ${i * 40}ms forwards`,
                      }}
                    >
                      <td className="px-4 py-3">
                        <input type="checkbox" className="w-4 h-4 rounded accent-blue-600" checked={selectedIds.has(student.id)} onChange={() => toggleSelect(student.id)} />
                      </td>
                      <td className="px-4 py-3">
                        <span className="font-mono text-xs text-slate-600 bg-slate-100 px-2 py-0.5 rounded">{student.student_id}</span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-blue-700 flex items-center justify-center text-white text-xs font-bold shrink-0">{student.avatar}</div>
                          <div>
                            <p className="font-medium text-slate-800 whitespace-nowrap">{student.name}</p>
                            <p className="text-[10px] text-slate-400 truncate max-w-[140px]">{student.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-slate-600 text-xs">{student.class}</td>
                      <td className="px-4 py-3 text-slate-600 text-xs">{student.section}</td>
                      <td className="px-4 py-3 text-slate-600 text-xs">{student.gender}</td>
                      <td className="px-4 py-3 text-slate-500 text-xs whitespace-nowrap">{student.enrollment_date}</td>
                      <td className="px-4 py-3">
                        <p className="text-xs text-slate-600 font-mono">{student.phone}</p>
                      </td>
                      <td className="px-4 py-3">
                        <span className={MARKS_STATUS_COLOR[student.marks_status] ?? 'badge-neutral'}>{student.marks_status}</span>
                      </td>
                      <td className="px-4 py-3">
                        {student.overall_grade ? (
                          <div className="flex items-center gap-1.5">
                            <span className={GRADE_BADGE[student.overall_grade] ?? 'inline-flex items-center px-2 py-0.5 rounded-full text-xs font-bold bg-slate-100 text-slate-600'}>
                              {student.overall_grade}
                            </span>
                            <span className="text-xs text-slate-500 tabular-nums">{student.overall_percentage?.toFixed(1)}%</span>
                          </div>
                        ) : (
                          <span className="text-xs text-slate-400">—</span>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-1">
                          <button onClick={() => { setEditStudent(student); }} className="p-1.5 rounded-lg text-slate-400 hover:text-blue-600 hover:bg-blue-50 transition-colors" title="Edit">
                            <Edit2 size={14} />
                          </button>
                          <button onClick={() => setDeleteTarget(student)} className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors" title="Delete">
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between px-4 py-3 border-t border-slate-100">
              <p className="text-xs text-slate-500">
                Showing {(page - 1) * perPage + 1}–{Math.min(page * perPage, filtered.length)} of {filtered.length} students
              </p>
              <div className="flex items-center gap-1">
                <button onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page === 1} className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed transition-colors">
                  <ChevronLeft size={15} />
                </button>
                {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                  <button key={`page-${p}`} onClick={() => setPage(p)} className={`w-7 h-7 rounded-lg text-xs font-medium transition-colors ${p === page ? 'bg-blue-600 text-white' : 'text-slate-500 hover:bg-slate-100'}`}>
                    {p}
                  </button>
                ))}
                <button onClick={() => setPage((p) => Math.min(totalPages, p + 1))} disabled={page === totalPages} className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed transition-colors">
                  <ChevronRight size={15} />
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Pagination for card view */}
      {viewMode === 'card' && totalPages > 1 && (
        <div className="flex items-center justify-between px-1 py-2">
          <p className="text-xs text-slate-500">
            Showing {(page - 1) * perPage + 1}–{Math.min(page * perPage, filtered.length)} of {filtered.length} students
          </p>
          <div className="flex items-center gap-1">
            <button onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page === 1} className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed transition-colors">
              <ChevronLeft size={15} />
            </button>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
              <button key={`page-${p}`} onClick={() => setPage(p)} className={`w-7 h-7 rounded-lg text-xs font-medium transition-colors ${p === page ? 'bg-blue-600 text-white' : 'text-slate-500 hover:bg-slate-100'}`}>
                {p}
              </button>
            ))}
            <button onClick={() => setPage((p) => Math.min(totalPages, p + 1))} disabled={page === totalPages} className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed transition-colors">
              <ChevronRight size={15} />
            </button>
          </div>
        </div>
      )}

      {(addOpen || editStudent) && (
        <StudentModal
          student={editStudent}
          onClose={() => { setEditStudent(null); setAddOpen(false); }}
          onSave={handleSave}
        />
      )}
      {deleteTarget && (
        <DeleteConfirmModal
          student={deleteTarget as any}
          onClose={() => setDeleteTarget(null)}
          onConfirm={() => handleDelete(deleteTarget)}
        />
      )}

      <style jsx>{`
        @keyframes fadeSlideUp {
          from { opacity: 0; transform: translateY(16px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes rowSlideIn {
          from { opacity: 0; transform: translateX(-20px); }
          to { opacity: 1; transform: translateX(0); }
        }
        @keyframes shimmer {
          0% { background-position: -200% 0; }
          100% { background-position: 200% 0; }
        }
      `}</style>
    </div>
  );
}