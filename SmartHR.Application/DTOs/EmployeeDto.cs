namespace SmartHR.Application.DTOs;

public record EmployeeDto(
    Guid Id,
    string FirstName,
    string LastName,
    string Email,
    string? Phone,
    DateTime HireDate,
    decimal Salary,
    string Position,
    Guid DepartmentId,
    string DepartmentName,
    decimal? PerformanceScore,
    bool IsActive);
