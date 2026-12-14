using System.Linq.Expressions;
using MediatR;
using SmartHR.Application.DTOs;
using SmartHR.Application.Interfaces;
using SmartHR.Domain.Entities;
using SmartHR.Domain.Enums;

namespace SmartHR.Application.Features.LeaveRequests.Commands.RejectLeaveRequest;

public record RejectLeaveRequestCommand(Guid Id) : IRequest<LeaveRequestDto>;

public class RejectLeaveRequestCommandHandler(
    IRepository<LeaveRequest> leaveRequestRepository,
    IUnitOfWork unitOfWork) : IRequestHandler<RejectLeaveRequestCommand, LeaveRequestDto>
{
    public async Task<LeaveRequestDto> Handle(RejectLeaveRequestCommand request, CancellationToken cancellationToken)
    {
        Expression<Func<LeaveRequest, object>>[] includes = [l => l.Employee];
        var leaveRequest = await leaveRequestRepository.GetByIdAsync(request.Id, includes, cancellationToken)
            ?? throw new InvalidOperationException("İzin talebi bulunamadı.");

        if (leaveRequest.Status != LeaveStatus.Pending)
        {
            throw new InvalidOperationException("Yalnızca bekleyen izin talepleri reddedilebilir.");
        }

        leaveRequest.Status = LeaveStatus.Rejected;
        await leaveRequestRepository.UpdateAsync(leaveRequest, cancellationToken);
        await unitOfWork.SaveChangesAsync(cancellationToken);

        return new LeaveRequestDto(
            leaveRequest.Id,
            leaveRequest.EmployeeId,
            $"{leaveRequest.Employee.FirstName} {leaveRequest.Employee.LastName}",
            leaveRequest.StartDate,
            leaveRequest.EndDate,
            leaveRequest.LeaveType,
            leaveRequest.Status,
            leaveRequest.Reason,
            leaveRequest.IsActive);
    }
}
