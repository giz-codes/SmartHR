import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';
import {
  CreatePerformanceReviewRequest,
  PerformanceReview,
} from '../models/performance-review.model';
import { PerformanceEmployee } from '../models/ui-view.models';
import { mapEmployeeToPerformance } from '../utils/api-mappers';
import { ApiService } from './api.service';
import { HrDataService } from './hr-data.service';

@Injectable({ providedIn: 'root' })
export class PerformanceService {
  private readonly api = inject(ApiService);
  private readonly hrData = inject(HrDataService);
  private readonly resource = '/performancereviews';

  getByEmployee(employeeId: string): Observable<PerformanceReview[]> {
    return this.api.get<PerformanceReview[]>(`${this.resource}/employee/${employeeId}`);
  }

  /** Aktif çalışanların dönem performans skorları (canlı API, erişilemezse yedek veri). */
  getPerformanceOverview(): Observable<PerformanceEmployee[]> {
    return this.hrData.employees().pipe(
      map((employees) =>
        employees
          .filter((employee) => employee.isActive && Number(employee.performanceScore ?? 0) > 0)
          .map(mapEmployeeToPerformance)
      )
    );
  }

  create(payload: CreatePerformanceReviewRequest): Observable<PerformanceReview> {
    return this.api.post<PerformanceReview>(this.resource, payload);
  }
}
