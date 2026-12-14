namespace SmartHR.Application.DTOs;

public record DepartmentDto(
    Guid Id,
    string Name,
    decimal Budget,
    bool IsActive);
