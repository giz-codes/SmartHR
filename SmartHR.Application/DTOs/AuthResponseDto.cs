namespace SmartHR.Application.DTOs;

public record AuthResponseDto(
    Guid UserId,
    string Email,
    string FirstName,
    string LastName,
    string Role,
    Guid? EmployeeId,
    string Token);
