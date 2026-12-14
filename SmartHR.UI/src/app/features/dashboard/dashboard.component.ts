import { NgClass } from '@angular/common';
import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { ChartConfiguration, ChartData } from 'chart.js';
import { BaseChartDirective } from 'ng2-charts';
import { forkJoin } from 'rxjs';
import { TranslatePipe } from '../../core/i18n/translate.pipe';
import { Employee } from '../../core/models/employee.model';
import { LeaveRequest } from '../../core/models/leave-request.model';
import { ChurnProfile, ChurnRiskLevel } from '../../core/models/ui-view.models';
import { DepartmentSummary } from '../../core/models/dashboard.model';
import { ApiConnectionService } from '../../core/services/api-connection.service';
import { ChurnService, levelOf } from '../../core/services/churn.service';
import { HrDataService } from '../../core/services/hr-data.service';
import { LanguageService } from '../../core/services/language.service';
import { employeesOnLeaveToday } from '../../core/utils/api-mappers';
import { IconComponent, IconName } from '../../shared/icon/icon.component';

interface KpiCard {
  label: string;
  value: string;
  hint: string;
  accent: 'violet' | 'emerald' | 'blue' | 'danger';
  icon: IconName;
}

interface DepartmentLegendItem {
  label: string;
  count: number;
  percent: number;
  color: string;
}

/** Departman özet satırı: canlı backend özeti + aynı ChurnService hesabından gelen risk göstergeleri. */
export interface DepartmentSummaryRow extends DepartmentSummary {
  averageRisk: number | null;
  highRiskCount: number;
  scoredCount: number;
}

export const CHART_PALETTE = ['#8B5CF6', '#3B82F6', '#14B8A6', '#F59E0B', '#EC4899', '#EF4444'];

function sparkPath(points: [number, number][]): { line: string; area: string } {
  // Noktaları yumuşak bir eğriyle birleştirir (orta noktalar üzerinden kuadratik geçiş).
  let line = `M${points[0][0]},${points[0][1]}`;
  for (let i = 1; i < points.length - 1; i++) {
    const [x, y] = points[i];
    const [nx, ny] = points[i + 1];
    line += ` Q${x},${y} ${(x + nx) / 2},${(y + ny) / 2}`;
  }
  const last = points[points.length - 1];
  line += ` T${last[0]},${last[1]}`;
  return { line, area: `${line} L${last[0]},40 L${points[0][0]},40 Z` };
}

const SPARKLINES: Record<KpiCard['accent'], { line: string; area: string; color: string; from: string }> = {
  violet: { ...sparkPath([[2, 34], [16, 28], [28, 31], [42, 20], [56, 24], [70, 13], [84, 16], [98, 5]]), color: '#A78BFA', from: '#6366F1' },
  emerald: { ...sparkPath([[2, 35], [16, 31], [30, 33], [44, 24], [58, 26], [72, 15], [86, 12], [98, 6]]), color: '#34D399', from: '#14B8A6' },
  blue: { ...sparkPath([[2, 33], [16, 30], [30, 26], [44, 28], [58, 19], [72, 21], [86, 11], [98, 7]]), color: '#60A5FA', from: '#3B82F6' },
  danger: { ...sparkPath([[2, 35], [16, 29], [30, 32], [44, 23], [58, 27], [72, 16], [86, 18], [98, 6]]), color: '#FB7185', from: '#EF4444' },
};

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [NgClass, BaseChartDirective, TranslatePipe, IconComponent],
  templateUrl: './dashboard.component.html',
})
export class DashboardComponent implements OnInit {
  private readonly hrData = inject(HrDataService);
  private readonly churnService = inject(ChurnService);
  private readonly languageService = inject(LanguageService);
  private readonly apiConnection = inject(ApiConnectionService);

  readonly loading = signal(true);
  private readonly departmentSummary = signal<DepartmentSummary[]>([]);
  readonly summaryIsLive = computed(() => !this.apiConnection.isOffline());
  private readonly employees = signal<Employee[]>([]);
  private readonly leaveRequests = signal<LeaveRequest[]>([]);
  readonly profiles = computed<ChurnProfile[]>(() =>
    this.churnService.analyze(this.employees(), this.leaveRequests())
  );

  private readonly activeEmployees = computed(() => this.employees().filter((e) => e.isActive));

  readonly kpis = computed<KpiCard[]>(() => {
    const t = (key: string) => this.languageService.t(key);
    const active = this.activeEmployees();
    const scored = active.filter((e) => Number(e.performanceScore ?? 0) > 0);
    const avg =
      scored.length === 0
        ? 0
        : scored.reduce((sum, e) => sum + Number(e.performanceScore), 0) / scored.length;
    const onLeave = employeesOnLeaveToday(this.leaveRequests()).size;
    const highRisk = this.profiles().filter((p) => p.level === 'High').length;
    const unit = t('common.employeeUnit');

    return [
      {
        label: t('dashboard.totalEmployees'),
        value: String(active.length),
        hint: t('dashboard.totalEmployeesHint'),
        accent: 'violet',
        icon: 'users',
      },
      {
        label: t('dashboard.activeLeaves'),
        value: String(onLeave),
        hint: t('dashboard.activeLeavesHint'),
        accent: 'emerald',
        icon: 'calendar',
      },
      {
        label: t('dashboard.avgPerformance'),
        value: `${avg.toFixed(1)}/10`,
        hint: t('dashboard.avgPerformanceHint'),
        accent: 'blue',
        icon: 'star',
      },
      {
        label: t('dashboard.highChurn'),
        value: `${highRisk} ${unit}`,
        hint: t('dashboard.highChurnHint'),
        accent: 'danger',
        icon: 'shield',
      },
    ];
  });

  readonly departmentChartData = computed<ChartData<'doughnut'>>(() => {
    const counts = new Map<string, number>();
    this.activeEmployees().forEach((e) =>
      counts.set(e.departmentName, (counts.get(e.departmentName) ?? 0) + 1)
    );
    const labels = [...counts.keys()];
    return {
      labels,
      datasets: [
        {
          data: labels.map((label) => counts.get(label) ?? 0),
          backgroundColor: labels.map((_, i) => CHART_PALETTE[i % CHART_PALETTE.length]),
          borderWidth: 3,
          borderColor: '#141832',
          hoverOffset: 6,
        },
      ],
    };
  });

  readonly departmentChartOptions: ChartConfiguration<'doughnut'>['options'] = {
    responsive: true,
    maintainAspectRatio: false,
    cutout: '70%',
    plugins: {
      legend: { display: false },
    },
  };

  readonly totalActive = computed(() => this.activeEmployees().length);

  /** Grafiğin sağındaki özel lejant (renk, sayı, yüzde). */
  readonly departmentLegend = computed<DepartmentLegendItem[]>(() => {
    const data = this.departmentChartData();
    const values = (data.datasets[0]?.data ?? []) as number[];
    const total = values.reduce((sum, v) => sum + v, 0) || 1;
    return (data.labels as string[]).map((label, i) => ({
      label,
      count: values[i],
      percent: Math.round((values[i] / total) * 100),
      color: CHART_PALETTE[i % CHART_PALETTE.length],
    }));
  });

  /** Departman özet tablosu satırları. */
  readonly summaryRows = computed<DepartmentSummaryRow[]>(() => {
    const profiles = this.profiles();
    return this.departmentSummary().map((summary) => {
      const scored = profiles.filter((p) => p.departmentId === summary.departmentId);
      const averageRisk = scored.length
        ? Math.round(scored.reduce((sum, p) => sum + p.probability, 0) / scored.length)
        : null;
      return {
        ...summary,
        averageRisk,
        highRiskCount: scored.filter((p) => p.level === 'High').length,
        scoredCount: scored.length,
      };
    });
  });

  readonly summaryTotals = computed(() => {
    const rows = this.summaryRows();
    const profiles = this.profiles();
    const employees = rows.reduce((sum, r) => sum + r.activeEmployeeCount, 0);
    const weighted = rows.filter((r) => r.averagePerformance !== null);
    const weightCount = weighted.reduce((sum, r) => sum + r.activeEmployeeCount, 0);
    return {
      employees,
      averagePerformance: weightCount
        ? weighted.reduce((sum, r) => sum + (r.averagePerformance ?? 0) * r.activeEmployeeCount, 0) / weightCount
        : null,
      averageTenure: employees
        ? Math.round(rows.reduce((sum, r) => sum + r.averageTenureMonths * r.activeEmployeeCount, 0) / employees)
        : 0,
      pending: rows.reduce((sum, r) => sum + r.pendingLeaveRequests, 0),
      onLeave: rows.reduce((sum, r) => sum + r.onLeaveToday, 0),
      averageRisk: profiles.length
        ? Math.round(profiles.reduce((sum, p) => sum + p.probability, 0) / profiles.length)
        : null,
      highRisk: profiles.filter((p) => p.level === 'High').length,
    };
  });

  /** En yüksek riskli çalışan. */
  readonly focus = computed(() =>
    [...this.profiles()].sort((a, b) => b.probability - a.probability)[0] ?? null
  );

  readonly churnGaugeData = computed<ChartData<'doughnut'>>(() => {
    const probability = this.focus()?.probability ?? 0;
    return {
      labels: [this.languageService.t('dashboard.risk'), this.languageService.t('dashboard.remaining')],
      datasets: [
        {
          data: [probability, 100 - probability],
          backgroundColor: [this.levelColor(this.focus()?.level ?? 'Low'), 'rgba(99, 102, 241, 0.15)'],
          borderWidth: 0,
          circumference: 180,
          rotation: 270,
        },
      ],
    };
  });

  readonly churnGaugeOptions: ChartConfiguration<'doughnut'>['options'] = {
    responsive: true,
    maintainAspectRatio: false,
    cutout: '75%',
    plugins: { legend: { display: false }, tooltip: { enabled: false } },
  };

  ngOnInit(): void {
    forkJoin({
      employees: this.hrData.employees(),
      leaves: this.hrData.leaveRequests(),
      summary: this.hrData.departmentSummary(),
    }).subscribe(({ employees, leaves, summary }) => {
      this.employees.set(employees);
      this.leaveRequests.set(leaves);
      this.departmentSummary.set(summary);
      this.loading.set(false);
    });
  }

  levelLabel(level: ChurnRiskLevel): string {
    this.languageService.language();
    return this.languageService.t(`risk.level.${level}`);
  }

  levelClass(level: ChurnRiskLevel): string {
    switch (level) {
      case 'High':
        return 'bg-danger/15 text-danger';
      case 'Medium':
        return 'bg-amber-500/15 text-amber-500';
      case 'Low':
        return 'bg-emerald-500/15 text-emerald-500';
    }
  }

  departmentColor(name: string): string {
    return this.departmentLegend().find((item) => item.label === name)?.color ?? '#6366F1';
  }

  /** Özet kartlarının sağ altındaki dekoratif, yukarı yönlü mini çizgi (veri taşımaz). */
  sparkline(accent: KpiCard['accent']): { line: string; area: string; color: string; from: string } {
    return SPARKLINES[accent];
  }

  kpiIconClass(accent: KpiCard['accent']): string {
    switch (accent) {
      case 'violet':
        return 'from-brand to-brand-violet shadow-brand/40';
      case 'emerald':
        return 'from-emerald-500 to-teal-500 shadow-emerald-500/30';
      case 'blue':
        return 'from-blue-500 to-indigo-500 shadow-blue-500/30';
      case 'danger':
        return 'from-rose-500 to-red-600 shadow-red-500/40';
    }
  }

  riskLevelOf(score: number): ChurnRiskLevel {
    return levelOf(score);
  }

  performanceBarClass(score: number): string {
    return score >= 9 ? 'bg-emerald-400' : score >= 6 ? 'bg-brand' : 'bg-danger';
  }

  formatCurrency(value: number): string {
    return new Intl.NumberFormat('tr-TR', { style: 'currency', currency: 'TRY', maximumFractionDigits: 0 }).format(value);
  }

  format(key: string, ...args: (string | number)[]): string {
    return this.languageService.format(key, ...args);
  }

  levelTextClass(level: ChurnRiskLevel): string {
    return level === 'High' ? 'text-danger' : level === 'Medium' ? 'text-amber-500' : 'text-emerald-500';
  }

  private levelColor(level: ChurnRiskLevel): string {
    return level === 'High' ? '#EF4444' : level === 'Medium' ? '#F59E0B' : '#10B981';
  }
}
