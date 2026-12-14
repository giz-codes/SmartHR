using MediatR;
using SmartHR.Application.DTOs;
using SmartHR.Application.Interfaces;
using SmartHR.Domain.Entities;

namespace SmartHR.Application.Features.Departments.Commands.CreateDepartment;

public record CreateDepartmentCommand(string Name, decimal Budget) : IRequest<DepartmentDto>;

public class CreateDepartmentCommandHandler(
    IRepository<Department> departmentRepository,
    IUnitOfWork unitOfWork) : IRequestHandler<CreateDepartmentCommand, DepartmentDto>
{
    public async Task<DepartmentDto> Handle(CreateDepartmentCommand request, CancellationToken cancellationToken)
    {
        var department = new Department
        {
            Name = request.Name,
            Budget = request.Budget
        };

        await departmentRepository.AddAsync(department, cancellationToken);
        await unitOfWork.SaveChangesAsync(cancellationToken);

        return new DepartmentDto(department.Id, department.Name, department.Budget, department.IsActive);
    }
}
