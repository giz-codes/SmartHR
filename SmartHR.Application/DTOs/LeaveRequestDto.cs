using SmartHR.Domain.Enums;

namespace SmartHR.Application.DTOs;

public record LeaveRequestDto(
    Guid Id,
    Guid EmployeeId,
    string EmployeeName,
    DateTime StartDate,
    DateTime EndDate,
    LeaveType LeaveType,
    LeaveStatus Status,
    string? Reason,
    bool IsActive);
