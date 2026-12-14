using SmartHR.Domain.Common;
using SmartHR.Domain.Enums;

namespace SmartHR.Domain.Entities;

public class User : BaseEntity
{
    public string Email { get; set; } = string.Empty;
    public string PasswordHash { get; set; } = string.Empty;
    public string FirstName { get; set; } = string.Empty;
    public string LastName { get; set; } = string.Empty;
    public UserRole Role { get; set; } = UserRole.Employee;
    public Guid? EmployeeId { get; set; }

    public Employee? Employee { get; set; }
}
