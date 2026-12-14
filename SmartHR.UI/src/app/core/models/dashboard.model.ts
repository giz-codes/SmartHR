/** `GET /api/dashboard/department-summary` yanıtı: departman bazlı canlı özet. */
export interface DepartmentSummary {
  departmentId: string;
  departmentName: string;
  budget: number;
  activeEmployeeCount: number;
  averagePerformance: number | null;
  averageSalary: number;
  averageTenureMonths: number;
  pendingLeaveRequests: number;
  onLeaveToday: number;
  approvedLeaveDaysThisYear: number;
}
