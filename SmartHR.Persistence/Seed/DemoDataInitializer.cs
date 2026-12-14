using Microsoft.EntityFrameworkCore;
using SmartHR.Domain.Entities;
using SmartHR.Domain.Enums;
using SmartHR.Persistence.Context;

namespace SmartHR.Persistence.Seed;

/// <summary>
/// Demo için örnek izin taleplerini yalnızca tablo boşsa ekler (idempotent).
/// </summary>
public static class DemoDataInitializer
{
    public static async Task SeedLeaveRequestsAsync(SmartHRDbContext context, CancellationToken cancellationToken = default)
    {
        if (await context.LeaveRequests.AnyAsync(cancellationToken))
        {
            return;
        }

        var today = DateTime.UtcNow.Date;

        context.LeaveRequests.AddRange(
            Create(SeedData.Employee2Id, today.AddDays(7), today.AddDays(11), LeaveType.Annual, LeaveStatus.Pending, "Yıllık tatil planı"),
            Create(SeedData.Employee4Id, today.AddDays(14), today.AddDays(14), LeaveType.Other, LeaveStatus.Pending, "Resmi işlem"),
            Create(SeedData.Employee3Id, today.AddDays(20), today.AddDays(24), LeaveType.Annual, LeaveStatus.Pending, "Aile ziyareti"),
            Create(SeedData.Employee5Id, today.AddDays(-4), today.AddDays(-2), LeaveType.Sick, LeaveStatus.Approved, "Doktor raporu"),
            Create(SeedData.Employee1Id, today.AddDays(-1), today.AddDays(2), LeaveType.Annual, LeaveStatus.Approved, "Kısa tatil"),
            Create(SeedData.Employee1Id, today.AddDays(-25), today.AddDays(-24), LeaveType.Unpaid, LeaveStatus.Rejected, "Proje teslim dönemi"));

        await context.SaveChangesAsync(cancellationToken);
    }

    private static LeaveRequest Create(
        Guid employeeId,
        DateTime start,
        DateTime end,
        LeaveType type,
        LeaveStatus status,
        string reason) => new()
    {
        EmployeeId = employeeId,
        StartDate = start,
        EndDate = end,
        LeaveType = type,
        Status = status,
        Reason = reason
    };
}
