using System.Linq.Expressions;
using MediatR;
using SmartHR.Application.DTOs;
using SmartHR.Application.Interfaces;
using SmartHR.Domain.Entities;

namespace SmartHR.Application.Features.PerformanceReviews.Commands.CreatePerformanceReview;

public record CreatePerformanceReviewCommand(
    Guid EmployeeId,
    Guid ReviewerId,
    int Score,
    DateTime ReviewDate,
    string? Comments) : IRequest<PerformanceReviewDto>;

public class CreatePerformanceReviewCommandHandler(
    IRepository<PerformanceReview> performanceReviewRepository,
    IRepository<Employee> employeeRepository,
    IUnitOfWork unitOfWork) : IRequestHandler<CreatePerformanceReviewCommand, PerformanceReviewDto>
{
    public async Task<PerformanceReviewDto> Handle(
        CreatePerformanceReviewCommand request,
        CancellationToken cancellationToken)
    {
        if (!await employeeRepository.ExistsAsync(request.EmployeeId, cancellationToken))
        {
            throw new InvalidOperationException("Değerlendirilecek çalışan bulunamadı.");
        }

        if (!await employeeRepository.ExistsAsync(request.ReviewerId, cancellationToken))
        {
            throw new InvalidOperationException("Değerlendiren çalışan bulunamadı.");
        }

        if (request.EmployeeId == request.ReviewerId)
        {
            throw new InvalidOperationException("Çalışan kendi performansını değerlendiremez.");
        }

        var review = new PerformanceReview
        {
            EmployeeId = request.EmployeeId,
            ReviewerId = request.ReviewerId,
            Score = request.Score,
            ReviewDate = request.ReviewDate,
            Comments = request.Comments
        };

        await performanceReviewRepository.AddAsync(review, cancellationToken);
        await unitOfWork.SaveChangesAsync(cancellationToken);

        Expression<Func<PerformanceReview, object>>[] includes =
        [
            r => r.Employee,
            r => r.Reviewer
        ];

        var created = await performanceReviewRepository.GetByIdAsync(review.Id, includes, cancellationToken);

        return Map(created!);
    }

    private static PerformanceReviewDto Map(PerformanceReview review) =>
        new(
            review.Id,
            review.EmployeeId,
            $"{review.Employee.FirstName} {review.Employee.LastName}",
            review.ReviewerId,
            $"{review.Reviewer.FirstName} {review.Reviewer.LastName}",
            review.Score,
            review.ReviewDate,
            review.Comments,
            review.IsActive);
}
