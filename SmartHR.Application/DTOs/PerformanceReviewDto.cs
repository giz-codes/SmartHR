namespace SmartHR.Application.DTOs;

public record PerformanceReviewDto(
    Guid Id,
    Guid EmployeeId,
    string EmployeeName,
    Guid ReviewerId,
    string ReviewerName,
    int Score,
    DateTime ReviewDate,
    string? Comments,
    bool IsActive);
