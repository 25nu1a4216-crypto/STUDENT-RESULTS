'use client';

import { StudentDB, MarksEntryDB, SubjectDB } from '@/lib/studentService';

// ─── Student Result Card PDF ────────────────────────────────────────────────

export async function exportStudentResultPDF(
  student: StudentDB,
  marks: MarksEntryDB[],
  subjects: SubjectDB[]
): Promise<void> {
  const { default: jsPDF } = await import('jspdf');
  const { default: autoTable } = await import('jspdf-autotable');

  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const pageW = doc.internal.pageSize.getWidth();
  const margin = 15;

  // ── Header ──────────────────────────────────────────────────────────────
  doc.setFillColor(37, 99, 235); // blue-600
  doc.rect(0, 0, pageW, 28, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFontSize(16);
  doc.setFont('helvetica', 'bold');
  doc.text('SPRINGDALE PUBLIC SCHOOL', pageW / 2, 11, { align: 'center' });

  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.text('Student Result Card · Term 2 Examination · Academic Year 2024–25', pageW / 2, 18, { align: 'center' });

  doc.setFontSize(8);
  doc.text(`Generated on: ${new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'long', year: 'numeric' })}`, pageW / 2, 24, { align: 'center' });

  // ── Student Info ─────────────────────────────────────────────────────────
  let y = 36;
  doc.setTextColor(30, 41, 59); // slate-800
  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold');
  doc.text('Student Information', margin, y);

  y += 5;
  doc.setDrawColor(226, 232, 240);
  doc.line(margin, y, pageW - margin, y);

  y += 6;
  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(71, 85, 105); // slate-600

  const infoLeft = [
    ['Student Name', student.name],
    ['Student ID', student.student_id],
    ['Class / Section', `${student.class} – ${student.section}`],
  ];
  const infoRight = [
    ['Gender', student.gender],
    ['Email', student.email],
    ['Status', student.marks_status],
  ];

  infoLeft.forEach(([label, value], i) => {
    const rowY = y + i * 7;
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(100, 116, 139);
    doc.text(label + ':', margin, rowY);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(30, 41, 59);
    doc.text(value ?? '—', margin + 32, rowY);
  });

  infoRight.forEach(([label, value], i) => {
    const rowY = y + i * 7;
    const cx = pageW / 2 + 5;
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(100, 116, 139);
    doc.text(label + ':', cx, rowY);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(30, 41, 59);
    doc.text(value ?? '—', cx + 28, rowY);
  });

  // ── Marks Table ───────────────────────────────────────────────────────────
  y += 28;
  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(30, 41, 59);
  doc.text('Subject-wise Marks', margin, y);

  y += 4;

  const tableRows = subjects
    .map((subject) => {
      const mark = marks.find((m) => m.subject_id === subject.id);
      if (!mark) return null;
      return [
        subject.name,
        subject.code,
        String(mark.max_marks),
        String(subject.pass_marks),
        String(mark.marks_obtained),
        `${Number(mark.percentage).toFixed(1)}%`,
        mark.grade,
        mark.is_passed ? 'Pass' : 'Fail',
      ];
    })
    .filter(Boolean) as string[][];

  const totalObtained = marks.reduce((s, m) => s + m.marks_obtained, 0);
  const totalMax = marks.reduce((s, m) => s + m.max_marks, 0);
  const overallPct = totalMax > 0 ? (totalObtained / totalMax) * 100 : 0;
  const allPassed = marks.every((m) => m.is_passed);

  autoTable(doc, {
    startY: y,
    head: [['Subject', 'Code', 'Max', 'Pass', 'Obtained', 'Percentage', 'Grade', 'Status']],
    body: tableRows,
    foot: [['Total / Overall', '', String(totalMax), '', String(totalObtained), `${overallPct.toFixed(2)}%`, student.overall_grade ?? '—', allPassed ? 'PASSED' : 'FAILED']],
    margin: { left: margin, right: margin },
    headStyles: { fillColor: [37, 99, 235], textColor: 255, fontStyle: 'bold', fontSize: 8 },
    footStyles: { fillColor: [219, 234, 254], textColor: [30, 64, 175], fontStyle: 'bold', fontSize: 8 },
    bodyStyles: { fontSize: 8, textColor: [30, 41, 59] },
    alternateRowStyles: { fillColor: [248, 250, 252] },
    columnStyles: {
      0: { cellWidth: 38 },
      1: { cellWidth: 18, halign: 'center' },
      2: { cellWidth: 14, halign: 'center' },
      3: { cellWidth: 14, halign: 'center' },
      4: { cellWidth: 18, halign: 'center', fontStyle: 'bold' },
      5: { cellWidth: 22, halign: 'center' },
      6: { cellWidth: 14, halign: 'center', fontStyle: 'bold' },
      7: { cellWidth: 18, halign: 'center' },
    },
    didBodyCellContent: (data) => {
      if (data.column.index === 7) {
        const val = data.cell.text[0];
        if (val === 'Pass') data.cell.styles.textColor = [5, 150, 105];
        else if (val === 'Fail') data.cell.styles.textColor = [220, 38, 38];
      }
      if (data.column.index === 6) {
        const grade = data.cell.text[0];
        if (grade === 'A+' || grade === 'A') data.cell.styles.textColor = [5, 150, 105];
        else if (grade === 'F') data.cell.styles.textColor = [220, 38, 38];
      }
    },
  });

  // ── Performance Summary ───────────────────────────────────────────────────
  const finalY = (doc as any).lastAutoTable?.finalY ?? y + 60;
  const summaryY = finalY + 10;

  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(30, 41, 59);
  doc.text('Performance Summary', margin, summaryY);

  doc.setDrawColor(226, 232, 240);
  doc.line(margin, summaryY + 3, pageW - margin, summaryY + 3);

  const summaryItems = [
    { label: 'Overall Percentage', value: `${student.overall_percentage?.toFixed(2) ?? overallPct.toFixed(2)}%` },
    { label: 'Overall Grade', value: student.overall_grade ?? '—' },
    { label: 'Result', value: allPassed ? 'PASSED' : 'FAILED' },
    { label: 'Subjects Appeared', value: String(marks.length) },
    { label: 'Subjects Passed', value: String(marks.filter((m) => m.is_passed).length) },
    { label: 'Subjects Failed', value: String(marks.filter((m) => !m.is_passed).length) },
  ];

  doc.setFontSize(9);
  summaryItems.forEach((item, i) => {
    const col = i % 3;
    const row = Math.floor(i / 3);
    const sx = margin + col * 60;
    const sy = summaryY + 10 + row * 12;

    doc.setFont('helvetica', 'bold');
    doc.setTextColor(100, 116, 139);
    doc.text(item.label, sx, sy);
    doc.setFont('helvetica', 'bold');
    if (item.label === 'Result') {
      doc.setTextColor(allPassed ? 5 : 220, allPassed ? 150 : 38, allPassed ? 105 : 38);
    } else {
      doc.setTextColor(30, 41, 59);
    }
    doc.text(item.value, sx, sy + 5);
  });

  // ── Footer ────────────────────────────────────────────────────────────────
  const pageH = doc.internal.pageSize.getHeight();
  doc.setFontSize(7);
  doc.setTextColor(148, 163, 184);
  doc.setFont('helvetica', 'normal');
  doc.text(
    'This is a computer-generated result card. For discrepancies, contact exams@springdale.edu',
    pageW / 2,
    pageH - 8,
    { align: 'center' }
  );

  doc.save(`Result_${student.student_id}_${student.name.replace(/\s+/g, '_')}.pdf`);
}

// ─── Admin All-Students Report PDF ──────────────────────────────────────────

export async function exportAdminReportPDF(
  students: StudentDB[],
  allMarks: MarksEntryDB[],
  subjects: SubjectDB[]
): Promise<void> {
  const { default: jsPDF } = await import('jspdf');
  const { default: autoTable } = await import('jspdf-autotable');

  const doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' });
  const pageW = doc.internal.pageSize.getWidth();
  const margin = 12;

  // ── Header ──────────────────────────────────────────────────────────────
  doc.setFillColor(37, 99, 235);
  doc.rect(0, 0, pageW, 26, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFontSize(15);
  doc.setFont('helvetica', 'bold');
  doc.text('SPRINGDALE PUBLIC SCHOOL — MARKS & RESULTS REPORT', pageW / 2, 10, { align: 'center' });

  doc.setFontSize(8);
  doc.setFont('helvetica', 'normal');
  doc.text(
    `Term 2 Examination · Academic Year 2024–25 · Generated: ${new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'long', year: 'numeric' })}`,
    pageW / 2,
    17,
    { align: 'center' }
  );
  doc.text(`Total Students: ${students.length}`, pageW / 2, 23, { align: 'center' });

  // ── KPI Summary ───────────────────────────────────────────────────────────
  let y = 34;
  const studentsWithMarks = students.filter((s) => s.marks_status === 'Complete');
  const passedStudents = students.filter((s) => s.overall_grade && s.overall_grade !== 'F');
  const avgPct =
    studentsWithMarks.length > 0
      ? studentsWithMarks.reduce((sum, s) => sum + (s.overall_percentage ?? 0), 0) / studentsWithMarks.length
      : 0;

  const kpis = [
    { label: 'Total Students', value: String(students.length) },
    { label: 'Marks Entered', value: String(studentsWithMarks.length) },
    { label: 'Passed', value: String(passedStudents.length) },
    { label: 'Class Average', value: `${avgPct.toFixed(1)}%` },
  ];

  const kpiW = (pageW - margin * 2) / kpis.length;
  kpis.forEach((kpi, i) => {
    const kx = margin + i * kpiW;
    doc.setFillColor(239, 246, 255);
    doc.roundedRect(kx, y, kpiW - 3, 16, 2, 2, 'F');
    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(37, 99, 235);
    doc.text(kpi.value, kx + kpiW / 2 - 1.5, y + 8, { align: 'center' });
    doc.setFontSize(7);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(100, 116, 139);
    doc.text(kpi.label, kx + kpiW / 2 - 1.5, y + 13, { align: 'center' });
  });

  // ── Students Table ────────────────────────────────────────────────────────
  y += 22;
  doc.setFontSize(10);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(30, 41, 59);
  doc.text('All Students — Marks & Grades', margin, y);

  y += 4;

  const tableRows = students.map((student) => {
    const studentMarks = allMarks.filter((m) => m.student_id === student.id);
    const totalObtained = studentMarks.reduce((s, m) => s + m.marks_obtained, 0);
    const totalMax = studentMarks.reduce((s, m) => s + m.max_marks, 0);
    const pct = totalMax > 0 ? (totalObtained / totalMax) * 100 : 0;
    const allPassed = studentMarks.length > 0 && studentMarks.every((m) => m.is_passed);

    return [
      student.student_id,
      student.name,
      `${student.class}-${student.section}`,
      student.marks_status,
      studentMarks.length > 0 ? String(totalObtained) : '—',
      studentMarks.length > 0 ? String(totalMax) : '—',
      studentMarks.length > 0 ? `${pct.toFixed(1)}%` : '—',
      student.overall_grade ?? '—',
      studentMarks.length > 0 ? (allPassed ? 'PASSED' : 'FAILED') : 'Pending',
    ];
  });

  autoTable(doc, {
    startY: y,
    head: [['Student ID', 'Name', 'Class', 'Marks Status', 'Obtained', 'Max', 'Percentage', 'Grade', 'Result']],
    body: tableRows,
    margin: { left: margin, right: margin },
    headStyles: { fillColor: [37, 99, 235], textColor: 255, fontStyle: 'bold', fontSize: 8 },
    bodyStyles: { fontSize: 8, textColor: [30, 41, 59] },
    alternateRowStyles: { fillColor: [248, 250, 252] },
    columnStyles: {
      0: { cellWidth: 28 },
      1: { cellWidth: 40 },
      2: { cellWidth: 18, halign: 'center' },
      3: { cellWidth: 26, halign: 'center' },
      4: { cellWidth: 20, halign: 'center', fontStyle: 'bold' },
      5: { cellWidth: 16, halign: 'center' },
      6: { cellWidth: 24, halign: 'center' },
      7: { cellWidth: 16, halign: 'center', fontStyle: 'bold' },
      8: { cellWidth: 20, halign: 'center', fontStyle: 'bold' },
    },
    didBodyCellContent: (data) => {
      if (data.column.index === 8) {
        const val = data.cell.text[0];
        if (val === 'PASSED') data.cell.styles.textColor = [5, 150, 105];
        else if (val === 'FAILED') data.cell.styles.textColor = [220, 38, 38];
      }
    },
  });

  // ── Grade Distribution ────────────────────────────────────────────────────
  const finalY = (doc as any).lastAutoTable?.finalY ?? y + 80;
  if (finalY + 40 < doc.internal.pageSize.getHeight()) {
    const gY = finalY + 10;
    doc.setFontSize(10);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(30, 41, 59);
    doc.text('Grade Distribution', margin, gY);

    const grades = ['A+', 'A', 'B+', 'B', 'C', 'D', 'F'];
    const gradeColors: Record<string, [number, number, number]> = {
      'A+': [5, 150, 105],
      'A': [37, 99, 235],
      'B+': [8, 145, 178],
      'B': [14, 165, 233],
      'C': [217, 119, 6],
      'D': [234, 88, 12],
      'F': [220, 38, 38],
    };

    grades.forEach((grade, i) => {
      const count = students.filter((s) => s.overall_grade === grade).length;
      const gx = margin + i * 36;
      const color = gradeColors[grade] ?? [100, 116, 139];
      doc.setFillColor(color[0], color[1], color[2]);
      doc.roundedRect(gx, gY + 4, 32, 14, 2, 2, 'F');
      doc.setTextColor(255, 255, 255);
      doc.setFontSize(12);
      doc.setFont('helvetica', 'bold');
      doc.text(String(count), gx + 16, gY + 13, { align: 'center' });
      doc.setFontSize(7);
      doc.text(`Grade ${grade}`, gx + 16, gY + 17, { align: 'center' });
    });
  }

  // ── Footer ────────────────────────────────────────────────────────────────
  const pageH = doc.internal.pageSize.getHeight();
  doc.setFontSize(7);
  doc.setTextColor(148, 163, 184);
  doc.setFont('helvetica', 'normal');
  doc.text('Springdale Public School · Confidential Academic Report · exams@springdale.edu', pageW / 2, pageH - 6, { align: 'center' });

  doc.save(`Admin_Marks_Report_${new Date().toISOString().slice(0, 10)}.pdf`);
}
