using System.Linq.Expressions;
using MediatR;
using SmartHR.Application.DTOs;
using SmartHR.Application.Interfaces;
using SmartHR.Application.Mappings;
using SmartHR.Domain.Entities;

namespace SmartHR.Application.Features.Employees.Queries.GetEmployees;

public record GetEmployeesQuery : IRequest<IReadOnlyList<EmployeeDto>>;

public class GetEmployeesQueryHandler(IRepository<Employee> employeeRepository)
    : IRequestHandler<GetEmployeesQuery, IReadOnlyList<EmployeeDto>>
{
    public async Task<IReadOnlyList<EmployeeDto>> Handle(GetEmployeesQuery request, CancellationToken cancellationToken)
    {
        Expression<Func<Employee, object>>[] includes = [e => e.Department];

        var employees = await employeeRepository.GetAllAsync(includes, cancellationToken);

        return employees
            .OrderBy(e => e.FirstName)
            .ThenBy(e => e.LastName)
            .Select(e => e.ToDto())
            .ToList();
    }
}
