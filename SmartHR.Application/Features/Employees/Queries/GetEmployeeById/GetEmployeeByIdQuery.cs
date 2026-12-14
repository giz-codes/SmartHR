using System.Linq.Expressions;
using MediatR;
using SmartHR.Application.DTOs;
using SmartHR.Application.Interfaces;
using SmartHR.Application.Mappings;
using SmartHR.Domain.Entities;

namespace SmartHR.Application.Features.Employees.Queries.GetEmployeeById;

public record GetEmployeeByIdQuery(Guid Id) : IRequest<EmployeeDto?>;

public class GetEmployeeByIdQueryHandler(IRepository<Employee> employeeRepository)
    : IRequestHandler<GetEmployeeByIdQuery, EmployeeDto?>
{
    public async Task<EmployeeDto?> Handle(GetEmployeeByIdQuery request, CancellationToken cancellationToken)
    {
        Expression<Func<Employee, object>>[] includes = [e => e.Department];

        var employee = await employeeRepository.GetByIdAsync(request.Id, includes, cancellationToken);

        if (employee is null || !employee.IsActive)
        {
            return null;
        }

        return employee.ToDto();
    }
}
