using MediatR;
using SmartHR.Application.DTOs;
using SmartHR.Application.Interfaces;
using SmartHR.Domain.Entities;

namespace SmartHR.Application.Features.Departments.Queries.GetDepartmentById;

public record GetDepartmentByIdQuery(Guid Id) : IRequest<DepartmentDto?>;

public class GetDepartmentByIdQueryHandler(IRepository<Department> departmentRepository)
    : IRequestHandler<GetDepartmentByIdQuery, DepartmentDto?>
{
    public async Task<DepartmentDto?> Handle(GetDepartmentByIdQuery request, CancellationToken cancellationToken)
    {
        var department = await departmentRepository.GetByIdAsync(request.Id, cancellationToken);

        if (department is null || !department.IsActive)
        {
            return null;
        }

        return new DepartmentDto(department.Id, department.Name, department.Budget, department.IsActive);
    }
}
