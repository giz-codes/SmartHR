using Microsoft.EntityFrameworkCore;
using SmartHR.Domain.Entities;
using SmartHR.Persistence.Seed;

namespace SmartHR.Persistence.Context;

public class SmartHRDbContext(DbContextOptions<SmartHRDbContext> options) : DbContext(options)
{
    public DbSet<Department> Departments => Set<Department>();
    public DbSet<Employee> Employees => Set<Employee>();
    public DbSet<LeaveRequest> LeaveRequests => Set<LeaveRequest>();
    public DbSet<PerformanceReview> PerformanceReviews => Set<PerformanceReview>();
    public DbSet<User> Users => Set<User>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        modelBuilder.ApplyConfigurationsFromAssembly(typeof(SmartHRDbContext).Assembly);

        modelBuilder.Entity<Department>().HasData(SeedData.GetDepartments());
        modelBuilder.Entity<Employee>().HasData(SeedData.GetEmployees());
        modelBuilder.Entity<User>().HasData(SeedData.GetUsers());
    }

    public override Task<int> SaveChangesAsync(CancellationToken cancellationToken = default)
    {
        foreach (var entry in ChangeTracker.Entries<Domain.Common.BaseEntity>())
        {
            switch (entry.State)
            {
                case EntityState.Added:
                    entry.Entity.CreatedDate = DateTime.UtcNow;
                    break;
                case EntityState.Modified:
                    entry.Entity.UpdatedDate = DateTime.UtcNow;
                    break;
            }
        }

        return base.SaveChangesAsync(cancellationToken);
    }
}
