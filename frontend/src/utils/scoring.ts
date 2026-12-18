import type {
  AssessmentResult,
  PriorityLevel,
  Scholarship,
  ScholarshipMatch,
  StudentAssessmentInput,
} from '../types';

export const WEIGHTS = {
  financial: 0.4,
  academic: 0.25,
  attendance: 0.2,
  environment: 0.15,
};

const clamp = (val: number, min = 0, max = 100) => Math.max(min, Math.min(max, val));

export function classifyPriority(score: number): PriorityLevel {
  const s = clamp(score);
  if (s < 30) return 'Low support priority';
  if (s < 60) return 'Moderate support priority';
  if (s < 80) return 'High support priority';
  return 'Urgent support priority';
}

export function evaluateAssessmentLocal(input: StudentAssessmentInput): AssessmentResult {
  const annualIncome = Math.max(0, Number(input.annual_income) || 0);
  const annualFees = Math.max(0, Number(input.annual_fees) || 0);
  const pendingFees = Math.max(0, Number(input.pending_fees) || 0);
  const scholarshipAmount = Math.max(0, Number(input.scholarship_amount) || 0);
  const hasAssistance = Boolean(input.financial_assistance_available);

  const netFeeGap = Math.max(0, annualFees - scholarshipAmount);

  let incomePressure = 0;
  if (annualIncome <= 0) {
    incomePressure = netFeeGap > 0 || pendingFees > 0 ? 45 : 25;
  } else {
    incomePressure = Math.min(45, (netFeeGap / annualIncome) * 90);
  }

  const pendingPressure =
    annualFees > 0
      ? Math.min(35, (pendingFees / annualFees) * 50)
      : pendingFees > 0
      ? 20
      : 0;

  const incomeTier =
    annualIncome < 100000
      ? 15
      : annualIncome < 250000
      ? 10
      : annualIncome < 500000
      ? 5
      : 0;

  const assistanceAdj = hasAssistance ? -10 : 5;
  const financialScore = Number(
    clamp(incomePressure + pendingPressure + incomeTier + assistanceAdj).toFixed(1)
  );

  const finReasons: string[] = [];
  const positives: string[] = [];
  if (annualIncome < 250000) {
    finReasons.push(
      `Annual family income (₹${annualIncome.toLocaleString('en-IN')}) places high sensitivity on educational expenses.`
    );
  } else {
    positives.push('Family income provides moderate buffer against routine educational costs.');
  }
  if (pendingFees > 0) {
    finReasons.push(
      `Pending college fees of ₹${pendingFees.toLocaleString('en-IN')} create immediate financial pressure.`
    );
  } else {
    positives.push('No pending college fees reported.');
  }
  if (scholarshipAmount > 0) {
    positives.push(
      `Existing scholarship/aid of ₹${scholarshipAmount.toLocaleString('en-IN')} reduces net fee burden.`
    );
  } else if (netFeeGap > 25000) {
    finReasons.push('No active scholarship offsetting annual college fees.');
  }
  if (hasAssistance) {
    positives.push('Access to external financial assistance is available.');
  } else {
    finReasons.push('No external financial assistance currently available.');
  }

  // Academic
  const pct = clamp(Number(input.academic_percentage) || 0, 0, 100);
  const backlogs = Math.max(0, Math.round(Number(input.backlogs) || 0));
  const studyHours = clamp(Number(input.daily_study_hours) || 0, 0, 16);
  const hasResources = Boolean(input.learning_resources_available);

  const pctComp = Math.min(45, Math.max(0, (85 - pct) * 0.75));
  const backlogComp = Math.min(35, backlogs * 10);
  const studyComp = Math.max(0, (4 - studyHours) * 5);
  const resAdj = hasResources ? -5 : 10;
  const academicScore = Number(clamp(pctComp + backlogComp + studyComp + resAdj).toFixed(1));

  const acadReasons: string[] = [];
  if (pct < 60) {
    acadReasons.push(`Academic percentage (${pct.toFixed(1)}%) is below the 60% comfort threshold.`);
  } else if (pct >= 75) {
    positives.push(`Strong academic performance (${pct.toFixed(1)}%).`);
  }
  if (backlogs > 0) {
    acadReasons.push(`${backlogs} active backlog(s) require targeted remediation.`);
  } else {
    positives.push('Zero active academic backlogs.');
  }
  if (studyHours < 2) {
    acadReasons.push(`Daily self-study (${studyHours.toFixed(1)} hrs) is below recommended 2+ hours.`);
  } else if (studyHours >= 3) {
    positives.push(`Consistent daily study routine (${studyHours.toFixed(1)} hrs/day).`);
  }
  if (!hasResources) {
    acadReasons.push('Limited access to textbooks, notes, or learning materials.');
  } else {
    positives.push('Adequate access to learning resources.');
  }

  // Attendance
  const attendance = clamp(Number(input.attendance_percentage) || 0, 0, 100);
  const attRaw =
    attendance >= 75 ? (100 - attendance) * 1.2 : 30 + (75 - attendance) * 1.4;
  const attendanceScore = Number(clamp(attRaw).toFixed(1));

  const attReasons: string[] = [];
  if (attendance < 65) {
    attReasons.push(
      `Attendance (${attendance.toFixed(1)}%) is critically below the 75% institutional requirement.`
    );
  } else if (attendance < 75) {
    attReasons.push(
      `Attendance (${attendance.toFixed(1)}%) is below the 75% threshold, risking exam eligibility.`
    );
  } else {
    positives.push(`Attendance (${attendance.toFixed(1)}%) meets the 75% institutional requirement.`);
  }

  // Environment
  let envRaw = 0;
  const envReasons: string[] = [];
  if (!input.internet_available) {
    envRaw += 25;
    envReasons.push('Lack of reliable internet restricts online coursework and scholarship applications.');
  } else {
    positives.push('Reliable internet access available.');
  }
  if (!input.laptop_available) {
    envRaw += 25;
    envReasons.push('No personal laptop/computer for assignments and technical practice.');
  } else {
    positives.push('Personal computing device available.');
  }
  const travel = Math.max(0, Number(input.travel_time_minutes) || 0);
  if (travel > 60) {
    envRaw += 20;
    envReasons.push(`Long daily commute (${travel} mins one-way) reduces study time.`);
  } else if (travel > 30) {
    envRaw += 10;
    envReasons.push(`Moderate commute time (${travel} mins one-way).`);
  } else {
    positives.push('Manageable commute time to college.');
  }
  if (input.family_responsibilities === 'high') {
    envRaw += 20;
    envReasons.push('High family responsibilities compete with academic focus.');
  } else if (input.family_responsibilities === 'moderate') {
    envRaw += 10;
  } else {
    positives.push('Low competing family responsibilities.');
  }
  if (!input.academic_guidance_available) {
    envRaw += 15;
    envReasons.push('No regular academic mentorship or faculty guidance.');
  } else {
    positives.push('Academic guidance/mentorship is accessible.');
  }
  const environmentScore = Number(clamp(envRaw).toFixed(1));

  const overall = Number(
    clamp(
      financialScore * WEIGHTS.financial +
        academicScore * WEIGHTS.academic +
        attendanceScore * WEIGHTS.attendance +
        environmentScore * WEIGHTS.environment
    ).toFixed(1)
  );

  const recommendations: string[] = [];
  if (financialScore >= 50) {
    recommendations.push('Apply for state and central scholarships to reduce net fee gap.');
  }
  if (academicScore >= 50) {
    recommendations.push('Join peer-tutoring or faculty office hours to clear backlogs and boost grades.');
  }
  if (attendanceScore >= 40) {
    recommendations.push('Create a weekly attendance recovery plan to stay above 75%.');
  }
  if (environmentScore >= 40) {
    recommendations.push('Utilize college library, campus Wi-Fi, and computer labs for study.');
  }
  if (recommendations.length === 0) {
    recommendations.push('Maintain current academic momentum and explore merit-based scholarships.');
  }

  return {
    overall_score: overall,
    priority_level: classifyPriority(overall),
    category_scores: {
      financial: financialScore,
      academic: academicScore,
      attendance: attendanceScore,
      environment: environmentScore,
    },
    net_fee_gap: netFeeGap,
    reasons: {
      financial: finReasons,
      academic: acadReasons,
      attendance: attReasons,
      environment: envReasons,
    },
    positives,
    recommendations,
    timestamp: new Date().toISOString(),
  };
}

export function matchScholarships(
  input: StudentAssessmentInput,
  scholarships: Scholarship[]
): ScholarshipMatch[] {
  return scholarships.map((s) => {
    const stateOk = s.state === 'All India' || s.state.toLowerCase() === input.state.toLowerCase();
    const incomeOk = input.annual_income <= s.max_income;
    const pctOk = input.academic_percentage >= s.min_percentage;

    if (stateOk && incomeOk && pctOk) {
      return {
        scholarship: s,
        status: 'Potentially eligible',
        explanation: `Matches your state (${input.state}), family income (≤ ₹${s.max_income.toLocaleString('en-IN')}), and academic percentage (${input.academic_percentage}% ≥ ${s.min_percentage}%).`,
      };
    }

    if (!stateOk) {
      return {
        scholarship: s,
        status: 'Criteria not currently met',
        explanation: `Restricted to ${s.state} residents (your profile lists ${input.state}).`,
      };
    }

    if (!incomeOk) {
      return {
        scholarship: s,
        status: 'Criteria not currently met',
        explanation: `Family income ₹${input.annual_income.toLocaleString('en-IN')} exceeds the ₹${s.max_income.toLocaleString('en-IN')} ceiling.`,
      };
    }

    return {
      scholarship: s,
      status: 'Additional information required',
      explanation: `Academic percentage (${input.academic_percentage}%) is slightly below ${s.min_percentage}%; check category/renewal relaxations.`,
    };
  });
}
