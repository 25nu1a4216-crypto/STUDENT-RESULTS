-- Reload PostgREST schema cache to fix "Could not find the table 'public.grievances' in the schema cache" error
-- This notifies PostgREST to reload its schema cache so all tables are accessible via the API

-- Ensure grievances table exists with correct structure (idempotent)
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

-- Ensure index exists
CREATE INDEX IF NOT EXISTS idx_grievances_student_id ON public.grievances(student_id);
CREATE INDEX IF NOT EXISTS idx_grievances_status ON public.grievances(status);
CREATE INDEX IF NOT EXISTS idx_grievances_created_at ON public.grievances(created_at);

-- Ensure RLS is enabled
ALTER TABLE public.grievances ENABLE ROW LEVEL SECURITY;

-- Re-create open access policy (idempotent)
DROP POLICY IF EXISTS "open_access_grievances" ON public.grievances;
CREATE POLICY "open_access_grievances" ON public.grievances FOR ALL TO public USING (true) WITH CHECK (true);

-- Notify PostgREST to reload schema cache
NOTIFY pgrst, 'reload schema';
