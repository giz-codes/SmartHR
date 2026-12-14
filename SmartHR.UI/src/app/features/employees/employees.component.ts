import { NgClass } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, HostListener, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { forkJoin } from 'rxjs';
import { TranslatePipe } from '../../core/i18n/translate.pipe';
import { Department, Employee } from '../../core/models/employee.model';
import { LeaveRequest } from '../../core/models/leave-request.model';
import { EmployeeCard, EmployeeStatus } from '../../core/models/ui-view.models';
import { ApiConnectionService } from '../../core/services/api-connection.service';
import { ChurnService } from '../../core/services/churn.service';
import { EmployeeService } from '../../core/services/employee.service';
import { HrDataService } from '../../core/services/hr-data.service';
import { LanguageService } from '../../core/services/language.service';
import { SearchContextService } from '../../core/services/search-context.service';
import { employeesOnLeaveToday, mapEmployeeToCard } from '../../core/utils/api-mappers';
import { IconComponent } from '../../shared/icon/icon.component';

export type { EmployeeCard, EmployeeStatus } from '../../core/models/ui-view.models';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const ALL = 'All';

@Component({
  selector: 'app-employees',
  standalone: true,
  imports: [FormsModule, NgClass, TranslatePipe, IconComponent],
  templateUrl: './employees.component.html',
})
export class EmployeesComponent implements OnInit {
  private readonly employeeService = inject(EmployeeService);
  private readonly hrData = inject(HrDataService);
  private readonly churnService = inject(ChurnService);
  private readonly apiConnection = inject(ApiConnectionService);
  private readonly searchContext = inject(SearchContextService);
  private readonly languageService = inject(LanguageService);

  readonly ALL = ALL;
  readonly statuses = [ALL, 'Active', 'Leave', 'Inactive'] as const;

  readonly searchTerm = signal('');
  readonly departmentFilter = signal<string>(ALL);
  readonly titleFilter = signal<string>(ALL);
  readonly statusFilter = signal<string>(ALL);
  readonly loading = signal(true);
  readonly notice = signal<string | null>(null);

  private readonly sourceEmployees = signal<Employee[]>([]);
  private readonly leaveRequests = signal<LeaveRequest[]>([]);
  private readonly riskByEmployee = computed(
    () =>
      new Map(
        this.churnService
          .analyze(this.sourceEmployees(), this.leaveRequests())
          .map((profile) => [profile.employeeId, profile.probability] as const)
      )
  );
  readonly departments = signal<Department[]>([]);

  readonly employees = computed<EmployeeCard[]>(() => {
    const onLeave = employeesOnLeaveToday(this.leaveRequests());
    const risks = this.riskByEmployee();
    return this.sourceEmployees().map((employee) =>
      mapEmployeeToCard(
        employee,
        risks.get(employee.id) ?? null,
        onLeave.has(employee.id)
      )
    );
  });

  readonly departmentOptions = computed(() =>
    [...new Set([...this.departments().map((d) => d.name), ...this.employees().map((e) => e.department)])]
      .filter(Boolean)
      .sort((a, b) => a.localeCompare(b, 'tr'))
  );

  readonly titleOptions = computed(() =>
    [...new Set(this.employees().map((employee) => employee.title))]
      .filter(Boolean)
      .sort((a, b) => a.localeCompare(b, 'tr'))
  );

  readonly filteredEmployees = computed(() => {
    const q = this.searchTerm().trim().toLowerCase();
    const dept = this.departmentFilter();
    const title = this.titleFilter();
    const status = this.statusFilter();

    return this.employees().filter((employee) => {
      const fullName = `${employee.firstName} ${employee.lastName}`.toLowerCase();
      const matchesSearch =
        !q ||
        fullName.includes(q) ||
        employee.email.toLowerCase().includes(q) ||
        employee.title.toLowerCase().includes(q) ||
        employee.department.toLowerCase().includes(q);

      return (
        matchesSearch &&
        (dept === ALL || employee.department === dept) &&
        (title === ALL || employee.title === title) &&
        (status === ALL || employee.status === status)
      );
    });
  });

  // --- Yeni çalışan formu ---
  readonly modalOpen = signal(false);
  readonly isSubmitting = signal(false);
  readonly formError = signal<string | null>(null);
  /** Düzenleme modunda ilgili çalışanın kimliği; ekleme modunda null. */
  readonly editingId = signal<string | null>(null);

  formFullName = '';
  formEmail = '';
  formDepartmentId = '';
  formTitle = '';
  formIsActive = true;

  readonly submitLabel = computed(() => {
    this.languageService.language();
    return this.isSubmitting()
      ? this.languageService.t('common.saving')
      : this.languageService.t('employees.save');
  });

  // --- Silme onayı ---
  readonly deleteTarget = signal<EmployeeCard | null>(null);
  readonly isDeleting = signal(false);
  readonly deleteError = signal<string | null>(null);

  readonly deleteLabel = computed(() => {
    this.languageService.language();
    return this.isDeleting()
      ? this.languageService.t('employees.deleting')
      : this.languageService.t('employees.delete');
  });

  readonly deleteHint = computed(() => {
    this.languageService.language();
    const target = this.deleteTarget();
    return target
      ? this.languageService.format('employees.deleteHint', `${target.firstName} ${target.lastName}`.trim())
      : '';
  });

  ngOnInit(): void {
    const incoming = this.searchContext.consumeEmployeeQuery();
    if (incoming) {
      this.searchTerm.set(incoming);
    }
    this.loadData();
  }

  private loadData(): void {
    forkJoin({
      employees: this.hrData.employees(),
      leaves: this.hrData.leaveRequests(),
      departments: this.hrData.departments(),
    }).subscribe(({ employees, leaves, departments }) => {
      this.sourceEmployees.set(employees);
      this.leaveRequests.set(leaves);
      this.departments.set(departments);
      this.loading.set(false);

    });
  }

  statusLabel(status: string): string {
    this.languageService.language();
    return this.languageService.t(`status.${status}`, status);
  }

  avatarUrl(seed: string): string {
    return `https://api.dicebear.com/9.x/avataaars/svg?seed=${encodeURIComponent(seed)}`;
  }

  statusClass(status: EmployeeStatus): string {
    switch (status) {
      case 'Active':
        return 'bg-emerald-500/15 text-emerald-500';
      case 'Leave':
        return 'bg-amber-500/15 text-amber-500';
      case 'Inactive':
        return 'bg-slate-500/15 text-slate-500 dark:text-zinc-400';
    }
  }

  isHighChurn(percent: number | null): boolean {
    return percent !== null && percent >= 65;
  }

  openModal(): void {
    this.resetForm();
    this.editingId.set(null);
    this.modalOpen.set(true);
  }

  openEdit(card: EmployeeCard): void {
    const employee = this.sourceEmployees().find((e) => e.id === card.id);
    if (!employee) {
      return;
    }
    this.resetForm();
    this.editingId.set(employee.id);
    this.formFullName = `${employee.firstName} ${employee.lastName}`.trim();
    this.formEmail = employee.email;
    this.formDepartmentId = employee.departmentId;
    this.formTitle = employee.position;
    this.formIsActive = employee.isActive;
    this.modalOpen.set(true);
  }

  @HostListener('document:keydown.escape')
  closeModal(): void {
    if (!this.isSubmitting()) {
      this.modalOpen.set(false);
    }
    this.cancelDelete();
  }

  askDelete(card: EmployeeCard): void {
    this.deleteError.set(null);
    this.deleteTarget.set(card);
  }

  cancelDelete(): void {
    if (!this.isDeleting()) {
      this.deleteTarget.set(null);
    }
  }

  confirmDelete(): void {
    const target = this.deleteTarget();
    if (!target || this.isDeleting()) {
      return;
    }
    const name = `${target.firstName} ${target.lastName}`.trim();
    const finish = (noticeKey: string) => {
      this.isDeleting.set(false);
      this.deleteTarget.set(null);
      this.notice.set(this.languageService.format(noticeKey, name));
    };

    // Sunucuya hiç yazılmamış yerel kayıt: yalnızca listeden çıkar.
    if (target.id.startsWith('local-')) {
      this.sourceEmployees.update((list) => list.filter((e) => e.id !== target.id));
      finish('employees.deletedOffline');
      return;
    }

    this.isDeleting.set(true);
    this.deleteError.set(null);
    this.employeeService.delete(target.id).subscribe({
      next: () => {
        this.apiConnection.markOnline();
        finish('employees.deleted');
        // Liste, izinler ve risk skorlarını sunucudaki güncel verilerle yenile.
        this.loadData();
      },
      error: (error: unknown) => {
        this.isDeleting.set(false);
        if (this.apiConnection.isUnavailable(error)) {
          this.apiConnection.markOffline();
          this.sourceEmployees.update((list) => list.filter((e) => e.id !== target.id));
          finish('employees.deletedOffline');
          return;
        }
        if (error instanceof HttpErrorResponse && error.status === 404) {
          // Zaten silinmiş: listeyi sunucuyla eşitle.
          finish('employees.deleted');
          this.loadData();
          return;
        }
        this.deleteError.set(this.resolveDeleteError(error));
      },
    });
  }

  private resolveDeleteError(error: unknown): string {
    if (error instanceof HttpErrorResponse) {
      if (error.status === 403) {
        return this.languageService.t('employees.deleteForbidden');
      }
      const message = (error.error as { message?: string } | null)?.message;
      if (message) {
        return message;
      }
    }
    return this.languageService.t('employees.deleteFailed');
  }

  submitEmployee(): void {
    if (this.isSubmitting()) {
      return;
    }

    this.formError.set(null);

    const fullName = this.formFullName.trim().replace(/\s+/g, ' ');
    const email = this.formEmail.trim();
    const title = this.formTitle.trim();

    const editingId = this.editingId();

    if (!fullName || (!editingId && !email) || !this.formDepartmentId || !title) {
      this.formError.set(this.languageService.t('employees.formRequired'));
      return;
    }
    if (!editingId && !EMAIL_PATTERN.test(email)) {
      this.formError.set(this.languageService.t('employees.formEmailInvalid'));
      return;
    }

    const separator = fullName.lastIndexOf(' ');
    const firstName = separator > 0 ? fullName.slice(0, separator) : fullName;
    const lastName = separator > 0 ? fullName.slice(separator + 1) : '-';

    if (editingId) {
      this.saveEdit(editingId, firstName, lastName, title);
      return;
    }

    this.isSubmitting.set(true);
    this.employeeService
      .create({
        firstName,
        lastName,
        email,
        phone: null,
        hireDate: new Date().toISOString(),
        salary: 0,
        position: title,
        departmentId: this.formDepartmentId,
        performanceScore: null,
        isActive: this.formIsActive,
      })
      .subscribe({
        next: (created) => {
          this.isSubmitting.set(false);
          this.apiConnection.markOnline();
          this.appendEmployee(created, 'employees.added');
        },
        error: (error: unknown) => {
          this.isSubmitting.set(false);

          if (this.apiConnection.isUnavailable(error)) {
            // Backend yok: kaydı yalnızca oturum durumuna ekle ve kullanıcıyı bilgilendir.
            this.apiConnection.markOffline();
            this.appendEmployee(this.buildLocalEmployee(firstName, lastName, email, title), 'employees.addedOffline');
            return;
          }
          this.formError.set(this.resolveError(error));
        },
      });
  }

  private saveEdit(id: string, firstName: string, lastName: string, title: string): void {
    const payload = {
      firstName,
      lastName,
      departmentId: this.formDepartmentId,
      position: title,
      isActive: this.formIsActive,
    };
    const applyLocally = (departmentName: string | undefined, noticeKey: string) => {
      this.sourceEmployees.update((list) =>
        list.map((e) =>
          e.id === id
            ? { ...e, ...payload, departmentName: departmentName ?? e.departmentName }
            : e
        )
      );
      this.modalOpen.set(false);
      this.notice.set(this.languageService.format(noticeKey, `${firstName} ${lastName}`.trim()));
    };

    this.isSubmitting.set(true);
    this.employeeService.update(id, payload).subscribe({
      next: (updated) => {
        this.isSubmitting.set(false);
        this.apiConnection.markOnline();
        this.sourceEmployees.update((list) => list.map((e) => (e.id === id ? updated : e)));
        this.modalOpen.set(false);
        this.notice.set(this.languageService.format('employees.updated', `${updated.firstName} ${updated.lastName}`.trim()));
      },
      error: (error: unknown) => {
        this.isSubmitting.set(false);
        if (this.apiConnection.isUnavailable(error)) {
          this.apiConnection.markOffline();
          applyLocally(this.departments().find((d) => d.id === payload.departmentId)?.name, 'employees.updatedOffline');
          return;
        }
        this.formError.set(this.resolveError(error));
      },
    });
  }

  private appendEmployee(employee: Employee, noticeKey: string): void {
    this.sourceEmployees.update((list) => [employee, ...list]);
    this.searchTerm.set('');
    this.departmentFilter.set(ALL);
    this.titleFilter.set(ALL);
    this.statusFilter.set(ALL);
    this.modalOpen.set(false);
    this.notice.set(
      this.languageService.format(noticeKey, `${employee.firstName} ${employee.lastName}`.trim())
    );
  }

  private buildLocalEmployee(firstName: string, lastName: string, email: string, title: string): Employee {
    const department = this.departments().find((d) => d.id === this.formDepartmentId);
    return {
      id: `local-${Date.now()}`,
      firstName,
      lastName,
      email,
      phone: null,
      hireDate: new Date().toISOString(),
      salary: 0,
      position: title,
      departmentId: this.formDepartmentId,
      departmentName: department?.name ?? '',
      performanceScore: null,
      isActive: this.formIsActive,
    };
  }

  private resolveError(error: unknown): string {
    if (error instanceof HttpErrorResponse) {
      if (error.status === 403) {
        return this.languageService.t('employees.formForbidden');
      }
      const message = (error.error as { message?: string } | null)?.message;
      if (message) {
        return message;
      }
    }
    return this.languageService.t('employees.formFailed');
  }

  private resetForm(): void {
    this.formFullName = '';
    this.formEmail = '';
    this.formDepartmentId = this.departments()[0]?.id ?? '';
    this.formTitle = '';
    this.formIsActive = true;
    this.formError.set(null);
  }
}
