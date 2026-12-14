using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using SmartHR.Application.Features.Dashboard.Queries.GetDepartmentSummary;
using SmartHR.Domain.Constants;

namespace SmartHR.WebApi.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class DashboardController(IMediator mediator) : ControllerBase
{
    /// <summary>Departman bazlı canlı özet: çalışan, performans, kıdem ve izin göstergeleri.</summary>
    [HttpGet("department-summary")]
    [Authorize(Roles = Roles.All)]
    public async Task<IActionResult> GetDepartmentSummary(CancellationToken cancellationToken)
    {
        var result = await mediator.Send(new GetDepartmentSummaryQuery(), cancellationToken);
        return Ok(result);
    }
}
