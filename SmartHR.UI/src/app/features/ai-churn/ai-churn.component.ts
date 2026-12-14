import { NgClass } from '@angular/common';
import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { ChartConfiguration, ChartData } from 'chart.js';
import { BaseChartDirective } from 'ng2-charts';
import { TranslatePipe } from '../../core/i18n/translate.pipe';
import { forkJoin } from 'rxjs';
import { Employee } from '../../core/models/employee.model';
import { LeaveRequest } from '../../core/models/leave-request.model';
import { ChurnProfile, ChurnRiskLevel } from '../../core/models/ui-view.models';
import { ChurnService } from '../../core/services/churn.service';
import { HrDataService } from '../../core/services/hr-data.service';
import { LanguageService } from '../../core/services/language.service';
import { SearchContextService } from '../../core/services/search-context.service';
import { IconComponent, IconName } from '../../shared/icon/icon.component';

type KpiTone = 'high' | 'medium' | 'positive';

interface ChurnKpi {
  icon: IconName;
  label: string;
  value: string;
  hint: string;
  tone: KpiTone;
}

const PALETTE = ['#6366F1', '#10B981', '#F59E0B', '#06B6D4', '#A855F7', '#EF4444'];

@Component({
  selector: 'app-ai-churn',
  standalone: true,
  imports: [NgClass, BaseChartDirective, TranslatePipe, IconComponent],
  templateUrl: './ai-churn.component.html',
})
export class AiChurnComponent implements OnInit {
  private readonly hrData = inject(HrDataService);
  private readonly churnService = inject(ChurnService);
  private readonly languageService = inject(LanguageService);
  private readonly searchContext = inject(SearchContextService);
  private readonly router = inject(Router);

  readonly loading = signal(true);
  private readonly employees = signal<Employee[]>([]);
  private readonly leaveRequests = signal<LeaveRequest[]>([]);
  readonly profiles = computed<ChurnProfile[]>(() =>
    this.churnService.analyze(this.employees(), this.leaveRequests())
  );

  /** Riske göre azalan sıralı tablo. */
  readonly rows = computed(() => [...this.profiles()].sort((a, b) => b.probability - a.probability));

  readonly kpis = computed<ChurnKpi[]>(() => {
    const t = (key: string) => this.languageService.t(key);
    const list = this.profiles();
    const unit = t('common.employeeUnit');
    const average = list.length ? list.reduce((sum, p) => sum + p.probability, 0) / list.length : 0;

    return [
      {
        icon: 'alert',
        label: t('churn.highRisk'),
        value: `${list.filter((p) => p.level === 'High').length} ${unit}`,
        hint: t('churn.highRiskHint'),
        tone: 'high',
      },
      {
        icon: 'activity',
        label: t('churn.mediumRisk'),
        value: `${list.filter((p) => p.level === 'Medium').length} ${unit}`,
        hint: t('churn.mediumRiskHint'),
        tone: 'medium',
      },
      {
        icon: 'trending-up',
        label: t('churn.avgRate'),
        value: `%${average.toFixed(1)}`,
        hint: t('churn.source'),
        tone: 'positive',
      },
    ];
  });

  readonly focus = computed(() => this.rows()[0] ?? null);

  readonly departmentChartData = computed<ChartData<'bar'>>(() => {
    const byDepartment = new Map<string, number[]>();
    this.profiles().forEach((p) =>
      byDepartment.set(p.department, [...(byDepartment.get(p.department) ?? []), p.probability])
    );
    const labels = [...byDepartment.keys()];
    return {
      labels,
      datasets: [
        {
          label: this.languageService.t('churn.avgRiskLabel'),
          data: labels.map((label) => {
            const values = byDepartment.get(label) ?? [];
            return Math.round(values.reduce((sum, v) => sum + v, 0) / values.length);
          }),
          backgroundColor: labels.map((_, i) => PALETTE[i % PALETTE.length]),
          borderRadius: 10,
          maxBarThickness: 48,
        },
      ],
    };
  });

  readonly departmentChartOptions: ChartConfiguration<'bar'>['options'] = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        callbacks: {
          label: (ctx) => `${this.languageService.t('churn.riskWord')}: %${ctx.parsed.y}`,
        },
      },
    },
    scales: {
      x: { ticks: { color: '#94A3B8' }, grid: { display: false } },
      y: {
        beginAtZero: true,
        max: 100,
        ticks: { color: '#94A3B8', callback: (value) => `%${value}` },
        grid: { color: 'rgba(148, 163, 184, 0.15)' },
      },
    },
  };

  ngOnInit(): void {
    forkJoin({ employees: this.hrData.employees(), leaves: this.hrData.leaveRequests() }).subscribe(
      ({ employees, leaves }) => {
        this.employees.set(employees);
        this.leaveRequests.set(leaves);
        this.loading.set(false);
      }
    );
  }

  avatarUrl(seed: string): string {
    return `https://api.dicebear.com/9.x/avataaars/svg?seed=${encodeURIComponent(seed)}`;
  }

  levelLabel(level: ChurnRiskLevel): string {
    this.languageService.language();
    return this.languageService.t(`risk.level.${level}`);
  }

  riskBadgeClass(level: ChurnRiskLevel): string {
    switch (level) {
      case 'High':
        return 'bg-danger/15 text-danger';
      case 'Medium':
        return 'bg-amber-500/15 text-amber-500';
      case 'Low':
        return 'bg-emerald-500/15 text-emerald-500';
    }
  }

  progressBarClass(level: ChurnRiskLevel): string {
    return level === 'High' ? 'bg-danger' : level === 'Medium' ? 'bg-amber-500' : 'bg-emerald-500';
  }

  kpiCardClass(tone: KpiTone): string {
    switch (tone) {
      case 'high':
        return 'border-danger/40 bg-danger/10 dark:bg-danger/15';
      case 'medium':
        return 'border-amber-500/40 bg-amber-500/10 dark:bg-amber-500/15';
      case 'positive':
        return 'border-emerald-500/40 bg-emerald-500/10 dark:bg-emerald-500/15';
    }
  }

  kpiIconClass(tone: KpiTone): string {
    switch (tone) {
      case 'high':
        return 'bg-danger/15 text-danger';
      case 'medium':
        return 'bg-amber-500/15 text-amber-500';
      case 'positive':
        return 'bg-emerald-500/15 text-emerald-500';
    }
  }

  /** Çalışanı Çalışanlar sayfasında açar. */
  inspect(profile: ChurnProfile): void {
    this.searchContext.setEmployeeQuery(profile.name);
    void this.router.navigateByUrl('/employees');
  }
}
