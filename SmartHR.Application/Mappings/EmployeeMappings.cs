using SmartHR.Application.DTOs;
using SmartHR.Domain.Entities;

namespace SmartHR.Application.Mappings;

public static class EmployeeMappings
{
    public static EmployeeDto ToDto(this Employee employee) =>
        new(
            employee.Id,
            employee.FirstName,
            employee.LastName,
            employee.Email,
            employee.Phone,
            employee.HireDate,
            employee.Salary,
            employee.Position,
            employee.DepartmentId,
            employee.Department?.Name ?? string.Empty,
            employee.PerformanceScore,
            employee.IsActive);
}
