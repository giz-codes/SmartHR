import { DepartmentSummary } from '../models/dashboard.model';
import { Employee } from '../models/employee.model';
import { LeaveRequest } from '../models/leave-request.model';

/**
 * Backend erişilemediğinde gösterilen örnek veri.
 * Canlı API ile aynı şekle sahiptir; böylece tüm sayfalar tek bir kod yolunu kullanır.
 */
const DEPARTMENTS = {
  software: { id: '11111111-1111-1111-1111-111111111111', name: 'Yazılım' },
  hr: { id: '22222222-2222-2222-2222-222222222222', name: 'İnsan Kaynakları' },
  finance: { id: '33333333-3333-3333-3333-333333333333', name: 'Finans' },
};

function employee(
  id: string,
  firstName: string,
  lastName: string,
  position: string,
  department: { id: string; name: string },
  salary: number,
  score: number,
  hireDate: string
): Employee {
  return {
    id,
    firstName,
    lastName,
    email: `${firstName}.${lastName}@smarthr.local`
      .toLowerCase()
      .replace(/ı/g, 'i')
      .replace(/ş/g, 's')
      .replace(/ç/g, 'c')
      .replace(/ğ/g, 'g')
      .replace(/ü/g, 'u')
      .replace(/ö/g, 'o'),
    phone: null,
    hireDate,
    salary,
    position,
    departmentId: department.id,
    departmentName: department.name,
    performanceScore: score,
    isActive: true,
  };
}

export const FALLBACK_DEPARTMENTS = [
  { id: DEPARTMENTS.software.id, name: DEPARTMENTS.software.name, budget: 0, isActive: true },
  { id: DEPARTMENTS.hr.id, name: DEPARTMENTS.hr.name, budget: 0, isActive: true },
  { id: DEPARTMENTS.finance.id, name: DEPARTMENTS.finance.name, budget: 0, isActive: true },
];

export const FALLBACK_EMPLOYEES: Employee[] = [
  employee('fallback-1', 'Ahmet', 'Yılmaz', 'Senior Backend Developer', DEPARTMENTS.software, 85000, 8.5, '2021-03-15'),
  employee('fallback-2', 'Elif', 'Demir', 'Frontend Developer', DEPARTMENTS.software, 72000, 8.0, '2022-06-01'),
  employee('fallback-3', 'Ayşe', 'Kaya', 'HR Specialist', DEPARTMENTS.hr, 68000, 9.0, '2020-09-10'),
  employee('fallback-4', 'Mehmet', 'Çelik', 'Finance Manager', DEPARTMENTS.finance, 95000, 8.8, '2019-01-20'),
  employee('fallback-5', 'Zeynep', 'Arslan', 'Junior Accountant', DEPARTMENTS.finance, 55000, 7.5, '2023-02-05'),
  employee('fallback-6', 'Selim', 'Can', 'Backend Developer', DEPARTMENTS.software, 52000, 6.2, '2025-10-01'),
];

function leave(
  id: string,
  emp: Employee,
  start: string,
  end: string,
  leaveType: number,
  status: number
): LeaveRequest {
  return {
    id,
    employeeId: emp.id,
    employeeName: `${emp.firstName} ${emp.lastName}`,
    startDate: start,
    endDate: end,
    leaveType,
    status,
    reason: null,
    isActive: true,
  };
}

export const FALLBACK_LEAVE_REQUESTS: LeaveRequest[] = [
  leave('fallback-leave-1', FALLBACK_EMPLOYEES[1], '2026-12-21', '2026-12-25', 1, 1),
  leave('fallback-leave-2', FALLBACK_EMPLOYEES[3], '2026-12-28', '2026-12-28', 6, 1),
  leave('fallback-leave-3', FALLBACK_EMPLOYEES[4], '2026-12-08', '2026-12-10', 2, 2),
  leave('fallback-leave-4', FALLBACK_EMPLOYEES[2], '2026-11-02', '2026-11-06', 1, 3),
];

/** Çevrimdışı modda departman özet tablosu, yedek veriden backend ile aynı kurallarla türetilir. */
export const FALLBACK_DEPARTMENT_SUMMARY: DepartmentSummary[] = summarize(new Date());

function summarize(now: Date): DepartmentSummary[] {
  const today = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
  const yearStart = Date.UTC(now.getFullYear(), 0, 1);
  const yearEnd = Date.UTC(now.getFullYear(), 11, 31);
  const DAY = 86_400_000;
  const dayOf = (iso: string) => Date.parse(iso.slice(0, 10));

  return FALLBACK_DEPARTMENTS.map((department) => {
    const members = FALLBACK_EMPLOYEES.filter((e) => e.isActive && e.departmentId === department.id);
    const ids = new Set(members.map((e) => e.id));
    const leaves = FALLBACK_LEAVE_REQUESTS.filter((l) => ids.has(l.employeeId));
    const approved = leaves.filter((l) => l.status === 2);
    const scored = members.filter((e) => Number(e.performanceScore ?? 0) > 0);
    const avg = (values: number[]) => (values.length ? values.reduce((a, b) => a + b, 0) / values.length : 0);
    const tenure = (hire: string) => {
      const h = new Date(hire);
      let m = (now.getFullYear() - h.getFullYear()) * 12 + now.getMonth() - h.getMonth();
      if (now.getDate() < h.getDate()) m--;
      return Math.max(m, 0);
    };

    return {
      departmentId: department.id,
      departmentName: department.name,
      budget: department.budget,
      activeEmployeeCount: members.length,
      averagePerformance: scored.length
        ? Math.round(avg(scored.map((e) => Number(e.performanceScore))) * 10) / 10
        : null,
      averageSalary: Math.round(avg(members.map((e) => e.salary))),
      averageTenureMonths: Math.round(avg(members.map((e) => tenure(e.hireDate)))),
      pendingLeaveRequests: leaves.filter((l) => l.status === 1).length,
      onLeaveToday: new Set(
        approved.filter((l) => dayOf(l.startDate) <= today && today <= dayOf(l.endDate)).map((l) => l.employeeId)
      ).size,
      approvedLeaveDaysThisYear: approved.reduce((sum, l) => {
        const from = Math.max(dayOf(l.startDate), yearStart);
        const to = Math.min(dayOf(l.endDate), yearEnd);
        return sum + (to < from ? 0 : Math.round((to - from) / DAY) + 1);
      }, 0),
    };
  }).sort((a, b) => b.activeEmployeeCount - a.activeEmployeeCount || a.departmentName.localeCompare(b.departmentName, 'tr'));
}
