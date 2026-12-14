using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using SmartHR.Application.Features.PerformanceReviews.Commands.CreatePerformanceReview;
using SmartHR.Application.Features.PerformanceReviews.Queries.GetPerformanceReviewsByEmployee;
using SmartHR.Domain.Constants;

namespace SmartHR.WebApi.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class PerformanceReviewsController(IMediator mediator) : ControllerBase
{
    [HttpPost]
    [Authorize(Roles = Roles.AdminOrHr)]
    public async Task<IActionResult> Create(
        [FromBody] CreatePerformanceReviewCommand command,
        CancellationToken cancellationToken)
    {
        try
        {
            var result = await mediator.Send(command, cancellationToken);
            return CreatedAtAction(
                nameof(GetByEmployee),
                new { employeeId = result.EmployeeId },
                result);
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
    }

    [HttpGet("employee/{employeeId:guid}")]
    [Authorize(Roles = Roles.All)]
    public async Task<IActionResult> GetByEmployee(Guid employeeId, CancellationToken cancellationToken)
    {
        try
        {
            var result = await mediator.Send(
                new GetPerformanceReviewsByEmployeeQuery(employeeId),
                cancellationToken);
            return Ok(result);
        }
        catch (InvalidOperationException ex)
        {
            return NotFound(new { message = ex.Message });
        }
    }
}
