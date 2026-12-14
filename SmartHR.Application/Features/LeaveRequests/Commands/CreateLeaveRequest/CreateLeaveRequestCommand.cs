using System.Linq.Expressions;
using MediatR;
using SmartHR.Application.DTOs;
using SmartHR.Application.Interfaces;
using SmartHR.Domain.Entities;
using SmartHR.Domain.Enums;

namespace SmartHR.Application.Features.LeaveRequests.Commands.CreateLeaveRequest;

public record CreateLeaveRequestCommand(
    Guid EmployeeId,
    DateTime StartDate,
    DateTime EndDate,
    LeaveType LeaveType,
    string? Reason) : IRequest<LeaveRequestDto>;

public class CreateLeaveRequestCommandHandler(
    IRepository<LeaveRequest> leaveRequestRepository,
    IRepository<Employee> employeeRepository,
    IUnitOfWork unitOfWork) : IRequestHandler<CreateLeaveRequestCommand, LeaveRequestDto>
{
    public async Task<LeaveRequestDto> Handle(CreateLeaveRequestCommand request, CancellationToken cancellationToken)
    {
        if (!await employeeRepository.ExistsAsync(request.EmployeeId, cancellationToken))
        {
            throw new InvalidOperationException("Çalışan bulunamadı.");
        }

        var leaveRequest = new LeaveRequest
        {
            EmployeeId = request.EmployeeId,
            StartDate = request.StartDate,
            EndDate = request.EndDate,
            LeaveType = request.LeaveType,
            Status = LeaveStatus.Pending,
            Reason = request.Reason
        };

        await leaveRequestRepository.AddAsync(leaveRequest, cancellationToken);
        await unitOfWork.SaveChangesAsync(cancellationToken);

        Expression<Func<LeaveRequest, object>>[] includes = [l => l.Employee];
        var created = await leaveRequestRepository.GetByIdAsync(leaveRequest.Id, includes, cancellationToken);

        return Map(created!);
    }

    private static LeaveRequestDto Map(LeaveRequest leaveRequest) =>
        new(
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
