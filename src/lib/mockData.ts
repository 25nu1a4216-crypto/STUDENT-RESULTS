export type Grade = 'A+' | 'A' | 'B+' | 'B' | 'C' | 'D' | 'F';

export interface Student {
  id: string;
  studentId: string;
  name: string;
  class: string;
  section: string;
  gender: 'Male' | 'Female';
  email: string;
  phone: string;
  enrollmentDate: string;
  marksStatus: 'Complete' | 'Partial' | 'Pending';
  overallGrade: Grade | null;
  overallPercentage: number | null;
  status: 'Active' | 'Inactive';
  avatar: string;
}

export interface Subject {
  id: string;
  code: string;
  name: string;
  maxMarks: number;
  passMarks: number;
}

export interface MarksEntry {
  id: string;
  studentId: string;
  subjectId: string;
  marksObtained: number;
  maxMarks: number;
  percentage: number;
  grade: Grade;
  isPassed: boolean;
}

export const SUBJECTS: Subject[] = [
  { id: 'sub-001', code: 'MATH101', name: 'Mathematics', maxMarks: 100, passMarks: 33 },
  { id: 'sub-002', code: 'PHY101', name: 'Physics', maxMarks: 100, passMarks: 33 },
  { id: 'sub-003', code: 'CHEM101', name: 'Chemistry', maxMarks: 100, passMarks: 33 },
  { id: 'sub-004', code: 'ENG101', name: 'English', maxMarks: 100, passMarks: 33 },
  { id: 'sub-005', code: 'CS101', name: 'Computer Science', maxMarks: 100, passMarks: 33 },
  { id: 'sub-006', code: 'BIO101', name: 'Biology', maxMarks: 100, passMarks: 33 },
];

export function computeGrade(percentage: number): Grade {
  if (percentage >= 90) return 'A+';
  if (percentage >= 80) return 'A';
  if (percentage >= 70) return 'B+';
  if (percentage >= 60) return 'B';
  if (percentage >= 50) return 'C';
  if (percentage >= 33) return 'D';
  return 'F';
}

export const STUDENTS: Student[] = [
  { id: 'stu-001', studentId: 'STU-2024-001', name: 'Arjun Sharma', class: '12', section: 'A', gender: 'Male', email: 'arjun.sharma@school.edu', phone: '9876543210', enrollmentDate: '2023-06-15', marksStatus: 'Complete', overallGrade: 'A+', overallPercentage: 92.5, status: 'Active', avatar: 'AS' },
  { id: 'stu-002', studentId: 'STU-2024-002', name: 'Priya Patel', class: '12', section: 'A', gender: 'Female', email: 'priya.patel@school.edu', phone: '9876543211', enrollmentDate: '2023-06-15', marksStatus: 'Complete', overallGrade: 'A', overallPercentage: 87.3, status: 'Active', avatar: 'PP' },
  { id: 'stu-003', studentId: 'STU-2024-003', name: 'Rohan Mehta', class: '12', section: 'B', gender: 'Male', email: 'rohan.mehta@school.edu', phone: '9876543212', enrollmentDate: '2023-06-15', marksStatus: 'Complete', overallGrade: 'B+', overallPercentage: 74.8, status: 'Active', avatar: 'RM' },
  { id: 'stu-004', studentId: 'STU-2024-004', name: 'Sneha Reddy', class: '12', section: 'B', gender: 'Female', email: 'sneha.reddy@school.edu', phone: '9876543213', enrollmentDate: '2023-06-15', marksStatus: 'Complete', overallGrade: 'A', overallPercentage: 83.2, status: 'Active', avatar: 'SR' },
  { id: 'stu-005', studentId: 'STU-2024-005', name: 'Kiran Kumar', class: '11', section: 'A', gender: 'Male', email: 'kiran.kumar@school.edu', phone: '9876543214', enrollmentDate: '2023-06-15', marksStatus: 'Complete', overallGrade: 'C', overallPercentage: 54.0, status: 'Active', avatar: 'KK' },
  { id: 'stu-006', studentId: 'STU-2024-006', name: 'Divya Nair', class: '11', section: 'A', gender: 'Female', email: 'divya.nair@school.edu', phone: '9876543215', enrollmentDate: '2023-06-15', marksStatus: 'Complete', overallGrade: 'B', overallPercentage: 67.5, status: 'Active', avatar: 'DN' },
  { id: 'stu-007', studentId: 'STU-2024-007', name: 'Amit Singh', class: '11', section: 'B', gender: 'Male', email: 'amit.singh@school.edu', phone: '9876543216', enrollmentDate: '2023-06-15', marksStatus: 'Partial', overallGrade: null, overallPercentage: null, status: 'Active', avatar: 'AS' },
  { id: 'stu-008', studentId: 'STU-2024-008', name: 'Kavya Krishnan', class: '12', section: 'A', gender: 'Female', email: 'kavya.k@school.edu', phone: '9876543217', enrollmentDate: '2023-06-15', marksStatus: 'Complete', overallGrade: 'D', overallPercentage: 38.2, status: 'Active', avatar: 'KK' },
  { id: 'stu-009', studentId: 'STU-2024-009', name: 'Rahul Gupta', class: '12', section: 'B', gender: 'Male', email: 'rahul.gupta@school.edu', phone: '9876543218', enrollmentDate: '2023-06-15', marksStatus: 'Complete', overallGrade: 'F', overallPercentage: 28.5, status: 'Active', avatar: 'RG' },
  { id: 'stu-010', studentId: 'STU-2024-010', name: 'Ananya Iyer', class: '11', section: 'B', gender: 'Female', email: 'ananya.iyer@school.edu', phone: '9876543219', enrollmentDate: '2023-06-15', marksStatus: 'Pending', overallGrade: null, overallPercentage: null, status: 'Active', avatar: 'AI' },
  { id: 'stu-011', studentId: 'STU-2024-011', name: 'Vikram Rao', class: '12', section: 'A', gender: 'Male', email: 'vikram.rao@school.edu', phone: '9876543220', enrollmentDate: '2023-06-15', marksStatus: 'Complete', overallGrade: 'B+', overallPercentage: 71.2, status: 'Active', avatar: 'VR' },
  { id: 'stu-012', studentId: 'STU-2024-012', name: 'Pooja Verma', class: '11', section: 'A', gender: 'Female', email: 'pooja.verma@school.edu', phone: '9876543221', enrollmentDate: '2023-06-15', marksStatus: 'Complete', overallGrade: 'A+', overallPercentage: 95.2, status: 'Active', avatar: 'PV' },
];

export const MARKS_DATA: MarksEntry[] = [
  // Arjun Sharma (STU-2024-001)
  { id: 'mrk-001', studentId: 'stu-001', subjectId: 'sub-001', marksObtained: 95, maxMarks: 100, percentage: 95, grade: 'A+', isPassed: true },
  { id: 'mrk-002', studentId: 'stu-001', subjectId: 'sub-002', marksObtained: 91, maxMarks: 100, percentage: 91, grade: 'A+', isPassed: true },
  { id: 'mrk-003', studentId: 'stu-001', subjectId: 'sub-003', marksObtained: 88, maxMarks: 100, percentage: 88, grade: 'A', isPassed: true },
  { id: 'mrk-004', studentId: 'stu-001', subjectId: 'sub-004', marksObtained: 94, maxMarks: 100, percentage: 94, grade: 'A+', isPassed: true },
  { id: 'mrk-005', studentId: 'stu-001', subjectId: 'sub-005', marksObtained: 97, maxMarks: 100, percentage: 97, grade: 'A+', isPassed: true },
  { id: 'mrk-006', studentId: 'stu-001', subjectId: 'sub-006', marksObtained: 90, maxMarks: 100, percentage: 90, grade: 'A+', isPassed: true },
  // Priya Patel (STU-2024-002)
  { id: 'mrk-007', studentId: 'stu-002', subjectId: 'sub-001', marksObtained: 85, maxMarks: 100, percentage: 85, grade: 'A', isPassed: true },
  { id: 'mrk-008', studentId: 'stu-002', subjectId: 'sub-002', marksObtained: 88, maxMarks: 100, percentage: 88, grade: 'A', isPassed: true },
  { id: 'mrk-009', studentId: 'stu-002', subjectId: 'sub-003', marksObtained: 90, maxMarks: 100, percentage: 90, grade: 'A+', isPassed: true },
  { id: 'mrk-010', studentId: 'stu-002', subjectId: 'sub-004', marksObtained: 82, maxMarks: 100, percentage: 82, grade: 'A', isPassed: true },
  { id: 'mrk-011', studentId: 'stu-002', subjectId: 'sub-005', marksObtained: 91, maxMarks: 100, percentage: 91, grade: 'A+', isPassed: true },
  { id: 'mrk-012', studentId: 'stu-002', subjectId: 'sub-006', marksObtained: 84, maxMarks: 100, percentage: 84, grade: 'A', isPassed: true },
  // Pooja Verma (STU-2024-012) - Topper
  { id: 'mrk-067', studentId: 'stu-012', subjectId: 'sub-001', marksObtained: 98, maxMarks: 100, percentage: 98, grade: 'A+', isPassed: true },
  { id: 'mrk-068', studentId: 'stu-012', subjectId: 'sub-002', marksObtained: 95, maxMarks: 100, percentage: 95, grade: 'A+', isPassed: true },
  { id: 'mrk-069', studentId: 'stu-012', subjectId: 'sub-003', marksObtained: 97, maxMarks: 100, percentage: 97, grade: 'A+', isPassed: true },
  { id: 'mrk-070', studentId: 'stu-012', subjectId: 'sub-004', marksObtained: 93, maxMarks: 100, percentage: 93, grade: 'A+', isPassed: true },
  { id: 'mrk-071', studentId: 'stu-012', subjectId: 'sub-005', marksObtained: 96, maxMarks: 100, percentage: 96, grade: 'A+', isPassed: true },
  { id: 'mrk-072', studentId: 'stu-012', subjectId: 'sub-006', marksObtained: 92, maxMarks: 100, percentage: 92, grade: 'A+', isPassed: true },
  // Rahul Gupta (STU-2024-009) - Failing
  { id: 'mrk-049', studentId: 'stu-009', subjectId: 'sub-001', marksObtained: 25, maxMarks: 100, percentage: 25, grade: 'F', isPassed: false },
  { id: 'mrk-050', studentId: 'stu-009', subjectId: 'sub-002', marksObtained: 30, maxMarks: 100, percentage: 30, grade: 'F', isPassed: false },
  { id: 'mrk-051', studentId: 'stu-009', subjectId: 'sub-003', marksObtained: 28, maxMarks: 100, percentage: 28, grade: 'F', isPassed: false },
  { id: 'mrk-052', studentId: 'stu-009', subjectId: 'sub-004', marksObtained: 35, maxMarks: 100, percentage: 35, grade: 'D', isPassed: true },
  { id: 'mrk-053', studentId: 'stu-009', subjectId: 'sub-005', marksObtained: 22, maxMarks: 100, percentage: 22, grade: 'F', isPassed: false },
  { id: 'mrk-054', studentId: 'stu-009', subjectId: 'sub-006', marksObtained: 31, maxMarks: 100, percentage: 31, grade: 'F', isPassed: false },
];

export const SUBJECT_AVERAGES = [
  { subject: 'Math', average: 72.4, highest: 98, lowest: 25 },
  { subject: 'Physics', average: 68.9, highest: 95, lowest: 30 },
  { subject: 'Chemistry', average: 71.2, highest: 97, lowest: 28 },
  { subject: 'English', average: 75.8, highest: 94, lowest: 35 },
  { subject: 'CS', average: 78.3, highest: 97, lowest: 22 },
  { subject: 'Biology', average: 69.5, highest: 92, lowest: 31 },
];

export const SCORE_DISTRIBUTION = [
  { range: '0-20', count: 1 },
  { range: '21-40', count: 2 },
  { range: '41-60', count: 3 },
  { range: '61-80', count: 4 },
  { range: '81-100', count: 2 },
];

export const RECENT_ACTIVITY = [
  { id: 'act-001', action: 'Marks entered', student: 'Arjun Sharma', detail: 'All 6 subjects — Class 12A', time: '10 min ago', type: 'marks' },
  { id: 'act-002', action: 'Student added', student: 'Ananya Iyer', detail: 'Class 11B, Section B', time: '1 hr ago', type: 'student' },
  { id: 'act-003', action: 'Result generated', student: 'Pooja Verma', detail: 'Grade: A+ (95.2%)', time: '2 hr ago', type: 'result' },
  { id: 'act-004', action: 'Marks updated', student: 'Rahul Gupta', detail: 'Physics marks corrected', time: '3 hr ago', type: 'marks' },
  { id: 'act-005', action: 'Result generated', student: 'Kavya Krishnan', detail: 'Grade: D (38.2%)', time: '5 hr ago', type: 'result' },
];