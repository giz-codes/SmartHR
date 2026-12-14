using FluentValidation;

namespace SmartHR.Application.Features.PerformanceReviews.Commands.CreatePerformanceReview;

public class CreatePerformanceReviewCommandValidator : AbstractValidator<CreatePerformanceReviewCommand>
{
    public CreatePerformanceReviewCommandValidator()
    {
        RuleFor(x => x.EmployeeId)
            .NotEmpty().WithMessage("Çalışan zorunludur.");

        RuleFor(x => x.ReviewerId)
            .NotEmpty().WithMessage("Değerlendiren zorunludur.");

        RuleFor(x => x.Score)
            .InclusiveBetween(1, 10)
            .WithMessage("Performans skoru 1 ile 10 arasında olmalıdır.");

        RuleFor(x => x.ReviewDate)
            .NotEmpty().WithMessage("Değerlendirme tarihi zorunludur.");

        RuleFor(x => x.Comments)
            .MaximumLength(2000);
    }
}
