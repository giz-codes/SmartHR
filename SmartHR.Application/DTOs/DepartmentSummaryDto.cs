namespace SmartHR.Application.DTOs;

/// <summary>
/// Kontrol paneli için departman bazlı canlı özet (aktif çalışan, performans, kıdem ve izin göstergeleri).
/// </summary>
public record DepartmentSummaryDto(
    Guid DepartmentId,
    string DepartmentName,
    decimal Budget,
    int ActiveEmployeeCount,
    decimal? AveragePerformance,
    decimal AverageSalary,
    int AverageTenureMonths,
    int PendingLeaveRequests,
    int OnLeaveToday,
    int ApprovedLeaveDaysThisYear);
