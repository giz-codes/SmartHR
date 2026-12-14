import { NgClass } from '@angular/common';
import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { forkJoin } from 'rxjs';
import { TranslatePipe } from '../../core/i18n/translate.pipe';
import {
  LeaveRequestItem,
  LeaveStatusLabel,
  LeaveTypeLabel,
} from '../../core/models/ui-view.models';
import { ApiConnectionService } from '../../core/services/api-connection.service';
import { HrDataService } from '../../core/services/hr-data.service';
import { LanguageService } from '../../core/services/language.service';
import { LeaveRequestService } from '../../core/services/leave-request.service';
import { mapLeaveRequestToItem } from '../../core/utils/api-mappers';
import { IconComponent } from '../../shared/icon/icon.component';

export type LeaveType = LeaveTypeLabel;
export type LeaveStatus = LeaveStatusLabel;
export type { LeaveRequestItem } from '../../core/models/ui-view.models';

@Component({
  selector: 'app-leave-requests',
  standalone: true,
  imports: [FormsModule, NgClass, TranslatePipe, IconComponent],
  templateUrl: './leave-requests.component.html',
})
export class LeaveRequestsComponent implements OnInit {
  private readonly leaveRequestService = inject(LeaveRequestService);
  private readonly apiConnection = inject(ApiConnectionService);
  private readonly hrData = inject(HrDataService);
  private readonly languageService = inject(LanguageService);

  readonly ALL = 'All';
  readonly leaveTypes: LeaveTypeLabel[] = ['Annual', 'Sick', 'Unpaid', 'Maternity', 'Paternity', 'Other'];
  readonly statusOptions: LeaveStatusLabel[] = ['Pending', 'Approved', 'Rejected', 'Cancelled'];

  readonly typeFilter = signal<string>('All');
  readonly statusFilter = signal<string>('All');
  readonly loading = signal(true);
  readonly actionBusyId = signal<string | null>(null);
  readonly actionMessage = signal<string | null>(null);
  readonly actionError = signal<string | null>(null);
  readonly requests = signal<LeaveRequestItem[]>([]);

  readonly filteredRequests = computed(() => {
    const type = this.typeFilter();
    const status = this.statusFilter();

    return this.requests().filter((item) => {
      const matchesType = type === 'All' || item.leaveType === type;
      const matchesStatus = status === 'All' || item.status === status;
      return matchesType && matchesStatus;
    });
  });

  readonly pendingCount = computed(
    () => this.requests().filter((item) => item.status === 'Pending').length
  );

  readonly approvedThisMonth = computed(() => {
    const now = new Date();
    const year = now.getFullYear();
    const month = now.getMonth();

    return this.requests().filter((item) => {
      if (item.status !== 'Approved' || !item.startDateIso) {
        return false;
      }
      const date = new Date(item.startDateIso);
      return date.getFullYear() === year && date.getMonth() === month;
    }).length;
  });

  readonly rejectedCount = computed(
    () => this.requests().filter((item) => item.status === 'Rejected').length
  );

  ngOnInit(): void {
    this.loadRequests();
  }

  avatarUrl(seed: string): string {
    return `https://api.dicebear.com/9.x/avataaars/svg?seed=${encodeURIComponent(seed)}`;
  }

  leaveTypeClass(type: LeaveTypeLabel): string {
    switch (type) {
      case 'Annual':
        return 'bg-sky-500/15 text-sky-500';
      case 'Sick':
        return 'bg-danger/15 text-danger';
      case 'Unpaid':
        return 'bg-violet-500/15 text-violet-500';
      default:
        return 'bg-slate-500/15 text-slate-500 dark:text-zinc-300';
    }
  }

  statusClass(status: LeaveStatusLabel): string {
    switch (status) {
      case 'Pending':
        return 'bg-amber-500/15 text-amber-500';
      case 'Approved':
        return 'bg-emerald-500/15 text-emerald-500';
      case 'Rejected':
        return 'bg-danger/15 text-danger';
      case 'Cancelled':
        return 'bg-slate-500/15 text-slate-500 dark:text-zinc-300';
    }
  }

  typeLabel(type: string): string {
    this.languageService.language();
    return this.languageService.t(`leaveType.${type}`, type);
  }

  statusLabel(status: string): string {
    this.languageService.language();
    return this.languageService.t(`status.${status}`, status);
  }

  approve(id: string): void {
    this.updateStatus(id, 'Approved', () => this.leaveRequestService.approve(id));
  }

  reject(id: string): void {
    this.updateStatus(id, 'Rejected', () => this.leaveRequestService.reject(id));
  }

  private updateStatus(
    id: string,
    status: LeaveStatusLabel,
    requestFactory: () => ReturnType<LeaveRequestService['approve']>
  ): void {
    this.actionMessage.set(null);
    this.actionError.set(null);

    const successKey = status === 'Approved' ? 'leave.approvedOk' : 'leave.rejectedOk';
    const offlineKey = status === 'Approved' ? 'leave.approvedOffline' : 'leave.rejectedOffline';

    if (this.apiConnection.isOffline()) {
      this.patchLocalStatus(id, status);
      this.actionMessage.set(this.languageService.t(offlineKey));
      return;
    }

    this.actionBusyId.set(id);
    requestFactory().subscribe({
      next: () => {
        this.patchLocalStatus(id, status);
        this.actionMessage.set(this.languageService.t(successKey));
        this.actionBusyId.set(null);
      },
      error: (error: unknown) => {
        this.actionBusyId.set(null);
        if (this.apiConnection.isUnavailable(error)) {
          this.apiConnection.markOffline();
          this.patchLocalStatus(id, status);
          this.actionMessage.set(this.languageService.t(offlineKey));
          return;
        }
        const message = (error as { error?: { message?: string } })?.error?.message;
        this.actionError.set(message ?? this.languageService.t('leave.actionFailed'));
      },
    });
  }

  private patchLocalStatus(id: string, status: LeaveStatusLabel): void {
    this.requests.update((list) =>
      list.map((item) => (item.id === id ? { ...item, status } : item))
    );
  }

  private loadRequests(): void {
    this.loading.set(true);
    forkJoin({
      leaves: this.hrData.leaveRequests(),
      employees: this.hrData.employees(),
    }).subscribe(({ leaves, employees }) => {
      const departments = new Map(employees.map((e) => [e.id, e.departmentName]));
      this.requests.set(leaves.map((leave) => mapLeaveRequestToItem(leave, departments)));
      this.loading.set(false);
    });
  }
}
