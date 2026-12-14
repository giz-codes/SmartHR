using SmartHR.Domain.Entities;
using SmartHR.Domain.Enums;

namespace SmartHR.Persistence.Seed;

public static class SeedData
{
    public static readonly Guid SoftwareDepartmentId = Guid.Parse("11111111-1111-1111-1111-111111111111");
    public static readonly Guid HrDepartmentId = Guid.Parse("22222222-2222-2222-2222-222222222222");
    public static readonly Guid FinanceDepartmentId = Guid.Parse("33333333-3333-3333-3333-333333333333");

    public static readonly Guid Employee1Id = Guid.Parse("aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa");
    public static readonly Guid Employee2Id = Guid.Parse("bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb");
    public static readonly Guid Employee3Id = Guid.Parse("cccccccc-cccc-cccc-cccc-cccccccccccc");
    public static readonly Guid Employee4Id = Guid.Parse("dddddddd-dddd-dddd-dddd-dddddddddddd");
    public static readonly Guid Employee5Id = Guid.Parse("eeeeeeee-eeee-eeee-eeee-eeeeeeeeeeee");

    public static readonly Guid AdminUserId = Guid.Parse("f1111111-1111-1111-1111-111111111111");
    public static readonly Guid HrManagerUserId = Guid.Parse("f2222222-2222-2222-2222-222222222222");
    public static readonly Guid EmployeeUserId = Guid.Parse("f3333333-3333-3333-3333-333333333333");

    // BCrypt hashes: Admin123! / HrManager123! / Employee123!
    private const string AdminPasswordHash = "$2a$11$YTCTFR41DZg837djVe2Q1.9fGGhlbx1gCvsdQPV34ZQaWLahhP7ha";
    private const string HrManagerPasswordHash = "$2a$11$W5eyx1vHN7DKvNJbbVyn1udjq8HBlpKNz6RxEDGPxjexuwHYGXt2q";
    private const string EmployeePasswordHash = "$2a$11$wzjrRQBnR8M5ZFrP.Bv0m.Ag6vVY946iobQ/FOYeJhOxzX1X/WS6y";

    private static readonly DateTime SeedCreatedDate = new(2024, 1, 1, 0, 0, 0, DateTimeKind.Utc);

    public static IEnumerable<Department> GetDepartments() =>
    [
        new Department
        {
            Id = SoftwareDepartmentId,
            Name = "Yazılım",
            Budget = 1_500_000m,
            CreatedDate = SeedCreatedDate,
            IsActive = true
        },
        new Department
        {
            Id = HrDepartmentId,
            Name = "İnsan Kaynakları",
            Budget = 750_000m,
            CreatedDate = SeedCreatedDate,
            IsActive = true
        },
        new Department
        {
            Id = FinanceDepartmentId,
            Name = "Finans",
            Budget = 1_200_000m,
            CreatedDate = SeedCreatedDate,
            IsActive = true
        }
    ];

    public static IEnumerable<Employee> GetEmployees() =>
    [
        new Employee
        {
            Id = Employee1Id,
            FirstName = "Ahmet",
            LastName = "Yılmaz",
            Email = "ahmet.yilmaz@smarthr.local",
            Phone = "+90 532 100 0001",
            HireDate = new DateTime(2021, 3, 15, 0, 0, 0, DateTimeKind.Utc),
            Salary = 85_000m,
            Position = "Senior Backend Developer",
            DepartmentId = SoftwareDepartmentId,
            PerformanceScore = 8.5m,
            CreatedDate = SeedCreatedDate,
            IsActive = true
        },
        new Employee
        {
            Id = Employee2Id,
            FirstName = "Elif",
            LastName = "Demir",
            Email = "elif.demir@smarthr.local",
            Phone = "+90 532 100 0002",
            HireDate = new DateTime(2022, 6, 1, 0, 0, 0, DateTimeKind.Utc),
            Salary = 72_000m,
            Position = "Frontend Developer",
            DepartmentId = SoftwareDepartmentId,
            PerformanceScore = 8.0m,
            CreatedDate = SeedCreatedDate,
            IsActive = true
        },
        new Employee
        {
            Id = Employee3Id,
            FirstName = "Ayşe",
            LastName = "Kaya",
            Email = "ayse.kaya@smarthr.local",
            Phone = "+90 532 100 0003",
            HireDate = new DateTime(2020, 9, 10, 0, 0, 0, DateTimeKind.Utc),
            Salary = 68_000m,
            Position = "HR Specialist",
            DepartmentId = HrDepartmentId,
            PerformanceScore = 9.0m,
            CreatedDate = SeedCreatedDate,
            IsActive = true
        },
        new Employee
        {
            Id = Employee4Id,
            FirstName = "Mehmet",
            LastName = "Çelik",
            Email = "mehmet.celik@smarthr.local",
            Phone = "+90 532 100 0004",
            HireDate = new DateTime(2019, 1, 20, 0, 0, 0, DateTimeKind.Utc),
            Salary = 95_000m,
            Position = "Finance Manager",
            DepartmentId = FinanceDepartmentId,
            PerformanceScore = 8.8m,
            CreatedDate = SeedCreatedDate,
            IsActive = true
        },
        new Employee
        {
            Id = Employee5Id,
            FirstName = "Zeynep",
            LastName = "Arslan",
            Email = "zeynep.arslan@smarthr.local",
            Phone = "+90 532 100 0005",
            HireDate = new DateTime(2023, 2, 5, 0, 0, 0, DateTimeKind.Utc),
            Salary = 55_000m,
            Position = "Junior Accountant",
            DepartmentId = FinanceDepartmentId,
            PerformanceScore = 7.5m,
            CreatedDate = SeedCreatedDate,
            IsActive = true
        }
    ];

    public static IEnumerable<User> GetUsers() =>
    [
        new User
        {
            Id = AdminUserId,
            Email = "admin@smarthr.local",
            PasswordHash = AdminPasswordHash,
            FirstName = "Sistem",
            LastName = "Admin",
            Role = UserRole.Admin,
            EmployeeId = null,
            CreatedDate = SeedCreatedDate,
            IsActive = true
        },
        new User
        {
            Id = HrManagerUserId,
            Email = "hr@smarthr.local",
            PasswordHash = HrManagerPasswordHash,
            FirstName = "Ayşe",
            LastName = "Kaya",
            Role = UserRole.HRManager,
            EmployeeId = Employee3Id,
            CreatedDate = SeedCreatedDate,
            IsActive = true
        },
        new User
        {
            Id = EmployeeUserId,
            Email = "ahmet.yilmaz@smarthr.local",
            PasswordHash = EmployeePasswordHash,
            FirstName = "Ahmet",
            LastName = "Yılmaz",
            Role = UserRole.Employee,
            EmployeeId = Employee1Id,
            CreatedDate = SeedCreatedDate,
            IsActive = true
        }
    ];
}
