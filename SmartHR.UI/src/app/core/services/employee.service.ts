import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import {
  CreateEmployeeRequest,
  Employee,
  UpdateEmployeeRequest,
} from '../models/employee.model';
import { ApiService } from './api.service';

@Injectable({ providedIn: 'root' })
export class EmployeeService {
  private readonly api = inject(ApiService);
  private readonly resource = '/employees';

  getAll(): Observable<Employee[]> {
    return this.api.get<Employee[]>(this.resource);
  }

  getById(id: string): Observable<Employee> {
    return this.api.get<Employee>(`${this.resource}/${id}`);
  }

  create(payload: CreateEmployeeRequest): Observable<Employee> {
    return this.api.post<Employee>(this.resource, payload);
  }

  update(id: string, payload: UpdateEmployeeRequest): Observable<Employee> {
    return this.api.put<Employee>(`${this.resource}/${id}`, payload);
  }

  delete(id: string): Observable<void> {
    return this.api.delete<void>(`${this.resource}/${id}`);
  }
}
