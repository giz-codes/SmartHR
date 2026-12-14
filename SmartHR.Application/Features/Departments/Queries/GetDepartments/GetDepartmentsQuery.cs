using MediatR;
using SmartHR.Application.DTOs;
using SmartHR.Application.Interfaces;
using SmartHR.Domain.Entities;

namespace SmartHR.Application.Features.Departments.Queries.GetDepartments;

public record GetDepartmentsQuery : IRequest<IReadOnlyList<DepartmentDto>>;

public class GetDepartmentsQueryHandler(IRepository<Department> departmentRepository)
    : IRequestHandler<GetDepartmentsQuery, IReadOnlyList<DepartmentDto>>
{
    public async Task<IReadOnlyList<DepartmentDto>> Handle(GetDepartmentsQuery request, CancellationToken cancellationToken)
    {
        var departments = await departmentRepository.GetAllAsync(cancellationToken);

        return departments
            .Where(d => d.IsActive)
            .Select(d => new DepartmentDto(d.Id, d.Name, d.Budget, d.IsActive))
            .ToList();
    }
}
