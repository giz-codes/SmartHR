using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using SmartHR.Application.Features.Employees.Commands.CreateEmployee;
using SmartHR.Application.Features.Employees.Commands.DeleteEmployee;
using SmartHR.Application.Features.Employees.Commands.UpdateEmployee;
using SmartHR.Application.Features.Employees.Queries.GetEmployeeById;
using SmartHR.Application.Features.Employees.Queries.GetEmployees;
using SmartHR.Domain.Constants;

namespace SmartHR.WebApi.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class EmployeesController(IMediator mediator) : ControllerBase
{
    [HttpGet]
    [Authorize(Roles = Roles.All)]
    public async Task<IActionResult> GetAll(CancellationToken cancellationToken)
    {
        var result = await mediator.Send(new GetEmployeesQuery(), cancellationToken);
        return Ok(result);
    }

    [HttpGet("{id:guid}")]
    [Authorize(Roles = Roles.All)]
    public async Task<IActionResult> GetById(Guid id, CancellationToken cancellationToken)
    {
        var result = await mediator.Send(new GetEmployeeByIdQuery(id), cancellationToken);
        return result is null ? NotFound() : Ok(result);
    }

    [HttpPost]
    [Authorize(Roles = Roles.AdminOrHr)]
    public async Task<IActionResult> Create([FromBody] CreateEmployeeCommand command, CancellationToken cancellationToken)
    {
        try
        {
            var result = await mediator.Send(command, cancellationToken);
            return CreatedAtAction(nameof(GetById), new { id = result.Id }, result);
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
    }

    [HttpPut("{id:guid}")]
    [Authorize(Roles = Roles.AdminOrHr)]
    public async Task<IActionResult> Update(Guid id, [FromBody] UpdateEmployeeRequest request, CancellationToken cancellationToken)
    {
        try
        {
            var result = await mediator.Send(
                new UpdateEmployeeCommand(id, request.FirstName, request.LastName, request.DepartmentId, request.Position, request.IsActive),
                cancellationToken);
            return Ok(result);
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
    }

    [HttpDelete("{id:guid}")]
    [Authorize(Roles = Roles.AdminOrHr)]
    public async Task<IActionResult> Delete(Guid id, CancellationToken cancellationToken)
    {
        try
        {
            var deleted = await mediator.Send(new DeleteEmployeeCommand(id), cancellationToken);
            return deleted ? NoContent() : NotFound();
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
    }

    public record UpdateEmployeeRequest(string FirstName, string LastName, Guid DepartmentId, string Position, bool IsActive);
}
