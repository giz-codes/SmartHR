export type EmployeeStatus = 'Active' | 'Inactive' | 'Leave';

export interface EmployeeCard {
  id: string;
  firstName: string;
  lastName: string;
  title: string;
  department: string;
  email: string;
  status: EmployeeStatus;
  avatarSeed: string;
  performance: number;
  /** Yeterli veri yoksa null (risk skoru hesaplanamaz). */
  churnRiskPercent: number | null;
}

export type LeaveTypeLabel = 'Annual' | 'Sick' | 'Unpaid' | 'Maternity' | 'Paternity' | 'Other';
export type LeaveStatusLabel = 'Pending' | 'Approved' | 'Rejected' | 'Cancelled';

export interface LeaveRequestItem {
  id: string;
  employeeName: string;
  department: string;
  avatarSeed: string;
  leaveType: LeaveTypeLabel;
  startDate: string;
  endDate: string;
  startDateIso: string;
  endDateIso: string;
  days: number;
  status: LeaveStatusLabel;
}

export type PerformanceStatus = 'Top Performer' | 'On Track' | 'Needs Improvement';

export interface PerformanceEmployee {
  id: string;
  name: string;
  title: string;
  department: string;
  score: number;
  hireDate: string;
  status: PerformanceStatus;
  avatarSeed: string;
}

export interface TopPerformer {
  rank: number;
  name: string;
  title: string;
  department: string;
  score: number;
  avatarSeed: string;
}

export type ChurnRiskLevel = 'High' | 'Medium' | 'Low';

export interface RiskFactor {
  label: string;
  detail: string;
  severity: ChurnRiskLevel;
  points: number;
  maxPoints: number;
}

/** Bir çalışanın kural tabanlı ayrılma riski özeti (probability = faktör puanları toplamı, 0–100). */
export interface ChurnProfile {
  employeeId: string;
  name: string;
  departmentId: string;
  department: string;
  title: string;
  avatarSeed: string;
  performance: number;
  probability: number;
  level: ChurnRiskLevel;
  factors: RiskFactor[];
}
