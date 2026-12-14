import { NgClass } from '@angular/common';
import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { ChartConfiguration, ChartData } from 'chart.js';
import { BaseChartDirective } from 'ng2-charts';
import { TranslatePipe } from '../../core/i18n/translate.pipe';
import { PerformanceEmployee, PerformanceStatus } from '../../core/models/ui-view.models';
import { LanguageService } from '../../core/services/language.service';
import { PerformanceService } from '../../core/services/performance.service';
import { buildTopPerformers } from '../../core/utils/api-mappers';
import { IconComponent, IconName } from '../../shared/icon/icon.component';

type KpiTone = 'brand' | 'positive' | 'danger';

interface PerformanceKpi {
  icon: IconName;
  label: string;
  value: string;
  hint: string;
  tone: KpiTone;
}

const COLORS = { top: '#10B981', mid: '#6366F1', low: '#EF4444' };

@Component({
  selector: 'app-performance',
  standalone: true,
  imports: [NgClass, BaseChartDirective, TranslatePipe, IconComponent],
  templateUrl: './performance.component.html',
})
export class PerformanceComponent implements OnInit {
  private readonly performanceService = inject(PerformanceService);
  private readonly languageService = inject(LanguageService);

  readonly loading = signal(true);
  readonly employees = signal<PerformanceEmployee[]>([]);

  readonly topPerformers = computed(() => buildTopPerformers(this.employees()));

  private readonly stats = computed(() => {
    const list = this.employees();
    const avg = list.length === 0 ? 0 : list.reduce((sum, item) => sum + item.score, 0) / list.length;
    return {
      avg,
      top: list.filter((item) => item.score >= 9).length,
      mid: list.filter((item) => item.score >= 6 && item.score < 9).length,
      low: list.filter((item) => item.score < 6).length,
    };
  });

  readonly kpis = computed<PerformanceKpi[]>(() => {
    const t = (key: string) => this.languageService.t(key);
    const stats = this.stats();
    return [
      {
        icon: 'target',
        label: t('perf.avg'),
        value: `${stats.avg.toFixed(1)} / 10`,
        hint: t('perf.periodHint'),
        tone: 'brand',
      },
      {
        icon: 'star',
        label: t('perf.topCount'),
        value: `${stats.top} ${t('common.employeeUnit')}`,
        hint: t('perf.scoreHint'),
        tone: 'positive',
      },
      {
        icon: 'trending-down',
        label: t('perf.lowAlert'),
        value: `${stats.low} ${t('common.employeeUnit')}`,
        hint: t('perf.underReview'),
        tone: 'danger',
      },
    ];
  });

  readonly scoreChartData = computed<ChartData<'bar'>>(() => {
    const list = this.employees();
    return {
      labels: list.map((item) => item.name.split(' ')[0]),
      datasets: [
        {
          label: this.languageService.t('perf.scoreShort'),
          data: list.map((item) => item.score),
          backgroundColor: list.map((item) =>
            item.score >= 9 ? COLORS.top : item.score >= 6 ? COLORS.mid : COLORS.low
          ),
          borderRadius: 8,
          maxBarThickness: 42,
        },
      ],
    };
  });

  readonly scoreChartOptions: ChartConfiguration<'bar'>['options'] = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        callbacks: {
          label: (context) => `${this.languageService.t('perf.scoreShort')}: ${context.parsed.y}/10`,
        },
      },
    },
    scales: {
      x: {
        ticks: { color: '#94A3B8', maxRotation: 45, minRotation: 0 },
        grid: { display: false },
      },
      y: {
        min: 0,
        max: 10,
        ticks: { color: '#94A3B8', stepSize: 2 },
        grid: { color: 'rgba(148, 163, 184, 0.15)' },
      },
    },
  };

  readonly distributionChartData = computed<ChartData<'doughnut'>>(() => {
    const stats = this.stats();
    return {
      labels: [
        this.languageService.t('perf.bandTop'),
        this.languageService.t('perf.bandMid'),
        this.languageService.t('perf.bandLow'),
      ],
      datasets: [
        {
          data: [stats.top, stats.mid, stats.low],
          backgroundColor: [COLORS.top, COLORS.mid, COLORS.low],
          borderWidth: 0,
        },
      ],
    };
  });

  readonly distributionChartOptions: ChartConfiguration<'doughnut'>['options'] = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'bottom',
        labels: { color: '#94A3B8', usePointStyle: true, padding: 16 },
      },
    },
    cutout: '62%',
  };

  ngOnInit(): void {
    this.performanceService.getPerformanceOverview().subscribe((list) => {
      this.employees.set([...list].sort((a, b) => b.score - a.score));
      this.loading.set(false);
    });
  }

  avatarUrl(seed: string): string {
    return `https://api.dicebear.com/9.x/avataaars/svg?seed=${encodeURIComponent(seed)}`;
  }

  statusLabel(status: PerformanceStatus): string {
    this.languageService.language();
    return this.languageService.t(`status.${status}`, status);
  }

  scoreWidth(score: number): string {
    return `${Math.min(100, Math.max(0, (score / 10) * 100))}%`;
  }

  kpiClass(tone: KpiTone): string {
    switch (tone) {
      case 'brand':
        return 'border-brand/30 bg-brand/10 dark:bg-brand/15';
      case 'positive':
        return 'border-emerald-500/30 bg-emerald-500/10 dark:bg-emerald-500/15';
      case 'danger':
        return 'border-danger/30 bg-danger/10 dark:bg-danger/15';
    }
  }

  kpiIconClass(tone: KpiTone): string {
    switch (tone) {
      case 'brand':
        return 'bg-brand/15 text-brand';
      case 'positive':
        return 'bg-emerald-500/15 text-emerald-500';
      case 'danger':
        return 'bg-danger/15 text-danger';
    }
  }

  scoreClass(score: number): string {
    if (score >= 9) return 'bg-emerald-500/15 text-emerald-500';
    if (score >= 6) return 'bg-amber-500/15 text-amber-500';
    return 'bg-danger/15 text-danger';
  }

  scoreBarClass(score: number): string {
    if (score >= 9) return 'bg-emerald-500';
    if (score >= 6) return 'bg-indigo-500';
    return 'bg-danger';
  }

  statusClass(status: PerformanceStatus): string {
    switch (status) {
      case 'Top Performer':
        return 'bg-emerald-500/15 text-emerald-500';
      case 'On Track':
        return 'bg-indigo-500/15 text-indigo-500 dark:text-indigo-300';
      case 'Needs Improvement':
        return 'bg-danger/15 text-danger';
    }
  }
}
