using System.Linq.Expressions;
using MediatR;
using SmartHR.Application.DTOs;
using SmartHR.Application.Interfaces;
using SmartHR.Domain.Entities;
using SmartHR.Domain.Enums;

namespace SmartHR.Application.Features.LeaveRequests.Commands.ApproveLeaveRequest;

public record ApproveLeaveRequestCommand(Guid Id) : IRequest<LeaveRequestDto>;

public class ApproveLeaveRequestCommandHandler(
    IRepository<LeaveRequest> leaveRequestRepository,
    IUnitOfWork unitOfWork) : IRequestHandler<ApproveLeaveRequestCommand, LeaveRequestDto>
{
    public async Task<LeaveRequestDto> Handle(ApproveLeaveRequestCommand request, CancellationToken cancellationToken)
    {
        Expression<Func<LeaveRequest, object>>[] includes = [l => l.Employee];
        var leaveRequest = await leaveRequestRepository.GetByIdAsync(request.Id, includes, cancellationToken)
            ?? throw new InvalidOperationException("İzin talebi bulunamadı.");

        if (leaveRequest.Status != LeaveStatus.Pending)
        {
            throw new InvalidOperationException("Yalnızca bekleyen izin talepleri onaylanabilir.");
        }

        leaveRequest.Status = LeaveStatus.Approved;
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
