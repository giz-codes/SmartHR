using System.Linq.Expressions;
using MediatR;
using SmartHR.Application.DTOs;
using SmartHR.Application.Interfaces;
using SmartHR.Application.Mappings;
using SmartHR.Domain.Entities;

namespace SmartHR.Application.Features.Employees.Commands.CreateEmployee;

public record CreateEmployeeCommand(
    string FirstName,
    string LastName,
    string Email,
    string? Phone,
    DateTime HireDate,
    decimal Salary,
    string Position,
    Guid DepartmentId,
    decimal? PerformanceScore,
    bool IsActive = true) : IRequest<EmployeeDto>;

public class CreateEmployeeCommandHandler(
    IRepository<Employee> employeeRepository,
    IRepository<Department> departmentRepository,
    IUnitOfWork unitOfWork) : IRequestHandler<CreateEmployeeCommand, EmployeeDto>
{
    public async Task<EmployeeDto> Handle(CreateEmployeeCommand request, CancellationToken cancellationToken)
    {
        var departmentExists = await departmentRepository.ExistsAsync(request.DepartmentId, cancellationToken);
        if (!departmentExists)
        {
            throw new InvalidOperationException($"Departman bulunamadı: {request.DepartmentId}");
        }

        var normalizedEmail = request.Email.Trim().ToLowerInvariant();
        var existing = await employeeRepository.GetAllAsync(cancellationToken);
        if (existing.Any(e => string.Equals(e.Email, normalizedEmail, StringComparison.OrdinalIgnoreCase)))
        {
            throw new InvalidOperationException("Bu e-posta adresiyle kayıtlı bir çalışan zaten var.");
        }

        var employee = new Employee
        {
            FirstName = request.FirstName.Trim(),
            LastName = request.LastName.Trim(),
            Email = normalizedEmail,
            Phone = request.Phone,
            HireDate = request.HireDate,
            Salary = request.Salary,
            Position = request.Position.Trim(),
            DepartmentId = request.DepartmentId,
            PerformanceScore = request.PerformanceScore,
            IsActive = request.IsActive
        };

        await employeeRepository.AddAsync(employee, cancellationToken);
        await unitOfWork.SaveChangesAsync(cancellationToken);

        Expression<Func<Employee, object>>[] includes = [e => e.Department];
        var created = await employeeRepository.GetByIdAsync(employee.Id, includes, cancellationToken);

        return created!.ToDto();
    }
}
