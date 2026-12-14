using FluentValidation;

namespace SmartHR.Application.Features.Departments.Commands.CreateDepartment;

public class CreateDepartmentCommandValidator : AbstractValidator<CreateDepartmentCommand>
{
    public CreateDepartmentCommandValidator()
    {
        RuleFor(x => x.Name)
            .NotEmpty().WithMessage("Departman adı zorunludur.")
            .MaximumLength(150).WithMessage("Departman adı en fazla 150 karakter olabilir.");

        RuleFor(x => x.Budget)
            .GreaterThanOrEqualTo(0).WithMessage("Bütçe negatif olamaz.");
    }
}
