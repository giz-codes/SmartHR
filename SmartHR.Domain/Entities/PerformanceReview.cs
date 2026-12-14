using System.ComponentModel.DataAnnotations;
using SmartHR.Domain.Common;

namespace SmartHR.Domain.Entities;

public class PerformanceReview : BaseEntity
{
    public Guid EmployeeId { get; set; }
    public Guid ReviewerId { get; set; }

    [Range(1, 10)]
    public int Score { get; set; }

    public DateTime ReviewDate { get; set; }
    public string? Comments { get; set; }

    public Employee Employee { get; set; } = null!;
    public Employee Reviewer { get; set; } = null!;
}
