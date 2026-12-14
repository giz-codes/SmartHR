/** Backend enum değerleri: Annual=1, Sick=2, Unpaid=3, Maternity=4, Paternity=5, Other=6. */
export type LeaveType = number | string;

/** Backend enum değerleri: Pending=1, Approved=2, Rejected=3, Cancelled=4. */
export type LeaveStatus = number | string;

export interface LeaveRequest {
  id: string;
  employeeId: string;
  employeeName: string;
  startDate: string;
  endDate: string;
  leaveType: LeaveType;
  status: LeaveStatus;
  reason?: string | null;
  isActive: boolean;
}

export interface CreateLeaveRequestPayload {
  employeeId: string;
  startDate: string;
  endDate: string;
  leaveType: number | string;
  reason?: string | null;
}
