import { jsPDF } from 'jspdf';
import type { AssessmentResult, ScholarshipMatch, StudentAssessmentInput } from '../types';

export function generateStudentPdfReport(
  input: StudentAssessmentInput,
  result: AssessmentResult,
  matches: ScholarshipMatch[]
) {
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  const margin = 48;
  let y = 52;

  const addLine = (text: string, size = 10, bold = false, gap = 16) => {
    if (y > 760) {
      doc.addPage();
      y = 52;
    }
    doc.setFont('helvetica', bold ? 'bold' : 'normal');
    doc.setFontSize(size);
    const lines = doc.splitTextToSize(text, 500);
    doc.text(lines, margin, y);
    y += lines.length * (size + 3) + (gap - 12);
  };

  addLine('DropGuard — Student Support & Scholarship Report', 16, true, 22);
  addLine(`Generated: ${new Date().toLocaleDateString()} | Student: ${input.display_name || 'Anonymous'}`, 10, false, 18);

  addLine('1. Educational Summary', 12, true, 16);
  addLine(`Course: ${input.course} (Year ${input.year_of_study}) | Institution: ${input.institution_type} | State: ${input.state}`);
  addLine(`Academic: ${input.academic_percentage}% | Attendance: ${input.attendance_percentage}% | Backlogs: ${input.backlogs}`);
  addLine(`Annual Income: INR ${input.annual_income.toLocaleString('en-IN')} | Net Fee Gap: INR ${result.net_fee_gap.toLocaleString('en-IN')}`, 10, false, 20);

  addLine('2. Support Priority Score', 12, true, 16);
  addLine(`Overall Score: ${result.overall_score} / 100 — ${result.priority_level}`, 11, true, 16);
  addLine(
    `Category Breakdown: Financial ${result.category_scores.financial} | Academic ${result.category_scores.academic} | Attendance ${result.category_scores.attendance} | Environment ${result.category_scores.environment}`,
    10,
    false,
    20
  );

  addLine('3. Recommended Actions & 30-Day Plan', 12, true, 16);
  result.recommendations.forEach((rec, i) => addLine(`${i + 1}. ${rec}`));
  addLine('Week 1: Submit eligible scholarship applications and gather income/bonafide certificates.');
  addLine('Week 2: Attend 100% of scheduled classes and meet faculty advisor for backlog plan.');
  addLine('Week 3-4: Complete 2+ hours daily focused study and track attendance weekly.', 10, false, 20);

  addLine('4. Potential Scholarship Matches', 12, true, 16);
  matches.slice(0, 4).forEach((m) => {
    addLine(`• ${m.scholarship.name} (${m.status}) — ${m.scholarship.benefit_label}`);
  });

  addLine('5. Assessment Limitations', 12, true, 16);
  addLine(
    'This report uses a transparent heuristic support-assessment model. It is not a scientifically validated dropout predictor and must not be used to deny opportunities.'
  );

  const pageCount = doc.getNumberOfPages();
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);
    doc.setFontSize(9);
    doc.text(`Page ${i} of ${pageCount} • DropGuard`, margin, 815);
  }

  doc.save('DropGuard-Support-Report.pdf');
}
