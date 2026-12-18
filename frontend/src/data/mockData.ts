import type { Scholarship, StudentAssessmentInput, SyntheticStudent } from '../types';
import { classifyPriority } from '../utils/scoring';

export const SAMPLE_PROFILES: {
  id: string;
  label: string;
  description: string;
  data: StudentAssessmentInput;
}[] = [
  {
    id: 'profile-1',
    label: 'Ananya (Strong Academics, Financial Need)',
    description: '84% academic score, 91% attendance, but high fee gap and low family income.',
    data: {
      display_name: 'Ananya R.',
      state: 'Andhra Pradesh',
      course: 'B.Tech Computer Science',
      year_of_study: 2,
      institution_type: 'Aided',
      academic_percentage: 84,
      attendance_percentage: 91,
      backlogs: 0,
      daily_study_hours: 4,
      learning_resources_available: true,
      annual_income: 140000,
      annual_fees: 75000,
      pending_fees: 32000,
      scholarship_amount: 0,
      financial_assistance_available: false,
      internet_available: true,
      laptop_available: false,
      travel_time_minutes: 35,
      family_responsibilities: 'moderate',
      academic_guidance_available: true,
    },
  },
  {
    id: 'profile-2',
    label: 'Karthik (Financially Stable, Attendance Risk)',
    description: 'Comfortable family income, but 61% attendance and 2 backlogs.',
    data: {
      display_name: 'Karthik V.',
      state: 'Andhra Pradesh',
      course: 'B.Sc Data Science',
      year_of_study: 3,
      institution_type: 'Private',
      academic_percentage: 62,
      attendance_percentage: 61,
      backlogs: 2,
      daily_study_hours: 1.5,
      learning_resources_available: true,
      annual_income: 650000,
      annual_fees: 85000,
      pending_fees: 0,
      scholarship_amount: 0,
      financial_assistance_available: true,
      internet_available: true,
      laptop_available: true,
      travel_time_minutes: 55,
      family_responsibilities: 'low',
      academic_guidance_available: false,
    },
  },
  {
    id: 'profile-3',
    label: 'Meena (Multiple Educational Challenges)',
    description: 'Low income, pending fees, 64% attendance, 3 backlogs, and limited device access.',
    data: {
      display_name: 'Meena K.',
      state: 'Telangana',
      course: 'B.Com General',
      year_of_study: 1,
      institution_type: 'Government',
      academic_percentage: 54,
      attendance_percentage: 64,
      backlogs: 3,
      daily_study_hours: 1,
      learning_resources_available: false,
      annual_income: 95000,
      annual_fees: 38000,
      pending_fees: 22000,
      scholarship_amount: 0,
      financial_assistance_available: false,
      internet_available: false,
      laptop_available: false,
      travel_time_minutes: 75,
      family_responsibilities: 'high',
      academic_guidance_available: false,
    },
  },
];

export const SCHOLARSHIPS_DATA: Scholarship[] = [
  {
    id: 'ap-jnanabhumi-rtf',
    name: 'AP Jnanabhumi Post-Matric Scholarship (RTF/MTF)',
    provider: 'Government of Andhra Pradesh',
    state: 'Andhra Pradesh',
    category: 'State Government',
    benefit_amount: 35000,
    benefit_label: 'Up to ₹35,000/yr + Tuition Fee Reimbursement',
    max_income: 250000,
    min_percentage: 50,
    eligible_courses: ['B.Tech', 'B.Sc', 'B.Com', 'B.A', 'Diploma'],
    eligibility_summary: 'AP resident students in Govt/Aided/Private colleges with family income ≤ ₹2.5 Lakh.',
    required_documents: ['Income Certificate', 'Caste/EWS Certificate', 'Bonafide Certificate', 'Previous Marksheet'],
    deadline: 'Check Jnanabhumi Portal (Annual Cycle)',
    official_url: 'https://jnanabhumi.ap.gov.in/',
    is_demo: false,
  },
  {
    id: 'nsp-central-sector',
    name: 'Central Sector Scheme of Scholarship for College Students',
    provider: 'Ministry of Education, Govt. of India (NSP)',
    state: 'All India',
    category: 'Central Government',
    benefit_amount: 20000,
    benefit_label: '₹12,000 – ₹20,000/year',
    max_income: 450000,
    min_percentage: 75,
    eligible_courses: ['B.Tech', 'B.Sc', 'B.Com', 'B.A'],
    eligibility_summary: 'Top 20th percentile in Class 12 board exams; family income ≤ ₹4.5 Lakh/year.',
    required_documents: ['Class 12 Marksheet', 'Income Certificate', 'Institution Verification', 'Bank Passbook'],
    deadline: 'Check National Scholarship Portal (NSP)',
    official_url: 'https://scholarships.gov.in/',
    is_demo: false,
  },
  {
    id: 'aicte-pragati-saksham',
    name: 'AICTE Pragati / Saksham Technical Scholarship',
    provider: 'AICTE, Government of India',
    state: 'All India',
    category: 'Central Government',
    benefit_amount: 50000,
    benefit_label: '₹50,000/year',
    max_income: 800000,
    min_percentage: 60,
    eligible_courses: ['B.Tech', 'Diploma'],
    eligibility_summary: 'For girl students (Pragati) or differently-abled students (Saksham) in AICTE-approved institutions.',
    required_documents: ['AICTE Admission Letter', 'Income Certificate', 'Tuition Fee Receipt', 'Marksheets'],
    deadline: 'Check NSP / AICTE Portal',
    official_url: 'https://scholarships.gov.in/',
    is_demo: false,
  },
  {
    id: 'demo-ap-stem-bridge',
    name: 'AP STEM Continuity Grant (Demo Scholarship)',
    provider: 'DropGuard Demonstration Fund',
    state: 'Andhra Pradesh',
    category: 'Demo',
    benefit_amount: 25000,
    benefit_label: '₹25,000/year (Illustrative Demo)',
    max_income: 300000,
    min_percentage: 60,
    eligible_courses: ['B.Tech', 'B.Sc'],
    eligibility_summary: 'Illustrative demonstration scholarship for STEM undergraduates with financial need.',
    required_documents: ['College ID', 'Fee Demand Notice', 'Income Declaration'],
    deadline: '2026-03-31 (Demo)',
    official_url: 'https://scholarships.gov.in/',
    is_demo: true,
  },
  {
    id: 'demo-first-gen-aid',
    name: 'First-Generation Graduate Support Stipend (Demo)',
    provider: 'DropGuard Demonstration Fund',
    state: 'All India',
    category: 'Demo',
    benefit_amount: 18000,
    benefit_label: '₹18,000/year (Illustrative Demo)',
    max_income: 200000,
    min_percentage: 50,
    eligible_courses: ['B.Tech', 'B.Sc', 'B.Com', 'B.A'],
    eligibility_summary: 'Illustrative demonstration stipend for first-generation college students.',
    required_documents: ['Bonafide Certificate', 'Income Certificate'],
    deadline: '2026-04-15 (Demo)',
    official_url: 'https://scholarships.gov.in/',
    is_demo: true,
  },
];

// Deterministic PRNG for reproducible 100 synthetic student records
function mulberry32(seed: number) {
  return function () {
    let t = (seed += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function generateSyntheticStudents(count = 100): SyntheticStudent[] {
  const rand = mulberry32(202601);
  const departments = ['CSE', 'ECE', 'EEE', 'MECH', 'CIVIL', 'B.Sc', 'B.Com'];
  const students: SyntheticStudent[] = [];

  for (let i = 1; i <= count; i++) {
    const dept = departments[Math.floor(rand() * departments.length)];
    const year = Math.floor(rand() * 4) + 1;
    const attendance = Math.round(52 + rand() * 46);
    const academic_percentage = Math.round(48 + rand() * 47);
    const annual_income = Math.round((70000 + rand() * 650000) / 5000) * 5000;
    const has_scholarship = rand() < 0.32;
    const fee_gap = has_scholarship
      ? Math.round(rand() * 25000)
      : Math.round(15000 + rand() * 65000);

    const finFactor = Math.min(100, (fee_gap / Math.max(annual_income, 80000)) * 120 + (annual_income < 200000 ? 25 : 5));
    const acadFactor = Math.max(0, (85 - academic_percentage) * 1.2);
    const attFactor = attendance < 75 ? 30 + (75 - attendance) * 1.4 : (100 - attendance) * 1.1;
    const score = Number(
      Math.min(100, Math.max(5, finFactor * 0.4 + acadFactor * 0.25 + attFactor * 0.2 + rand() * 15)).toFixed(1)
    );

    students.push({
      id: `STU-${String(i).padStart(3, '0')}`,
      department: dept,
      year,
      attendance,
      academic_percentage,
      annual_income,
      fee_gap,
      has_scholarship,
      support_score: score,
      priority: classifyPriority(score),
    });
  }
  return students;
}
