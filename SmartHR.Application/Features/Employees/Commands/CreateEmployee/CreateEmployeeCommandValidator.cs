using FluentValidation;

namespace SmartHR.Application.Features.Employees.Commands.CreateEmployee;

public class CreateEmployeeCommandValidator : AbstractValidator<CreateEmployeeCommand>
{
    public CreateEmployeeCommandValidator()
    {
        RuleFor(x => x.FirstName)
            .NotEmpty().WithMessage("Ad zorunludur.")
            .MaximumLength(100);

        RuleFor(x => x.LastName)
            .NotEmpty().WithMessage("Soyad zorunludur.")
            .MaximumLength(100);

        RuleFor(x => x.Email)
            .NotEmpty().WithMessage("E-posta zorunludur.")
            .EmailAddress().WithMessage("Geçerli bir e-posta giriniz.")
            .MaximumLength(256);

        RuleFor(x => x.Phone)
            .MaximumLength(30);

        RuleFor(x => x.Position)
            .NotEmpty().WithMessage("Pozisyon zorunludur.")
            .MaximumLength(100);

        RuleFor(x => x.Salary)
            .GreaterThanOrEqualTo(0).WithMessage("Maaş negatif olamaz.");

        RuleFor(x => x.DepartmentId)
            .NotEmpty().WithMessage("Departman zorunludur.");

        RuleFor(x => x.PerformanceScore)
            .InclusiveBetween(0, 10)
            .When(x => x.PerformanceScore.HasValue)
            .WithMessage("Performans skoru 0 ile 10 arasında olmalıdır.");

        RuleFor(x => x.HireDate)
            .NotEmpty().WithMessage("İşe giriş tarihi zorunludur.");
    }
}
