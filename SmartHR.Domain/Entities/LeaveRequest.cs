using SmartHR.Domain.Common;
using SmartHR.Domain.Enums;

namespace SmartHR.Domain.Entities;

public class LeaveRequest : BaseEntity
{
    public Guid EmployeeId { get; set; }
    public DateTime StartDate { get; set; }
    public DateTime EndDate { get; set; }
    public LeaveType LeaveType { get; set; }
    public LeaveStatus Status { get; set; } = LeaveStatus.Pending;
    public string? Reason { get; set; }

    public Employee Employee { get; set; } = null!;
}
