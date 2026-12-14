import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { DepartmentSummary } from '../models/dashboard.model';
import { Department } from '../models/employee.model';
import { ApiService } from './api.service';

@Injectable({ providedIn: 'root' })
export class DepartmentService {
  private readonly api = inject(ApiService);

  getAll(): Observable<Department[]> {
    return this.api.get<Department[]>('/departments');
  }

  /** Kontrol paneli departman özet tablosu (canlı backend sorgusu). */
  getSummary(): Observable<DepartmentSummary[]> {
    return this.api.get<DepartmentSummary[]>('/dashboard/department-summary');
  }
}
