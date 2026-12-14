using System.Linq.Expressions;
using MediatR;
using SmartHR.Application.DTOs;
using SmartHR.Application.Interfaces;
using SmartHR.Domain.Entities;

namespace SmartHR.Application.Features.PerformanceReviews.Queries.GetPerformanceReviewsByEmployee;

public record GetPerformanceReviewsByEmployeeQuery(Guid EmployeeId)
    : IRequest<IReadOnlyList<PerformanceReviewDto>>;

public class GetPerformanceReviewsByEmployeeQueryHandler(
    IRepository<PerformanceReview> performanceReviewRepository,
    IRepository<Employee> employeeRepository)
    : IRequestHandler<GetPerformanceReviewsByEmployeeQuery, IReadOnlyList<PerformanceReviewDto>>
{
    public async Task<IReadOnlyList<PerformanceReviewDto>> Handle(
        GetPerformanceReviewsByEmployeeQuery request,
        CancellationToken cancellationToken)
    {
        if (!await employeeRepository.ExistsAsync(request.EmployeeId, cancellationToken))
        {
            throw new InvalidOperationException("Çalışan bulunamadı.");
        }

        Expression<Func<PerformanceReview, object>>[] includes =
        [
            r => r.Employee,
            r => r.Reviewer
        ];

        var reviews = await performanceReviewRepository.GetAllAsync(includes, cancellationToken);

        return reviews
            .Where(r => r.IsActive && r.EmployeeId == request.EmployeeId)
            .OrderByDescending(r => r.ReviewDate)
            .Select(r => new PerformanceReviewDto(
                r.Id,
                r.EmployeeId,
                $"{r.Employee.FirstName} {r.Employee.LastName}",
                r.ReviewerId,
                $"{r.Reviewer.FirstName} {r.Reviewer.LastName}",
                r.Score,
                r.ReviewDate,
                r.Comments,
                r.IsActive))
            .ToList();
    }
}
