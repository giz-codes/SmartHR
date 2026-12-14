import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { CreateLeaveRequestPayload, LeaveRequest } from '../models/leave-request.model';
import { ApiService } from './api.service';

@Injectable({ providedIn: 'root' })
export class LeaveRequestService {
  private readonly api = inject(ApiService);
  private readonly resource = '/leaverequests';

  getAll(): Observable<LeaveRequest[]> {
    return this.api.get<LeaveRequest[]>(this.resource);
  }

  create(payload: CreateLeaveRequestPayload): Observable<LeaveRequest> {
    return this.api.post<LeaveRequest>(this.resource, payload);
  }

  approve(id: string): Observable<LeaveRequest> {
    return this.api.put<LeaveRequest>(`${this.resource}/${id}/approve`, {});
  }

  reject(id: string): Observable<LeaveRequest> {
    return this.api.put<LeaveRequest>(`${this.resource}/${id}/reject`, {});
  }
}
