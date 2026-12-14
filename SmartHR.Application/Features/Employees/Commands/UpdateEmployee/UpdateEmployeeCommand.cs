using System.Linq.Expressions;
using FluentValidation;
using MediatR;
using SmartHR.Application.DTOs;
using SmartHR.Application.Interfaces;
using SmartHR.Application.Mappings;
using SmartHR.Domain.Entities;

namespace SmartHR.Application.Features.Employees.Commands.UpdateEmployee;

public record UpdateEmployeeCommand(
    Guid Id,
    string FirstName,
    string LastName,
    Guid DepartmentId,
    string Position,
    bool IsActive) : IRequest<EmployeeDto>;

public class UpdateEmployeeCommandValidator : AbstractValidator<UpdateEmployeeCommand>
{
    public UpdateEmployeeCommandValidator()
    {
        RuleFor(x => x.FirstName).NotEmpty().WithMessage("Ad zorunludur.").MaximumLength(100);
        RuleFor(x => x.LastName).NotEmpty().WithMessage("Soyad zorunludur.").MaximumLength(100);
        RuleFor(x => x.Position).NotEmpty().WithMessage("Unvan zorunludur.").MaximumLength(100);
        RuleFor(x => x.DepartmentId).NotEmpty().WithMessage("Departman zorunludur.");
    }
}

public class UpdateEmployeeCommandHandler(
    IRepository<Employee> employeeRepository,
    IRepository<Department> departmentRepository,
    IUnitOfWork unitOfWork) : IRequestHandler<UpdateEmployeeCommand, EmployeeDto>
{
    public async Task<EmployeeDto> Handle(UpdateEmployeeCommand request, CancellationToken cancellationToken)
    {
        var employee = await employeeRepository.GetByIdAsync(request.Id, cancellationToken)
            ?? throw new InvalidOperationException("Çalışan bulunamadı.");

        if (!await departmentRepository.ExistsAsync(request.DepartmentId, cancellationToken))
        {
            throw new InvalidOperationException("Departman bulunamadı.");
        }

        employee.FirstName = request.FirstName.Trim();
        employee.LastName = request.LastName.Trim();
        employee.Position = request.Position.Trim();
        employee.DepartmentId = request.DepartmentId;
        employee.IsActive = request.IsActive;

        await employeeRepository.UpdateAsync(employee, cancellationToken);
        await unitOfWork.SaveChangesAsync(cancellationToken);

        Expression<Func<Employee, object>>[] includes = [e => e.Department];
        var updated = await employeeRepository.GetByIdAsync(employee.Id, includes, cancellationToken);
        return updated!.ToDto();
    }
}
