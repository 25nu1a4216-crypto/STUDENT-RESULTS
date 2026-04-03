'use client';

import { createClient } from '@/lib/supabase/client';

export interface StudentDB {
  id: string;
  student_id: string;
  name: string;
  class: string;
  section: string;
  gender: string;
  email: string;
  phone: string;
  enrollment_date: string;
  marks_status: string;
  overall_grade: string | null;
  overall_percentage: number | null;
  status: string;
  avatar: string;
  password: string;
  created_at?: string;
}

export interface SubjectDB {
  id: string;
  code: string;
  name: string;
  max_marks: number;
  pass_marks: number;
}

export interface MarksEntryDB {
  id: string;
  student_id: string;
  subject_id: string;
  marks_obtained: number;
  max_marks: number;
  percentage: number;
  grade: string;
  is_passed: boolean;
}

export interface GrievanceDB {
  id: string;
  student_id: string;
  student_name: string;
  student_code: string;
  subject: string;
  message: string;
  status: string;
  admin_reply: string | null;
  created_at?: string;
}

export const studentService = {
  async getAll(): Promise<StudentDB[]> {
    const supabase = createClient();
    const { data, error } = await supabase
      .from('students')
      .select('*')
      .order('student_id', { ascending: true });
    if (error) { console.error('getAll students error:', error.message); return []; }
    return data || [];
  },

  async create(student: Omit<StudentDB, 'id' | 'created_at'>): Promise<StudentDB | null> {
    const supabase = createClient();
    const { data, error } = await supabase
      .from('students')
      .insert(student)
      .select()
      .single();
    if (error) { console.error('create student error:', error.message); return null; }
    return data;
  },

  async update(id: string, updates: Partial<StudentDB>): Promise<StudentDB | null> {
    const supabase = createClient();
    const { data, error } = await supabase
      .from('students')
      .update(updates)
      .eq('id', id)
      .select()
      .single();
    if (error) { console.error('update student error:', error.message); return null; }
    return data;
  },

  async delete(id: string): Promise<boolean> {
    const supabase = createClient();
    const { error } = await supabase.from('students').delete().eq('id', id);
    if (error) { console.error('delete student error:', error.message); return false; }
    return true;
  },

  async getByStudentId(studentId: string): Promise<StudentDB | null> {
    const supabase = createClient();
    const { data, error } = await supabase
      .from('students')
      .select('*')
      .eq('student_id', studentId)
      .maybeSingle();
    if (error) { console.error('getByStudentId error:', error.message); return null; }
    return data;
  },
};

export const subjectService = {
  async getAll(): Promise<SubjectDB[]> {
    const supabase = createClient();
    const { data, error } = await supabase
      .from('subjects')
      .select('*')
      .order('code', { ascending: true });
    if (error) { console.error('getAll subjects error:', error.message); return []; }
    return data || [];
  },
};

export const marksService = {
  async getByStudent(studentDbId: string): Promise<MarksEntryDB[]> {
    const supabase = createClient();
    const { data, error } = await supabase
      .from('marks_entries')
      .select('*')
      .eq('student_id', studentDbId);
    if (error) { console.error('getByStudent marks error:', error.message); return []; }
    return data || [];
  },

  async upsertMarks(entries: Omit<MarksEntryDB, 'id'>[]): Promise<boolean> {
    const supabase = createClient();
    const { error } = await supabase
      .from('marks_entries')
      .upsert(entries, { onConflict: 'student_id,subject_id' });
    if (error) { console.error('upsertMarks error:', error.message); return false; }
    return true;
  },

  async getAllWithStudents(): Promise<any[]> {
    const supabase = createClient();
    const { data, error } = await supabase
      .from('students')
      .select('*, marks_entries(*)')
      .order('overall_percentage', { ascending: false });
    if (error) { console.error('getAllWithStudents error:', error.message); return []; }
    return data || [];
  },
};

export const grievanceService = {
  async getAll(): Promise<GrievanceDB[]> {
    const supabase = createClient();
    const { data, error } = await supabase
      .from('grievances')
      .select('*')
      .order('created_at', { ascending: false });
    if (error) { console.error('getAll grievances error:', error.message); return []; }
    return data || [];
  },

  async create(grievance: Omit<GrievanceDB, 'id' | 'created_at'>): Promise<GrievanceDB | null> {
    const supabase = createClient();
    const { data, error } = await supabase
      .from('grievances')
      .insert(grievance)
      .select()
      .single();
    if (error) { console.error('create grievance error:', error.message); return null; }
    return data;
  },

  async updateStatus(id: string, status: string, adminReply?: string): Promise<boolean> {
    const supabase = createClient();
    const updates: any = { status };
    if (adminReply !== undefined) updates.admin_reply = adminReply;
    const { error } = await supabase.from('grievances').update(updates).eq('id', id);
    if (error) { console.error('updateStatus grievance error:', error.message); return false; }
    return true;
  },
};

export function computeGrade(percentage: number): string {
  if (percentage >= 90) return 'A+';
  if (percentage >= 80) return 'A';
  if (percentage >= 70) return 'B+';
  if (percentage >= 60) return 'B';
  if (percentage >= 50) return 'C';
  if (percentage >= 33) return 'D';
  return 'F';
}

export function generateStudentId(count: number): string {
  const num = String(count + 1).padStart(3, '0');
  return `STU-2024-${num}`;
}
