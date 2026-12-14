using System.Linq.Expressions;
using MediatR;
using SmartHR.Application.DTOs;
using SmartHR.Application.Interfaces;
using SmartHR.Domain.Entities;
using SmartHR.Domain.Enums;

namespace SmartHR.Application.Features.Dashboard.Queries.GetDepartmentSummary;

public record GetDepartmentSummaryQuery : IRequest<IReadOnlyList<DepartmentSummaryDto>>;

public class GetDepartmentSummaryQueryHandler(
    IRepository<Department> departmentRepository,
    IRepository<Employee> employeeRepository,
    IRepository<LeaveRequest> leaveRequestRepository)
    : IRequestHandler<GetDepartmentSummaryQuery, IReadOnlyList<DepartmentSummaryDto>>
{
    public async Task<IReadOnlyList<DepartmentSummaryDto>> Handle(
        GetDepartmentSummaryQuery request,
        CancellationToken cancellationToken)
    {
        var departments = await departmentRepository.GetAllAsync(cancellationToken);
        var employees = (await employeeRepository.GetAllAsync(cancellationToken))
            .Where(e => e.IsActive)
            .ToList();

        Expression<Func<LeaveRequest, object>>[] includes = [l => l.Employee];
        var leaves = (await leaveRequestRepository.GetAllAsync(includes, cancellationToken))
            .Where(l => l.IsActive && l.Employee.IsActive)
            .ToList();

        var today = DateTime.UtcNow.Date;
        var yearStart = new DateTime(today.Year, 1, 1, 0, 0, 0, DateTimeKind.Utc);
        var yearEnd = yearStart.AddYears(1).AddDays(-1);

        return departments
            .Where(d => d.IsActive)
            .Select(department =>
            {
                var members = employees.Where(e => e.DepartmentId == department.Id).ToList();
                var memberIds = members.Select(e => e.Id).ToHashSet();
                var memberLeaves = leaves.Where(l => memberIds.Contains(l.EmployeeId)).ToList();
                var approved = memberLeaves.Where(l => l.Status == LeaveStatus.Approved).ToList();
                var scored = members.Where(e => e.PerformanceScore is > 0).ToList();

                return new DepartmentSummaryDto(
                    department.Id,
                    department.Name,
                    department.Budget,
                    members.Count,
                    scored.Count == 0 ? null : Math.Round(scored.Average(e => e.PerformanceScore!.Value), 1),
                    members.Count == 0 ? 0 : Math.Round(members.Average(e => e.Salary), 0),
                    members.Count == 0 ? 0 : (int)Math.Round(members.Average(e => TenureInMonths(e.HireDate, today))),
                    memberLeaves.Count(l => l.Status == LeaveStatus.Pending),
                    approved
                        .Where(l => l.StartDate.Date <= today && today <= l.EndDate.Date)
                        .Select(l => l.EmployeeId)
                        .Distinct()
                        .Count(),
                    approved.Sum(l => OverlapDays(l.StartDate.Date, l.EndDate.Date, yearStart, yearEnd)));
            })
            .OrderByDescending(d => d.ActiveEmployeeCount)
            .ThenBy(d => d.DepartmentName)
            .ToList();
    }

    private static int TenureInMonths(DateTime hireDate, DateTime today)
    {
        if (hireDate.Date > today)
        {
            return 0;
        }

        var months = (today.Year - hireDate.Year) * 12 + today.Month - hireDate.Month;
        if (today.Day < hireDate.Day)
        {
            months--;
        }

        return Math.Max(months, 0);
    }

    private static int OverlapDays(DateTime start, DateTime end, DateTime rangeStart, DateTime rangeEnd)
    {
        var from = start > rangeStart ? start : rangeStart;
        var to = end < rangeEnd ? end : rangeEnd;
        return to < from ? 0 : (to - from).Days + 1;
    }
}
