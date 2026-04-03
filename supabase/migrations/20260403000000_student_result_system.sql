-- Student Result Management System Migration
-- Tables: students, subjects, marks_entries, grievances

-- 1. Students table
CREATE TABLE IF NOT EXISTS public.students (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    student_id TEXT NOT NULL UNIQUE,
    name TEXT NOT NULL,
    class TEXT NOT NULL,
    section TEXT NOT NULL,
    gender TEXT NOT NULL DEFAULT 'Male',
    email TEXT NOT NULL,
    phone TEXT NOT NULL,
    enrollment_date TEXT NOT NULL,
    marks_status TEXT NOT NULL DEFAULT 'Pending',
    overall_grade TEXT,
    overall_percentage NUMERIC(5,2),
    status TEXT NOT NULL DEFAULT 'Active',
    avatar TEXT NOT NULL DEFAULT 'ST',
    password TEXT NOT NULL DEFAULT 'student@2024',
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

-- 2. Subjects table
CREATE TABLE IF NOT EXISTS public.subjects (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    code TEXT NOT NULL UNIQUE,
    name TEXT NOT NULL,
    max_marks INTEGER NOT NULL DEFAULT 100,
    pass_marks INTEGER NOT NULL DEFAULT 33,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

-- 3. Marks entries table
CREATE TABLE IF NOT EXISTS public.marks_entries (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    student_id UUID NOT NULL REFERENCES public.students(id) ON DELETE CASCADE,
    subject_id UUID NOT NULL REFERENCES public.subjects(id) ON DELETE CASCADE,
    marks_obtained INTEGER NOT NULL,
    max_marks INTEGER NOT NULL DEFAULT 100,
    percentage NUMERIC(5,2) NOT NULL,
    grade TEXT NOT NULL,
    is_passed BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(student_id, subject_id)
);

-- 4. Grievances table
CREATE TABLE IF NOT EXISTS public.grievances (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    student_id UUID NOT NULL REFERENCES public.students(id) ON DELETE CASCADE,
    student_name TEXT NOT NULL,
    student_code TEXT NOT NULL,
    subject TEXT NOT NULL,
    message TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'Pending',
    admin_reply TEXT,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_students_student_id ON public.students(student_id);
CREATE INDEX IF NOT EXISTS idx_marks_entries_student_id ON public.marks_entries(student_id);
CREATE INDEX IF NOT EXISTS idx_marks_entries_subject_id ON public.marks_entries(subject_id);
CREATE INDEX IF NOT EXISTS idx_grievances_student_id ON public.grievances(student_id);

-- Enable RLS
ALTER TABLE public.students ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.subjects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.marks_entries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.grievances ENABLE ROW LEVEL SECURITY;

-- Open access policies (custom auth, not Supabase auth)
DROP POLICY IF EXISTS "open_access_students" ON public.students;
CREATE POLICY "open_access_students" ON public.students FOR ALL TO public USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "open_access_subjects" ON public.subjects;
CREATE POLICY "open_access_subjects" ON public.subjects FOR ALL TO public USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "open_access_marks_entries" ON public.marks_entries;
CREATE POLICY "open_access_marks_entries" ON public.marks_entries FOR ALL TO public USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "open_access_grievances" ON public.grievances;
CREATE POLICY "open_access_grievances" ON public.grievances FOR ALL TO public USING (true) WITH CHECK (true);

-- Seed subjects
DO $$
BEGIN
    INSERT INTO public.subjects (id, code, name, max_marks, pass_marks) VALUES
        (gen_random_uuid(), 'MATH101', 'Mathematics', 100, 33),
        (gen_random_uuid(), 'PHY101', 'Physics', 100, 33),
        (gen_random_uuid(), 'CHEM101', 'Chemistry', 100, 33),
        (gen_random_uuid(), 'ENG101', 'English', 100, 33),
        (gen_random_uuid(), 'CS101', 'Computer Science', 100, 33),
        (gen_random_uuid(), 'BIO101', 'Biology', 100, 33)
    ON CONFLICT (code) DO NOTHING;
END $$;

-- Seed students
DO $$
DECLARE
    s1 UUID := gen_random_uuid();
    s2 UUID := gen_random_uuid();
    s3 UUID := gen_random_uuid();
    s4 UUID := gen_random_uuid();
    s5 UUID := gen_random_uuid();
    s6 UUID := gen_random_uuid();
    s7 UUID := gen_random_uuid();
    s8 UUID := gen_random_uuid();
    s9 UUID := gen_random_uuid();
    s10 UUID := gen_random_uuid();
    s11 UUID := gen_random_uuid();
    s12 UUID := gen_random_uuid();
    sub_math UUID;
    sub_phy UUID;
    sub_chem UUID;
    sub_eng UUID;
    sub_cs UUID;
    sub_bio UUID;
BEGIN
    INSERT INTO public.students (id, student_id, name, class, section, gender, email, phone, enrollment_date, marks_status, overall_grade, overall_percentage, status, avatar, password) VALUES
        (s1, 'STU-2024-001', 'Arjun Sharma', '12', 'A', 'Male', 'arjun.sharma@school.edu', '9876543210', '2023-06-15', 'Complete', 'A+', 92.5, 'Active', 'AS', 'arjun@2024'),
        (s2, 'STU-2024-002', 'Priya Patel', '12', 'A', 'Female', 'priya.patel@school.edu', '9876543211', '2023-06-15', 'Complete', 'A', 87.3, 'Active', 'PP', 'priya@2024'),
        (s3, 'STU-2024-003', 'Rohan Mehta', '12', 'B', 'Male', 'rohan.mehta@school.edu', '9876543212', '2023-06-15', 'Complete', 'B+', 74.8, 'Active', 'RM', 'rohan@2024'),
        (s4, 'STU-2024-004', 'Sneha Reddy', '12', 'B', 'Female', 'sneha.reddy@school.edu', '9876543213', '2023-06-15', 'Complete', 'A', 83.2, 'Active', 'SR', 'sneha@2024'),
        (s5, 'STU-2024-005', 'Kiran Kumar', '11', 'A', 'Male', 'kiran.kumar@school.edu', '9876543214', '2023-06-15', 'Complete', 'C', 54.0, 'Active', 'KK', 'kiran@2024'),
        (s6, 'STU-2024-006', 'Divya Nair', '11', 'A', 'Female', 'divya.nair@school.edu', '9876543215', '2023-06-15', 'Complete', 'B', 67.5, 'Active', 'DN', 'divya@2024'),
        (s7, 'STU-2024-007', 'Amit Singh', '11', 'B', 'Male', 'amit.singh@school.edu', '9876543216', '2023-06-15', 'Partial', null, null, 'Active', 'AS', 'amit@2024'),
        (s8, 'STU-2024-008', 'Kavya Krishnan', '12', 'A', 'Female', 'kavya.k@school.edu', '9876543217', '2023-06-15', 'Complete', 'D', 38.2, 'Active', 'KK', 'kavya@2024'),
        (s9, 'STU-2024-009', 'Rahul Gupta', '12', 'B', 'Male', 'rahul.gupta@school.edu', '9876543218', '2023-06-15', 'Complete', 'F', 28.5, 'Active', 'RG', 'rahul@2024'),
        (s10, 'STU-2024-010', 'Ananya Iyer', '11', 'B', 'Female', 'ananya.iyer@school.edu', '9876543219', '2023-06-15', 'Pending', null, null, 'Active', 'AI', 'ananya@2024'),
        (s11, 'STU-2024-011', 'Vikram Rao', '12', 'A', 'Male', 'vikram.rao@school.edu', '9876543220', '2023-06-15', 'Complete', 'B+', 71.2, 'Active', 'VR', 'vikram@2024'),
        (s12, 'STU-2024-012', 'Pooja Verma', '11', 'A', 'Female', 'pooja.verma@school.edu', '9876543221', '2023-06-15', 'Complete', 'A+', 95.2, 'Active', 'PV', 'pooja@2024')
    ON CONFLICT (student_id) DO NOTHING;

    -- Get subject IDs
    SELECT id INTO sub_math FROM public.subjects WHERE code = 'MATH101' LIMIT 1;
    SELECT id INTO sub_phy FROM public.subjects WHERE code = 'PHY101' LIMIT 1;
    SELECT id INTO sub_chem FROM public.subjects WHERE code = 'CHEM101' LIMIT 1;
    SELECT id INTO sub_eng FROM public.subjects WHERE code = 'ENG101' LIMIT 1;
    SELECT id INTO sub_cs FROM public.subjects WHERE code = 'CS101' LIMIT 1;
    SELECT id INTO sub_bio FROM public.subjects WHERE code = 'BIO101' LIMIT 1;

    -- Arjun Sharma marks
    INSERT INTO public.marks_entries (student_id, subject_id, marks_obtained, max_marks, percentage, grade, is_passed) VALUES
        (s1, sub_math, 95, 100, 95, 'A+', true),
        (s1, sub_phy, 91, 100, 91, 'A+', true),
        (s1, sub_chem, 88, 100, 88, 'A', true),
        (s1, sub_eng, 94, 100, 94, 'A+', true),
        (s1, sub_cs, 97, 100, 97, 'A+', true),
        (s1, sub_bio, 90, 100, 90, 'A+', true)
    ON CONFLICT (student_id, subject_id) DO NOTHING;

    -- Priya Patel marks
    INSERT INTO public.marks_entries (student_id, subject_id, marks_obtained, max_marks, percentage, grade, is_passed) VALUES
        (s2, sub_math, 85, 100, 85, 'A', true),
        (s2, sub_phy, 88, 100, 88, 'A', true),
        (s2, sub_chem, 90, 100, 90, 'A+', true),
        (s2, sub_eng, 82, 100, 82, 'A', true),
        (s2, sub_cs, 91, 100, 91, 'A+', true),
        (s2, sub_bio, 84, 100, 84, 'A', true)
    ON CONFLICT (student_id, subject_id) DO NOTHING;

    -- Rohan Mehta marks
    INSERT INTO public.marks_entries (student_id, subject_id, marks_obtained, max_marks, percentage, grade, is_passed) VALUES
        (s3, sub_math, 75, 100, 75, 'B+', true),
        (s3, sub_phy, 72, 100, 72, 'B+', true),
        (s3, sub_chem, 78, 100, 78, 'B+', true),
        (s3, sub_eng, 74, 100, 74, 'B+', true),
        (s3, sub_cs, 76, 100, 76, 'B+', true),
        (s3, sub_bio, 73, 100, 73, 'B+', true)
    ON CONFLICT (student_id, subject_id) DO NOTHING;

    -- Sneha Reddy marks
    INSERT INTO public.marks_entries (student_id, subject_id, marks_obtained, max_marks, percentage, grade, is_passed) VALUES
        (s4, sub_math, 83, 100, 83, 'A', true),
        (s4, sub_phy, 84, 100, 84, 'A', true),
        (s4, sub_chem, 82, 100, 82, 'A', true),
        (s4, sub_eng, 85, 100, 85, 'A', true),
        (s4, sub_cs, 83, 100, 83, 'A', true),
        (s4, sub_bio, 82, 100, 82, 'A', true)
    ON CONFLICT (student_id, subject_id) DO NOTHING;

    -- Kiran Kumar marks
    INSERT INTO public.marks_entries (student_id, subject_id, marks_obtained, max_marks, percentage, grade, is_passed) VALUES
        (s5, sub_math, 55, 100, 55, 'C', true),
        (s5, sub_phy, 52, 100, 52, 'C', true),
        (s5, sub_chem, 54, 100, 54, 'C', true),
        (s5, sub_eng, 56, 100, 56, 'C', true),
        (s5, sub_cs, 53, 100, 53, 'C', true),
        (s5, sub_bio, 54, 100, 54, 'C', true)
    ON CONFLICT (student_id, subject_id) DO NOTHING;

    -- Divya Nair marks
    INSERT INTO public.marks_entries (student_id, subject_id, marks_obtained, max_marks, percentage, grade, is_passed) VALUES
        (s6, sub_math, 68, 100, 68, 'B', true),
        (s6, sub_phy, 66, 100, 66, 'B', true),
        (s6, sub_chem, 69, 100, 69, 'B', true),
        (s6, sub_eng, 67, 100, 67, 'B', true),
        (s6, sub_cs, 68, 100, 68, 'B', true),
        (s6, sub_bio, 67, 100, 67, 'B', true)
    ON CONFLICT (student_id, subject_id) DO NOTHING;

    -- Kavya Krishnan marks
    INSERT INTO public.marks_entries (student_id, subject_id, marks_obtained, max_marks, percentage, grade, is_passed) VALUES
        (s8, sub_math, 38, 100, 38, 'D', true),
        (s8, sub_phy, 36, 100, 36, 'D', true),
        (s8, sub_chem, 40, 100, 40, 'D', true),
        (s8, sub_eng, 39, 100, 39, 'D', true),
        (s8, sub_cs, 37, 100, 37, 'D', true),
        (s8, sub_bio, 39, 100, 39, 'D', true)
    ON CONFLICT (student_id, subject_id) DO NOTHING;

    -- Rahul Gupta marks
    INSERT INTO public.marks_entries (student_id, subject_id, marks_obtained, max_marks, percentage, grade, is_passed) VALUES
        (s9, sub_math, 25, 100, 25, 'F', false),
        (s9, sub_phy, 30, 100, 30, 'F', false),
        (s9, sub_chem, 28, 100, 28, 'F', false),
        (s9, sub_eng, 35, 100, 35, 'D', true),
        (s9, sub_cs, 22, 100, 22, 'F', false),
        (s9, sub_bio, 31, 100, 31, 'F', false)
    ON CONFLICT (student_id, subject_id) DO NOTHING;

    -- Vikram Rao marks
    INSERT INTO public.marks_entries (student_id, subject_id, marks_obtained, max_marks, percentage, grade, is_passed) VALUES
        (s11, sub_math, 72, 100, 72, 'B+', true),
        (s11, sub_phy, 70, 100, 70, 'B+', true),
        (s11, sub_chem, 71, 100, 71, 'B+', true),
        (s11, sub_eng, 73, 100, 73, 'B+', true),
        (s11, sub_cs, 71, 100, 71, 'B+', true),
        (s11, sub_bio, 70, 100, 70, 'B+', true)
    ON CONFLICT (student_id, subject_id) DO NOTHING;

    -- Pooja Verma marks
    INSERT INTO public.marks_entries (student_id, subject_id, marks_obtained, max_marks, percentage, grade, is_passed) VALUES
        (s12, sub_math, 98, 100, 98, 'A+', true),
        (s12, sub_phy, 95, 100, 95, 'A+', true),
        (s12, sub_chem, 97, 100, 97, 'A+', true),
        (s12, sub_eng, 93, 100, 93, 'A+', true),
        (s12, sub_cs, 96, 100, 96, 'A+', true),
        (s12, sub_bio, 92, 100, 92, 'A+', true)
    ON CONFLICT (student_id, subject_id) DO NOTHING;

EXCEPTION
    WHEN OTHERS THEN
        RAISE NOTICE 'Seed data error: %', SQLERRM;
END $$;
