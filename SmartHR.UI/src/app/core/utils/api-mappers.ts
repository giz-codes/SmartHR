import { Employee } from '../models/employee.model';
import { LeaveRequest, LeaveStatus, LeaveType } from '../models/leave-request.model';
import {
  EmployeeCard,
  LeaveRequestItem,
  LeaveStatusLabel,
  LeaveTypeLabel,
  PerformanceEmployee,
  PerformanceStatus,
  TopPerformer,
} from '../models/ui-view.models';

const DAY_MS = 1000 * 60 * 60 * 24;

export function avatarSeedOf(name: string): string {
  return name.replace(/\s+/g, '') || 'SmartHR';
}

export function mapEmployeeToCard(
  employee: Employee,
  churnRiskPercent: number | null,
  onLeave: boolean
): EmployeeCard {
  return {
    id: employee.id,
    firstName: employee.firstName,
    lastName: employee.lastName,
    title: employee.position,
    department: employee.departmentName,
    email: employee.email,
    status: !employee.isActive ? 'Inactive' : onLeave ? 'Leave' : 'Active',
    avatarSeed: avatarSeedOf(`${employee.firstName}${employee.lastName}`),
    performance: Number(Number(employee.performanceScore ?? 0).toFixed(1)),
    churnRiskPercent,
  };
}

/** Bugün onaylı izinde olan çalışanların kimlikleri. */
export function employeesOnLeaveToday(requests: LeaveRequest[], today = new Date()): Set<string> {
  const day = startOfDay(today).getTime();
  return new Set(
    requests
      .filter((request) => mapLeaveStatus(request.status) === 'Approved')
      .filter((request) => {
        const start = startOfDay(new Date(request.startDate)).getTime();
        const end = startOfDay(new Date(request.endDate)).getTime();
        return start <= day && day <= end;
      })
      .map((request) => request.employeeId)
  );
}

export function mapLeaveRequestToItem(
  request: LeaveRequest,
  departmentByEmployee: Map<string, string>
): LeaveRequestItem {
  const start = new Date(request.startDate);
  const end = new Date(request.endDate);
  const days = Math.max(
    1,
    Math.round((startOfDay(end).getTime() - startOfDay(start).getTime()) / DAY_MS) + 1
  );

  return {
    id: request.id,
    employeeName: request.employeeName,
    department: departmentByEmployee.get(request.employeeId) ?? '—',
    avatarSeed: avatarSeedOf(request.employeeName),
    leaveType: mapLeaveType(request.leaveType),
    startDate: formatShortDate(start),
    endDate: formatShortDate(end),
    startDateIso: toIsoDate(start),
    endDateIso: toIsoDate(end),
    days,
    status: mapLeaveStatus(request.status),
  };
}

export function mapEmployeeToPerformance(employee: Employee): PerformanceEmployee {
  const score = Math.min(10, Math.max(0, Number(employee.performanceScore ?? 0)));
  const name = `${employee.firstName} ${employee.lastName}`;

  return {
    id: employee.id,
    name,
    title: employee.position,
    department: employee.departmentName,
    score: Number(score.toFixed(1)),
    hireDate: formatLongDate(new Date(employee.hireDate)),
    status: scoreToStatus(score),
    avatarSeed: avatarSeedOf(name),
  };
}

export function buildTopPerformers(employees: PerformanceEmployee[]): TopPerformer[] {
  return [...employees]
    .sort((a, b) => b.score - a.score)
    .slice(0, 3)
    .map((employee, index) => ({
      rank: index + 1,
      name: employee.name,
      title: employee.title,
      department: employee.department,
      score: employee.score,
      avatarSeed: employee.avatarSeed,
    }));
}

export function mapLeaveType(type: LeaveType): LeaveTypeLabel {
  const map: Record<string, LeaveTypeLabel> = {
    '1': 'Annual',
    '2': 'Sick',
    '3': 'Unpaid',
    '4': 'Maternity',
    '5': 'Paternity',
    '6': 'Other',
  };
  const value = String(type);
  if (map[value]) {
    return map[value];
  }
  return (['Annual', 'Sick', 'Unpaid', 'Maternity', 'Paternity', 'Other'] as const).includes(
    value as LeaveTypeLabel
  )
    ? (value as LeaveTypeLabel)
    : 'Other';
}

export function mapLeaveStatus(status: LeaveStatus): LeaveStatusLabel {
  const map: Record<string, LeaveStatusLabel> = {
    '1': 'Pending',
    '2': 'Approved',
    '3': 'Rejected',
    '4': 'Cancelled',
  };
  const value = String(status);
  if (map[value]) {
    return map[value];
  }
  return (['Pending', 'Approved', 'Rejected', 'Cancelled'] as const).includes(
    value as LeaveStatusLabel
  )
    ? (value as LeaveStatusLabel)
    : 'Pending';
}

function scoreToStatus(score: number): PerformanceStatus {
  if (score >= 9) return 'Top Performer';
  if (score >= 6) return 'On Track';
  return 'Needs Improvement';
}

function startOfDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

function formatShortDate(date: Date): string {
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleDateString('tr-TR', { day: '2-digit', month: 'short' });
}

function formatLongDate(date: Date): string {
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleDateString('tr-TR', { day: '2-digit', month: 'short', year: 'numeric' });
}

function toIsoDate(date: Date): string {
  if (Number.isNaN(date.getTime())) return '';
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
}
