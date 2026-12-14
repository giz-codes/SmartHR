import { Injectable, inject } from '@angular/core';
import { Observable, catchError, of, tap } from 'rxjs';
import {
  FALLBACK_DEPARTMENTS,
  FALLBACK_DEPARTMENT_SUMMARY,
  FALLBACK_EMPLOYEES,
  FALLBACK_LEAVE_REQUESTS,
} from '../data/fallback-data';
import { DepartmentSummary } from '../models/dashboard.model';
import { Department, Employee } from '../models/employee.model';
import { LeaveRequest } from '../models/leave-request.model';
import { ApiConnectionService } from './api-connection.service';
import { DepartmentService } from './department.service';
import { EmployeeService } from './employee.service';
import { LeaveRequestService } from './leave-request.service';

/**
 * Sayfaların ortak veri kaynağı: önce canlı API, backend erişilemezse
 * kullanıcıyı bilgilendiren (banner) yedek veri.
 */
@Injectable({ providedIn: 'root' })
export class HrDataService {
  private readonly employeeService = inject(EmployeeService);
  private readonly leaveService = inject(LeaveRequestService);
  private readonly departmentService = inject(DepartmentService);
  private readonly connection = inject(ApiConnectionService);

  employees(): Observable<Employee[]> {
    return this.guard(this.employeeService.getAll(), FALLBACK_EMPLOYEES);
  }

  leaveRequests(): Observable<LeaveRequest[]> {
    return this.guard(this.leaveService.getAll(), FALLBACK_LEAVE_REQUESTS);
  }

  departments(): Observable<Department[]> {
    return this.guard(this.departmentService.getAll(), FALLBACK_DEPARTMENTS);
  }

  departmentSummary(): Observable<DepartmentSummary[]> {
    return this.guard(this.departmentService.getSummary(), FALLBACK_DEPARTMENT_SUMMARY);
  }

  private guard<T>(source: Observable<T[]>, fallback: T[]): Observable<T[]> {
    return source.pipe(
      tap(() => this.connection.markOnline()),
      catchError((error) => {
        if (this.connection.isUnavailable(error)) {
          this.connection.markOffline();
          return of(fallback);
        }
        return of([] as T[]);
      })
    );
  }
}
