using SmartHR.Domain.Common;

namespace SmartHR.Domain.Entities;

public class Employee : BaseEntity
{
    public string FirstName { get; set; } = string.Empty;
    public string LastName { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string? Phone { get; set; }
    public DateTime HireDate { get; set; }
    public decimal Salary { get; set; }
    public string Position { get; set; } = string.Empty;
    public Guid DepartmentId { get; set; }
    public decimal? PerformanceScore { get; set; }

    public Department Department { get; set; } = null!;
    public ICollection<LeaveRequest> LeaveRequests { get; set; } = [];
    public ICollection<PerformanceReview> PerformanceReviews { get; set; } = [];
    public ICollection<PerformanceReview> ReviewsGiven { get; set; } = [];
}
