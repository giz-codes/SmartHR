using SmartHR.Domain.Common;

namespace SmartHR.Domain.Entities;

public class Department : BaseEntity
{
    public string Name { get; set; } = string.Empty;
    public decimal Budget { get; set; }

    public ICollection<Employee> Employees { get; set; } = [];
}
