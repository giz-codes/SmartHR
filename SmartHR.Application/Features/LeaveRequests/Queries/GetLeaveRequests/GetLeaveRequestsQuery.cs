using System.Linq.Expressions;
using MediatR;
using SmartHR.Application.DTOs;
using SmartHR.Application.Interfaces;
using SmartHR.Domain.Entities;

namespace SmartHR.Application.Features.LeaveRequests.Queries.GetLeaveRequests;

public record GetLeaveRequestsQuery : IRequest<IReadOnlyList<LeaveRequestDto>>;

public class GetLeaveRequestsQueryHandler(IRepository<LeaveRequest> leaveRequestRepository)
    : IRequestHandler<GetLeaveRequestsQuery, IReadOnlyList<LeaveRequestDto>>
{
    public async Task<IReadOnlyList<LeaveRequestDto>> Handle(
        GetLeaveRequestsQuery request,
        CancellationToken cancellationToken)
    {
        Expression<Func<LeaveRequest, object>>[] includes = [l => l.Employee];
        var leaveRequests = await leaveRequestRepository.GetAllAsync(includes, cancellationToken);

        return leaveRequests
            .Where(l => l.IsActive)
            .OrderByDescending(l => l.CreatedDate)
            .Select(l => new LeaveRequestDto(
                l.Id,
                l.EmployeeId,
                $"{l.Employee.FirstName} {l.Employee.LastName}",
                l.StartDate,
                l.EndDate,
                l.LeaveType,
                l.Status,
                l.Reason,
                l.IsActive))
            .ToList();
    }
}
