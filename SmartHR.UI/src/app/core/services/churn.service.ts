import { Injectable, inject } from '@angular/core';
import { Employee } from '../models/employee.model';
import { LeaveRequest } from '../models/leave-request.model';
import { ChurnProfile, ChurnRiskLevel, RiskFactor } from '../models/ui-view.models';
import { avatarSeedOf, mapLeaveStatus } from '../utils/api-mappers';
import { LanguageService } from './language.service';

/** Her faktörün alabileceği azami puan; toplam 100'dür. */
const MAX_POINTS = { performance: 40, salary: 25, leave: 20, tenure: 15 } as const;
const DAY_MS = 86_400_000;

/**
 * Kural tabanlı, açıklanabilir ayrılma riski skoru (0–100).
 * Skor, faktör puanlarının toplamıdır; ekrandaki faktörler skorla birebir aynı hesaptan gelir.
 */
@Injectable({ providedIn: 'root' })
export class ChurnService {
  private readonly language = inject(LanguageService);

  /** Pasif veya maaş/performans verisi eksik çalışanlar için skor üretilmez. */
  hasEnoughData(employee: Employee): boolean {
    return employee.isActive && Number(employee.salary) > 0 && Number(employee.performanceScore ?? 0) > 0;
  }

  analyze(employees: Employee[], leaves: LeaveRequest[]): ChurnProfile[] {
    const eligible = employees.filter((employee) => this.hasEnoughData(employee));
    const leaveDays = approvedLeaveDays(leaves);

    return eligible.map((employee) => {
      const peers = eligible.filter((e) => e.departmentId === employee.departmentId);
      const average = peers.reduce((sum, e) => sum + Number(e.salary), 0) / peers.length;
      return this.score(employee, average, peers.length > 1, leaveDays.get(employee.id) ?? 0);
    });
  }

  private score(employee: Employee, departmentAverage: number, hasPeers: boolean, leaveDays: number): ChurnProfile {
    const t = this.language;
    const performance = Number(employee.performanceScore);
    const salary = Number(employee.salary);
    const tenure = tenureInMonths(employee.hireDate);

    const performancePoints = Math.round(((10 - Math.min(10, performance)) / 9) * MAX_POINTS.performance);
    const leavePoints = Math.min(MAX_POINTS.leave, Math.round(leaveDays));
    const ratio = hasPeers ? salary / departmentAverage : 1;
    const salaryPoints = ratio < 1 ? Math.round(Math.min(1, (1 - ratio) / 0.3) * MAX_POINTS.salary) : 0;
    const tenurePoints = tenure < 6 ? 15 : tenure < 12 ? 12 : tenure < 24 ? 8 : tenure < 36 ? 4 : 0;

    const factors: RiskFactor[] = [
      factor(t.t('risk.performance'), t.format('risk.performanceDetail', performance.toFixed(1)), performancePoints, MAX_POINTS.performance),
      factor(
        t.t('risk.salary'),
        !hasPeers
          ? t.t('risk.salaryNoPeers')
          : ratio < 1
            ? t.format('risk.salaryBelow', Math.round((1 - ratio) * 100))
            : t.t('risk.salaryOk'),
        salaryPoints,
        MAX_POINTS.salary
      ),
      factor(t.t('risk.leave'), t.format('risk.leaveDetail', leaveDays), leavePoints, MAX_POINTS.leave),
      factor(t.t('risk.tenure'), t.format('risk.tenureDetail', tenure), tenurePoints, MAX_POINTS.tenure),
    ];

    const probability = factors.reduce((sum, f) => sum + f.points, 0);
    const name = `${employee.firstName} ${employee.lastName}`;
    return {
      employeeId: employee.id,
      name,
      departmentId: employee.departmentId,
      department: employee.departmentName,
      title: employee.position,
      avatarSeed: avatarSeedOf(name),
      performance,
      probability,
      level: levelOf(probability),
      factors,
    };
  }
}

function factor(label: string, detail: string, points: number, maxPoints: number): RiskFactor {
  const share = points / maxPoints;
  return { label, detail, points, maxPoints, severity: share >= 0.6 ? 'High' : share >= 0.3 ? 'Medium' : 'Low' };
}

export function levelOf(score: number): ChurnRiskLevel {
  if (score < 30) return 'Low';
  if (score < 60) return 'Medium';
  return 'High';
}

function approvedLeaveDays(leaves: LeaveRequest[]): Map<string, number> {
  const totals = new Map<string, number>();
  leaves
    .filter((leave) => mapLeaveStatus(leave.status) === 'Approved')
    .forEach((leave) => {
      const days = Math.max(0, Math.round((Date.parse(leave.endDate) - Date.parse(leave.startDate)) / DAY_MS) + 1);
      totals.set(leave.employeeId, (totals.get(leave.employeeId) ?? 0) + days);
    });
  return totals;
}

function tenureInMonths(hireDate: string): number {
  const hire = new Date(hireDate);
  const now = new Date();
  if (Number.isNaN(hire.getTime()) || hire > now) return 0;
  let months = (now.getFullYear() - hire.getFullYear()) * 12 + now.getMonth() - hire.getMonth();
  if (now.getDate() < hire.getDate()) months--;
  return Math.max(months, 0);
}
